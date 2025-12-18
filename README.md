# Badminton Booking System (SmashSlot)

A complete Full Stack application for booking badminton courts, built with Next.js 15 (App Router), TypeScript, Prisma, SQLite, and NextAuth.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Initialize Database**
   This will run migrations and seed the database with initial data (users, courts, equipment, coaches, rules).
   ```bash
   npx prisma migrate dev --name init
   npx prisma db seed
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```
   Access the app at `http://localhost:3000`.

## Login Credentials

- **Admin User**:
  - Email: `admin@example.com`
  - Password: `password123`

- **Normal User**:
  - Email: `user@example.com`
  - Password: `password123`
  
- **New Users**:
  - You can sign up for a new account via the "Sign Up" page.

## Features & Architecture

### 1. Multi-Resource Booking Engine
The booking system allows users to reserve a **Court**, optional **Coach**, and multiple **Equipment** items in a single transaction.
- **Atomic Transactions**: All availability checks (Court, Coach, Equipment inventory) and the booking creation happen within a Prisma interactive transaction. This prevents race conditions and ensures data integrity (no double bookings).
- **Step-based UX**: The booking flow is guided through 3 steps: Date/Time -> Extras -> Review.

### 2. Dynamic Pricing Engine
Prices are not hardcoded. They are stored as `PricingRule` records in the database.
- **Stackable Rules**: Base price + Peak Hour Multiplier + Weekend Multiplier + Indoor Premium + Add-ons.
- **Configurable**: Admins can enable/disable rules and update values (e.g., change the peak hour multiplier from 1.5 to 1.8) directly from the dashboard.

### 3. Authentication & Roles
- **NextAuth.js**: Handles session management using JWT strategy.
- **Role-Based Access Control**: 
  - `USER`: Can book slots and view their own history.
  - `ADMIN`: Can view ALL bookings, manage inventory, and configure pricing rules.
- **Signup**: Public registration is enabled for new users.

### 4. Modern UI/UX
The interface has been overhauled to use a cohesive design system based on Tailwind CSS and Radix-like components.
- **Components**: Custom-built accessible components (Cards, Tables, Buttons, Inputs) ensuring visual consistency.
- **Admin Dashboard**: A comprehensive dashboard for admins to filter bookings and manage the facility.
- **Theme**: A clean, professional Slate/Blue theme suitable for a SaaS application.

### 5. Database Schema
- **User**: Auth & Role.
- **Booking**: Central record linked to User, Court, Coach.
- **BookingEquipment**: Join table for inventory tracking per booking.
- **PricingRule**: JSON-based conditions for advanced pricing logic.

## Assumptions
- "Peak Hours" are defined by a start/end hour range in the pricing rule's condition (JSON).
- Equipment inventory is global (shared across all courts).
- Coaches work fixed hours (simplified to daily availability for this MVP).

---
*Ready for interview/production review.*
