import type { ReactNode } from 'react'

const FENCE_PATTERN = /(```[\w-]*\r?\n[\s\S]*?```)/g
const INLINE_PATTERN = /(\*\*[^*]+\*\*|`[^`]+`)/g

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(INLINE_PATTERN)
  const nodes: ReactNode[] = []

  parts.forEach((part, index) => {
    if (!part) return
    const key = `${keyPrefix}-${index}`
    if (part.startsWith('**') && part.endsWith('**')) {
      nodes.push(<strong key={key}>{part.slice(2, -2)}</strong>)
      return
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      nodes.push(
        <code className="inline-code" key={key}>
          {part.slice(1, -1)}
        </code>,
      )
      return
    }
    nodes.push(<span key={key}>{part}</span>)
  })

  return nodes
}

/**
 * 支持三种最小标记：**加粗**、`行内代码` 与 ```lang ... ``` 多行代码块。
 */
export function RichText({ text }: { text: string }) {
  const blocks = text.split(FENCE_PATTERN)
  const nodes: ReactNode[] = []

  blocks.forEach((block, blockIndex) => {
    if (!block) return
    if (block.startsWith('```') && block.endsWith('```')) {
      const firstNewline = block.indexOf('\n')
      const lang = block.slice(3, firstNewline).trim()
      const code = block.slice(firstNewline + 1, -3).replace(/\n$/, '')
      nodes.push(
        <pre className="rich-code-block" key={`code-${blockIndex}`} data-lang={lang || undefined}>
          <code>{code}</code>
        </pre>,
      )
      return
    }
    const trimmed = block.replace(/^\n+|\n+$/g, '')
    if (!trimmed) return
    nodes.push(...renderInline(trimmed, `t-${blockIndex}`))
  })

  return <>{nodes}</>
}
