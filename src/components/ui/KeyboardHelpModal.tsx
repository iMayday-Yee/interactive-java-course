import { useEffect, useRef } from 'react'

type ShortcutRow = {
  keys: string[]
  desc: string
}

type ShortcutGroup = {
  title: string
  rows: ShortcutRow[]
}

const GROUPS: ShortcutGroup[] = [
  {
    title: '全局导航（任意页面）',
    rows: [
      { keys: ['M'], desc: '展开 / 收起左侧目录（并自动聚焦）' },
      { keys: ['G'], desc: '返回首页课程目录' },
      { keys: ['?'], desc: '打开 / 关闭本快捷键速查' },
      { keys: ['Esc'], desc: '退出代码编辑器 / 输入框，或关闭弹窗与侧边栏' },
    ],
  },
  {
    title: '侧边栏与首页目录',
    rows: [
      { keys: ['↑', '↓'], desc: '在章节与课程间上下移动' },
      { keys: ['←', '→'], desc: '折叠 / 展开章节（子项按 ← 回到所属章）' },
      { keys: ['Enter'], desc: '进入当前高亮课程（首页直接按 C 继续学习）' },
      { keys: ['1', '2', '3'], desc: '首页切换阶段筛选（全部 / Java 1.8 / Spring）' },
    ],
  },
  {
    title: '课堂步骤与测验',
    rows: [
      { keys: ['←', '→'], desc: '上一步 / 下一步（也支持 [ 和 ]）' },
      { keys: ['S'], desc: '跳过当前步骤' },
      { keys: ['1-4', 'A-D'], desc: '选择题直接选答案；判断题按 1/T(对) 或 2/F(错)' },
      { keys: ['Enter'], desc: '提交答案；答对后再按 Enter 直接进入下一步' },
      { keys: ['R'], desc: '答错后「再试一次」' },
      { keys: ['Space'], desc: '排序题：抓取 / 放下当前行，配合 ↑ ↓ 调序' },
    ],
  },
  {
    title: '示例与编程练习',
    rows: [
      { keys: ['↑', '↓'], desc: '在示例代码行间逐行移动并查看右侧解读' },
      { keys: ['E'], desc: '进入代码编辑器（或切换「改代码试跑」沙盒）' },
      { keys: ['R'], desc: '直接运行代码 / 运行测试（编辑器内用 Ctrl+Enter）' },
      { keys: ['H'], desc: '编程题：依次展开下一条提示' },
      { keys: ['V'], desc: '编程题：展开 / 收起参考答案' },
    ],
  },
]

export function KeyboardHelpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)
  const prevFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (open) {
      prevFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      closeBtnRef.current?.focus()
    } else if (prevFocusRef.current) {
      prevFocusRef.current.focus({ preventScroll: true })
      prevFocusRef.current = null
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === '?') {
        event.preventDefault()
        event.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="kbd-modal-backdrop"
      data-kbd-modal="open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kbd-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="kbd-modal">
        <div className="kbd-modal__head">
          <div>
            <h2 id="kbd-modal-title" className="kbd-modal__title">
              纯键盘操作指南
            </h2>
            <p className="kbd-modal__sub">
              单键优先，输入或写代码时自动避让；随时按 <kbd className="kbd-cap">Esc</kbd> 退出编辑回到导航。
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn btn--secondary btn--small"
            onClick={onClose}
          >
            关闭 <kbd className="kbd-cap">Esc</kbd>
          </button>
        </div>

        <div className="kbd-modal__grid">
          {GROUPS.map((group) => (
            <section className="kbd-modal__group" key={group.title}>
              <h3 className="kbd-modal__group-title">{group.title}</h3>
              <ul className="kbd-modal__list">
                {group.rows.map((row) => (
                  <li className="kbd-modal__row" key={row.desc}>
                    <span className="kbd-modal__keys">
                      {row.keys.map((key) => (
                        <kbd className="kbd-cap" key={key}>
                          {key}
                        </kbd>
                      ))}
                    </span>
                    <span className="kbd-modal__desc">{row.desc}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
