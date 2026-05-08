import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { PrismaClient } from "@prisma/client"
import { cloudflareApiService } from "@/lib/services/cloudflare"
import { vercelApiService } from "@/lib/services/vercel"
import { netlifyApiService } from "@/lib/services/netlify"

const prisma = new PrismaClient()

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user || !user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const connections = await prisma.platformConnection.findMany({
      where: {
        userId: user.id as string,
        isActive: true,
      },
    })

    // 先从数据库获取存储的使用数据
    const storedUsageData = await prisma.usageData.findMany({
      where: {
        userId: user.id as string,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    const usageData: any = {}
    const errors: string[] = []

    // 格式化数据库中的数据供前端使用
    for (const platform of ["CLOUDFLARE", "VERCEL", "NETLIFY"]) {
      const platformData = storedUsageData.filter(d => d.platform === platform)
      if (platformData.length > 0) {
        const platformLower = platform.toLowerCase()
        usageData[platformLower] = {}
        
        // 按 metricType 分组数据
        for (const data of platformData) {
          if (!usageData[platformLower][data.metricType]) {
            usageData[platformLower][data.metricType] = []
          }
          usageData[platformLower][data.metricType].push(data)
        }
        
        // 为了兼容前端，提取最新的数值
        const latestData: any = {}
        for (const metricType in usageData[platformLower]) {
          const metrics = usageData[platformLower][metricType]
          if (metrics.length > 0) {
            latestData[metricType] = {
              count: metrics[0].value,
              used: metrics[0].value,
              ...metrics[0].metadata,
            }
          }
        }
        usageData[platformLower] = latestData
      }
    }

    // 尝试从 API 获取最新数据
    for (const connection of connections) {
      try {
        let data

        if (connection.platform === "CLOUDFLARE") {
          data = await cloudflareApiService.getUsage(connection)
        } else if (connection.platform === "VERCEL") {
          data = await vercelApiService.getUsage(connection)
        } else if (connection.platform === "NETLIFY") {
          data = await netlifyApiService.getUsage(connection)
        }

        if (data) {
          usageData[connection.platform.toLowerCase()] = {
            builds: { 
              count: data.workers?.invocations || data.pages?.builds || 0
            },
            bandwidth: { 
              used: data.r2?.storage || data.workers?.cpuTime || 0
            },
            ...data
          }
          
          await prisma.platformConnection.update({
            where: { id: connection.id },
            data: { lastSyncAt: new Date() },
          })
        }
      } catch (apiError) {
        const errorMessage = apiError instanceof Error ? apiError.message : `Failed to fetch ${connection.platform} data`
        console.error(errorMessage)
        errors.push(errorMessage)
      }
    }

    // 如果有错误但有一些数据，仍然返回数据并附带错误信息
    if (errors.length > 0) {
      return NextResponse.json({ usageData, errors })
    }

    return NextResponse.json({ usageData })
  } catch (error) {
    console.error("Failed to fetch usage data:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch usage data" },
      { status: 500 }
    )
  }
}
