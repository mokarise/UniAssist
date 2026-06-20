import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return new Response("Unauthorized", { status: 401 })

  const { name, email } = await req.json()
  if (!name || !email) return new Response("Name and email are required", { status: 400 })

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: { name, email },
  })

  return Response.json({ success: true, name: updated.name, email: updated.email })
}
