"use server"

import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { revalidatePath } from "next/cache"

export async function getResources() {
  const courts = await prisma.court.findMany()
  const equipment = await prisma.equipment.findMany()
  const coaches = await prisma.coach.findMany({ include: { availabilities: true } })
  const pricingRules = await prisma.pricingRule.findMany({ where: { isActive: true } })
  return { courts, equipment, coaches, pricingRules }
}

export async function getBookingsForDate(dateStr: string) {
  const date = new Date(dateStr)
  const startOfDay = new Date(date)
  startOfDay.setHours(0, 0, 0, 0)
  const endOfDay = new Date(date)
  endOfDay.setHours(23, 59, 59, 999)

  const bookings = await prisma.booking.findMany({
    where: {
      date: {
        gte: startOfDay,
        lte: endOfDay,
      },
      status: "CONFIRMED",
    },
    select: {
      courtId: true,
      startTime: true,
      endTime: true,
      coachId: true,
      items: {
        select: {
          equipmentId: true,
          quantity: true
        }
      }
    }
  })
  return bookings
}

export type BookingRequest = {
  courtId: string
  date: string // ISO string
  startTime: number
  endTime: number
  coachId?: string
  equipment?: { [equipmentId: string]: number }
}

export async function calculatePrice(request: BookingRequest) {
  const { courtId, date: dateStr, startTime, endTime, coachId, equipment } = request
  const date = new Date(dateStr)
  
  const rules = await prisma.pricingRule.findMany({ where: { isActive: true } })
  const court = await prisma.court.findUnique({ where: { id: courtId } })
  if (!court) throw new Error("Court not found")

  const getRule = (slug: string) => rules.find(r => r.slug === slug)
  
  let total = 0
  const duration = endTime - startTime
  
  // Base Court Price
  const baseRate = getRule('court_base_price')?.value || 20
  
  // Hour by Hour calculation for Peak
  let hourlyCourtCost = 0
  for (let h = startTime; h < endTime; h++) {
    let hourRate = baseRate
    
    // Check Peak
    const peakRule = getRule('peak_hour_multiplier')
    if (peakRule && peakRule.condition) {
       const cond = JSON.parse(peakRule.condition)
       if (h >= cond.start && h < cond.end) {
         hourRate *= peakRule.value
       }
    }
    hourlyCourtCost += hourRate
  }
  
  let courtCost = hourlyCourtCost
  
  // Weekend Multiplier
  const day = date.getDay()
  const isWeekend = day === 0 || day === 6
  if (isWeekend) {
    const multiplier = getRule('weekend_multiplier')?.value || 1
    courtCost *= multiplier
  }
  
  // Indoor Premium
  if (court.type === 'INDOOR') {
     const rule = getRule('indoor_premium')
     if (rule) courtCost += rule.value
  }

  total += courtCost

  // Coach
  if (coachId) {
    const coachRate = getRule('coach_hourly_rate')?.value || 0
    total += (coachRate * duration)
  }

  // Equipment
  if (equipment) {
    for (const [eqId, qty] of Object.entries(equipment)) {
       if (qty > 0) {
         const item = await prisma.equipment.findUnique({ where: { id: eqId } })
         if (item) {
           let price = 0
           if (item.type === 'RACKET') price = getRule('racket_price')?.value || 0
           if (item.type === 'SHOES') price = getRule('shoe_price')?.value || 0
           total += (price * qty)
         }
       }
    }
  }
  
  return total
}

