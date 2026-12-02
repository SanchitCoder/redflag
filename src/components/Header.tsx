import { History, Moon, Sun } from 'lucide-react'
import type { Theme } from '../lib/storage'
import { Logo } from './Logo'

type Props = {
  theme: Theme
  onToggleTheme: () => void
  onOpenHistory: () => void
}

export function Header({ theme, onToggleTheme, onOpenHistory }: Props) {
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a href="/" className="rounded-md" aria-label="RedFlag home">
          <Logo />
        </a>
        <nav aria-label="Site" className="flex items-center gap-2">
          <a href="#how-it-works" className="btn-ghost max-sm:hidden">
            How it works
          </a>
          <button type="button" className="btn-ghost" onClick={onOpenHistory}>
            <History size={18} aria-hidden="true" />
            <span className="max-[420px]:sr-only">Recent checks</span>
          </button>
          <button
            type="button"
            className="btn-ghost w-11 !px-0"
            onClick={onToggleTheme}
            aria-label={`Switch to ${next} theme`}
            title={`Switch to ${next} theme`}
          >
            {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
        </nav>
      </div>
    </header>
  )
}
