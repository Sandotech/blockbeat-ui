import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchAssetById } from '../api/crypto'
import { useHub } from '../context/HubContext'
import { AssetMetaGrid } from '../components/AssetMetaGrid'
import type { CryptoAsset } from '../types/api'
import { formatPercent, formatUsd } from '../lib/format'

function AssetDetailContent({ id }: { id: string }) {
  const { assetTicks, subscribeAsset, unsubscribeAsset, liveDashboard } = useHub()
  const [asset, setAsset] = useState<CryptoAsset | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const ac = new AbortController()
    fetchAssetById(id, ac.signal)
      .then((data) => {
        if (!ac.signal.aborted) {
          setAsset(data)
          setError(null)
        }
      })
      .catch((e: Error) => {
        if (e.name === 'AbortError') return
        setAsset(null)
        setError(e.message || 'Not found')
      })
    return () => ac.abort()
  }, [id])

  useEffect(() => {
    subscribeAsset(id)
    return () => unsubscribeAsset(id)
  }, [id, subscribeAsset, unsubscribeAsset])

  const merged = useMemo(() => {
    if (!asset) return null
    const tick = assetTicks[id]
    if (tick) return tick
    const fromDash = liveDashboard?.find((a) => a.id === id)
    if (fromDash) return fromDash
    return asset
  }, [asset, assetTicks, liveDashboard, id])

  const loading = asset === null && error === null

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-[var(--bb-muted)]">Loading…</div>
    )
  }

  if (error || !merged) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="rounded-xl border border-[var(--bb-danger-border)] bg-[var(--bb-danger-bg)] px-6 py-8 text-[var(--bb-danger-text)]">
          <h1 className="text-xl font-bold">Could not load asset</h1>
          <p className="mt-2 text-sm opacity-90">{error}</p>
          <Link
            to="/market"
            className="mt-6 inline-flex rounded-lg border border-[var(--bb-danger-border)] bg-[var(--bb-surface)] px-4 py-2 text-sm font-bold text-[var(--bb-text)]"
          >
            Back to market
          </Link>
        </div>
      </div>
    )
  }

  const ch = merged.changePercent24Hr
  const up = ch != null && ch >= 0

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        to="/market"
        className="inline-flex items-center rounded-full border border-[var(--bb-border-subtle)] bg-[var(--bb-surface)]/85 px-3.5 py-2 text-sm font-bold text-[var(--bb-accent)] shadow-[0_12px_28px_-24px_rgba(15,23,42,0.85)] hover:text-[var(--bb-accent-hover)]"
      >
        ← Market
      </Link>

      <div className="mt-6 rounded-2xl border border-[var(--bb-border)] bg-gradient-to-br from-[var(--bb-accent)]/20 via-[var(--bb-gold)]/15 to-[var(--bb-accent)]/10 p-px shadow-[var(--bb-shadow)]">
        <div className="bb-panel rounded-[calc(1rem-1px)] p-6 sm:p-10">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="text-sm font-semibold text-[var(--bb-muted)]">Rank #{merged.rank}</p>
              <h1 className="mt-1 text-4xl font-bold tracking-tight text-[var(--bb-text)]">
                {merged.name}
              </h1>
              <p className="mt-2 font-mono text-[var(--bb-muted)]">{merged.symbol}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--bb-up)]">
                Live price
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-[var(--bb-text)] sm:text-4xl">
                {formatUsd(merged.priceUsd)}
              </p>
              {ch != null && (
                <p
                  className={`mt-2 font-mono text-lg font-bold ${
                    up ? 'text-[var(--bb-up)]' : 'text-[var(--bb-down)]'
                  }`}
                >
                  {up ? '+' : ''}
                  {formatPercent(ch)}{' '}
                  <span className="text-sm font-semibold text-[var(--bb-muted)]">24h</span>
                </p>
              )}
            </div>
          </div>

          <div className="mt-10">
            <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[var(--bb-muted)]">
              Fundamentals &amp; liquidity
            </h2>
            <div className="mt-4">
              <AssetMetaGrid asset={merged} />
            </div>
          </div>

          {merged.explorer && (
            <a
              href={merged.explorer}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[var(--bb-accent)] px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[var(--bb-accent-hover)]"
            >
              Block explorer
              <span aria-hidden>↗</span>
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export function AssetDetailPage() {
  const { id: rawId } = useParams<{ id: string }>()
  const id = rawId ? decodeURIComponent(rawId) : ''

  if (!id) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-[var(--bb-muted)]">
        Missing asset id.
      </div>
    )
  }

  return <AssetDetailContent key={id} id={id} />
}
