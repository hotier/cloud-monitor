import { create } from 'zustand'
import type { Alert, PlatformKey, UsageData, CostData } from '@/types'

interface AppState {
  platformKeys: PlatformKey[]
  usageData: Record<string, UsageData>
  alerts: Alert[]
  costs: CostData[]
  selectedPlatform: string
  timeRange: '7d' | '30d' | '90d'
  
  setPlatformKeys: (keys: PlatformKey[]) => void
  addPlatformKey: (key: PlatformKey) => void
  removePlatformKey: (platform: string) => void
  updateUsageData: (platform: string, data: UsageData) => void
  setAlerts: (alerts: Alert[]) => void
  addAlert: (alert: Alert) => void
  updateAlert: (id: string, updates: Partial<Alert>) => void
  removeAlert: (id: string) => void
  setCosts: (costs: CostData[]) => void
  setSelectedPlatform: (platform: string) => void
  setTimeRange: (range: '7d' | '30d' | '90d') => void
}

export const useAppStore = create<AppState>((set) => ({
  platformKeys: [
    {
      platform: 'cloudflare',
      apiToken: '',
      accountId: '',
      isConnected: false,
      lastSync: null,
      services: []
    },
    {
      platform: 'vercel',
      apiToken: '',
      teamId: '',
      isConnected: false,
      lastSync: null,
      services: []
    },
    {
      platform: 'netlify',
      accessToken: '',
      siteId: '',
      isConnected: false,
      lastSync: null,
      services: []
    }
  ],
  
  usageData: {},
  
  alerts: [
    {
      id: '1',
      platform: 'cloudflare',
      metric: 'Workers使用量',
      threshold: 85,
      currentValue: 87,
      status: 'active',
      notifyChannels: ['in-app'],
      createdAt: new Date(),
      triggeredAt: new Date()
    },
    {
      id: '2',
      platform: 'vercel',
      metric: '带宽使用',
      threshold: 70,
      currentValue: 72,
      status: 'active',
      notifyChannels: ['in-app', 'email'],
      createdAt: new Date(),
      triggeredAt: new Date()
    }
  ],
  
  costs: [],
  
  selectedPlatform: 'all',
  timeRange: '30d',
  
  setPlatformKeys: (keys) => set({ platformKeys: keys }),
  
  addPlatformKey: (key) => set((state) => ({
    platformKeys: [...state.platformKeys, key]
  })),
  
  removePlatformKey: (platform) => set((state) => ({
    platformKeys: state.platformKeys.filter(k => k.platform !== platform)
  })),
  
  updateUsageData: (platform, data) => set((state) => ({
    usageData: { ...state.usageData, [platform]: data }
  })),
  
  setAlerts: (alerts) => set({ alerts }),
  
  addAlert: (alert) => set((state) => ({
    alerts: [...state.alerts, alert]
  })),
  
  updateAlert: (id, updates) => set((state) => ({
    alerts: state.alerts.map(a => a.id === id ? { ...a, ...updates } : a)
  })),
  
  removeAlert: (id) => set((state) => ({
    alerts: state.alerts.filter(a => a.id !== id)
  })),
  
  setCosts: (costs) => set({ costs }),
  
  setSelectedPlatform: (platform) => set({ selectedPlatform: platform }),
  
  setTimeRange: (range) => set({ timeRange: range })
}))
