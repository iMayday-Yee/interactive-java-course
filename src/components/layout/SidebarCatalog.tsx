import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { course } from '../../content'
import { chapterStyle } from '../../lib/chapterColors'
import { courseStats, useProgress } from '../../state/ProgressProvider'

type SidebarCatalogProps = {
  open: boolean
  onToggle: () => void
  onCloseMobile: () => void
}

export function SidebarCatalog({ open, onToggle, onCloseMobile }: SidebarCatalogProps) {
  const { lessonId } = useParams<{ lessonId?: string }>()
  const { progress } = useProgress()
  const stats = courseStats(progress, course.chapters)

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

  const toggleChapter = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <>
      {!open ? (
        <button
          type="button"
          className="sidebar-edge-trigger"
          onClick={onToggle}
          aria-label="展开课程目录"
          title="展开课程目录"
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
      >
        <div className="course-sidebar__summary">
          <div className="course-sidebar__summary-head">
            <span className="course-sidebar__kicker">目录 · {stats.percent}%</span>
            <button
              type="button"
              className="course-sidebar__fold"
              onClick={onToggle}
              aria-label="收起目录"
              title="收起目录"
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

        <nav className="course-sidebar__nav">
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
                  aria-expanded={isOpen}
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
                            onClick={onCloseMobile}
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
