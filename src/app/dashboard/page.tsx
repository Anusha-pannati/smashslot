import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getUserBookings } from "@/app/actions"
import { format } from "date-fns"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Calendar, Clock, User, Shield } from "lucide-react"

export default async function Dashboard() {
  const session = await getServerSession(authOptions)
  if (!session) {
    redirect("/auth/signin")
  }

  const bookings = await getUserBookings()

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">My Bookings</h1>
          <p className="text-muted-foreground mt-1">Manage and view your upcoming and past court reservations.</p>
        </div>
        <div className="text-sm text-muted-foreground bg-accent/50 px-3 py-1 rounded-md">
          {bookings.length} Booking{bookings.length !== 1 ? 's' : ''} Total
        </div>
      </div>
      
      {bookings.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center h-60 text-muted-foreground">
             <Calendar className="w-12 h-12 mb-4 opacity-20" />
             <p className="text-lg font-medium">No bookings yet</p>
             <p className="text-sm">Ready to play? Book a court now!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {bookings.map((booking: any) => (
            <Card key={booking.id} className="overflow-hidden hover:shadow-md transition-shadow group">
              <CardHeader className="pb-3 bg-muted/30">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      {booking.court.name}
                    </CardTitle>
                    <div className="text-xs font-medium text-muted-foreground mt-1 uppercase tracking-wider">
                      {booking.court.type} Court
                    </div>
                  </div>
                  <div className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full ${
                    booking.status === 'CONFIRMED' 
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    {booking.status}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-md dark:bg-blue-900/20 dark:text-blue-400">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <span className="font-medium">{format(new Date(booking.date), "EEE, MMM d, yyyy")}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-md dark:bg-purple-900/20 dark:text-purple-400">
                      <Clock className="w-4 h-4" />
                    </div>
                    <span>{booking.startTime}:00 - {booking.endTime}:00</span>
                  </div>
                </div>

                {(booking.coach || booking.items.length > 0) && (
                  <div className="pt-4 border-t border-border space-y-3">
                    {booking.coach && (
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <User className="w-4 h-4" />
                          <span>Coach</span>
                        </div>
                        <span className="font-medium">{booking.coach.name}</span>
                      </div>
                    )}
                    {booking.items.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Shield className="w-4 h-4" />
                          <span>Equipment</span>
                        </div>
                        <div className="flex flex-wrap gap-2 pl-6">
                          {booking.items.map((i: any) => (
                            <span key={i.id} className="inline-flex items-center px-2 py-1 rounded-md bg-accent text-accent-foreground text-xs font-medium">
                              {i.equipment.name} <span className="ml-1 opacity-70">x{i.quantity}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                <div className="pt-4 mt-2 border-t border-border flex justify-between items-center">
                   <span className="text-xs text-muted-foreground font-mono">#{booking.id.slice(-6)}</span>
                   <span className="text-xl font-bold text-primary">₹{booking.totalPrice.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
