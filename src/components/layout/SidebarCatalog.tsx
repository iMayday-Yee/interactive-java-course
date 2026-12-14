import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { course } from '../../content'
import { chapterStyle } from '../../lib/chapterColors'
import { getFocusableItems } from '../../lib/keyboard'
import { courseStats, useProgress } from '../../state/ProgressProvider'

type SidebarCatalogProps = {
  open: boolean
  focusSeq: number
  onToggle: () => void
  onCloseMobile: () => void
}

const SIDEBAR_ITEM_SELECTOR = 'button.sidebar-chapter__head, a.sidebar-lesson'

export function SidebarCatalog({ open, focusSeq, onToggle, onCloseMobile }: SidebarCatalogProps) {
  const { lessonId } = useParams<{ lessonId?: string }>()
  const { progress } = useProgress()
  const stats = courseStats(progress, course.chapters)
  const navRef = useRef<HTMLElement | null>(null)

  const activeChapterId =
    course.chapters.find((ch) => ch.lessons.some((l) => l.id === lessonId))?.id ??
    course.chapters[0]?.id

  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    activeChapterId ? { [activeChapterId]: true } : {},
  )

  useEffect(() => {
    if (activeChapterId) {
      setExpanded((prev) => (prev[activeChapterId] ? prev : { ...prev, [activeChapterId]: true }))
    }
  }, [activeChapterId])

  useEffect(() => {
    if (!open || focusSeq === 0) return
    const timer = window.setTimeout(() => {
      const nav = navRef.current
      if (!nav) return
      const target =
        nav.querySelector<HTMLElement>('.sidebar-lesson--current') ??
        nav.querySelector<HTMLElement>('.sidebar-chapter--active .sidebar-chapter__head') ??
        nav.querySelector<HTMLElement>(SIDEBAR_ITEM_SELECTOR)
      target?.focus()
      target?.scrollIntoView({ block: 'nearest' })
    }, 30)
    return () => window.clearTimeout(timer)
  }, [open, focusSeq])

  const toggleChapter = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const handleNavKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    const nav = navRef.current
    if (!nav) return

    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onCloseMobile()
      document.getElementById('main')?.focus({ preventScroll: true })
      return
    }

    const items = getFocusableItems(nav, SIDEBAR_ITEM_SELECTOR)
    const activeEl = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const currentIndex = activeEl ? items.indexOf(activeEl) : -1
    if (currentIndex < 0) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      event.stopPropagation()
      const next = items[Math.min(currentIndex + 1, items.length - 1)]
      next?.focus()
      next?.scrollIntoView({ block: 'nearest' })
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      event.stopPropagation()
      const prev = items[Math.max(currentIndex - 1, 0)]
      prev?.focus()
      prev?.scrollIntoView({ block: 'nearest' })
      return
    }

    if (event.key === 'Home') {
      event.preventDefault()
      event.stopPropagation()
      items[0]?.focus()
      items[0]?.scrollIntoView({ block: 'nearest' })
      return
    }

    if (event.key === 'End') {
      event.preventDefault()
      event.stopPropagation()
      const last = items[items.length - 1]
      last?.focus()
      last?.scrollIntoView({ block: 'nearest' })
      return
    }

    if (event.key === 'ArrowRight') {
      const chapterId = activeEl?.dataset.chapterId
      if (chapterId) {
        event.preventDefault()
        event.stopPropagation()
        if (!expanded[chapterId]) {
          setExpanded((prev) => ({ ...prev, [chapterId]: true }))
        } else {
          const next = items[currentIndex + 1]
          if (next?.classList.contains('sidebar-lesson')) {
            next.focus()
            next.scrollIntoView({ block: 'nearest' })
          }
        }
      }
      return
    }

    if (event.key === 'ArrowLeft') {
      const chapterId = activeEl?.dataset.chapterId
      if (chapterId && expanded[chapterId]) {
        event.preventDefault()
        event.stopPropagation()
        setExpanded((prev) => ({ ...prev, [chapterId]: false }))
        return
      }
      const parentChapterId = activeEl?.dataset.parentChapter
      if (parentChapterId) {
        event.preventDefault()
        event.stopPropagation()
        const parentBtn = nav.querySelector<HTMLElement>(
          `button.sidebar-chapter__head[data-chapter-id="${parentChapterId}"]`,
        )
        parentBtn?.focus()
        parentBtn?.scrollIntoView({ block: 'nearest' })
      }
    }
  }

  return (
    <>
      {!open ? (
        <button
          type="button"
          className="sidebar-edge-trigger"
          onClick={onToggle}
          aria-label="展开课程目录 (快捷键 M)"
          title="展开课程目录 (M)"
        >
          <span className="sidebar-edge-trigger__text">目录</span>
          <span className="sidebar-edge-trigger__pct">{stats.percent}%</span>
          <span className="sidebar-edge-trigger__arrow" aria-hidden="true">›</span>
        </button>
      ) : null}
      {open ? <div className="sidebar-backdrop" onClick={onCloseMobile} aria-hidden="true" /> : null}
      <aside
        className={`course-sidebar${open ? ' course-sidebar--open' : ' course-sidebar--collapsed'}`}
        aria-label="课程目录与进度"
        aria-hidden={!open}
      >
        <div className="course-sidebar__summary">
          <div className="course-sidebar__summary-head">
            <span className="course-sidebar__kicker">
              目录 · {stats.percent}% <kbd className="kbd-cap kbd-cap--tiny">M</kbd>
            </span>
            <button
              type="button"
              className="course-sidebar__fold"
              onClick={onToggle}
              aria-label="收起目录 (快捷键 M)"
              title="收起目录 (M)"
              tabIndex={open ? 0 : -1}
            >
              «
            </button>
          </div>
          <div className="course-sidebar__bar">
            <span style={{ width: `${stats.percent}%` }} />
          </div>
          <div className="course-sidebar__meta">
            {stats.completedLessons}/{stats.lessonCount} 课 · {stats.completedSteps}/{stats.totalSteps} 步
          </div>
        </div>

        <nav ref={navRef} className="course-sidebar__nav" onKeyDown={handleNavKeyDown}>
          {course.chapters.map((chapter) => {
            const isOpen = !!expanded[chapter.id]
            const doneLessons = chapter.lessons.filter((lesson) => {
              const done = (progress.completedSteps[lesson.id] ?? []).length
              return lesson.steps.length > 0 && done >= lesson.steps.length
            }).length
            const totalLessons = chapter.lessons.length
            const hasActive = chapter.lessons.some((l) => l.id === lessonId)

            return (
              <div
                key={chapter.id}
                className={`sidebar-chapter${hasActive ? ' sidebar-chapter--active' : ''}`}
                style={chapterStyle(chapter.number)}
              >
                <button
                  type="button"
                  className="sidebar-chapter__head"
                  data-chapter-id={chapter.id}
                  aria-expanded={isOpen}
                  tabIndex={open ? 0 : -1}
                  onClick={() => toggleChapter(chapter.id)}
                >
                  <span className="sidebar-chapter__num">
                    {String(chapter.number).padStart(2, '0')}
                  </span>
                  <span className="sidebar-chapter__title">{chapter.title}</span>
                  <span className="sidebar-chapter__count">
                    {doneLessons}/{totalLessons}
                  </span>
                  <span className="sidebar-chapter__chev" aria-hidden="true">
                    {isOpen ? '▾' : '▸'}
                  </span>
                </button>

                {isOpen ? (
                  <ul className="sidebar-lessons">
                    {chapter.lessons.map((lesson) => {
                      const doneSteps = (progress.completedSteps[lesson.id] ?? []).length
                      const totalSteps = lesson.steps.length
                      const isDone = totalSteps > 0 && doneSteps >= totalSteps
                      const isCurrent = lesson.id === lessonId

                      return (
                        <li key={lesson.id}>
                          <Link
                            to={`/lesson/${lesson.id}`}
                            data-parent-chapter={chapter.id}
                            tabIndex={open ? 0 : -1}
                            onClick={() => {
                              onCloseMobile()
                              window.setTimeout(() => {
                                document.getElementById('main')?.focus({ preventScroll: true })
                              }, 20)
                            }}
                            className={`sidebar-lesson${isCurrent ? ' sidebar-lesson--current' : ''}${isDone ? ' sidebar-lesson--done' : ''}`}
                          >
                            <span className="sidebar-lesson__dot" aria-hidden="true">
                              {isDone ? '✓' : doneSteps > 0 ? '◐' : '○'}
                            </span>
                            <span className="sidebar-lesson__title">{lesson.title}</span>
                            {totalSteps > 0 ? (
                              <span className="sidebar-lesson__steps">
                                {doneSteps}/{totalSteps}
                              </span>
                            ) : null}
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                ) : null}
              </div>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
