import { course } from '../src/content/index'
import type { ExampleScenario } from '../src/types/content'

const API_BASE = process.env.API_BASE ?? 'http://127.0.0.1:3001'

const MAIN_PATTERN =
  /\bstatic\s+void\s+main\s*\(\s*(?:final\s+)?(?:String\s*\[\s*\]\s*[A-Za-z_$][\w$]*|String\s+[A-Za-z_$][\w$]*\s*\[\s*\]|String\s*\.\.\.\s*[A-Za-z_$][\w$]*)\s*\)/

type ProcessResult = {
  stdout: string
  stderr: string
  exitCode: number
  timedOut: boolean
  truncated: boolean
}

type ExecuteResponse = {
  compile: ProcessResult
  run: ProcessResult | null
  error?: string
}

async function main() {
  try {
    const res = await fetch(`${API_BASE}/api/health`)
    const data = (await res.json()) as { ok?: boolean; javaVersion?: string; springReady?: boolean }
    console.log(
      `[api] ${API_BASE} · JDK ${data.javaVersion ?? '未知'} · Spring=${data.springReady ? 'ready' : 'missing'}`,
    )
    if (!data.ok) {
      process.exitCode = 1
      return
    }
  } catch {
    console.error(`[api] 无法连接 ${API_BASE}，请先启动执行服务`)
    process.exitCode = 1
    return
  }

  const items: { lessonId: string; stepId: string; scenario: ExampleScenario }[] = []
  for (const ch of course.chapters) {
    for (const lesson of ch.lessons) {
      for (const step of lesson.steps) {
        if (step.type === 'example') {
          for (const scenario of step.content.scenarios) {
            const canRun = scenario.runnable ?? MAIN_PATTERN.test(scenario.code)
            if (canRun) {
              items.push({ lessonId: lesson.id, stepId: step.id, scenario })
            }
          }
        }
      }
    }
  }

  let failures = 0
  for (const { lessonId, stepId, scenario } of items) {
    // 若示例刻意演示异常（如 StackOverflowError / OutOfMemoryError / 除零抛出），只要求编译通过即可
    const expectsThrow = Boolean(scenario.output && /Exception|Error/i.test(scenario.output))

    const response = await fetch(`${API_BASE}/api/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: scenario.code,
        stdin: scenario.stdin ?? 'Java\n1\n2\n3\n',
        args: scenario.args ?? ['Java', '1.8'],
      }),
    })

    const data = (await response.json().catch(() => null)) as ExecuteResponse | null
    if (!response.ok || !data || data.error) {
      console.error(`✗ ${lessonId}/${stepId} [${scenario.name}]：请求错误 ${data?.error ?? response.status}`)
      failures += 1
      continue
    }
    if (data.compile.exitCode !== 0 || data.compile.timedOut) {
      console.error(`✗ ${lessonId}/${stepId} [${scenario.name}]：JDK 1.8 编译失败`)
      console.error(data.compile.stderr || data.compile.stdout)
      failures += 1
      continue
    }
    if (!expectsThrow && data.run && (data.run.timedOut || data.run.exitCode !== 0)) {
      console.error(`✗ ${lessonId}/${stepId} [${scenario.name}]：运行异常 (exit=${data.run.exitCode})`)
      console.error((data.run.stderr || '').split('\n').slice(0, 4).join('\n'))
      failures += 1
      continue
    }
  }

  console.log(`[examples] ${items.length - failures} / ${items.length} 个可运行示例在 JDK 1.8 下验证通过`)
  if (failures > 0) process.exitCode = 1
}

await main()
