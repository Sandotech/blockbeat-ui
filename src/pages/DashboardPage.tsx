import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchDashboard } from '../api/crypto'
import { useHub } from '../context/HubContext'
import type { CryptoAsset } from '../types/api'
import { formatPercent, formatUsd } from '../lib/format'

function Delta({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) {
    return <span className="font-mono text-[var(--bb-muted)]">—</span>
  }
  const up = value >= 0
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 font-mono text-xs font-bold ${
        up
          ? 'bg-[var(--bb-accent-soft)] text-[var(--bb-up)]'
          : 'bg-[color-mix(in_srgb,var(--bb-down)_16%,transparent)] text-[var(--bb-down)]'
      }`}
    >
      {up ? '+' : ''}
      {formatPercent(value)}
    </span>
  )
}

export function DashboardPage() {
  const { liveDashboard, status } = useHub()
  const [restSnapshot, setRestSnapshot] = useState<CryptoAsset[] | null>(null)
  const [restError, setRestError] = useState<string | null>(null)

  useEffect(() => {
    const ac = new AbortController()
    fetchDashboard(ac.signal)
      .then(setRestSnapshot)
      .catch((e: Error) => {
        if (e.name === 'AbortError') return
        setRestError(e.message || 'Could not load dashboard')
      })
    return () => ac.abort()
  }, [])

  const rows = liveDashboard?.length ? liveDashboard : restSnapshot
  const showFallbackHint = !liveDashboard?.length && restSnapshot && status !== 'connected'

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="bb-panel relative overflow-hidden rounded-[2rem] border border-[var(--bb-border-subtle)] px-6 py-8 sm:px-8">
        <div className="absolute -left-14 top-0 size-36 rounded-full bg-[var(--bb-glow-secondary)] blur-3xl" />
        <div className="absolute right-0 top-0 size-44 rounded-full bg-[var(--bb-glow-primary)] blur-3xl" />
        <div className="relative max-w-3xl border-l-4 border-[var(--bb-gold)] pl-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--bb-gold)]">
            Market overview
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-[var(--bb-text)] sm:text-5xl">
            Live pulse
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--bb-text-secondary)]">
            Leading digital assets with streaming quotes. Data refreshes automatically so your read
            is always current.
          </p>
        </div>
      </div>

      {restError && (
        <div
          className="mt-8 rounded-lg border border-[var(--bb-warning-border)] bg-[var(--bb-warning-bg)] px-4 py-3 text-sm text-[var(--bb-warning-text)]"
        >
          <strong className="font-bold">Unable to load.</strong> {restError}
        </div>
      )}

      {showFallbackHint && (
        <p className="mt-4 text-sm text-[var(--bb-muted)]">
          Displaying the last snapshot until the live stream reconnects.
        </p>
      )}

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {rows?.map((asset, i) => (
          <Link
            key={asset.id}
            to={`/asset/${encodeURIComponent(asset.id)}`}
            className="bb-panel bb-panel-hover group relative overflow-hidden rounded-2xl border border-[var(--bb-border-subtle)] p-5 hover:border-[var(--bb-accent)]/35"
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[var(--bb-accent)] to-transparent opacity-0 transition group-hover:opacity-100" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] font-bold text-[var(--bb-muted)]">
                  #{asset.rank}
                </div>
                <h2 title={asset.name} className="mt-1 text-lg font-bold text-[var(--bb-text)]">
                  {asset.name}
                </h2>
                <div className="font-mono text-sm font-medium text-[var(--bb-muted)]">
                  {asset.symbol}
                </div>
              </div>
              <Delta value={asset.changePercent24Hr} />
            </div>
            <div className="mt-5 font-mono text-2xl font-semibold tracking-tight text-[var(--bb-text)]">
              {formatUsd(asset.priceUsd)}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[var(--bb-border-subtle)] pt-3 text-xs font-semibold text-[var(--bb-muted)]">
              <span>Full quote</span>
              <span className="text-[var(--bb-accent)] transition group-hover:translate-x-0.5">
                →
              </span>
            </div>
          </Link>
        ))}
      </div>

      {!rows?.length && !restError && (
        <div className="mt-16 rounded-xl border border-dashed border-[var(--bb-border)] bg-[var(--bb-surface)]/60 px-6 py-16 text-center text-[var(--bb-muted)]">
          Waiting for market data…
        </div>
      )}
    </div>
  )
}
