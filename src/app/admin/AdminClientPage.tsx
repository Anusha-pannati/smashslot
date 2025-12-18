"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import AdminBookings from "./AdminBookings"
import AdminPricing from "./AdminPricing"
import AdminResources from "./AdminResources"
import { Calendar, DollarSign, LayoutDashboard, Settings } from "lucide-react"

export default function AdminClientPage({ 
  bookings, 
  pricingRules, 
  courts, 
  equipment 
}: { 
  bookings: any[], 
  pricingRules: any[], 
  courts: any[], 
  equipment: any[] 
}) {
  const [activeTab, setActiveTab] = useState("bookings")

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
           <p className="text-slate-500">Manage bookings, pricing, and facility resources.</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab("bookings")}
            className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'bookings' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
          >
            <Calendar className="w-4 h-4" />
            Bookings
          </button>
          <button
            onClick={() => setActiveTab("resources")}
            className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'resources' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Resources
          </button>
          <button
            onClick={() => setActiveTab("pricing")}
            className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'pricing' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
          >
            <DollarSign className="w-4 h-4" />
            Pricing
          </button>
        </div>
      </div>

      <div className="min-h-[500px]">
        {activeTab === "bookings" && <AdminBookings bookings={bookings} />}
        {activeTab === "resources" && <AdminResources courts={courts} equipment={equipment} />}
        {activeTab === "pricing" && <AdminPricing rules={pricingRules} />}
      </div>
    </div>
  )
}
