import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import 'dotenv/config'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding ...')
  
  // Clear existing data (optional, but good for idempotent runs if we didn't use upsert properly on everything)
  // But strictly, we'll just append or fail if unique constraints are hit.
  // Actually, let's delete everything to be clean.
  await prisma.bookingEquipment.deleteMany()
  await prisma.booking.deleteMany()
  await prisma.coachAvailability.deleteMany()
  await prisma.coach.deleteMany()
  await prisma.pricingRule.deleteMany()
  await prisma.equipment.deleteMany()
  await prisma.court.deleteMany()
  await prisma.user.deleteMany()

  const hashedPassword = await bcrypt.hash('password123', 10)

  // 1. Users
  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      name: 'Admin User',
      password: hashedPassword,
      role: 'ADMIN',
    },
  })

  const user = await prisma.user.create({
    data: {
      email: 'user@example.com',
      name: 'Normal User',
      password: hashedPassword,
      role: 'USER',
    },
  })
  
  console.log({ admin, user })

  // 2. Courts
  const courts = [
    { name: 'Indoor Court 1', type: 'INDOOR' },
    { name: 'Indoor Court 2', type: 'INDOOR' },
    { name: 'Outdoor Court 1', type: 'OUTDOOR' },
    { name: 'Outdoor Court 2', type: 'OUTDOOR' },
  ]

  for (const court of courts) {
    await prisma.court.create({
      data: court,
    })
  }

  // 3. Equipment
  const equipment = [
    { name: 'Yonex Racket', type: 'RACKET', quantity: 20 },
    { name: 'Badminton Shoes (Size 42)', type: 'SHOES', quantity: 10 },
  ]

  for (const item of equipment) {
    await prisma.equipment.create({
      data: item,
    })
  }

  // 4. Coaches
  const coaches = [
    { name: 'Coach Mike' },
    { name: 'Coach Sarah' },
    { name: 'Coach John' },
  ]

  for (const coachData of coaches) {
    const coach = await prisma.coach.create({
      data: { name: coachData.name }
    })
    
    // Add default availability: 9-17 Mon-Sun (0-6)
    for (let day = 0; day <= 6; day++) {
       await prisma.coachAvailability.create({
         data: {
           coachId: coach.id,
           dayOfWeek: day,
           startTime: 7, // Extended hours for testing
           endTime: 22
         }
       })
    }
  }

  // 5. Pricing Rules
  const pricingRules = [
    { slug: 'court_base_price', name: 'Court Base Price (Hourly)', value: 400, type: 'FIXED' },
    { slug: 'peak_hour_multiplier', name: 'Peak Hour Multiplier', value: 1.5, type: 'MULTIPLIER', condition: JSON.stringify({ start: 18, end: 21 }) }, // 6-9 PM
    { slug: 'weekend_multiplier', name: 'Weekend Multiplier', value: 1.2, type: 'MULTIPLIER' },
    { slug: 'indoor_premium', name: 'Indoor Court Premium', value: 100, type: 'FIXED' }, // Extra ₹100
    { slug: 'coach_hourly_rate', name: 'Coach Hourly Rate', value: 500, type: 'HOURLY' },
    { slug: 'racket_price', name: 'Racket Rental', value: 100, type: 'FIXED' },
    { slug: 'shoe_price', name: 'Shoe Rental', value: 150, type: 'FIXED' },
  ]

  for (const rule of pricingRules) {
    await prisma.pricingRule.create({
      data: rule,
    })
  }
  
  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
