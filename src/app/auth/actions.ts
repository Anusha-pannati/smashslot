"use server"

import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function registerUser(data: any) {
  try {
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    })

    if (existing) {
      return { success: false, error: "User already exists" }
    }

    const hashedPassword = await bcrypt.hash(data.password, 10)

    await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: "USER", // Always USER by default
      },
    })

    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
