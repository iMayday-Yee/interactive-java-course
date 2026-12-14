import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ExampleScenario, ExampleStep } from '../../types/content'
import type { ExecuteResponse } from '../../execution/types'
import { execute } from '../../execution/api'
import { useExecution } from '../../execution/ExecutionProvider'
import { escapeEditingFocus, isModalOpen, isTypingTarget } from '../../lib/keyboard'
import { JAVA_LESSON_THEME } from '../../lib/monacoSetup'
import { CodeBlock } from '../ui/CodeBlock'
import { RichText } from '../ui/RichText'

const MonacoEditor = lazy(() => import('@monaco-editor/react'))

const MAIN_PATTERN =
  /\bstatic\s+void\s+main\s*\(\s*(?:final\s+)?(?:String\s*\[\s*\]\s*[A-Za-z_$][\w$]*|String\s+[A-Za-z_$][\w$]*\s*\[\s*\]|String\s*\.\.\.\s*[A-Za-z_$][\w$]*)\s*\)/

function ScenarioBlock({ scenario, isPrimary }: { scenario: ExampleScenario; isPrimary: boolean }) {
  const { mode } = useExecution()
  const panelRef = useRef<HTMLElement | null>(null)
  const [activeLine, setActiveLine] = useState<number | null>(null)
  const [editing, setEditing] = useState(false)
  const [draftCode, setDraftCode] = useState(scenario.code)
  const [stdinValue, setStdinValue] = useState(scenario.stdin ?? '')
  const [argsText, setArgsText] = useState((scenario.args ?? []).join(' '))
  const [running, setRunning] = useState(false)
  const [execResult, setExecResult] = useState<ExecuteResponse | null>(null)
  const draftCodeRef = useRef(draftCode)
  draftCodeRef.current = draftCode

  const canRun = useMemo(
    () => scenario.runnable ?? MAIN_PATTERN.test(scenario.code),
    [scenario.code, scenario.runnable],
  )
  const usesStdin = useMemo(
    () => Boolean(scenario.stdin) || /\bSystem\.in\b/.test(editing ? draftCode : scenario.code),
    [draftCode, editing, scenario.code, scenario.stdin],
  )
  const usesArgs = useMemo(
    () => Boolean(scenario.args?.length) || /\bargs\s*\[|\bargs\.length\b/.test(editing ? draftCode : scenario.code),
    [draftCode, editing, scenario.args, scenario.code],
  )

  const note = activeLine === null ? undefined : scenario.lineNotes[activeLine]
  const separator = scenario.name.indexOf('：')
  const rawPrefix = separator >= 0 ? scenario.name.slice(0, separator) : null
  const rawDigits = rawPrefix ? rawPrefix.match(/\d+/) : null
  const indexLabel = rawPrefix ? (rawDigits ? rawDigits[0].padStart(2, '0') : rawPrefix) : null
  const title = separator >= 0 ? scenario.name.slice(separator + 1) : scenario.name

  const editorHeight = useMemo(() => {
    const lineCount = draftCode.split('\n').length
    return Math.min(Math.max(lineCount * 24 + 36, 220), 500)
  }, [draftCode])

  const handleRun = useCallback(
    async (sourceCode: string) => {
      if (mode !== 'local') {
        setExecResult({
          compile: { stdout: '', stderr: '', exitCode: -1, timedOut: false, truncated: false },
          run: null,
          error: '当前处于离线模式：请确认本地执行服务已启动（npm run dev）。',
        })
        return
      }
      setRunning(true)
      setExecResult(null)
      const parsedArgs = argsText
        .trim()
        .split(/\s+/)
        .filter((token) => token.length > 0)
      const response = await execute(sourceCode, stdinValue, parsedArgs)
      setExecResult(response)
      setRunning(false)
    },
    [argsText, mode, stdinValue],
  )

  const handleRunRef = useRef(handleRun)
  handleRunRef.current = handleRun

  useEffect(() => {
    if (!canRun) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (isModalOpen() || isTypingTarget(event.target)) return
      const target = event.target instanceof HTMLElement ? event.target : null
      if (target?.closest('.course-sidebar')) return
      const insideThis = Boolean(target && panelRef.current?.contains(target))
      const insideAnyScenario = Boolean(target?.closest('.scenario-panel'))
      if (!insideThis && (!isPrimary || insideAnyScenario)) return

      const key = event.key.toLowerCase()
      if (key === 'e') {
        event.preventDefault()
        setEditing((prev) => !prev)
      } else if (key === 'r' && !running) {
        event.preventDefault()
        void handleRun(editing ? draftCode : scenario.code)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [canRun, draftCode, editing, handleRun, isPrimary, running, scenario.code])

  const handleReset = () => {
    setDraftCode(scenario.code)
    setStdinValue(scenario.stdin ?? '')
    setArgsText((scenario.args ?? []).join(' '))
    setExecResult(null)
  }

  const isModified = draftCode !== scenario.code
  const compileFailed =
    execResult && !execResult.error && (execResult.compile.exitCode !== 0 || execResult.compile.timedOut)
  const runtimeFailed =
    execResult &&
    !execResult.error &&
    !compileFailed &&
    execResult.run &&
    (execResult.run.exitCode !== 0 || execResult.run.timedOut)

  return (
    <section className="scenario-panel" ref={panelRef}>
      <div className="scenario-panel__head">
        {indexLabel ? <span className="scenario-panel__index">{indexLabel}</span> : null}
        <h3 className="scenario-panel__title">{title}</h3>
        <span className="scenario-panel__spacer" />
        {canRun ? (
          <div className="scenario-panel__tools">
            <button
              type="button"
              className="btn btn--secondary btn--small"
              title="切换沙盒编辑 (快捷键 E)"
              onClick={() => {
                setEditing((prev) => !prev)
              }}
            >
              {editing ? '返回逐行解读' : '改代码试跑'} <kbd className="kbd-cap">E</kbd>
            </button>
            <button
              type="button"
              className="btn btn--primary btn--small"
              disabled={running}
              title="运行代码 (快捷键 R)"
              onClick={() => handleRun(editing ? draftCode : scenario.code)}
            >
              {running ? '运行中…' : editing && isModified ? '运行修改版' : '直接运行'}{' '}
              <kbd className="kbd-cap kbd-cap--on-primary">R</kbd>
            </button>
          </div>
        ) : null}
      </div>

      <div className="scenario-panel__body">
        {!editing ? (
          <div className="example-grid">
            <div>
              <CodeBlock
                code={scenario.code}
                javaVersion={scenario.javaVersion}
                activeLine={activeLine}
                onLineClick={(line) => setActiveLine((current) => (current === line ? null : line))}
              />
              {scenario.output && !execResult ? (
                <div className="code-output">
                  <span className="muted">预期输出：</span>
                  {scenario.output}
                </div>
              ) : null}
            </div>
            <aside className={`line-note${note ? '' : ' line-note--idle'}`} aria-live="polite">
              <span className="line-note__label">
                {activeLine === null ? '逐行解读' : `第 ${activeLine} 行`}
              </span>
              <RichText
                text={
                  note ??
                  (canRun
                    ? '点击左侧任意一行查看解释，或点右上角「改代码试跑」亲自改几个值看看会发生什么。'
                    : '点击左侧任意一行代码，查看这一行在做什么。')
                }
              />
            </aside>
          </div>
        ) : (
          <div className="sandbox-box">
            <div className="editor-shell sandbox-box__editor">
              <div className="editor-shell__bar">
                <span>实时沙盒 · Ctrl+Enter 运行 · Esc 退出编辑</span>
                <span>{isModified ? '已修改' : '原始示例'} · JDK 1.8</span>
              </div>
              <Suspense fallback={<div className="sandbox-loading">正在加载沙盒编辑器…</div>}>
                <MonacoEditor
                  height={editorHeight}
                  language="java"
                  value={draftCode}
                  onChange={(val) => setDraftCode(val ?? '')}
                  theme={JAVA_LESSON_THEME}
                  onMount={(editor, monaco) => {
                    editor.focus()
                    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
                      void handleRunRef.current(draftCodeRef.current)
                    })
                    editor.addCommand(monaco.KeyCode.Escape, () => {
                      escapeEditingFocus()
                    })
                  }}
                  options={{
                    fontSize: 14.5,
                    lineHeight: 23,
                    fontFamily: "'IBM Plex Mono', 'SFMono-Regular', Consolas, monospace",
                    minimap: { enabled: false },
                    lineNumbers: 'on',
                    matchBrackets: 'always',
                    autoClosingBrackets: 'always',
                    autoClosingQuotes: 'always',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 4,
                    insertSpaces: true,
                    wordWrap: 'on',
                    padding: { top: 12, bottom: 12 },
                    renderLineHighlight: 'line',
                    guides: { indentation: false, bracketPairs: false },
                    quickSuggestions: false,
                    suggestOnTriggerCharacters: false,
                    ariaLabel: `${title} 实时沙盒编辑器`,
                  }}
                />
              </Suspense>
            </div>

            {usesStdin || usesArgs ? (
              <div className="sandbox-inputs">
                {usesStdin ? (
                  <label className="sandbox-input-field">
                    <span>标准输入 (stdin)</span>
                    <textarea
                      rows={2}
                      value={stdinValue}
                      onChange={(e) => setStdinValue(e.target.value)}
                      placeholder="如果代码用到了 Scanner / System.in，在这里填输入内容"
                    />
                  </label>
                ) : null}
                {usesArgs ? (
                  <label className="sandbox-input-field">
                    <span>命令行参数 (args，空格分隔)</span>
                    <input
                      type="text"
                      value={argsText}
                      onChange={(e) => setArgsText(e.target.value)}
                      placeholder="例如：Java 1.8"
                    />
                  </label>
                ) : null}
              </div>
            ) : null}

            <div className="sandbox-actions">
              <button
                type="button"
                className="btn btn--primary btn--small"
                disabled={running}
                onClick={() => handleRun(draftCode)}
              >
                {running ? '编译运行中…' : '运行当前代码'}
              </button>
              {isModified ? (
                <button type="button" className="btn btn--secondary btn--small" onClick={handleReset}>
                  还原初始示例
                </button>
              ) : null}
            </div>
          </div>
        )}

        {execResult ? (
          <div className="sandbox-result" aria-live="polite">
            {execResult.error ? (
              <div className="error-box">
                <div className="error-box__title">无法执行</div>
                <pre>{execResult.error}</pre>
              </div>
            ) : compileFailed ? (
              <div className="error-box">
                <div className="error-box__title">
                  {execResult.compile.timedOut ? '编译超时' : '编译报错（javac 1.8）'}
                </div>
                <pre>{execResult.compile.stderr || execResult.compile.stdout || '编译失败'}</pre>
              </div>
            ) : runtimeFailed ? (
              <div className="error-box">
                <div className="error-box__title">
                  {execResult.run?.timedOut ? '运行超时（超过限制已自动终止）' : '运行时异常'}
                </div>
                {execResult.run?.stdout ? (
                  <pre className="sandbox-result__partial">已输出：{execResult.run.stdout}</pre>
                ) : null}
                <pre>{execResult.run?.stderr || '程序异常退出'}</pre>
              </div>
            ) : (
              <div className="code-output sandbox-result__ok">
                <div className="sandbox-result__head">
                  <span>实测运行输出（JDK 1.8）</span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--small"
                    onClick={() => setExecResult(null)}
                  >
                    收起
                  </button>
                </div>
                <pre className="sandbox-result__stdout">
                  {execResult.run?.stdout ? execResult.run.stdout : '(程序正常结束，无控制台输出)'}
                </pre>
              </div>
            )}
          </div>
        ) : null}
      </div>

      <div className="scenario-panel__takeaway">
        <RichText text={scenario.takeaway} />
      </div>
    </section>
  )
}

export function ExampleStepView({ step }: { step: ExampleStep }) {
  return (
    <div className="scenario-list">
      {step.content.intro ? (
        <p className="step-copy">
          <RichText text={step.content.intro} />
        </p>
      ) : null}
      {step.content.scenarios.map((scenario, index) => (
        <ScenarioBlock scenario={scenario} isPrimary={index === 0} key={scenario.name} />
      ))}
    </div>
  )
}
