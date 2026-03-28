import { NavLink } from 'react-router-dom'
import { ConnectionStatus } from './ConnectionStatus'
import { ThemeToggle } from './ThemeToggle'
import type { HubStatus } from '../context/HubContext'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3.5 py-2 text-sm font-semibold tracking-wide transition ${
    isActive
      ? 'bg-gradient-to-r from-[var(--bb-accent)] to-[color-mix(in_srgb,var(--bb-accent)_72%,white)] text-white shadow-[0_16px_34px_-22px_rgba(13,148,136,0.95)]'
      : 'text-[var(--bb-text-secondary)] hover:bg-[var(--bb-surface-elevated)] hover:text-[var(--bb-text)]'
  }`

export function NavBar({ hubStatus }: { hubStatus: HubStatus }) {
  return (
    <div className="sticky top-0 z-30">
      <div
        className="h-1 bg-gradient-to-r from-[var(--bb-accent)] via-[var(--bb-gold)] to-[var(--bb-accent)]"
        aria-hidden
      />
      <header className="border-b border-[var(--bb-header-border)] bg-[var(--bb-header-bg)] shadow-[var(--bb-shadow)] backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <NavLink to="/" className="group flex items-center gap-3 text-left" end>
            <span className="relative flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--bb-accent)] via-[color-mix(in_srgb,var(--bb-accent)_75%,white)] to-[var(--bb-gold)] text-sm font-bold tracking-tight text-white shadow-[0_20px_36px_-24px_rgba(13,148,136,0.95)] ring-1 ring-white/60">
              BB
            </span>
            <div>
              <div className="text-base font-bold tracking-tight text-[var(--bb-text)] group-hover:text-[var(--bb-accent)]">
                BlockBeat
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--bb-gold)]">
                Securities
              </div>
            </div>
          </NavLink>

          <nav className="flex flex-wrap items-center gap-1 rounded-full border border-[var(--bb-border-subtle)] bg-[var(--bb-surface)]/75 p-1.5 shadow-[0_8px_24px_-22px_rgba(15,23,42,0.75)] backdrop-blur">
            <NavLink to="/" className={linkClass} end>
              Pulse
            </NavLink>
            <NavLink to="/market" className={linkClass}>
              Market
            </NavLink>
            <NavLink to="/alerts" className={linkClass}>
              Alerts
            </NavLink>
            <div className="ml-1 flex items-center gap-1.5 border-l border-[var(--bb-border)] pl-2 sm:ml-2 sm:pl-3">
              <ThemeToggle />
              <ConnectionStatus status={hubStatus} />
            </div>
          </nav>
        </div>
      </header>
    </div>
  )
}
