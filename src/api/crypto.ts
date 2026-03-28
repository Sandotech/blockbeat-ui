import { getApiBase } from '../config'
import type { CryptoAsset, CryptoAssetsPage } from '../types/api'

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText)
  }
  return res.json() as Promise<T>
}

export async function fetchDashboard(signal?: AbortSignal): Promise<CryptoAsset[]> {
  const res = await fetch(`${getApiBase()}/api/v1/crypto/dashboard`, {
    signal,
  })
  return parseJson<CryptoAsset[]>(res)
}

export async function fetchAssets(
  opts: { limit?: number; offset?: number; search?: string },
  signal?: AbortSignal,
): Promise<CryptoAssetsPage> {
  const p = new URLSearchParams()
  if (opts.limit != null) p.set('limit', String(opts.limit))
  if (opts.offset != null) p.set('offset', String(opts.offset))
  if (opts.search?.trim()) p.set('search', opts.search.trim())
  const q = p.toString()
  const url = `${getApiBase()}/api/v1/crypto/assets${q ? `?${q}` : ''}`
  const res = await fetch(url, { signal })
  return parseJson<CryptoAssetsPage>(res)
}

export async function fetchAssetById(
  id: string,
  signal?: AbortSignal,
): Promise<CryptoAsset> {
  const res = await fetch(`${getApiBase()}/api/v1/crypto/assets/${encodeURIComponent(id)}`, {
    signal,
  })
  return parseJson<CryptoAsset>(res)
}
