import { useRef } from 'react'
import { tokenizeJava } from '../../lib/highlightJava'

type CodeBlockProps = {
  code: string
  label?: string
  javaVersion?: string
  activeLine?: number | null
  onLineClick?: (line: number) => void
}

export function CodeBlock({ code, label, javaVersion, activeLine, onLineClick }: CodeBlockProps) {
  const lines = tokenizeJava(code)
  const bodyRef = useRef<HTMLDivElement | null>(null)

  const focusLine = (targetLine: number) => {
    const clamped = Math.min(Math.max(targetLine, 1), lines.length)
    const buttons = bodyRef.current?.querySelectorAll<HTMLButtonElement>('button.code-line--clickable')
    buttons?.[clamped - 1]?.focus()
    onLineClick?.(clamped)
  }

  return (
    <div className="code-block">
      {label || javaVersion ? (
        <div className="code-block__bar">
          <span className="code-block__label">{label ?? 'Java'}</span>
          {javaVersion ? <span className="code-block__version">需 {javaVersion}+</span> : null}
        </div>
      ) : null}
      <div className="code-block__body" ref={bodyRef}>
        {lines.map((tokens, lineIndex) => {
          const lineNumber = lineIndex + 1
          const isActive = activeLine === lineNumber
          const isTabStop = activeLine ? isActive : lineIndex === 0
          const content = tokens.map((token, tokenIndex) => (
            <span className={`tok-${token.kind}`} key={tokenIndex}>
              {token.text}
            </span>
          ))
          const lineContent = content.length > 0 ? content : '\u00a0'

          if (onLineClick) {
            return (
              <button
                type="button"
                className={`code-line code-line--clickable${isActive ? ' code-line--active' : ''}`}
                key={lineNumber}
                tabIndex={isTabStop ? 0 : -1}
                onClick={() => onLineClick(lineNumber)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault()
                    focusLine(lineNumber + 1)
                  } else if (event.key === 'ArrowUp') {
                    event.preventDefault()
                    focusLine(lineNumber - 1)
                  } else if (event.key === 'Home') {
                    event.preventDefault()
                    focusLine(1)
                  } else if (event.key === 'End') {
                    event.preventDefault()
                    focusLine(lines.length)
                  }
                }}
                aria-label={`第 ${lineNumber} 行，按上下方向键逐行查看解释`}
                aria-pressed={isActive}
              >
                <span className="code-line__no">{lineNumber}</span>
                <span className="code-line__text">{lineContent}</span>
              </button>
            )
          }

          return (
            <div className="code-line" key={lineNumber}>
              <span className="code-line__no">{lineNumber}</span>
              <span className="code-line__text">{lineContent}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
