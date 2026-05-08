import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser()
    if (!user || !user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await prisma.platformConnection.deleteMany({
      where: {
        id: params.id,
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
