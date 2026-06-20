import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function GET() {
  try {
    const user = await prisma.user.findUnique({
      where: { email: "student@uniassist.com" },
    })

    if (!user) {
      return Response.json({ status: "no_user", message: "User not found in database" })
    }

    const passwordMatch = await bcrypt.compare("password123", user.password)

    return Response.json({
      status: "ok",
      userFound: true,
      passwordMatch,
      userName: user.name,
      email: user.email,
    })
  } catch (error) {
    return Response.json({
      status: "error",
      message: error instanceof Error ? error.message : String(error),
    })
  }
}
