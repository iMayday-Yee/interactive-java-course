import express from 'express'
import { spawn } from 'node:child_process'
import { mkdtemp, writeFile, rm, access, readdir } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HOST = process.env.HOST || '127.0.0.1'
const PORT = Number(process.env.PORT || 3001)
const SE_COMPILE_TIMEOUT_MS = 6000
const SE_RUN_TIMEOUT_MS = 6000
const SPRING_COMPILE_TIMEOUT_MS = 12000
const SPRING_RUN_TIMEOUT_MS = 12000
const MAX_OUTPUT_BYTES = 64 * 1024
const MAX_CODE_BYTES = 120 * 1024
const MAX_CONCURRENCY = 4
const MAX_CASES = 20

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, '../dist')
const springLibsDir = path.resolve(__dirname, 'spring-libs')

let activeJobs = 0
const waiters = []
async function withSlot(fn) {
  if (activeJobs >= MAX_CONCURRENCY) {
    await new Promise((resolve) => waiters.push(resolve))
  }
  activeJobs += 1
  try {
    return await fn()
  } finally {
    activeJobs -= 1
    const next = waiters.shift()
    if (next) next()
  }
}

function killTree(child) {
  try {
    if (child.pid) process.kill(-child.pid, 'SIGKILL')
  } catch {
    try {
      child.kill('SIGKILL')
    } catch {
      /* already gone */
    }
  }
}

function runProcess(command, args, cwd, stdin, timeoutMs) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd,
      detached: process.platform !== 'win32',
      stdio: ['pipe', 'pipe', 'pipe'],
      env: {
        PATH: process.env.PATH,
        LANG: 'C.UTF-8',
        LC_ALL: 'C.UTF-8',
        HOME: cwd,
        TMPDIR: cwd,
      },
    })

    const stdoutChunks = []
    const stderrChunks = []
    let stdoutBytes = 0
    let stderrBytes = 0
    let truncated = false
    let timedOut = false
    let settled = false

    const timer = setTimeout(() => {
      timedOut = true
      killTree(child)
    }, timeoutMs)

    const collect = (chunks, chunk, stream) => {
      const used = stream === 'stdout' ? stdoutBytes : stderrBytes
      const remaining = MAX_OUTPUT_BYTES - used
      if (remaining <= 0) {
        truncated = true
        killTree(child)
        return
      }
      if (chunk.length > remaining) {
        chunks.push(chunk.subarray(0, remaining))
        if (stream === 'stdout') stdoutBytes += remaining
        else stderrBytes += remaining
        truncated = true
        killTree(child)
        return
      }
      chunks.push(chunk)
      if (stream === 'stdout') stdoutBytes += chunk.length
      else stderrBytes += chunk.length
    }

    child.stdout.on('data', (chunk) => collect(stdoutChunks, chunk, 'stdout'))
    child.stderr.on('data', (chunk) => collect(stderrChunks, chunk, 'stderr'))
    child.stdin.on('error', () => undefined)

    child.on('error', (error) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve({
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: `${Buffer.concat(stderrChunks).toString('utf8')}${error.message}`,
        exitCode: -1,
        signal: null,
        timedOut: false,
        truncated,
      })
    })

    child.on('close', (exitCode, signal) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve({
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: Buffer.concat(stderrChunks).toString('utf8'),
        exitCode: exitCode ?? -1,
        signal,
        timedOut,
        truncated,
      })
    })

    if (typeof stdin === 'string' && stdin.length > 0) child.stdin.end(stdin)
    else child.stdin.end()
  })
}

function stripCommentsAndStrings(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, ' ')
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/'(?:\\.|[^'\\])*'/g, "''")
}

