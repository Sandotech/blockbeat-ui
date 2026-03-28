import type { ReactNode } from 'react'
import type { CryptoAsset } from '../types/api'
import { formatInt, formatUsd, formatUsdCompact } from '../lib/format'

function Meta({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="bb-panel rounded-xl border border-[var(--bb-border-subtle)] px-4 py-3">
      <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--bb-muted)]">
        {label}
      </div>
      <div className="mt-1.5 font-mono text-sm font-semibold text-[var(--bb-text)]">{children}</div>
    </div>
  )
}

export function AssetMetaGrid({ asset }: { asset: CryptoAsset }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Meta label="Market cap">{formatUsdCompact(asset.marketCapUsd)}</Meta>
      <Meta label="24h volume">{formatUsdCompact(asset.volumeUsd24Hr)}</Meta>
      <Meta label="Supply">{formatInt(asset.supply)}</Meta>
      <Meta label="Max supply">{formatInt(asset.maxSupply)}</Meta>
      <Meta label="24h VWAP">{formatUsd(asset.vwap24Hr)}</Meta>
      <Meta label="Updated (UTC)">
        {asset.timestamp
          ? new Date(asset.timestamp).toLocaleString(undefined, {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })
          : '—'}
      </Meta>
    </div>
  )
}
