import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user || !user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const connections = await prisma.platformConnection.findMany({
      where: { userId: user.id as string },
      select: {
        id: true,
        platform: true,
        connectionType: true,
        isActive: true,
        lastSyncAt: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({ connections })
  } catch (error) {
    console.error("Failed to fetch connections:", error)
    return NextResponse.json(
      { error: "Failed to fetch connections" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { platform, connectionType, accessToken, refreshToken, expiresAt, apiToken } = await request.json()

    const connection = await prisma.platformConnection.upsert({
      where: {
        userId_platform: {
          userId: user.id as string,
          platform,
        },
      },
      update: {
        connectionType,
        accessToken: accessToken || undefined,
        refreshToken: refreshToken || undefined,
        expiresAt: expiresAt ? new Date(expiresAt) : undefined,
        apiToken: apiToken || undefined,
        isActive: true,
      },
      create: {
        userId: user.id as string,
        platform,
        connectionType,
        accessToken,
        refreshToken,
        expiresAt: expiresAt ? new Date(expiresAt) : undefined,
        apiToken,
        isActive: true,
      },
    })

    return NextResponse.json({ connection })
  } catch (error) {
    console.error("Failed to save connection:", error)
    return NextResponse.json(
      { error: "Failed to save connection" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const connectionId = searchParams.get("id")

    if (!connectionId) {
      return NextResponse.json(
        { error: "Connection ID is required" },
        { status: 400 }
      )
    }

    await prisma.platformConnection.deleteMany({
      where: {
        id: connectionId,
        userId: user.id as string,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to delete connection:", error)
    return NextResponse.json(
      { error: "Failed to delete connection" },
      { status: 500 }
    )
  }
}
