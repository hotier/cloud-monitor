import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export const cloudflareApiService = {
  async getUsage(connection: any) {
    const token = connection.accessToken || connection.apiToken
    let accountId = connection.accountId

    if (!token) {
      throw new Error("Cloudflare API token not found. Please check your API credentials.")
    }

    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    }

    const baseUrl = "https://api.cloudflare.com/client/v4"

    if (!accountId) {
      accountId = await this.fetchAccountId(baseUrl, headers)
    }

    // 并行获取数据
    const [pagesData, workersData, r2Data] = await Promise.all([
      this.fetchPagesUsage(baseUrl, accountId, headers),
      this.fetchWorkersData(baseUrl, accountId, headers),
      this.fetchR2Usage(baseUrl, accountId, headers),
    ])

    const usageData = {
      workers: workersData,
      pages: pagesData,
      d1: { databases: 0, totalQueries: 0, storage: 0 },
      r2: r2Data,
    }

    await this.saveUsageData(connection.userId, connection.id, usageData)

    return {
      ...usageData,
      lastUpdated: new Date().toISOString(),
    }
  },

  async fetchAccountId(baseUrl: string, headers: any): Promise<string | null> {
    try {
      const response = await fetch(`${baseUrl}/accounts`, { headers })
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error("Failed to fetch Cloudflare accounts:", errorText)
        return null
      }

      const data = await response.json()
      
      if (data.result && data.result.length > 0) {
        return data.result[0].id
      }
      
      return null
    } catch (error) {
      console.error("Error fetching Cloudflare account:", error)
      return null
    }
  },

  async fetchWorkersData(baseUrl: string, accountId: string | null, headers: any) {
    try {
      if (!accountId) {
        return { invocations: 0, cpuTime: 0, errors: 0, subdomain: '', scriptsCount: 0 }
      }

      // 获取 Workers 子域
      const subdomainResponse = await fetch(
        `${baseUrl}/accounts/${accountId}/workers/subdomain`,
        { headers }
      )
      
      let subdomain = ''
      if (subdomainResponse.ok) {
        const data = await subdomainResponse.json()
        subdomain = data.result?.subdomain || ''
      }

      // 尝试获取 Workers 脚本列表
      const scriptsResponse = await fetch(
        `${baseUrl}/accounts/${accountId}/workers/scripts`,
        { headers }
      )
      
      let scriptsCount = 0
      if (scriptsResponse.ok) {
        const data = await scriptsResponse.json()
        scriptsCount = data.result?.length || 0
      }

      // 只使用真实数据，不估算
      return {
        invocations: 0, // 真实使用数据需要 Analytics API
        cpuTime: 0, // 真实使用数据需要 Analytics API
        errors: 0,
        scriptsCount,
        subdomain,
      }
    } catch (error) {
      console.log("Workers data not available, using defaults")
      return { invocations: 0, cpuTime: 0, errors: 0, subdomain: '', scriptsCount: 0 }
    }
  },

  async fetchPagesUsage(baseUrl: string, accountId: string | null, headers: any) {
    try {
      if (!accountId) {
        return { builds: 0, buildMinutes: 0, projects: 0 }
      }

      const response = await fetch(
        `${baseUrl}/accounts/${accountId}/pages/projects`,
        { headers }
      )

      if (!response.ok) {
        return { builds: 0, buildMinutes: 0, projects: 0 }
      }

      const data = await response.json()
      
      const projects = data.result?.length || 0
      let totalBuilds = 0
      let latestDeployment = null

      if (data.result && data.result.length > 0) {
        // 为每个项目获取部署记录
        for (const project of data.result) {
          try {
            const deploymentsResponse = await fetch(
              `${baseUrl}/accounts/${accountId}/pages/projects/${project.name}/deployments`,
              { headers }
            )
            if (deploymentsResponse.ok) {
              const deploymentsData = await deploymentsResponse.json()
              totalBuilds += deploymentsData.result?.length || 0
              
              if (!latestDeployment && deploymentsData.result?.length > 0) {
                latestDeployment = deploymentsData.result[0]
              }
            }
          } catch (e) {
            // 忽略单个项目的错误
          }
        }
      }

      // 只使用真实数据
      return {
        builds: totalBuilds,
        buildMinutes: 0, // 真实构建时间需要额外API
        projects,
        latestDeployment,
      }
    } catch (error) {
      console.log("Failed to fetch Pages usage")
      return { builds: 0, buildMinutes: 0, projects: 0 }
    }
  },

  async fetchR2Usage(baseUrl: string, accountId: string | null, headers: any) {
    try {
      if (!accountId) {
        return { buckets: 0, objects: 0, storage: 0 }
      }

      const response = await fetch(
        `${baseUrl}/accounts/${accountId}/r2/buckets`,
        { headers }
      )

      if (!response.ok) {
        return { buckets: 0, objects: 0, storage: 0 }
      }

      const data = await response.json()
      
      const buckets = data.result?.length || 0
      let totalObjects = 0
      let totalStorage = 0

      // 尝试获取每个存储桶的详细信息
      if (data.result && data.result.length > 0) {
        for (const bucket of data.result) {
          try {
            const bucketDetailResponse = await fetch(
              `${baseUrl}/accounts/${accountId}/r2/buckets/${bucket.name}`,
              { headers }
            )
            if (bucketDetailResponse.ok) {
              const bucketData = await bucketDetailResponse.json()
              if (bucketData.result) {
                totalObjects += bucketData.result.object_count || 0
                totalStorage += bucketData.result.size || 0
              }
            }
          } catch (e) {
            // 忽略单个存储桶的错误
          }
        }
      }

      // 只使用真实数据
      return {
        buckets,
        objects: totalObjects,
        storage: totalStorage,
      }
    } catch (error) {
      console.log("Failed to fetch R2 usage")
      return { buckets: 0, objects: 0, storage: 0 }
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
          platform: "CLOUDFLARE",
          platformConnectionId: connectionId,
          metricType: "workers",
          value: data.workers.invocations,
          unit: "invocations",
          periodStart,
          periodEnd,
          metadata: data.workers,
        },
      })

      await prisma.usageData.create({
        data: {
          userId,
          platform: "CLOUDFLARE",
          platformConnectionId: connectionId,
          metricType: "pages",
          value: data.pages.builds,
          unit: "builds",
          periodStart,
          periodEnd,
          metadata: data.pages,
        },
      })

      await prisma.usageData.create({
        data: {
          userId,
          platform: "CLOUDFLARE",
          platformConnectionId: connectionId,
          metricType: "r2",
          value: data.r2.storage,
          unit: "bytes",
          periodStart,
          periodEnd,
          metadata: data.r2,
        },
      })
    } catch (error) {
      console.error("Failed to save Cloudflare usage data:", error)
    }
  },
}