export async function createBookingAction(request: BookingRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return { success: false, error: "Unauthorized" }
  }

  const { courtId, date: dateStr, startTime, endTime, coachId, equipment } = request
  const date = new Date(dateStr)
  // Normalize date to midnight for storage
  const bookingDate = new Date(date)
  bookingDate.setHours(0,0,0,0)
  
  try {
    const price = await calculatePrice(request)
    
    const result = await prisma.$transaction(async (tx) => {
       // Check Court Availability
       const existingBooking = await tx.booking.findFirst({
         where: {
           courtId,
           date: bookingDate,
           status: "CONFIRMED",
           OR: [
             {
               startTime: { lt: endTime },
               endTime: { gt: startTime }
             }
           ]
         }
       })
       
       if (existingBooking) {
         throw new Error("Court is already booked for this time slot.")
       }
       
       // Check Coach Availability
       if (coachId) {
         const coachBooking = await tx.booking.findFirst({
           where: {
             coachId,
             date: bookingDate,
             status: "CONFIRMED",
             OR: [
               { startTime: { lt: endTime }, endTime: { gt: startTime } }
             ]
           }
         })
         
         if (coachBooking) {
            throw new Error("Coach is not available for this time slot.")
         }
         
         const dayOfWeek = date.getDay()
         const avails = await tx.coachAvailability.findMany({
           where: { coachId, dayOfWeek }
         })
         const isCovered = avails.some(a => a.startTime <= startTime && a.endTime >= endTime)
         if (!isCovered) throw new Error("Coach is not working at this time.")
       }
       
       // Check Equipment Stock
       if (equipment) {
         for (const [eqId, qty] of Object.entries(equipment)) {
           if (qty > 0) {
             const item = await tx.equipment.findUnique({ where: { id: eqId } })
             if (!item) throw new Error("Equipment not found")
             
             const overlappingBookings = await tx.booking.findMany({
                where: {
                  date: bookingDate,
                  status: "CONFIRMED",
                  OR: [
                    { startTime: { lt: endTime }, endTime: { gt: startTime } }
                  ]
                },
                include: { items: true }
             })
             
             let usedQty = 0
             for (const b of overlappingBookings) {
               const eqItem = b.items.find(i => i.equipmentId === eqId)
               if (eqItem) usedQty += eqItem.quantity
             }
             
             if (usedQty + qty > item.quantity) {
               throw new Error(`Not enough ${item.name} available.`)
             }
           }
         }
       }
       
       const booking = await tx.booking.create({
         data: {
           userId: session.user.id,
           courtId,
           coachId: coachId || null,
           date: bookingDate,
           startTime,
           endTime,
           totalPrice: price,
           items: {
             create: equipment ? Object.entries(equipment).filter(([,q]) => q > 0).map(([id, q]) => ({
               equipmentId: id,
               quantity: q
             })) : []
           }
         }
       })
       return booking
    })
    
    revalidatePath('/dashboard')
    revalidatePath('/booking')
    return { success: true, bookingId: result.id }
    
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getUserBookings() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return []
  
  const bookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: { court: true, coach: true, items: { include: { equipment: true } } },
    orderBy: { createdAt: 'desc' }
  })
  
  // Plain object for serialization
  return JSON.parse(JSON.stringify(bookings))
}

// Admin Actions
export async function getAllBookings() {
  const session = await getServerSession(authOptions)
  if (session?.user.role !== 'ADMIN') throw new Error("Unauthorized")

  const bookings = await prisma.booking.findMany({
    include: { 
      user: { select: { name: true, email: true } },
      court: true, 
      coach: true, 
      items: { include: { equipment: true } } 
    },
    orderBy: { createdAt: 'desc' }
  })

  return JSON.parse(JSON.stringify(bookings))
}

export async function togglePricingRule(id: string, active: boolean) {
  const session = await getServerSession(authOptions)
  if (session?.user.role !== 'ADMIN') throw new Error("Unauthorized")
  await prisma.pricingRule.update({ where: { id }, data: { isActive: active } })
  revalidatePath('/admin')
}

export async function updatePricingRule(id: string, value: number) {
  const session = await getServerSession(authOptions)
  if (session?.user.role !== 'ADMIN') throw new Error("Unauthorized")
  await prisma.pricingRule.update({ where: { id }, data: { value } })
  revalidatePath('/admin')
}
