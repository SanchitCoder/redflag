import { SAMPLES } from '../../server/demo'

type Props = {
  selected: string
  disabled: boolean
  onPick: (message: string) => void
}

export function SampleChips({ selected, disabled, onPick }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Try a sample message">
      <span className="eyebrow mr-1">Try a sample</span>
      {SAMPLES.map((sample) => {
        const active = selected === sample.message
        return (
          <button
            key={sample.id}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onPick(sample.message)}
            className="min-h-9 rounded-full border border-line px-3.5 text-sm transition duration-150 hover:border-line-strong hover:bg-fg/5 active:scale-95 disabled:opacity-50 aria-pressed:border-signal aria-pressed:bg-signal/10"
          >
            {sample.chip}
          </button>
        )
      })}
    </div>
  )
}
