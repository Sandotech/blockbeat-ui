const fallback = 'http://localhost:5078'

export function getApiBase(): string {
  const raw = import.meta.env.VITE_API_BASE_URL?.trim()
  return raw || fallback
}

export function hubUrl(): string {
  return new URL('/crypto-hub', getApiBase()).toString()
}
