import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const alerts = await prisma.alert.findMany({
      where: {
        userId: user.id
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(alerts)
  } catch (error) {
    console.error('获取告警失败:', error)
    return NextResponse.json({ error: '获取告警失败' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const body = await request.json()
    const { platform, metricType, threshold, notifyChannels } = body

    if (!platform || !metricType || !threshold || !notifyChannels) {
      return NextResponse.json({ error: '缺少必要字段' }, { status: 400 })
    }

    const alert = await prisma.alert.create({
      data: {
        userId: user.id,
        platform: platform as any,
        metricType,
        threshold,
        notifyChannels
      }
    })

    return NextResponse.json(alert)
  } catch (error) {
    console.error('创建告警失败:', error)
    return NextResponse.json({ error: '创建告警失败' }, { status: 500 })
  }
}
