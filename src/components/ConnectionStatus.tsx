import type { HubStatus } from '../context/HubContext'

const labels: Record<HubStatus, string> = {
  connecting: 'Connecting…',
  connected: 'Live',
  reconnecting: 'Reconnecting…',
  disconnected: 'Offline',
}

const wrapperClass: Record<HubStatus, string> = {
  connecting:
    'bg-[var(--bb-pill-connecting-bg)] text-[var(--bb-pill-connecting-text)] ring-[var(--bb-pill-connecting-ring)]',
  connected:
    'bg-[var(--bb-pill-live-bg)] text-[var(--bb-pill-live-text)] ring-[var(--bb-pill-live-ring)]',
  reconnecting:
    'bg-[var(--bb-pill-connecting-bg)] text-[var(--bb-pill-connecting-text)] ring-[var(--bb-pill-connecting-ring)]',
  disconnected:
    'bg-[var(--bb-pill-off-bg)] text-[var(--bb-pill-off-text)] ring-[var(--bb-pill-off-ring)]',
}

const dotClass: Record<HubStatus, string> = {
  connecting: 'bg-amber-500',
  connected: 'animate-pulse bg-[var(--bb-up)]',
  reconnecting: 'bg-amber-500',
  disconnected: 'bg-[var(--bb-muted)]',
}

export function ConnectionStatus({ status }: { status: HubStatus }) {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-md border border-transparent px-2.5 py-1 text-xs font-bold uppercase tracking-wider ring-1 ring-inset ${wrapperClass[status]}`}
      title="Live updates connection"
    >
      <span className={`size-2 shrink-0 rounded-full ${dotClass[status]}`} aria-hidden />
      {labels[status]}
    </div>
  )
}
