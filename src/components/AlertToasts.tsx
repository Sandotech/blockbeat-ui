import type { PriceAlertTriggeredNotification } from '../types/api'
import { formatUsd } from '../lib/format'

export function AlertToasts({
  items,
  onDismiss,
}: {
  items: PriceAlertTriggeredNotification[]
  onDismiss: (alertId: string) => void
}) {
  if (items.length === 0) return null

  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6"
      aria-live="polite"
    >
      {items.map((a) => (
        <div
          key={`${a.alertId}-${a.triggeredAtUtc}`}
          className="bb-panel pointer-events-auto rounded-xl border border-[var(--bb-toast-border)] p-4 ring-1 ring-white/40"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--bb-gold)]">
                Price alert
              </p>
              <p className="mt-1.5 font-semibold text-[var(--bb-text)]">
                {a.name}{' '}
                <span className="font-mono font-medium text-[var(--bb-muted)]">({a.symbol})</span>
              </p>
              <p className="mt-1.5 text-sm leading-snug text-[var(--bb-text-secondary)]">
                {a.direction === 'above' ? 'At or above' : 'At or below'}{' '}
                <span className="font-mono font-semibold text-[var(--bb-text)]">
                  {formatUsd(a.thresholdUsd)}
                </span>
                — now{' '}
                <span className="font-mono font-semibold text-[var(--bb-text)]">
                  {formatUsd(a.priceUsd)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(a.alertId)}
              className="shrink-0 rounded-md p-1.5 text-[var(--bb-muted)] transition hover:bg-[var(--bb-accent-soft)] hover:text-[var(--bb-text)]"
              aria-label="Dismiss notification"
            >
              <svg className="size-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
