import { mkdir, stat, writeFile, rename, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const LIB_DIR = path.resolve(__dirname, '../server/spring-libs')

const MIRRORS = [
  'https://maven.aliyun.com/repository/public',
  'https://repo1.maven.org/maven2',
]

/**
 * 面向 JDK 1.8 的 Spring 5.3.31 + Spring Boot 2.7.18 核心依赖清单。
 * 采用 slf4j-nop 静默框架内部日志，避免干扰学习者练习代码的 stdout 断言。
 */
const ARTIFACTS = [
  // Spring Framework 5.3.31
  'org/springframework/spring-core/5.3.31/spring-core-5.3.31.jar',
  'org/springframework/spring-jcl/5.3.31/spring-jcl-5.3.31.jar',
  'org/springframework/spring-beans/5.3.31/spring-beans-5.3.31.jar',
  'org/springframework/spring-context/5.3.31/spring-context-5.3.31.jar',
  'org/springframework/spring-expression/5.3.31/spring-expression-5.3.31.jar',
  'org/springframework/spring-aop/5.3.31/spring-aop-5.3.31.jar',
  'org/springframework/spring-web/5.3.31/spring-web-5.3.31.jar',
  'org/springframework/spring-webmvc/5.3.31/spring-webmvc-5.3.31.jar',
  'org/springframework/spring-jdbc/5.3.31/spring-jdbc-5.3.31.jar',
  'org/springframework/spring-tx/5.3.31/spring-tx-5.3.31.jar',
  'org/springframework/spring-test/5.3.31/spring-test-5.3.31.jar',

  // Spring Boot 2.7.18 (JDK 1.8 LTS)
  'org/springframework/boot/spring-boot/2.7.18/spring-boot-2.7.18.jar',
  'org/springframework/boot/spring-boot-autoconfigure/2.7.18/spring-boot-autoconfigure-2.7.18.jar',
  'org/springframework/boot/spring-boot-test/2.7.18/spring-boot-test-2.7.18.jar',
  'org/springframework/boot/spring-boot-test-autoconfigure/2.7.18/spring-boot-test-autoconfigure-2.7.18.jar',

  // AOP & 注解标准
  'org/aspectj/aspectjweaver/1.9.20.1/aspectjweaver-1.9.20.1.jar',
  'jakarta/annotation/jakarta.annotation-api/1.3.5/jakarta.annotation-api-1.3.5.jar',
  'jakarta/servlet/jakarta.servlet-api/4.0.4/jakarta.servlet-api-4.0.4.jar',

  // JSON / YAML / MockMvc jsonPath 支持
  'com/fasterxml/jackson/core/jackson-databind/2.13.5/jackson-databind-2.13.5.jar',
  'com/fasterxml/jackson/core/jackson-core/2.13.5/jackson-core-2.13.5.jar',
  'com/fasterxml/jackson/core/jackson-annotations/2.13.5/jackson-annotations-2.13.5.jar',
  'org/yaml/snakeyaml/1.30/snakeyaml-1.30.jar',
  'com/jayway/jsonpath/json-path/2.7.0/json-path-2.7.0.jar',
  'net/minidev/json-smart/2.4.11/json-smart-2.4.11.jar',
  'net/minidev/accessors-smart/2.4.11/accessors-smart-2.4.11.jar',
  'org/ow2/asm/asm/9.3/asm-9.3.jar',
  'org/hamcrest/hamcrest/2.2/hamcrest-2.2.jar',

  // H2 内存数据库（供 JDBC 与 @Transactional 事务练习真实运行）
  'com/h2database/h2/2.1.214/h2-2.1.214.jar',

  // 静默 SLF4J 实现，确保练习输出干净
  'org/slf4j/slf4j-api/1.7.36/slf4j-api-1.7.36.jar',
  'org/slf4j/slf4j-nop/1.7.36/slf4j-nop-1.7.36.jar',
]

async function existsNonEmpty(filePath) {
  try {
    const info = await stat(filePath)
    return info.isFile() && info.size > 1024
  } catch {
    return false
  }
}

async function downloadArtifact(relPath) {
  const fileName = path.basename(relPath)
  const targetPath = path.join(LIB_DIR, fileName)
  if (await existsNonEmpty(targetPath)) {
    return { fileName, skipped: true }
  }

  let lastError = null
  for (const mirror of MIRRORS) {
    const url = `${mirror}/${relPath}`
    const tempPath = `${targetPath}.part`
    try {
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      const buffer = Buffer.from(await response.arrayBuffer())
      if (buffer.length < 1024) {
        throw new Error(`文件体积异常 (${buffer.length} bytes)`)
      }
      await writeFile(tempPath, buffer)
      await rename(tempPath, targetPath)
      return { fileName, skipped: false, bytes: buffer.length }
    } catch (err) {
      lastError = err
      await rm(tempPath, { force: true }).catch(() => undefined)
    }
  }
  throw new Error(`下载 ${fileName} 失败：${lastError?.message || '未知网络错误'}`)
}

async function main() {
  await mkdir(LIB_DIR, { recursive: true })
  console.log(`[spring-libs] 目标目录：${LIB_DIR}`)

  let downloaded = 0
  let skipped = 0
  const concurrency = 6
  const queue = [...ARTIFACTS]

  async function worker() {
    while (queue.length > 0) {
      const item = queue.shift()
      if (!item) break
      const res = await downloadArtifact(item)
      if (res.skipped) {
        skipped += 1
      } else {
        downloaded += 1
        console.log(`  ↓ ${res.fileName} (${Math.round(res.bytes / 1024)} KB)`)
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()))
  console.log(`[spring-libs] 完成：新下载 ${downloaded} 个，已缓存 ${skipped} 个（共 ${ARTIFACTS.length} 个 jar）。`)
}

await main()
