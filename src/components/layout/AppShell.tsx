import { useEffect, useState } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { course } from '../../content'
import { useExecution } from '../../execution/ExecutionProvider'
import { escapeEditingFocus, isModalOpen, isTypingTarget } from '../../lib/keyboard'
import { courseStats, useProgress } from '../../state/ProgressProvider'
import { KeyboardHelpModal } from '../ui/KeyboardHelpModal'
import { SidebarCatalog } from './SidebarCatalog'

export function AppShell() {
  const navigate = useNavigate()
  const { progress } = useProgress()
  const stats = courseStats(progress, course.chapters)
  const { mode, javaVersion, springReady, recheck } = useExecution()
  const badgeModifier = mode === 'local' ? 'local' : mode === 'offline' ? 'offline' : 'checking'
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  )
  const [sidebarFocusSeq, setSidebarFocusSeq] = useState(0)
  const [helpOpen, setHelpOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (isModalOpen()) return

      if (event.key === 'Escape') {
        if (escapeEditingFocus()) {
          event.preventDefault()
        }
        return
      }

      if (isTypingTarget(event.target)) return

      if (event.key === '?' || event.key === 'F1') {
        event.preventDefault()
        setHelpOpen((open) => !open)
        return
      }

      const lower = event.key.toLowerCase()
      if (lower === 'm') {
        event.preventDefault()
        setSidebarOpen((open) => {
          const next = !open
          if (next) {
            setSidebarFocusSeq((seq) => seq + 1)
          } else {
            document.getElementById('main')?.focus({ preventScroll: true })
          }
          return next
        })
        return
      }

      if (lower === 'g') {
        event.preventDefault()
        navigate('/')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [navigate])

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <header className="topbar">
        <div className="topbar__inner">
          <Link to="/" className="brand" aria-label="Java 交互课，返回课程目录">
            <span className="brand__mark" aria-hidden="true">
              J
            </span>
            <span className="brand__text">Java 交互课</span>
          </Link>
          <div className="topbar__spacer" />
          <div className="topbar__progress" aria-label={`课程进度：${stats.percent}%`}>
            <span>
              {stats.completedSteps} / {stats.totalSteps}
            </span>
            <div className="progress-track">
              <div className="progress-track__fill" style={{ width: `${stats.percent}%` }} />
            </div>
          </div>
          <span className={`exec-badge exec-badge--${badgeModifier}`}>
            <span className="exec-badge__dot" aria-hidden="true" />
            {mode === 'local'
              ? `JDK ${javaVersion ?? '1.8'}${springReady ? ' · Spring 2.7' : ''}`.trim()
              : mode === 'offline'
                ? '离线模式'
                : '检测中'}
          </span>
          <Link to="/" className="topbar__nav" title="返回首页目录 (快捷键 G)">
            课程目录
          </Link>
          <button
            type="button"
            className="topbar__kbd-btn"
            onClick={() => setHelpOpen(true)}
            aria-label="打开纯键盘快捷键指南"
            title="快捷键指南 (?)"
          >
            <kbd className="kbd-cap">?</kbd>
            <span>键盘指南</span>
          </button>
        </div>
      </header>

      {mode === 'offline' ? (
        <div className="offline-banner" role="status">
          <div className="offline-banner__inner">
            <span>离线模式：未连接到本地执行服务，编码练习不会真正执行。</span>
            <span>
              启动 <code>npm run dev</code> 后刷新，或
            </span>
            <button type="button" className="btn btn--secondary btn--small" onClick={recheck}>
              重新检测
            </button>
          </div>
        </div>
      ) : null}

      <div className={`workspace-body${sidebarOpen ? ' workspace-body--with-sidebar' : ''}`}>
        <SidebarCatalog
          open={sidebarOpen}
          focusSeq={sidebarFocusSeq}
          onToggle={() => {
            setSidebarOpen((open) => {
              const next = !open
              if (next) setSidebarFocusSeq((seq) => seq + 1)
              return next
            })
          }}
          onCloseMobile={() => {
            if (typeof window !== 'undefined' && window.innerWidth < 1024) {
              setSidebarOpen(false)
            }
          }}
        />
        <main id="main" className="page" tabIndex={-1}>
          <Outlet />
        </main>
      </div>

      <KeyboardHelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  )
}
