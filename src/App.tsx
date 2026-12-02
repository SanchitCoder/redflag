import { useCallback, useEffect, useRef, useState } from 'react'
import { INPUT_MAX_CHARS, INPUT_MIN_CHARS } from '../server/constants'
import type { AnalyzeResponse } from '../server/schema'
import { Analyzer } from './components/Analyzer'
import { DemoBanner } from './components/DemoBanner'
import { ErrorNotice } from './components/ErrorNotice'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { HistoryDrawer } from './components/HistoryDrawer'
import { HowItWorks } from './components/HowItWorks'
import { LoadingState } from './components/LoadingState'
import { ResultCard } from './components/ResultCard'
import { ApiError, analyze, fetchHealth, type ApiErrorKind } from './lib/api'
import { RISK_STYLES } from './lib/risk'
import { addToHistory, clearHistory, loadHistory, loadTheme, saveTheme } from './lib/storage'

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; result: AnalyzeResponse; message: string; id: number }
  | { status: 'error'; kind: ApiErrorKind; message: string }

// Demo answers are instant; hold the progress line long enough to be seen.
const MIN_LOADING_MS = 800

function inputProblem(message: string): string | null {
  if (message.length < INPUT_MIN_CHARS) return `Paste at least ${INPUT_MIN_CHARS} characters so there is enough to judge.`
  if (message.length > INPUT_MAX_CHARS) return `Keep the message under ${INPUT_MAX_CHARS.toLocaleString('en-IN')} characters.`
  return null
}

export default function App() {
  const [input, setInput] = useState('')
  const [state, setState] = useState<State>({ status: 'idle' })
  const [demo, setDemo] = useState(false)
  const [theme, setTheme] = useState(loadTheme)
  const [history, setHistory] = useState(loadHistory)
  const [historyOpen, setHistoryOpen] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)
  const requestId = useRef(0)

  useEffect(() => {
    let cancelled = false
    let timer: number | undefined
    // In development the API can start a moment after the page, so retry.
    const check = async (attemptsLeft: number) => {
      const health = await fetchHealth()
      if (cancelled) return
      if (health) setDemo(health.mode === 'demo')
      else if (attemptsLeft > 0) timer = window.setTimeout(() => check(attemptsLeft - 1), 1500)
    }
    void check(3)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#12151C' : '#F4F1EA')
    saveTheme(theme)
  }, [theme])

  // Bring the progress line, result or error into view.
  useEffect(() => {
    if (state.status !== 'idle') outputRef.current?.scrollIntoView({ block: 'nearest' })
    if (state.status === 'done') outputRef.current?.scrollIntoView({ block: 'start' })
  }, [state.status])

  const check = useCallback(async () => {
    const message = input.trim()
    const problem = inputProblem(message)
    if (problem) {
      setState({ status: 'error', kind: 'invalid', message: problem })
      textareaRef.current?.focus()
      return
    }

    const id = ++requestId.current
    setState({ status: 'loading' })
    const minimumWait = new Promise((resolve) => window.setTimeout(resolve, MIN_LOADING_MS))
    try {
      const [result] = await Promise.all([analyze(message), minimumWait])
      if (id !== requestId.current) return
      setState({ status: 'done', result, message, id })
      setDemo(result.demo)
      setHistory((current) => addToHistory(current, message, result))
    } catch (error) {
      if (id !== requestId.current) return
      setState({
        status: 'error',
        kind: error instanceof ApiError ? error.kind : 'server',
        message: error instanceof ApiError ? error.message : 'Please try again.',
      })
    }
  }, [input])

  const editInput = (value: string) => {
    setInput(value)
    // A result or error describes the old text, so drop it once the text changes.
    if (state.status !== 'idle') setState({ status: 'idle' })
  }

  const reset = () => {
    editInput('')
    textareaRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }

  const announcement =
    state.status === 'loading'
      ? 'Checking the message.'
      : state.status === 'done'
        ? `Result: ${RISK_STYLES[state.result.risk_level].word}, score ${state.result.risk_score} out of 100. ${state.result.verdict}.`
        : ''

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
        onOpenHistory={() => setHistoryOpen(true)}
      />
      {demo && <DemoBanner />}

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-5 sm:px-6 sm:pt-8 lg:pt-14">
          <div className="grid gap-5 sm:gap-8 lg:grid-cols-[5fr_7fr] lg:gap-12">
            <Hero />
            <Analyzer
              value={input}
              busy={state.status === 'loading'}
              textareaRef={textareaRef}
              onChange={editInput}
              onSample={(message) => {
                editInput(message)
                textareaRef.current?.focus({ preventScroll: true })
              }}
              onSubmit={check}
            />
          </div>

          {/* A short announcement, so the animated card is not read out piece by piece. */}
          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>

          <div ref={outputRef} className="scroll-mt-4">
            {state.status !== 'idle' && (
              <div className="mt-8">
                {state.status === 'loading' && <LoadingState />}
                {state.status === 'error' && <ErrorNotice kind={state.kind} message={state.message} onRetry={check} />}
                {state.status === 'done' && (
                  <ResultCard key={state.id} result={state.result} message={state.message} onReset={reset} />
                )}
              </div>
            )}
          </div>
        </div>
        <HowItWorks />
      </main>

      <Footer />
      <HistoryDrawer
        open={historyOpen}
        entries={history}
        onClose={() => setHistoryOpen(false)}
        onClear={() => {
          clearHistory()
          setHistory([])
        }}
      />
    </div>
  )
}
