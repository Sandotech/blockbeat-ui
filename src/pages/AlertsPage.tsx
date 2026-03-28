import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { createAlert, deleteAlert, listAlerts } from '../api/alerts'
import { useOwnerKey } from '../context/OwnerKeyContext'
import type { PriceAlert, PriceAlertDirection } from '../types/api'
import { formatUsd } from '../lib/format'

export function AlertsPage() {
  const { ownerKey, resetOwnerKey } = useOwnerKey()
  const [alerts, setAlerts] = useState<PriceAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  const [assetId, setAssetId] = useState('bitcoin')
  const [threshold, setThreshold] = useState('50000')
  const [direction, setDirection] = useState<PriceAlertDirection>('above')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const list = await listAlerts(ownerKey)
      setAlerts(list)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load alerts')
    } finally {
      setLoading(false)
    }
  }, [ownerKey])

  useEffect(() => {
    void refresh()
  }, [refresh])

  async function onCreate(e: FormEvent) {
    e.preventDefault()
    setCreating(true)
    setError(null)
    try {
      const t = Number(threshold.replace(/,/g, ''))
      if (!Number.isFinite(t) || t <= 0) {
        throw new Error('Enter a positive threshold')
      }
      await createAlert({
        assetId: assetId.trim().toLowerCase(),
        thresholdUsd: t,
        direction,
        ownerKey,
      })
      await refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Create failed')
    } finally {
      setCreating(false)
    }
  }

  async function onDelete(id: string) {
    try {
      await deleteAlert(id)
      await refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  const inputClass =
    'bb-soft-input mt-1.5 w-full rounded-xl border border-[var(--bb-border)] px-3 py-2 font-mono text-sm text-[var(--bb-text)] outline-none focus:border-[var(--bb-accent)] focus:ring-2 focus:ring-[var(--bb-focus-ring)]'

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--bb-gold)]">
          Order desk
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--bb-text)]">Price alerts</h1>
        <p className="mt-2 text-[var(--bb-text-secondary)]">
          Private notifications when a quote crosses your level. This session keeps its own identity
          so alerts stay with you on this device.
        </p>
      </div>

      <div className="bb-panel mt-8 rounded-2xl border border-[var(--bb-border-subtle)] p-5 sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--bb-muted)]">
              Session id
            </p>
            <p className="mt-1 break-all font-mono text-sm text-[var(--bb-text)]">{ownerKey}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (
                confirm(
                  'Generate a new session id? Alerts tied to the current id will not notify this browser.',
                )
              ) {
                resetOwnerKey()
              }
            }}
            className="rounded-xl border border-[var(--bb-border)] bg-[var(--bb-surface-elevated)] px-4 py-2 text-sm font-bold text-[var(--bb-text-secondary)] hover:border-[var(--bb-accent)] hover:text-[var(--bb-accent)]"
          >
            New session id
          </button>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <form
          onSubmit={onCreate}
          className="bb-panel rounded-2xl border border-[var(--bb-border-subtle)] p-6"
        >
          <h2 className="text-lg font-bold text-[var(--bb-text)]">New alert</h2>
          <p className="mt-1 text-sm text-[var(--bb-text-secondary)]">
            Use the same asset id as in a detail page URL.
          </p>

          <label className="mt-6 block text-sm font-bold text-[var(--bb-text)]">
            Asset
            <input
              required
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              className={inputClass}
              placeholder="bitcoin"
            />
          </label>

          <label className="mt-4 block text-sm font-bold text-[var(--bb-text)]">
            Threshold (USD)
            <input
              required
              inputMode="decimal"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              className={inputClass}
              placeholder="50000"
            />
          </label>

          <fieldset className="mt-4">
            <legend className="text-sm font-bold text-[var(--bb-text)]">Direction</legend>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-[var(--bb-text-secondary)]">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="dir"
                  checked={direction === 'above'}
                  onChange={() => setDirection('above')}
                  className="accent-[var(--bb-accent)]"
                />
                At or above
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="dir"
                  checked={direction === 'below'}
                  onChange={() => setDirection('below')}
                  className="accent-[var(--bb-accent)]"
                />
                At or below
              </label>
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={creating}
            className="mt-6 w-full rounded-xl bg-[var(--bb-accent)] py-3 text-sm font-bold text-white shadow-[0_18px_36px_-22px_rgba(13,148,136,0.95)] transition hover:bg-[var(--bb-accent-hover)] disabled:opacity-50"
          >
            {creating ? 'Submitting…' : 'Create alert'}
          </button>
        </form>

        <div>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-bold text-[var(--bb-text)]">Active instructions</h2>
            <button
              type="button"
              onClick={() => void refresh()}
              className="text-sm font-bold text-[var(--bb-accent)] hover:text-[var(--bb-accent-hover)]"
            >
              Refresh
            </button>
          </div>

          {error && (
            <div
              className="mt-4 rounded-lg border border-[var(--bb-warning-border)] bg-[var(--bb-warning-bg)] px-4 py-3 text-sm text-[var(--bb-warning-text)]"
            >
              {error}
            </div>
          )}

          <ul className="mt-4 space-y-3">
            {loading ? (
              <li className="rounded-xl border border-dashed border-[var(--bb-border)] px-4 py-8 text-center text-[var(--bb-muted)]">
                Loading…
              </li>
            ) : alerts.length === 0 ? (
              <li className="rounded-xl border border-dashed border-[var(--bb-border)] px-4 py-8 text-center text-[var(--bb-muted)]">
                No alerts yet — add one, then open{' '}
                <Link to="/" className="font-bold text-[var(--bb-accent)]">
                  Pulse
                </Link>{' '}
                and watch the tape.
              </li>
            ) : (
              alerts.map((a) => (
                <li
                  key={a.id}
                  className="bb-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--bb-border-subtle)] px-4 py-3"
                >
                  <div>
                    <Link
                      to={`/asset/${encodeURIComponent(a.assetId)}`}
                      className="font-bold text-[var(--bb-text)] hover:text-[var(--bb-accent)]"
                    >
                      {a.assetId}
                    </Link>
                    <p className="mt-0.5 font-mono text-sm text-[var(--bb-text-secondary)]">
                      {a.direction === 'above' ? '≥' : '≤'} {formatUsd(a.thresholdUsd)}
                    </p>
                    {a.lastTriggeredUtc && (
                      <p className="mt-1 text-xs text-[var(--bb-muted)]">
                        Last triggered{' '}
                        {new Date(a.lastTriggeredUtc).toLocaleString(undefined, {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void onDelete(a.id)}
                    className="rounded-lg border border-[var(--bb-danger-border)] bg-[var(--bb-danger-bg)] px-3 py-1.5 text-xs font-bold text-[var(--bb-danger-text)] hover:opacity-90"
                  >
                    Remove
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}
