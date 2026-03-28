import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

const STORAGE_KEY = 'blockbeat_owner_key'

function generateKey(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `bb_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`
}

type OwnerKeyContextValue = {
  ownerKey: string
  resetOwnerKey: () => void
}

const OwnerKeyContext = createContext<OwnerKeyContextValue | null>(null)

export function OwnerKeyProvider({ children }: { children: ReactNode }) {
  const [ownerKey, setOwnerKey] = useState<string>(() => {
    try {
      const existing = localStorage.getItem(STORAGE_KEY)
      if (existing && /^[a-zA-Z0-9_-]+$/.test(existing) && existing.length <= 128) {
        return existing
      }
    } catch {
      /* ignore */
    }
    const fresh = generateKey()
    try {
      localStorage.setItem(STORAGE_KEY, fresh)
    } catch {
      /* ignore */
    }
    return fresh
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, ownerKey)
    } catch {
      /* ignore */
    }
  }, [ownerKey])

  const resetOwnerKey = useCallback(() => {
    const next = generateKey()
    setOwnerKey(next)
  }, [])

  const value = useMemo(
    () => ({ ownerKey, resetOwnerKey }),
    [ownerKey, resetOwnerKey],
  )

  return (
    <OwnerKeyContext.Provider value={value}>{children}</OwnerKeyContext.Provider>
  )
}

export function useOwnerKey(): OwnerKeyContextValue {
  const ctx = useContext(OwnerKeyContext)
  if (!ctx) throw new Error('useOwnerKey must be used within OwnerKeyProvider')
  return ctx
}
