import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getResources } from "@/app/actions"
import BookingForm from "./BookingForm"

export default async function BookingPage() {
  const session = await getServerSession(authOptions)
  if (!session) {
    redirect("/auth/signin?callbackUrl=/booking")
  }

  const resources = await getResources()

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Book a Court</h1>
      <BookingForm resources={resources} />
    </div>
  )
}
