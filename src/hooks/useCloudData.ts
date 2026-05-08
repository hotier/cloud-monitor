"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"

interface UseUsageDataResult {
  data: any
  loading: boolean
  error: string | null
  warnings: string[]
  refetch: () => Promise<void>
}

export function useUsageData() {
  const { data: session } = useSession()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [warnings, setWarnings] = useState<string[]>([])

  const fetchData = async () => {
    if (!session?.user) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      setWarnings([])
      
      const response = await fetch("/api/usage")
      
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || "获取使用量数据失败")
      }
      
      // 如果有警告信息，设置警告
      if (result.errors && result.errors.length > 0) {
        setWarnings(result.errors)
      }
      
      setData(result.usageData)
    } catch (err: any) {
      setError(err.message || "未知错误")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    
    const interval = setInterval(fetchData, 5 * 60 * 1000)
    
    return () => clearInterval(interval)
  }, [session?.user])

  return { data, loading, error, warnings, refetch: fetchData }
}

interface UseConnectionsResult {
  connections: any[]
  loading: boolean
  error: string | null
  addConnection: (connection: any) => Promise<void>
  removeConnection: (id: string) => Promise<void>
  refetch: () => Promise<void>
}

export function useConnections() {
  const { data: session } = useSession()
  const [connections, setConnections] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchConnections = async () => {
    if (!session?.user) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch("/api/connections")
      
      if (!response.ok) {
        throw new Error("获取连接失败")
      }
      
      const result = await response.json()
      setConnections(result.connections)
    } catch (err: any) {
      setError(err.message || "未知错误")
    } finally {
      setLoading(false)
    }
  }

  const addConnection = async (connection: any) => {
    try {
      const response = await fetch("/api/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(connection),
      })
      
      if (!response.ok) {
        throw new Error("添加连接失败")
      }
      
      await fetchConnections()
    } catch (err: any) {
      setError(err.message || "未知错误")
      throw err
    }
  }

  const removeConnection = async (id: string) => {
    try {
      const response = await fetch(`/api/connections/${id}`, {
        method: "DELETE",
      })
      
      if (!response.ok) {
        throw new Error("删除连接失败")
      }
      
      await fetchConnections()
    } catch (err: any) {
      setError(err.message || "未知错误")
      throw err
    }
  }

  useEffect(() => {
    fetchConnections()
  }, [session?.user])

  return { 
    connections, 
    loading, 
    error, 
    addConnection, 
    removeConnection, 
    refetch: fetchConnections 
  }
}

interface UseAlertsResult {
  alerts: any[]
  loading: boolean
  error: string | null
  addAlert: (alert: any) => Promise<void>
  updateAlert: (id: string, data: any) => Promise<void>
  removeAlert: (id: string) => Promise<void>
  refetch: () => Promise<void>
}

export function useAlerts() {
  const { data: session } = useSession()
  const [alerts, setAlerts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAlerts = async () => {
    if (!session?.user) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch("/api/alerts")
      
      if (!response.ok) {
        throw new Error("获取告警失败")
      }
      
      const result = await response.json()
      setAlerts(result)
    } catch (err: any) {
      setError(err.message || "未知错误")
    } finally {
      setLoading(false)
    }
  }

  const addAlert = async (alert: any) => {
    try {
      const response = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(alert),
      })
      
      if (!response.ok) {
        throw new Error("添加告警失败")
      }
      
      await fetchAlerts()
    } catch (err: any) {
      setError(err.message || "未知错误")
      throw err
    }
  }

  const updateAlert = async (id: string, data: any) => {
    try {
      const response = await fetch(`/api/alerts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      
      if (!response.ok) {
        throw new Error("更新告警失败")
      }
      
      await fetchAlerts()
    } catch (err: any) {
      setError(err.message || "未知错误")
      throw err
    }
  }

  const removeAlert = async (id: string) => {
    try {
      const response = await fetch(`/api/alerts/${id}`, {
        method: "DELETE",
      })
      
      if (!response.ok) {
        throw new Error("删除告警失败")
      }
      
      await fetchAlerts()
    } catch (err: any) {
      setError(err.message || "未知错误")
      throw err
    }
  }

  useEffect(() => {
    fetchAlerts()
  }, [session?.user])

  return { 
    alerts, 
    loading, 
    error, 
    addAlert, 
    updateAlert, 
    removeAlert, 
    refetch: fetchAlerts 
  }
}

interface UseCostDataResult {
  costData: any[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useCostData() {
  const { data: session } = useSession()
  const [costData, setCostData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCostData = async () => {
    if (!session?.user) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch("/api/costs")
      
      if (!response.ok) {
        throw new Error("获取成本数据失败")
      }
      
      const result = await response.json()
      setCostData(result)
    } catch (err: any) {
      setError(err.message || "未知错误")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCostData()
  }, [session?.user])

  return { 
    costData, 
    loading, 
    error, 
    refetch: fetchCostData 
  }
}
