import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export const vercelApiService = {
  async getUsage(connection: any) {
    const token = connection.accessToken || connection.apiToken

    if (!token) {
      throw new Error("Vercel access token not found")
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    }

    const [functionsData, deploymentsData, bandwidthData] = await Promise.all([
      this.fetchFunctionsUsage(headers),
      this.fetchDeploymentsUsage(headers),
      this.fetchBandwidthUsage(headers),
    ])

    await this.saveUsageData(connection.userId, connection.id, {
      functions: functionsData,
      deployments: deploymentsData,
      bandwidth: bandwidthData,
    })

    return {
      functions: functionsData,
      deployments: deploymentsData,
      bandwidth: bandwidthData,
      lastUpdated: new Date().toISOString(),
    }
  },

  async fetchFunctionsUsage(headers: any) {
    try {
      const response = await fetch("https://api.vercel.com/v1/usage", {
        headers,
      })

      if (!response.ok) {
        return { invocations: 0, duration: 0, errors: 0 }
      }

      const data = await response.json()

      return {
        invocations: data.invocationTime?.value || 0,
        duration: data.executionTime?.value || 0,
        errors: data.errorCount || 0,
      }
    } catch (error) {
      console.error("Failed to fetch Vercel functions usage:", error)
      return { invocations: 0, duration: 0, errors: 0 }
    }
  },

  async fetchDeploymentsUsage(headers: any) {
    try {
      const response = await fetch("https://api.vercel.com/v6/deployments?limit=30", {
        headers,
      })

      if (!response.ok) {
        return { count: 0, buildTime: 0 }
      }

      const data = await response.json()
      const deployments = data.deployments || []

      return {
        count: deployments.length,
        buildTime: deployments.reduce((sum: number, dep: any) => sum + (dep.buildTime || 0), 0),
      }
    } catch (error) {
      console.error("Failed to fetch Vercel deployments:", error)
      return { count: 0, buildTime: 0 }
    }
  },

  async fetchBandwidthUsage(headers: any) {
    try {
      const response = await fetch("https://api.vercel.com/v1/bandwidth", {
        headers,
      })

      if (!response.ok) {
        return { used: 0, limit: 0 }
      }

      const data = await response.json()

      return {
        used: data.used?.value || 0,
        limit: data.limit?.value || 0,
      }
    } catch (error) {
      console.error("Failed to fetch Vercel bandwidth:", error)
      return { used: 0, limit: 0 }
    }
  },

  async saveUsageData(userId: string, connectionId: string, data: any) {
    try {
      const periodStart = new Date()
      periodStart.setDate(periodStart.getDate() - 1)
      const periodEnd = new Date()

      await prisma.usageData.create({
        data: {
          userId,
          platform: "VERCEL",
          platformConnectionId: connectionId,
          metricType: "functions",
          value: data.functions.invocations,
          unit: "invocations",
          periodStart,
          periodEnd,
          metadata: data.functions,
        },
      })

      await prisma.usageData.create({
        data: {
          userId,
          platform: "VERCEL",
          platformConnectionId: connectionId,
          metricType: "bandwidth",
          value: data.bandwidth.used,
          unit: "bytes",
          periodStart,
          periodEnd,
          metadata: data.bandwidth,
        },
      })
    } catch (error) {
      console.error("Failed to save Vercel usage data:", error)
    }
  },
}
