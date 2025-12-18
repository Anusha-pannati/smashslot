"use client"

import { useState, useEffect } from "react"
import { getBookingsForDate, calculatePrice, createBookingAction, BookingRequest } from "@/app/actions"
import { format } from "date-fns"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Check, ChevronRight, ChevronLeft, Calendar as CalendarIcon, Clock, User, Shield, Info } from "lucide-react"
import { cn } from "@/lib/utils"

type Resources = {
  courts: any[]
  equipment: any[]
  coaches: any[]
  pricingRules: any[]
}

const STEPS = [
  { id: 1, name: "Date & Time" },
  { id: 2, name: "Extras" },
  { id: 3, name: "Review & Pay" },
]

export default function BookingForm({ resources }: { resources: Resources }) {
  const router = useRouter()
  const [step, setStep] = useState(1)
  
  // State
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"))
  const [bookings, setBookings] = useState<any[]>([])
  
  const [selectedCourt, setSelectedCourt] = useState<string | null>(null)
  const [startTime, setStartTime] = useState<number | null>(null)
  const [duration, setDuration] = useState(1)
  
  const [selectedCoach, setSelectedCoach] = useState<string | null>(null)
  const [selectedEquipment, setSelectedEquipment] = useState<{ [key: string]: number }>({})
  
  const [price, setPrice] = useState(0)
  const [loadingPrice, setLoadingPrice] = useState(false)
  
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  // Fetch bookings when date changes
  useEffect(() => {
    getBookingsForDate(date).then(setBookings)
  }, [date])

  // Calculate price when relevant fields change
  useEffect(() => {
     if (selectedCourt && startTime !== null) {
       setLoadingPrice(true)
       const req: BookingRequest = {
         courtId: selectedCourt,
         date,
         startTime,
         endTime: startTime + duration,
         coachId: selectedCoach || undefined,
         equipment: selectedEquipment
       }
       calculatePrice(req)
         .then(setPrice)
         .catch(console.error)
         .finally(() => setLoadingPrice(false))
     } else {
       setPrice(0)
     }
  }, [date, selectedCourt, startTime, duration, selectedCoach, selectedEquipment])

  const handleNext = () => {
    if (step === 1) {
      if (!selectedCourt || startTime === null) return
    }
    setStep(s => s + 1)
  }

  const handleBack = () => {
    setStep(s => s - 1)
  }

  const handleBooking = async () => {
    if (!selectedCourt || startTime === null) return
    setSubmitting(true)
    setError("")
    
    try {
       const req: BookingRequest = {
         courtId: selectedCourt,
         date,
         startTime,
         endTime: startTime + duration,
         coachId: selectedCoach || undefined,
         equipment: selectedEquipment
       }
       
       const res = await createBookingAction(req)
       if (res.success) {
         router.push("/dashboard")
       } else {
         setError(res.error || "Booking failed")
       }
    } catch (e) {
       setError("An error occurred")
    } finally {
       setSubmitting(false)
    }
  }

  // Helpers
  const isSlotBooked = (courtId: string, hour: number) => {
    return bookings.some(b => 
      b.courtId === courtId && 
      hour >= b.startTime && 
      hour < b.endTime
    )
  }
  
  const getAvailableQuantity = (itemId: string, totalQty: number) => {
    if (startTime === null) return totalQty

    const selectedStart = startTime
    const selectedEnd = startTime + duration
    
    // Find overlapping bookings
    const overlapping = bookings.filter(b => {
      return b.startTime < selectedEnd && b.endTime > selectedStart
    })
    
    let used = 0
    overlapping.forEach(b => {
      // b.items might be undefined if the query didn't return it (should be fixed now)
      if (b.items) {
        const eqItem = b.items.find((i: any) => i.equipmentId === itemId)
        if (eqItem) used += eqItem.quantity
      }
    })
    
    return Math.max(0, totalQty - used)
  }
  
  const getCourtName = (id: string) => resources.courts.find(c => c.id === id)?.name
  const getCoachName = (id: string) => resources.coaches.find(c => c.id === id)?.name

  return (
    <div className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto py-8 px-4">
      <div className="flex-1 space-y-8">
        {/* Progress */}
        <div className="relative">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-muted -z-10 -translate-y-1/2 rounded-full" />
          <div className="flex justify-between items-center">
            {STEPS.map((s) => (
              <div key={s.id} className="flex flex-col items-center gap-2 bg-background px-2">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-sm ring-4 ring-background",
                  step >= s.id ? "bg-primary text-primary-foreground scale-110" : "bg-muted text-muted-foreground"
                )}>
                  {step > s.id ? <Check className="w-5 h-5" /> : s.id}
                </div>
                <span className={cn("text-xs font-semibold uppercase tracking-wider", step >= s.id ? "text-primary" : "text-muted-foreground")}>
                  {s.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Date & Time */}
        {step === 1 && (
          <Card className="border-border shadow-md">
            <CardHeader>
              <CardTitle>Select Date & Time</CardTitle>
              <CardDescription>Choose your preferred court and time slot.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                   <Label className="mb-2 block">Date</Label>
                   <Input 
                     type="date" 
                     value={date} 
                     onChange={(e) => setDate(e.target.value)}
                     min={format(new Date(), "yyyy-MM-dd")}
                     className="h-12 text-lg"
                   />
                 </div>
                 <div>
                   <Label className="mb-2 block">Duration</Label>
                   <Select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="h-12 text-lg">
                     {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} Hour{n > 1 ? 's' : ''}</option>)}
                   </Select>
                 </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Available Slots</Label>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><div className="w-3 h-3 bg-card border border-border rounded-sm"></div> Available</span>
                    <span className="flex items-center gap-1"><div className="w-3 h-3 bg-primary rounded-sm"></div> Selected</span>
                    <span className="flex items-center gap-1"><div className="w-3 h-3 bg-muted border border-transparent rounded-sm"></div> Booked</span>
                  </div>
                </div>
                
                <div className="border border-border rounded-xl overflow-hidden bg-card shadow-sm">
                   <div className="overflow-x-auto">
                     <div className="min-w-[800px] p-6 space-y-6">
                        {/* Header Row */}
                        <div className="flex border-b border-border pb-4">
                           <div className="w-32 flex-shrink-0 font-semibold text-sm text-muted-foreground">Court</div>
                           <div className="flex-1 flex justify-between px-2">
                             {Array.from({ length: 15 }, (_, i) => i + 8).map(h => (
                               <div key={h} className="w-10 text-center text-xs font-medium text-muted-foreground">{h}:00</div>
                             ))}
                           </div>
                        </div>

                        {/* Court Rows */}
                        {resources.courts.map(court => (
                          <div key={court.id} className="flex items-center group">
                            <div className="w-32 flex-shrink-0 pr-4">
                               <div className="font-semibold text-foreground group-hover:text-primary transition-colors">{court.name}</div>
                               <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider bg-muted/50 inline-block px-1.5 py-0.5 rounded mt-1">{court.type}</div>
                            </div>
                            <div className="flex-1 flex justify-between px-2">
                              {Array.from({ length: 15 }, (_, i) => i + 8).map(h => {
                                 const booked = isSlotBooked(court.id, h)
                                 const isSelected = selectedCourt === court.id && startTime !== null && h >= startTime && h < (startTime + duration)
                                 
                                 return (
                                   <button
                                     key={h}
                                     disabled={booked}
                                     onClick={() => {
                                       let valid = true
                                       for(let i=0; i<duration; i++) {
                                         if(isSlotBooked(court.id, h+i)) valid = false
                                       }
                                       
                                       if (valid) {
                                         setSelectedCourt(court.id)
                                         setStartTime(h)
                                       } else {
                                         alert("Selected duration overlaps with an existing booking.")
                                       }
                                     }}
                                     className={cn(
                                       "w-10 h-12 rounded-md transition-all relative flex items-center justify-center",
                                       booked ? "bg-muted cursor-not-allowed opacity-40" : 
                                       isSelected ? "bg-primary text-primary-foreground shadow-md scale-110 z-10" : 
                                       "bg-accent/40 hover:bg-primary/20 hover:scale-105 border border-transparent hover:border-primary/30"
                                     )}
                                   >
                                     {isSelected && <Check className="w-4 h-4" />}
                                   </button>
                                 )
                              })}
                            </div>
                          </div>
                        ))}
                     </div>
                   </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end p-6 bg-muted/10 border-t border-border">
               <Button size="lg" onClick={handleNext} disabled={!selectedCourt || startTime === null}>
                 Next Step <ChevronRight className="w-4 h-4 ml-2" />
               </Button>
            </CardFooter>
          </Card>
        )}

        {/* Step 2: Extras */}
        {step === 2 && (
          <Card className="border-border shadow-md">
            <CardHeader>
              <CardTitle>Add Extras</CardTitle>
              <CardDescription>Enhance your session with equipment or coaching.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              
              <div className="space-y-6">
                 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border border-border p-6 rounded-xl bg-card shadow-sm gap-4">
                    <div className="space-y-1">
                       <div className="flex items-center gap-2">
                         <User className="w-5 h-5 text-primary" />
                         <Label className="text-lg font-semibold text-foreground">Professional Coach</Label>
                       </div>
                       <p className="text-sm text-muted-foreground">Get expert guidance during your session.</p>
                    </div>
                    <Select 
                      className="w-full sm:w-[240px] h-11" 
                      value={selectedCoach || ""} 
                      onChange={(e) => setSelectedCoach(e.target.value || null)}
                    >
                      <option value="">No Coach</option>
                      {resources.coaches.map((c: any) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </Select>
                 </div>
                 
                 <div className="space-y-4">
                   <Label className="text-lg font-semibold text-foreground block mb-2">Equipment Rental</Label>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {resources.equipment.map((item: any) => {
                       const available = getAvailableQuantity(item.id, item.quantity)
                       const currentQty = selectedEquipment[item.id] || 0
                       const isSelected = currentQty > 0
                       
                       return (
                         <div 
                           key={item.id} 
                           className={cn(
                             "flex items-center justify-between border p-4 rounded-xl transition-all",
                             isSelected ? "border-primary bg-primary/5 shadow-sm" : "border-border bg-card"
                           )}
                         >
                            <div className="flex items-center gap-4">
                               <div className={cn(
                                 "p-3 rounded-lg border",
                                 isSelected ? "bg-primary text-primary-foreground border-primary" : "bg-muted border-border"
                               )}>
                                 <Shield className="w-6 h-6" />
                               </div>
                               <div>
                                 <div className="font-semibold text-foreground text-lg">{item.name}</div>
                                 <div className={`text-xs font-medium mt-1 ${available === 0 ? "text-destructive" : "text-muted-foreground"}`}>
                                   {available} available
                                 </div>
                               </div>
                            </div>
                            <div className="flex items-center gap-3 bg-background rounded-lg border border-border p-1">
                               <Button 
                                 variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted"
                                 disabled={currentQty <= 0}
                                 onClick={() => setSelectedEquipment(prev => ({ ...prev, [item.id]: Math.max(0, (prev[item.id] || 0) - 1) }))}
                               >
                                 -
                               </Button>
                               <span className="w-6 text-center font-bold text-foreground">{currentQty}</span>
                               <Button 
                                 variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted"
                                 disabled={currentQty >= available}
                                 onClick={() => setSelectedEquipment(prev => ({ ...prev, [item.id]: (prev[item.id] || 0) + 1 }))}
                               >
                                 +
                               </Button>
                            </div>
                         </div>
                       )
                     })}
                   </div>
                 </div>
              </div>

            </CardContent>
            <CardFooter className="flex justify-between p-6 bg-muted/10 border-t border-border">
               <Button variant="outline" size="lg" onClick={handleBack}>
                 <ChevronLeft className="w-4 h-4 mr-2" /> Back
               </Button>
               <Button size="lg" onClick={handleNext}>
                 Next Step <ChevronRight className="w-4 h-4 ml-2" />
               </Button>
            </CardFooter>
          </Card>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <Card className="border-border shadow-md">
             <CardHeader>
               <CardTitle>Review & Pay</CardTitle>
               <CardDescription>Review your booking details before confirming.</CardDescription>
             </CardHeader>
             <CardContent className="space-y-6">
                <div className="rounded-xl border border-border bg-card p-6 space-y-6 shadow-sm">
                   <h3 className="font-semibold text-lg text-foreground border-b border-border pb-4">Reservation Details</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                      <div className="space-y-1">
                        <span className="text-muted-foreground block text-xs uppercase tracking-wide">Date</span>
                        <span className="font-medium flex items-center gap-2 text-foreground text-lg">
                          <CalendarIcon className="w-5 h-5 text-primary" /> {format(new Date(date), "PPP")}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-muted-foreground block text-xs uppercase tracking-wide">Time</span>
                        <span className="font-medium flex items-center gap-2 text-foreground text-lg">
                          <Clock className="w-5 h-5 text-primary" /> {startTime}:00 - {startTime! + duration}:00 ({duration}h)
                        </span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-muted-foreground block text-xs uppercase tracking-wide">Court</span>
                        <span className="font-medium text-foreground text-lg">{getCourtName(selectedCourt!)}</span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-muted-foreground block text-xs uppercase tracking-wide">Coach</span>
                        <span className="font-medium flex items-center gap-2 text-foreground text-lg">
                          <User className="w-5 h-5 text-primary" /> {selectedCoach ? getCoachName(selectedCoach) : "None"}
                        </span>
                      </div>
                   </div>
                   
                   {Object.keys(selectedEquipment).some(k => selectedEquipment[k] > 0) && (
                     <div className="pt-6 border-t border-border">
                        <span className="text-muted-foreground block mb-3 text-xs uppercase tracking-wide">Equipment</span>
                        <div className="flex flex-wrap gap-3">
                          {Object.entries(selectedEquipment).map(([id, qty]) => {
                             if (qty === 0) return null
                             const item = resources.equipment.find(e => e.id === id)
                             return (
                               <div key={id} className="bg-accent/50 border border-border px-4 py-2 rounded-lg text-sm shadow-sm flex items-center gap-2">
                                  <Shield className="w-4 h-4 text-primary" />
                                  <span className="font-medium">{item?.name}</span>
                                  <span className="font-bold ml-1 bg-primary text-primary-foreground px-2 py-0.5 rounded-md text-xs">x{qty}</span>
                               </div>
                             )
                          })}
                        </div>
                     </div>
                   )}
                </div>
                
                {error && (
                  <div className="p-4 bg-destructive/10 text-destructive rounded-xl text-sm flex items-center gap-3 border border-destructive/20 font-medium">
                     <Info className="w-5 h-5" /> {error}
                  </div>
                )}
             </CardContent>
             <CardFooter className="flex justify-between items-center p-6 bg-muted/10 border-t border-border">
               <Button variant="outline" size="lg" onClick={handleBack} disabled={submitting}>
                 <ChevronLeft className="w-4 h-4 mr-2" /> Back
               </Button>
               <Button size="lg" onClick={handleBooking} disabled={submitting} className="w-48 shadow-lg hover:shadow-xl transition-all">
                 {submitting ? "Processing..." : "Confirm Booking"}
               </Button>
             </CardFooter>
          </Card>
        )}
      </div>

      {/* Summary Sidebar */}
      <div className="w-full lg:w-96">
        <Card className="sticky top-6 border-border shadow-md bg-card">
           <CardHeader className="bg-muted/30 border-b border-border p-6">
             <CardTitle className="text-xl text-foreground">Booking Summary</CardTitle>
           </CardHeader>
           <CardContent className="p-6 space-y-6">
             <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Court Fee</span>
                  <span className="text-foreground font-medium">{loadingPrice ? "..." : price > 0 ? `₹${price.toFixed(2)}` : "-"}</span>
                </div>
                {selectedCoach && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Coach Fee</span>
                    <span className="text-foreground font-medium text-xs bg-muted px-2 py-0.5 rounded">Included</span>
                  </div>
                )}
                {Object.values(selectedEquipment).reduce((a, b) => a + b, 0) > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Equipment</span>
                    <span className="text-foreground font-medium text-xs bg-muted px-2 py-0.5 rounded">Included</span>
                  </div>
                )}
             </div>
             
             <div className="border-t border-border pt-6">
                <div className="flex justify-between items-end mb-2">
                  <span className="font-bold text-foreground text-lg">Total</span>
                  <span className="text-3xl font-extrabold text-primary">{loadingPrice ? "..." : `₹${price.toFixed(2)}`}</span>
                </div>
                <p className="text-xs text-muted-foreground text-right">Includes all taxes and fees</p>
             </div>
           </CardContent>
        </Card>
      </div>
    </div>
  )
}
