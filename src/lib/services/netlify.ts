import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export const netlifyApiService = {
  async getUsage(connection: any) {
    const token = connection.accessToken || connection.apiToken

    if (!token) {
      throw new Error("Netlify access token not found")
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    }

    const [buildsData, functionsData, bandwidthData, formsData] = await Promise.all([
      this.fetchBuildsUsage(headers),
      this.fetchFunctionsUsage(headers),
      this.fetchBandwidthUsage(headers),
      this.fetchFormsUsage(headers),
    ])

    await this.saveUsageData(connection.userId, connection.id, {
      builds: buildsData,
      functions: functionsData,
      bandwidth: bandwidthData,
      forms: formsData,
    })

    return {
      builds: buildsData,
      functions: functionsData,
      bandwidth: bandwidthData,
      forms: formsData,
      lastUpdated: new Date().toISOString(),
    }
  },

  async fetchBuildsUsage(headers: any) {
    try {
      const response = await fetch("https://api.netlify.com/api/v1/builds?per_page=100", {
        headers,
      })

      if (!response.ok) {
        return { count: 0, minutes: 0 }
      }

      const data = await response.json()
      const builds = Array.isArray(data) ? data : []

      return {
        count: builds.length,
        minutes: builds.reduce((sum: number, build: any) => sum + (build.build_time_mins_cache_hit || 0), 0),
      }
    } catch (error) {
      console.error("Failed to fetch Netlify builds:", error)
      return { count: 0, minutes: 0 }
    }
  },

  async fetchFunctionsUsage(headers: any) {
    try {
      const response = await fetch("https://api.netlify.com/api/v1/sites", {
        headers,
      })

      if (!response.ok) {
        return { invocations: 0, duration: 0 }
      }

      const sites = await response.json()
      
      let totalInvocations = 0
      let totalDuration = 0

      for (const site of sites.slice(0, 5)) {
        try {
          const functionsResponse = await fetch(
            `https://api.netlify.com/api/v1/sites/${site.id}/functions`,
            { headers }
          )
          
          if (functionsResponse.ok) {
            const functions = await functionsResponse.json()
            totalInvocations += functions.reduce((sum: number, fn: any) => sum + (fn.invocation_count || 0), 0)
            totalDuration += functions.reduce((sum: number, fn: any) => sum + (fn.duration || 0), 0)
          }
        } catch (e) {
          continue
        }
      }

      return {
        invocations: totalInvocations,
        duration: totalDuration,
      }
    } catch (error) {
      console.error("Failed to fetch Netlify functions:", error)
      return { invocations: 0, duration: 0 }
    }
  },

  async fetchBandwidthUsage(headers: any) {
    try {
      const response = await fetch("https://api.netlify.com/api/v1/accounts/main/bandwidth", {
        headers,
      })

      if (!response.ok) {
        return { used: 0, limit: 0 }
      }

      const data = await response.json()

      return {
        used: data.total_bytes_used || 0,
        limit: data.bandwidth_limit?.value || 0,
      }
    } catch (error) {
      console.error("Failed to fetch Netlify bandwidth:", error)
      return { used: 0, limit: 0 }
    }
  },

  async fetchFormsUsage(headers: any) {
    try {
      const response = await fetch("https://api.netlify.com/api/v1/forms", {
        headers,
      })

      if (!response.ok) {
        return { submissions: 0 }
      }

      const forms = await response.json()

      return {
        submissions: forms.reduce((sum: number, form: any) => sum + (form.submission_count || 0), 0),
      }
    } catch (error) {
      console.error("Failed to fetch Netlify forms:", error)
      return { submissions: 0 }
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
          platform: "NETLIFY",
          platformConnectionId: connectionId,
          metricType: "builds",
          value: data.builds.minutes,
          unit: "minutes",
          periodStart,
          periodEnd,
          metadata: data.builds,
        },
      })

      await prisma.usageData.create({
        data: {
          userId,
          platform: "NETLIFY",
          platformConnectionId: connectionId,
          metricType: "functions",
          value: data.functions.invocations,
          unit: "invocations",
          periodStart,
          periodEnd,
          metadata: data.functions,
        },
      })
    } catch (error) {
      console.error("Failed to save Netlify usage data:", error)
    }
  },
}
