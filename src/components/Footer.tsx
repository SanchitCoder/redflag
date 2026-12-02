import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <Logo />
        <div className="text-sm text-muted md:text-right">
          <p>RedFlag gives guidance, not a guarantee. When in doubt, verify through official channels.</p>
          <p className="mt-1 font-mono text-xs">Team RedFlag · KIET Group of Institutions · AI101B</p>
        </div>
      </div>
    </footer>
  )
}
