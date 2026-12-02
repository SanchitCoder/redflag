import { Info } from 'lucide-react'

export function DemoBanner() {
  return (
    <div role="status" className="border-b border-line bg-panel">
      <p className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 text-sm sm:px-6">
        <Info size={16} className="shrink-0 text-risk-medium" aria-hidden="true" />
        Demo mode — add a Groq API key to analyse real messages.
      </p>
    </div>
  )
}
