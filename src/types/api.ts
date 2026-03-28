export type PriceAlertDirection = 'above' | 'below'

export interface CryptoAsset {
  id: string
  rank: number
  symbol: string
  name: string
  priceUsd: number | null
  changePercent24Hr: number | null
  volumeUsd24Hr: number | null
  marketCapUsd: number | null
  supply: number | null
  maxSupply: number | null
  vwap24Hr: number | null
  explorer: string | null
  timestamp: string
}

export interface CryptoAssetsPage {
  items: CryptoAsset[]
  limit: number
  offset: number
  count: number
}

export interface PriceAlert {
  id: string
  assetId: string
  thresholdUsd: number
  direction: PriceAlertDirection
  ownerKey: string | null
  isEnabled: boolean
  createdUtc: string
  lastTriggeredUtc: string | null
}

export interface CreatePriceAlertBody {
  assetId: string
  thresholdUsd: number
  direction: PriceAlertDirection
  ownerKey?: string
}

export interface PriceAlertTriggeredNotification {
  alertId: string
  assetId: string
  symbol: string
  name: string
  priceUsd: number
  thresholdUsd: number
  direction: PriceAlertDirection
  ownerKey: string | null
  triggeredAtUtc: string
}
