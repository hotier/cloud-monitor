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

    const costData = await prisma.costData.findMany({
      where: {
        userId: user.id
      },
      orderBy: {
        periodStart: 'desc'
      }
    })

    return NextResponse.json(costData)
  } catch (error) {
    console.error('获取成本数据失败:', error)
    return NextResponse.json({ error: '获取成本数据失败' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const body = await request.json()
    const { platform, amount, currency, period, periodStart, periodEnd, metadata } = body

    if (!platform || !amount || !period || !periodStart || !periodEnd) {
      return NextResponse.json({ error: '缺少必要字段' }, { status: 400 })
    }

    const cost = await prisma.costData.create({
      data: {
        userId: user.id,
        platform: platform as any,
        amount,
        currency: currency || 'USD',
        period,
        periodStart: new Date(periodStart),
        periodEnd: new Date(periodEnd),
        metadata
      }
    })

    return NextResponse.json(cost)
  } catch (error) {
    console.error('创建成本数据失败:', error)
    return NextResponse.json({ error: '创建成本数据失败' }, { status: 500 })
  }
}
