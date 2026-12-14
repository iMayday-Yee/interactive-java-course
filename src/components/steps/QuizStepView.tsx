import { useCallback, useEffect, useRef, useState } from 'react'
import type { QuizStep } from '../../types/content'
import { isModalOpen, isTypingTarget } from '../../lib/keyboard'
import { useProgress } from '../../state/ProgressProvider'
import { RichText } from '../ui/RichText'

type QuizChildProps = {
  stepId: string
  onComplete: () => void
  onAdvance?: () => void
  previouslyCorrect: boolean
}

function Feedback({
  correct,
  explanation,
  canAdvance,
}: {
  correct: boolean
  explanation: string
  canAdvance?: boolean
}) {
  return (
    <div
      className={`quiz__feedback ${correct ? 'quiz__feedback--correct' : 'quiz__feedback--wrong'}`}
      aria-live="polite"
    >
      <strong>
        {correct ? '答对了。' : '还不对。'}
        {correct && canAdvance ? (
          <span className="quiz__feedback-hint">
            按 <kbd className="kbd-cap">Enter</kbd> 或 <kbd className="kbd-cap">→</kbd> 进入下一步
          </span>
        ) : null}
      </strong>
      <RichText text={explanation} />
    </div>
  )
}

function ChoiceQuiz({
  content,
  stepId,
  onComplete,
  onAdvance,
  previouslyCorrect,
}: QuizChildProps & { content: Extract<QuizStep['content'], { kind: 'choice' }> }) {
  const { setQuizResult } = useProgress()
  const [selected, setSelected] = useState<number | null>(previouslyCorrect ? content.answerIndex : null)
  const [submitted, setSubmitted] = useState(previouslyCorrect)
  const correct = submitted && selected === content.answerIndex

  const submit = useCallback(() => {
    if (selected === null) return
    const isCorrect = selected === content.answerIndex
    setSubmitted(true)
    setQuizResult(stepId, isCorrect)
    if (isCorrect) onComplete()
  }, [content.answerIndex, onComplete, selected, setQuizResult, stepId])

  const retry = useCallback(() => {
    setSubmitted(false)
    setSelected(null)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (isModalOpen() || isTypingTarget(event.target)) return
      if (event.target instanceof HTMLElement && event.target.closest('.course-sidebar')) return

      const key = event.key.toLowerCase()
      if (!submitted) {
        const num = Number(key)
        if (num >= 1 && num <= content.options.length) {
          event.preventDefault()
          setSelected(num - 1)
          return
        }
        const letterIdx = key.length === 1 ? key.charCodeAt(0) - 97 : -1
        if (letterIdx >= 0 && letterIdx < content.options.length) {
          event.preventDefault()
          setSelected(letterIdx)
          return
        }
        if (event.key === 'Enter' && selected !== null) {
          event.preventDefault()
          submit()
        }
      } else {
        if (correct && event.key === 'Enter' && onAdvance) {
          event.preventDefault()
          onAdvance()
        } else if (!correct && (key === 'r' || event.key === 'Enter')) {
          event.preventDefault()
          retry()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [content.options.length, correct, onAdvance, retry, selected, submit, submitted])

  return (
    <div>
      <ul className="quiz__options">
        {content.options.map((option, index) => {
          let modifier = ''
          if (submitted) {
            if (index === content.answerIndex) modifier = ' quiz-option--correct'
            else if (index === selected) modifier = ' quiz-option--wrong'
          } else if (index === selected) {
            modifier = ' quiz-option--selected'
          }
          return (
            <li key={index}>
              <button
                type="button"
                className={`quiz-option${modifier}`}
                onClick={() => {
                  if (!submitted) setSelected(index)
                }}
                aria-pressed={selected === index}
                disabled={submitted}
              >
                <span className="quiz-option__key">{String.fromCharCode(65 + index)}</span>
                <span>{option}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <div className="quiz__actions">
        {!submitted ? (
          <button type="button" className="btn btn--primary" onClick={submit} disabled={selected === null}>
            提交答案 <kbd className="kbd-cap kbd-cap--on-primary">Enter</kbd>
          </button>
        ) : null}
        {submitted && !correct ? (
          <button type="button" className="btn btn--secondary" onClick={retry}>
            再试一次 <kbd className="kbd-cap">R</kbd>
          </button>
        ) : null}
        {submitted && correct ? <span className="quiz__status">本题已完成</span> : null}
        {!submitted ? (
          <span className="quiz__kbd-tip">
            按 <kbd className="kbd-cap">1</kbd>–<kbd className="kbd-cap">{content.options.length}</kbd> 或{' '}
            <kbd className="kbd-cap">A</kbd>–<kbd className="kbd-cap">{String.fromCharCode(64 + content.options.length)}</kbd> 选答案
          </span>
        ) : null}
      </div>
      {submitted ? <Feedback correct={correct} explanation={content.explanation} canAdvance={Boolean(onAdvance)} /> : null}
    </div>
  )
}

function JudgeQuiz({
  content,
  stepId,
  onComplete,
  onAdvance,
  previouslyCorrect,
}: QuizChildProps & { content: Extract<QuizStep['content'], { kind: 'judge' }> }) {
  const { setQuizResult } = useProgress()
  const [selected, setSelected] = useState<boolean | null>(previouslyCorrect ? content.answer : null)
  const [submitted, setSubmitted] = useState(previouslyCorrect)
  const correct = submitted && selected === content.answer

  const submit = useCallback(
    (value: boolean) => {
      setSelected(value)
      const isCorrect = value === content.answer
      setSubmitted(true)
      setQuizResult(stepId, isCorrect)
      if (isCorrect) onComplete()
    },
    [content.answer, onComplete, setQuizResult, stepId],
  )

  const retry = useCallback(() => {
    setSubmitted(false)
    setSelected(null)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (isModalOpen() || isTypingTarget(event.target)) return
      if (event.target instanceof HTMLElement && event.target.closest('.course-sidebar')) return

      const key = event.key.toLowerCase()
      if (!submitted) {
        if (key === '1' || key === 't' || key === 'y') {
          event.preventDefault()
          submit(true)
        } else if (key === '2' || key === 'f' || key === 'n') {
          event.preventDefault()
          submit(false)
        }
      } else if (correct && event.key === 'Enter' && onAdvance) {
        event.preventDefault()
        onAdvance()
      } else if (!correct && (key === 'r' || event.key === 'Enter')) {
        event.preventDefault()
        retry()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [correct, onAdvance, retry, submit, submitted])

  return (
    <div>
      <div className="step-copy">
        <RichText text={content.statement} />
      </div>
      <div className="quiz__actions">
        <button
          type="button"
          className={`quiz-option${submitted && content.answer === true ? ' quiz-option--correct' : ''}${
            submitted && selected === true && content.answer === false ? ' quiz-option--wrong' : ''
          }`}
          onClick={() => submit(true)}
          disabled={submitted}
        >
          <span className="quiz-option__key">1</span>
          <span>正确</span>
        </button>
        <button
          type="button"
          className={`quiz-option${submitted && content.answer === false ? ' quiz-option--correct' : ''}${
            submitted && selected === false && content.answer === true ? ' quiz-option--wrong' : ''
          }`}
          onClick={() => submit(false)}
          disabled={submitted}
        >
          <span className="quiz-option__key">2</span>
          <span>错误</span>
        </button>
      </div>
      {submitted && !correct ? (
        <button type="button" className="btn btn--secondary" onClick={retry}>
          再试一次 <kbd className="kbd-cap">R</kbd>
        </button>
      ) : null}
      {submitted && correct ? <span className="quiz__status">本题已完成</span> : null}
      {submitted ? <Feedback correct={correct} explanation={content.explanation} canAdvance={Boolean(onAdvance)} /> : null}
    </div>
  )
}

function FillQuiz({
  content,
  stepId,
  onComplete,
  onAdvance,
  previouslyCorrect,
}: QuizChildProps & { content: Extract<QuizStep['content'], { kind: 'fill' }> }) {
  const { setQuizResult } = useProgress()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [value, setValue] = useState(previouslyCorrect ? content.answers[0] : '')
  const [submitted, setSubmitted] = useState(previouslyCorrect)
  const correct = submitted && content.answers.some((answer) => answer.trim() === value.trim())

  useEffect(() => {
    if (!previouslyCorrect) {
      inputRef.current?.focus()
    }
  }, [previouslyCorrect, stepId])

  const submit = useCallback(() => {
    if (!value.trim()) return
    const isCorrect = content.answers.some((answer) => answer.trim() === value.trim())
    setSubmitted(true)
    setQuizResult(stepId, isCorrect)
    if (isCorrect) onComplete()
    inputRef.current?.blur()
  }, [content.answers, onComplete, setQuizResult, stepId, value])

  const retry = useCallback(() => {
    setSubmitted(false)
    setValue('')
    window.setTimeout(() => inputRef.current?.focus(), 0)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (isModalOpen() || isTypingTarget(event.target)) return
      if (event.target instanceof HTMLElement && event.target.closest('.course-sidebar')) return

      const key = event.key.toLowerCase()
      if (!submitted && (key === 'e' || key === 'i')) {
        event.preventDefault()
        inputRef.current?.focus()
        return
      }
      if (submitted && correct && event.key === 'Enter' && onAdvance) {
        event.preventDefault()
        onAdvance()
      } else if (submitted && !correct && (key === 'r' || event.key === 'Enter')) {
        event.preventDefault()
        retry()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [correct, onAdvance, retry, submitted])

  return (
    <div>
      <div className="quiz-fill">
        {content.before ? <span>{content.before}</span> : null}
        <input
          ref={inputRef}
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            if (submitted) setSubmitted(false)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              submit()
            }
          }}
          placeholder={content.placeholder}
          aria-label="填空答案"
          disabled={submitted}
        />
        {content.after ? <span>{content.after}</span> : null}
      </div>
      <div className="quiz__actions">
        {!submitted ? (
          <button type="button" className="btn btn--primary" onClick={submit} disabled={!value.trim()}>
            提交答案 <kbd className="kbd-cap kbd-cap--on-primary">Enter</kbd>
          </button>
        ) : null}
        {submitted && !correct ? (
          <button type="button" className="btn btn--secondary" onClick={retry}>
            再试一次 <kbd className="kbd-cap">R</kbd>
          </button>
        ) : null}
        {submitted && correct ? <span className="quiz__status">本题已完成</span> : null}
        {!submitted ? (
          <span className="quiz__kbd-tip">
            输入后按 <kbd className="kbd-cap">Enter</kbd> 提交，按 <kbd className="kbd-cap">Esc</kbd> 切回导航
          </span>
        ) : null}
      </div>
      {submitted ? <Feedback correct={correct} explanation={content.explanation} canAdvance={Boolean(onAdvance)} /> : null}
    </div>
  )
}

function shuffledIndices(length: number): number[] {
  const indices = Array.from({ length }, (_, index) => index)
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[indices[i], indices[j]] = [indices[j], indices[i]]
  }
  if (indices.length > 1 && indices.every((value, index) => value === index)) {
    ;[indices[0], indices[1]] = [indices[1], indices[0]]
  }
  return indices
}

function OrderQuiz({
  content,
  stepId,
  onComplete,
  onAdvance,
  previouslyCorrect,
}: QuizChildProps & { content: Extract<QuizStep['content'], { kind: 'order' }> }) {
  const { setQuizResult } = useProgress()
  const listRef = useRef<HTMLOListElement | null>(null)
  const correctOrder = content.lines.map((_, index) => index)
  const [order, setOrder] = useState<number[]>(() =>
    previouslyCorrect ? [...correctOrder] : shuffledIndices(content.lines.length),
  )
  const [submitted, setSubmitted] = useState(previouslyCorrect)
  const [dragging, setDragging] = useState<number | null>(null)
  const [grabbedPos, setGrabbedPos] = useState<number | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const correct = submitted && order.every((value, index) => value === index)

  const focusPosition = (pos: number) => {
    window.setTimeout(() => {
      const items = listRef.current?.querySelectorAll<HTMLLIElement>('.quiz-order__item')
      items?.[pos]?.focus()
    }, 0)
  }

  const move = useCallback((from: number, to: number) => {
    if (to < 0 || to >= order.length || from === to) return
    setOrder((current) => {
      const next = [...current]
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      return next
    })
    setAnnouncement(`已移至第 ${to + 1} 行`)
  }, [order.length])

  const submit = useCallback(() => {
    const isCorrect = order.every((value, index) => value === index)
    setGrabbedPos(null)
    setSubmitted(true)
    setQuizResult(stepId, isCorrect)
    if (isCorrect) onComplete()
  }, [onComplete, order, setQuizResult, stepId])

  const retry = useCallback(() => {
    setSubmitted(false)
    setGrabbedPos(null)
    setOrder(shuffledIndices(content.lines.length))
  }, [content.lines.length])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (isModalOpen() || isTypingTarget(event.target)) return
      if (event.target instanceof HTMLElement && event.target.closest('.course-sidebar')) return

      if (submitted) {
        if (correct && event.key === 'Enter' && onAdvance) {
          event.preventDefault()
          onAdvance()
        } else if (!correct && (event.key.toLowerCase() === 'r' || event.key === 'Enter')) {
          event.preventDefault()
          retry()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [correct, onAdvance, retry, submitted])

  return (
    <div>
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>
      {!submitted ? (
        <p className="quiz__kbd-tip quiz__kbd-tip--block">
          键盘排序：<kbd className="kbd-cap">↑</kbd><kbd className="kbd-cap">↓</kbd> 选行，按{' '}
          <kbd className="kbd-cap">Space</kbd> 抓取后用 <kbd className="kbd-cap">↑</kbd><kbd className="kbd-cap">↓</kbd> 移动（或{' '}
          <kbd className="kbd-cap">Shift+↑/↓</kbd>），排好后按 <kbd className="kbd-cap">Enter</kbd> 提交。
        </p>
      ) : null}
      <ol ref={listRef} className="quiz-order">
        {order.map((lineIndex, position) => {
          const isGrabbed = grabbedPos === position
          return (
            <li
              className={`quiz-order__item${dragging === position ? ' quiz-order__item--dragging' : ''}${
                isGrabbed ? ' quiz-order__item--grabbed' : ''
              }`}
              key={lineIndex}
              tabIndex={submitted ? -1 : 0}
              aria-label={`第 ${position + 1} 行：${content.lines[lineIndex]}${isGrabbed ? '（已抓取）' : ''}`}
              draggable={!submitted}
              onDragStart={() => setDragging(position)}
              onDragEnd={() => setDragging(null)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (dragging !== null) move(dragging, position)
                setDragging(null)
              }}
              onKeyDown={(event) => {
                if (submitted) return
                if (event.key === ' ') {
                  event.preventDefault()
                  event.stopPropagation()
                  if (grabbedPos === position) {
                    setGrabbedPos(null)
                    setAnnouncement(`已放在第 ${position + 1} 行`)
                  } else {
                    setGrabbedPos(position)
                    setAnnouncement(`已抓取第 ${position + 1} 行，按上下方向键移动，再按空格放下`)
                  }
                  return
                }
                if (event.key === 'Escape' && grabbedPos !== null) {
                  event.preventDefault()
                  event.stopPropagation()
                  setGrabbedPos(null)
                  setAnnouncement('已取消抓取')
                  return
                }
                if (event.key === 'ArrowUp') {
                  event.preventDefault()
                  event.stopPropagation()
                  if (grabbedPos === position || event.shiftKey) {
                    const nextPos = Math.max(position - 1, 0)
                    move(position, nextPos)
                    if (grabbedPos === position) setGrabbedPos(nextPos)
                    focusPosition(nextPos)
                  } else {
                    focusPosition(Math.max(position - 1, 0))
                  }
                  return
                }
                if (event.key === 'ArrowDown') {
                  event.preventDefault()
                  event.stopPropagation()
                  if (grabbedPos === position || event.shiftKey) {
                    const nextPos = Math.min(position + 1, order.length - 1)
                    move(position, nextPos)
                    if (grabbedPos === position) setGrabbedPos(nextPos)
                    focusPosition(nextPos)
                  } else {
                    focusPosition(Math.min(position + 1, order.length - 1))
                  }
                  return
                }
                if (event.key === 'Enter' && grabbedPos === null) {
                  event.preventDefault()
                  submit()
                }
              }}
            >
              <span className="quiz-order__handle" aria-hidden="true">
                {isGrabbed ? '↕' : '⠿'}
              </span>
              <span className="quiz-order__code">{content.lines[lineIndex]}</span>
              <span className="quiz-order__moves">
                <button
                  type="button"
                  className="icon-btn"
                  tabIndex={-1}
                  onClick={() => move(position, position - 1)}
                  disabled={submitted || position === 0}
                  aria-label={`将第 ${position + 1} 行上移`}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  tabIndex={-1}
                  onClick={() => move(position, position + 1)}
                  disabled={submitted || position === order.length - 1}
                  aria-label={`将第 ${position + 1} 行下移`}
                >
                  ↓
                </button>
              </span>
            </li>
          )
        })}
      </ol>
      <div className="quiz__actions">
        {!submitted ? (
          <>
            <button type="button" className="btn btn--primary" onClick={submit}>
              提交顺序 <kbd className="kbd-cap kbd-cap--on-primary">Enter</kbd>
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setOrder(shuffledIndices(content.lines.length))}
            >
              重新打乱
            </button>
          </>
        ) : null}
        {submitted && !correct ? (
          <button type="button" className="btn btn--secondary" onClick={retry}>
            再试一次 <kbd className="kbd-cap">R</kbd>
          </button>
        ) : null}
        {submitted && correct ? <span className="quiz__status">本题已完成</span> : null}
      </div>
      {submitted ? <Feedback correct={correct} explanation={content.explanation} canAdvance={Boolean(onAdvance)} /> : null}
    </div>
  )
}

export function QuizStepView({
  step,
  onComplete,
  onAdvance,
}: {
  step: QuizStep
  onComplete: () => void
  onAdvance?: () => void
}) {
  const { progress } = useProgress()
  const previouslyCorrect = progress.quizResults[step.id] === true
  const content = step.content
  const shared = { stepId: step.id, onComplete, onAdvance, previouslyCorrect }

  return (
    <div className="quiz">
      {content.kind !== 'judge' ? (
        <div className="quiz__question">
          <RichText text={content.question} />
        </div>
      ) : null}
      {content.kind === 'choice' ? <ChoiceQuiz content={content} {...shared} /> : null}
      {content.kind === 'judge' ? <JudgeQuiz content={content} {...shared} /> : null}
      {content.kind === 'fill' ? <FillQuiz content={content} {...shared} /> : null}
      {content.kind === 'order' ? <OrderQuiz content={content} {...shared} /> : null}
    </div>
  )
}
