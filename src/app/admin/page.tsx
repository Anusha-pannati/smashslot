import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { getAllBookings } from "@/app/actions"
import AdminClientPage from "./AdminClientPage"

export default async function AdminPage() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    redirect("/")
  }

  const bookings = await getAllBookings()
  const pricingRules = await prisma.pricingRule.findMany()
  const courts = await prisma.court.findMany()
  const equipment = await prisma.equipment.findMany()

  return (
    <AdminClientPage 
      bookings={bookings}
      pricingRules={pricingRules}
      courts={courts}
      equipment={equipment}
    />
  )
}
