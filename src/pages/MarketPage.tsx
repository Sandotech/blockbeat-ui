import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchAssets } from '../api/crypto'
import type { CryptoAsset } from '../types/api'
import { formatPercent, formatUsdCompact } from '../lib/format'

const PAGE_SIZE = 20

export function MarketPage() {
  const [items, setItems] = useState<CryptoAsset[]>([])
  const [offset, setOffset] = useState(0)
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(search.trim()), 320)
    return () => window.clearTimeout(t)
  }, [search])

  const load = useCallback(
    async (nextOffset: number, q: string) => {
      setLoading(true)
      setError(null)
      try {
        const page = await fetchAssets({
          limit: PAGE_SIZE,
          offset: nextOffset,
          search: q || undefined,
        })
        setItems(page.items)
        setOffset(nextOffset)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Request failed')
        setItems([])
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  useEffect(() => {
    void load(0, debounced)
  }, [debounced, load])

  const hasPrev = offset > 0
  const hasNext = items.length === PAGE_SIZE

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="bb-panel flex flex-col gap-4 rounded-[2rem] border border-[var(--bb-border-subtle)] px-6 py-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--bb-gold)]">
            Watchlist &amp; discovery
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--bb-text)]">Market</h1>
          <p className="mt-1 text-[var(--bb-text-secondary)]">
            Search and page through ranked instruments.
          </p>
        </div>
        <label className="block w-full sm:max-w-md">
          <span className="sr-only">Search assets</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Symbol or name…"
            className="bb-soft-input w-full rounded-xl border border-[var(--bb-border)] px-4 py-2.5 text-sm text-[var(--bb-text)] outline-none ring-0 transition placeholder:text-[var(--bb-muted)] focus:border-[var(--bb-accent)] focus:ring-2 focus:ring-[var(--bb-focus-ring)]"
          />
        </label>
      </div>

      {error && (
        <div
          className="mt-6 rounded-lg border border-[var(--bb-danger-border)] bg-[var(--bb-danger-bg)] px-4 py-3 text-sm text-[var(--bb-danger-text)]"
        >
          {error}
        </div>
      )}

      <div className="bb-panel mt-8 overflow-hidden rounded-2xl border border-[var(--bb-border-subtle)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--bb-border)] bg-[var(--bb-surface-elevated)] text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--bb-muted)]">
            <tr>
              <th className="px-4 py-3.5 sm:px-6">#</th>
              <th className="px-4 py-3.5 sm:px-6">Name</th>
              <th className="hidden px-4 py-3.5 sm:table-cell sm:px-6">Last</th>
              <th className="px-4 py-3.5 sm:px-6">24h</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--bb-border-subtle)]">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-[var(--bb-muted)]">
                  Loading…
                </td>
              </tr>
            ) : (
              items.map((a, idx) => {
                const ch = a.changePercent24Hr
                const up = ch != null && ch >= 0
                return (
                  <tr
                    key={a.id}
                    className={
                      `bb-table-row ${idx % 2 === 1 ? 'bg-[var(--bb-surface-elevated)]/45' : ''}`
                    }
                  >
                    <td className="px-4 py-3 font-mono text-sm text-[var(--bb-muted)] sm:px-6">
                      {a.rank}
                    </td>
                    <td className="px-4 py-3 sm:px-6">
                      <Link
                        to={`/asset/${encodeURIComponent(a.id)}`}
                        className="font-bold text-[var(--bb-text)] hover:text-[var(--bb-accent)]"
                      >
                        {a.name}
                      </Link>
                      <div className="font-mono text-xs text-[var(--bb-muted)]">{a.symbol}</div>
                      <div className="mt-1 font-mono text-sm text-[var(--bb-text-secondary)] sm:hidden">
                        {formatUsdCompact(a.priceUsd)}
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 font-mono font-semibold sm:table-cell sm:px-6">
                      {formatUsdCompact(a.priceUsd)}
                    </td>
                    <td className="px-4 py-3 sm:px-6">
                      {ch == null ? (
                        <span className="text-[var(--bb-muted)]">—</span>
                      ) : (
                        <span
                          className={`font-mono text-sm font-bold ${
                            up ? 'text-[var(--bb-up)]' : 'text-[var(--bb-down)]'
                          }`}
                        >
                          {up ? '+' : ''}
                          {formatPercent(ch)}
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[var(--bb-muted)]">
          Page <span className="font-mono font-semibold text-[var(--bb-text)]">{offset}</span>, rows{' '}
          <span className="font-mono font-semibold text-[var(--bb-text)]">{items.length}</span>
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={!hasPrev || loading}
            onClick={() => void load(Math.max(0, offset - PAGE_SIZE), debounced)}
            className="rounded-xl border border-[var(--bb-border)] bg-[var(--bb-surface)]/90 px-4 py-2 text-sm font-bold text-[var(--bb-text-secondary)] transition hover:bg-[var(--bb-surface-elevated)] disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={!hasNext || loading}
            onClick={() => void load(offset + PAGE_SIZE, debounced)}
            className="rounded-xl bg-[var(--bb-accent)] px-4 py-2 text-sm font-bold text-white shadow-[0_16px_32px_-18px_rgba(13,148,136,0.9)] transition hover:bg-[var(--bb-accent-hover)] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
