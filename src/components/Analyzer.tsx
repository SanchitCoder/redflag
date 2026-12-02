import { Search } from 'lucide-react'
import { useId, type FormEvent, type KeyboardEvent, type RefObject } from 'react'
import { INPUT_MAX_CHARS } from '../../server/constants'
import { SampleChips } from './SampleChips'

type Props = {
  value: string
  busy: boolean
  textareaRef: RefObject<HTMLTextAreaElement | null>
  onChange: (value: string) => void
  onSample: (message: string) => void
  onSubmit: () => void
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent)

export function Analyzer({ value, busy, textareaRef, onChange, onSample, onSubmit }: Props) {
  const id = useId()
  const length = value.length
  const tooLong = value.trim().length > INPUT_MAX_CHARS

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!busy) onSubmit()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) submit(event)
  }

  return (
    <form onSubmit={submit} noValidate className="card p-4 sm:p-5">
      <label htmlFor={id} className="font-heading text-lg font-bold">
        Suspicious message
      </label>
      <textarea
        id={id}
        ref={textareaRef}
        value={value}
        readOnly={busy}
        autoFocus
        rows={6}
        spellCheck={false}
        placeholder="Paste the full message here, including any links or phone numbers…"
        aria-describedby={`${id}-count ${id}-hint`}
        aria-invalid={tooLong}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        className="mt-3 block w-full resize-y rounded-xl border border-line-strong bg-bg p-3.5 text-base leading-relaxed placeholder:text-muted focus-visible:border-transparent focus-visible:outline-offset-0 focus-visible:outline-fg/70"
      />
      <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted">
        <span id={`${id}-hint`}>
          <span className="max-sm:hidden">
            Press <kbd className="rounded border border-line px-1.5 py-0.5 font-mono">{isMac ? '⌘' : 'Ctrl'} + Enter</kbd> to
            check
          </span>
        </span>
        <span id={`${id}-count`} className={`font-mono ${tooLong ? 'font-bold text-signal' : ''}`}>
          {length.toLocaleString('en-IN')} / {INPUT_MAX_CHARS.toLocaleString('en-IN')}
          {tooLong && ' · too long'}
        </span>
      </div>
      <div className="mt-4">
        <SampleChips selected={value} disabled={busy} onPick={onSample} />
      </div>
      <div className="mt-4 flex flex-col-reverse gap-3 border-t border-line pt-4 sm:mt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">Remove OTPs, card numbers and other private details before pasting.</p>
        <button type="submit" className="btn-primary shrink-0 px-6" disabled={busy || value.trim().length === 0}>
          <Search size={18} aria-hidden="true" />
          {busy ? 'Checking…' : 'Check message'}
        </button>
      </div>
    </form>
  )
}
