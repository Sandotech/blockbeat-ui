import {
  HubConnection,
  HubConnectionState,
  HubConnectionBuilder,
  LogLevel,
} from '@microsoft/signalr'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { hubUrl } from '../config'
import type { CryptoAsset, PriceAlertTriggeredNotification } from '../types/api'
import { useOwnerKey } from './OwnerKeyContext'

export type HubStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected'

type HubContextValue = {
  status: HubStatus
  liveDashboard: CryptoAsset[] | null
  assetTicks: Record<string, CryptoAsset>
  recentAlerts: PriceAlertTriggeredNotification[]
  dismissAlert: (alertId: string) => void
  subscribeAsset: (assetId: string) => void
  unsubscribeAsset: (assetId: string) => void
}

const HubContext = createContext<HubContextValue | null>(null)

function connectionStatus(s: HubConnectionState): HubStatus {
  switch (s) {
    case HubConnectionState.Connected:
      return 'connected'
    case HubConnectionState.Connecting:
    case HubConnectionState.Reconnecting:
      return 'connecting'
    case HubConnectionState.Disconnecting:
      return 'reconnecting'
    case HubConnectionState.Disconnected:
    default:
      return 'disconnected'
  }
}

export function HubProvider({ children }: { children: ReactNode }) {
  const { ownerKey } = useOwnerKey()
  const connectionRef = useRef<HubConnection | null>(null)
  const ownerKeyRef = useRef(ownerKey)
  const lastAlertSubRef = useRef<string | null>(null)
  const assetSubsRef = useRef(new Set<string>())

  const [status, setStatus] = useState<HubStatus>('connecting')
  const [liveDashboard, setLiveDashboard] = useState<CryptoAsset[] | null>(null)
  const [assetTicks, setAssetTicks] = useState<Record<string, CryptoAsset>>({})
  const [recentAlerts, setRecentAlerts] = useState<PriceAlertTriggeredNotification[]>([])

  useEffect(() => {
    ownerKeyRef.current = ownerKey
  }, [ownerKey])

  const syncAlertSubscription = useCallback(async (conn: HubConnection) => {
    if (conn.state !== HubConnectionState.Connected) return
    const key = ownerKeyRef.current
    try {
      const prev = lastAlertSubRef.current
      if (prev && prev !== key) {
        await conn.invoke('UnsubscribeFromAlerts', prev)
      }
      await conn.invoke('SubscribeToAlerts', key)
      lastAlertSubRef.current = key
    } catch {
      /* hub may still be negotiating */
    }
  }, [])

  const resyncAssetSubscriptions = useCallback(async (conn: HubConnection) => {
    if (conn.state !== HubConnectionState.Connected) return
    for (const assetId of assetSubsRef.current) {
      try {
        await conn.invoke('SubscribeToAsset', assetId)
      } catch {
        /* ignore */
      }
    }
  }, [])

  const dismissAlert = useCallback((alertId: string) => {
    setRecentAlerts((prev) => prev.filter((a) => a.alertId !== alertId))
  }, [])

  const subscribeAsset = useCallback((assetId: string) => {
    assetSubsRef.current.add(assetId)
    const c = connectionRef.current
    if (c?.state === HubConnectionState.Connected) {
      void c.invoke('SubscribeToAsset', assetId)
    }
  }, [])

  const unsubscribeAsset = useCallback((assetId: string) => {
    assetSubsRef.current.delete(assetId)
    const c = connectionRef.current
    if (c?.state === HubConnectionState.Connected) {
      void c.invoke('UnsubscribeFromAsset', assetId)
    }
  }, [])

  useEffect(() => {
    const assetSubSet = assetSubsRef.current
    const url = hubUrl()
    const conn = new HubConnectionBuilder()
      .withUrl(url)
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning)
      .build()

    connectionRef.current = conn

    conn.on('ReceivePrices', (assets: CryptoAsset[]) => {
      setLiveDashboard(assets)
    })

    conn.on('ReceiveAssetUpdate', (asset: CryptoAsset) => {
      setAssetTicks((prev) => ({ ...prev, [asset.id]: asset }))
    })

    conn.on('ReceiveAlert', (payload: PriceAlertTriggeredNotification) => {
      setRecentAlerts((prev) => {
        const next = [payload, ...prev]
        return next.slice(0, 8)
      })
    })

    conn.onreconnecting(() => setStatus('reconnecting'))
    conn.onreconnected(() => {
      setStatus('connected')
    })
    conn.onclose(() => setStatus('disconnected'))

    let cancelled = false

    const start = async () => {
      setStatus('connecting')
      try {
        await conn.start()
        if (cancelled) return
        setStatus(connectionStatus(conn.state))
      } catch {
        if (!cancelled) setStatus('disconnected')
      }
    }

    void start()

    return () => {
      cancelled = true
      connectionRef.current = null
      lastAlertSubRef.current = null
      assetSubSet.clear()
      void conn.stop()
    }
  }, [syncAlertSubscription])

  useEffect(() => {
    const conn = connectionRef.current
    if (conn && status === 'connected') {
      void syncAlertSubscription(conn)
    }
  }, [ownerKey, status, syncAlertSubscription])

  useEffect(() => {
    const conn = connectionRef.current
    if (conn && status === 'connected') {
      void resyncAssetSubscriptions(conn)
    }
  }, [status, resyncAssetSubscriptions])

  const value = useMemo<HubContextValue>(
    () => ({
      status,
      liveDashboard,
      assetTicks,
      recentAlerts,
      dismissAlert,
      subscribeAsset,
      unsubscribeAsset,
    }),
    [
      status,
      liveDashboard,
      assetTicks,
      recentAlerts,
      dismissAlert,
      subscribeAsset,
      unsubscribeAsset,
    ],
  )

  return <HubContext.Provider value={value}>{children}</HubContext.Provider>
}

export function useHub(): HubContextValue {
  const ctx = useContext(HubContext)
  if (!ctx) throw new Error('useHub must be used within HubProvider')
  return ctx
}
