/**
 * 键盘无障碍与快捷键通用工具：
 * 1. 输入态保护：焦点在输入框或 Monaco 编辑器内时，屏蔽单键快捷键，避免误触。
 * 2. Monaco 焦点逃逸：支持按 Esc 从 Monaco 编辑器平滑退回页面导航。
 */

export function isInMonaco(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return Boolean(target.closest('.monaco-editor'))
}

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (isInMonaco(target)) return true
  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  if (target.isContentEditable) return true
  return false
}

export function isModalOpen(): boolean {
  return Boolean(document.querySelector('[data-kbd-modal="open"]'))
}

/** 退出当前输入框或 Monaco 编辑器，把焦点温和地交回页面主区。 */
export function escapeEditingFocus(): boolean {
  const active = document.activeElement
  if (!(active instanceof HTMLElement)) return false
  if (!isTypingTarget(active)) return false
  active.blur()
  const main = document.getElementById('main')
  if (main) {
    main.focus({ preventScroll: true })
  }
  return true
}

/** 获取指定容器内所有可见、可聚焦的元素（用于列表/树形方向键导航）。 */
export function getFocusableItems(container: HTMLElement | null, selector: string): HTMLElement[] {
  if (!container) return []
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => !el.hasAttribute('disabled') && el.offsetParent !== null,
  )
}