function extractEntryInfo(code) {
  const cleaned = stripCommentsAndStrings(code)
  const pkgMatch = cleaned.match(/^\s*package\s+([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*;/m)
  const pkg = pkgMatch ? pkgMatch[1] : null

  const publicType = cleaned.match(
    /\bpublic\s+(?:final\s+|abstract\s+)*(?:class|enum|interface)\s+([A-Za-z_$][\w$]*)/,
  )
  const anyType = cleaned.match(/\b(?:class|enum)\s+([A-Za-z_$][\w$]*)/)
  const fileClassName = publicType ? publicType[1] : anyType ? anyType[1] : 'Main'

  // 如果存在非 public 类承载了 main 方法且没有 public 类，定位包含 main 的顶层类
  let mainClassName = fileClassName
  if (!publicType) {
    const typeRegex = /\b(?:class|enum)\s+([A-Za-z_$][\w$]*)/g
    const types = []
    let m
    while ((m = typeRegex.exec(cleaned)) !== null) {
      types.push({ name: m[1], index: m.index })
    }
    const mainPos = cleaned.search(/\bpublic\s+static\s+void\s+main\s*\(|\bstatic\s+public\s+void\s+main\s*\(/)
    if (mainPos !== -1 && types.length > 0) {
      for (const item of types) {
        if (item.index < mainPos) mainClassName = item.name
      }
    }
  }

  const fqMainClass = pkg ? `${pkg}.${mainClassName}` : mainClassName
  return { fileClassName, fqMainClass }
}

function needsSpringClasspath(code) {
  return /\b(?:org\.springframework|org\.aspectj|javax\.annotation|javax\.servlet|com\.fasterxml\.jackson|org\.h2)\b/.test(
    code,
  )
}

function validateCode(code) {
  if (typeof code !== 'string' || code.trim() === '') return '代码不能为空。'
  if (Buffer.byteLength(code, 'utf8') > MAX_CODE_BYTES) return '代码过长（上限 120KB）。'
  return null
}

let toolchain = {
  ok: false,
  javaBin: 'java',
  javacBin: 'javac',
  javaHome: null,
  javaVersion: null,
  javacVersion: null,
  isJava8: false,
  springReady: false,
}

function parseVersion(result) {
  const text = `${result.stderr}\n${result.stdout}`
  const match = text.match(/version\s+"?([\w.-]+)"?/) ?? text.match(/\bjava(?:c)?\s+([\w.-]+)/)
  return match ? match[1] : null
}

async function listJdk8CandidateDirs() {
  const candidates = []
  if (process.env.JAVA8_HOME) candidates.push(process.env.JAVA8_HOME)
  if (process.env.JAVA_HOME) candidates.push(process.env.JAVA_HOME)

  const searchRoots = [path.join(homedir(), '.jdks'), '/usr/lib/jvm']
  const jdk8NamePattern = /(?:^|[-_.])(1\.8|8)(?:[-_.]|$)|java-8|java-1\.8|jdk1\.8|jdk8|corretto-1\.8|temurin-8/i

  for (const root of searchRoots) {
    try {
      const entries = await readdir(root, { withFileTypes: true })
      for (const entry of entries) {
        if ((entry.isDirectory() || entry.isSymbolicLink()) && jdk8NamePattern.test(entry.name)) {
          candidates.push(path.join(root, entry.name))
        }
      }
    } catch {
      /* ignore missing root */
    }
  }
  return candidates
}

async function probeCandidate(javaHomeDir) {
  const exeSuffix = process.platform === 'win32' ? '.exe' : ''
  const javaBin = javaHomeDir ? path.join(javaHomeDir, 'bin', `java${exeSuffix}`) : 'java'
  const javacBin = javaHomeDir ? path.join(javaHomeDir, 'bin', `javac${exeSuffix}`) : 'javac'
  if (javaHomeDir) {
    try {
      await access(javaBin)
      await access(javacBin)
    } catch {
      return null
    }
  }
  const javaRes = await runProcess(javaBin, ['-version'], tmpdir(), null, 3000)
  const javacRes = await runProcess(javacBin, ['-version'], tmpdir(), null, 3000)
  if (javaRes.exitCode !== 0 || javacRes.exitCode !== 0) return null
  const javaVersion = parseVersion(javaRes)
  const javacVersion = parseVersion(javacRes)
  const isJava8 = Boolean(javaVersion && (javaVersion.startsWith('1.8') || javaVersion.startsWith('8.')))
  return {
    ok: true,
    javaBin,
    javacBin,
    javaHome: javaHomeDir,
    javaVersion,
    javacVersion,
    isJava8,
  }
}

async function checkSpringLibs() {
  try {
    const files = await readdir(springLibsDir)
    return files.filter((file) => file.endsWith('.jar')).length >= 15
  } catch {
    return false
  }
}

async function probeToolchain() {
  const springReady = await checkSpringLibs()
  const candidates = await listJdk8CandidateDirs()

  let fallback = null
  for (const dir of candidates) {
    const probed = await probeCandidate(dir)
    if (!probed) continue
    if (probed.isJava8) {
      toolchain = { ...probed, springReady }
      return
    }
    if (!fallback) fallback = probed
  }

  const pathProbed = await probeCandidate(null)
  if (pathProbed && pathProbed.isJava8) {
    toolchain = { ...pathProbed, springReady }
    return
  }
  if (fallback) {
    toolchain = { ...fallback, springReady }
    return
  }
  if (pathProbed) {
    toolchain = { ...pathProbed, springReady }
    return
  }
  toolchain = { ...toolchain, ok: false, springReady }
}

async function prepare(code) {
  const { fileClassName, fqMainClass } = extractEntryInfo(code)
  const useSpring = needsSpringClasspath(code) && toolchain.springReady
  const workDir = await mkdtemp(path.join(tmpdir(), 'java-lesson-'))
  const outDir = path.join(workDir, 'out')
  await mkdtemp(path.join(workDir, 'tmp-')).catch(() => undefined)
  const sourcePath = path.join(workDir, `${fileClassName}.java`)
  await writeFile(sourcePath, code, 'utf8')

  const cpArgs = useSpring ? ['-cp', `${springLibsDir}/*`] : []
  const compileArgs = [
    '-source',
    '1.8',
    '-target',
    '1.8',
    '-parameters',
    '-encoding',
    'UTF-8',
    '-Xlint:-options',
    ...cpArgs,
    '-d',
    outDir,
    sourcePath,
  ]

  // javac -d 要求输出目录已存在（JDK 1.8 下不会自动创建不存在的 -d 目录！）
  const { mkdir } = await import('node:fs/promises')
  await mkdir(outDir, { recursive: true })

  const compile = await runProcess(
    toolchain.javacBin,
    compileArgs,
    workDir,
    null,
    useSpring ? SPRING_COMPILE_TIMEOUT_MS : SE_COMPILE_TIMEOUT_MS,
  )
  return { workDir, outDir, fqMainClass, useSpring, compile }
}

async function cleanup(workDir) {
  try {
    await rm(workDir, { recursive: true, force: true })
  } catch {
    /* best effort */
  }
}

function publicProcessResult(result) {
  return {
    stdout: result.stdout,
    stderr: result.stderr,
    exitCode: result.exitCode,
    timedOut: result.timedOut,
    truncated: result.truncated,
  }
}

function buildJavaArgs(prepared, extraArgs) {
  const runtimeCp = prepared.useSpring
    ? `${prepared.outDir}${path.delimiter}${springLibsDir}/*`
    : prepared.outDir
  const springProps = prepared.useSpring
    ? ['-Dorg.springframework.boot.logging.LoggingSystem=none', '-Dspring.main.banner-mode=off']
    : []
  return [
    '-XX:TieredStopAtLevel=1',
    '-Xmx256m',
    '-Xss1m',
    '-Dfile.encoding=UTF-8',
    ...springProps,
    '-cp',
    runtimeCp,
    prepared.fqMainClass,
    ...extraArgs,
  ]
}

async function executeCode(code, stdin, args) {
  if (needsSpringClasspath(code) && !toolchain.springReady) {
    return {
      compile: {
        stdout: '',
        stderr: '尚未安装本地 Spring Boot 2.7 练习依赖库，请在项目根目录运行：npm run setup:spring',
        exitCode: 1,
        timedOut: false,
        truncated: false,
      },
      run: null,
    }
  }
  const prepared = await prepare(code)
  try {
    if (prepared.compile.exitCode !== 0 || prepared.compile.timedOut) {
      return { compile: publicProcessResult(prepared.compile), run: null }
    }
    const run = await runProcess(
      toolchain.javaBin,
      buildJavaArgs(prepared, args),
      prepared.workDir,
      stdin,
      prepared.useSpring ? SPRING_RUN_TIMEOUT_MS : SE_RUN_TIMEOUT_MS,
    )
    return { compile: publicProcessResult(prepared.compile), run: publicProcessResult(run) }
  } finally {
    await cleanup(prepared.workDir)
  }
}

async function executeBatch(code, cases) {
  if (needsSpringClasspath(code) && !toolchain.springReady) {
    return {
      compile: {
        stdout: '',
        stderr: '尚未安装本地 Spring Boot 2.7 练习依赖库，请在项目根目录运行：npm run setup:spring',
        exitCode: 1,
        timedOut: false,
        truncated: false,
      },
      results: [],
    }
  }
  const prepared = await prepare(code)
  try {
    const compile = publicProcessResult(prepared.compile)
    if (prepared.compile.exitCode !== 0 || prepared.compile.timedOut) {
      return { compile, results: [] }
    }
    const results = []
    const timeoutMs = prepared.useSpring ? SPRING_RUN_TIMEOUT_MS : SE_RUN_TIMEOUT_MS
    for (const testCase of cases) {
      const extraArgs = Array.isArray(testCase.args) ? testCase.args.map(String) : []
      const run = await runProcess(
        toolchain.javaBin,
        buildJavaArgs(prepared, extraArgs),
        prepared.workDir,
        typeof testCase.stdin === 'string' ? testCase.stdin : '',
        timeoutMs,
      )
      results.push(publicProcessResult(run))
    }
    return { compile, results }
  } finally {
    await cleanup(prepared.workDir)
  }
}

const app = express()
app.use(express.json({ limit: '256kb' }))

app.get('/api/health', async (_req, res) => {
  if (!toolchain.springReady) {
    toolchain.springReady = await checkSpringLibs()
  }
  res.json({
    ok: toolchain.ok,
    mode: 'local',
    javaVersion: toolchain.javaVersion,
    javacVersion: toolchain.javacVersion,
    isJava8: toolchain.isJava8,
    springReady: toolchain.springReady,
  })
})

app.post('/api/execute', async (req, res) => {
  const { code, stdin, args } = req.body ?? {}
  const error = validateCode(code)
  if (error) {
    res.status(400).json({ error })
    return
  }
  try {
    const result = await withSlot(() =>
      executeCode(code, typeof stdin === 'string' ? stdin : '', Array.isArray(args) ? args.map(String) : []),
    )
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: `执行失败：${err?.message || '未知错误'}` })
  }
})

app.post('/api/execute-batch', async (req, res) => {
  const { code, cases } = req.body ?? {}
  const error = validateCode(code)
  if (error) {
    res.status(400).json({ error })
    return
  }
  if (!Array.isArray(cases) || cases.length === 0 || cases.length > MAX_CASES) {
    res.status(400).json({ error: `cases 必须是 1~${MAX_CASES} 个测试用例。` })
    return
  }
  try {
    const result = await withSlot(() => executeBatch(code, cases))
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: `执行失败：${err?.message || '未知错误'}` })
  }
})

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: '请求体过大。' })
    return
  }
  res.status(500).json({ error: '服务器内部错误。' })
})

const serveStatic = process.argv.includes('--static')
if (serveStatic) {
  try {
    await access(distDir)
    app.use(express.static(distDir))
    app.get('*', (_req, res) => res.sendFile(path.join(distDir, 'index.html')))
  } catch {
    console.error('未找到 dist/，请先运行 npm run build。')
    process.exit(1)
  }
}

await probeToolchain()
app.listen(PORT, HOST, () => {
  const status = toolchain.ok
    ? `JDK ${toolchain.javaVersion}${toolchain.springReady ? ' + Spring Boot 2.7' : ''}`
    : 'JDK 不可用'
  console.log(`[api] http://${HOST}:${PORT}  (${status})`)
  if (!toolchain.isJava8 && toolchain.ok) {
    console.warn(`[api] 警告：当前检测到的 JDK 为 ${toolchain.javaVersion}，建议配置 JAVA8_HOME 指向 JDK 1.8。`)
  }
  if (serveStatic) console.log(`[web] 静态站点由 ${distDir} 提供`)
})
