import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const body = await request.json()

    const alert = await prisma.alert.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    })

    if (!alert) {
      return NextResponse.json({ error: '告警不存在' }, { status: 404 })
    }

    const updatedAlert = await prisma.alert.update({
      where: { id: params.id },
      data: body
    })

    return NextResponse.json(updatedAlert)
  } catch (error) {
    console.error('更新告警失败:', error)
    return NextResponse.json({ error: '更新告警失败' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const alert = await prisma.alert.findFirst({
      where: {
        id: params.id,
        userId: user.id
      }
    })

    if (!alert) {
      return NextResponse.json({ error: '告警不存在' }, { status: 404 })
    }

    await prisma.alert.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除告警失败:', error)
    return NextResponse.json({ error: '删除告警失败' }, { status: 500 })
  }
}
