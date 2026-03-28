import { getApiBase } from '../config'
import type {
  CreatePriceAlertBody,
  PriceAlert,
} from '../types/api'

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = res.statusText
    try {
      const j = (await res.json()) as { error?: string }
      if (j.error) msg = j.error
    } catch {
      /* use statusText */
    }
    throw new Error(msg)
  }
  return res.json() as Promise<T>
}

export async function createAlert(
  body: CreatePriceAlertBody,
  signal?: AbortSignal,
): Promise<PriceAlert> {
  const res = await fetch(`${getApiBase()}/api/v1/alerts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
  return parseJson<PriceAlert>(res)
}

export async function listAlerts(
  ownerKey: string,
  signal?: AbortSignal,
): Promise<PriceAlert[]> {
  const p = new URLSearchParams({ ownerKey })
  const res = await fetch(`${getApiBase()}/api/v1/alerts?${p}`, { signal })
  return parseJson<PriceAlert[]>(res)
}

export async function deleteAlert(id: string, signal?: AbortSignal): Promise<void> {
  const res = await fetch(`${getApiBase()}/api/v1/alerts/${id}`, {
    method: 'DELETE',
    signal,
  })
  if (res.status === 204) return
  if (!res.ok) {
    let msg = res.statusText
    try {
      const j = (await res.json()) as { error?: string }
      if (j.error) msg = j.error
    } catch {
      /* ignore */
    }
    throw new Error(msg)
  }
}
