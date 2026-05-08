export interface PlatformKey {
  platform: 'cloudflare' | 'vercel' | 'netlify'
  apiToken?: string
  accessToken?: string
  accountId?: string
  teamId?: string
  siteId?: string
  isConnected: boolean
  lastSync: Date | null
  services: string[]
}

export interface Alert {
  id: string
  platform: 'cloudflare' | 'vercel' | 'netlify'
  metric: string
  threshold: number
  currentValue: number
  status: 'active' | 'resolved' | 'muted'
  notifyChannels: ('email' | 'webhook' | 'in-app')[]
  createdAt: Date
  triggeredAt?: Date
}

export interface UsageData {
  platform: string
  timestamp: Date
  metrics: {
    requests: number
    bandwidth: number
    builds: number
    functions: number
    storage: number
  }
  quotas: QuotaItem[]
}

export interface QuotaItem {
  name: string
  used: number
  limit: number
  unit: string
}

export interface CostData {
  date: string
  cloudflare: number
  vercel: number
  netlify: number
  total: number
}

export interface TrendData {
  date: string
  value: number
}

export interface PlatformStats {
  platform: string
  displayName: string
  icon: string
  color: string
  isConnected: boolean
  metrics: {
    label: string
    value: number
    unit: string
    change?: number
  }[]
}
