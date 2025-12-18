"use client"
import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { User, LogOut, LayoutDashboard, Calendar, ShieldCheck } from "lucide-react"

export default function Navbar() {
  const { data: session } = useSession()

  return (
    <nav className="bg-card text-card-foreground border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex justify-between items-center">
        <Link href="/" className="text-xl font-bold flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-sm">
            <span className="text-primary-foreground font-bold text-lg">S</span>
          </div>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent-foreground">
            SmashSlot
          </span>
        </Link>
        <div className="flex gap-4 items-center">
          <Link href="/booking">
            <Button variant="ghost" className="text-muted-foreground hover:text-primary hover:bg-accent">
              <Calendar className="w-4 h-4 mr-2" /> <span className="hidden sm:inline">Book Now</span>
            </Button>
          </Link>
          
          {session ? (
            <div className="flex items-center gap-4 pl-4 border-l border-border">
              <Link href="/dashboard">
                <Button variant="ghost" className="text-muted-foreground hover:text-primary hover:bg-accent">
                  <User className="w-4 h-4 mr-2" /> <span className="hidden sm:inline">My Bookings</span>
                </Button>
              </Link>
              
              {session.user.role === 'ADMIN' && (
                <Link href="/admin">
                   <Button variant="ghost" className="text-orange-500 hover:text-orange-600 hover:bg-orange-50">
                      <ShieldCheck className="w-4 h-4 mr-2" /> <span className="hidden sm:inline">Admin</span>
                   </Button>
                </Link>
              )}
              
              <div className="flex items-center gap-3">
                 <div className="hidden md:block text-right">
                    <div className="text-sm font-medium">{session.user.name || "User"}</div>
                    <div className="text-xs text-muted-foreground">{session.user.email}</div>
                 </div>
                 <Button 
                   variant="destructive" 
                   size="sm"
                   onClick={() => signOut({ callbackUrl: '/' })}
                   className="shadow-none"
                 >
                   <LogOut className="w-4 h-4" />
                 </Button>
              </div>
            </div>
          ) : (
            <Link href="/auth/signin">
              <Button>Sign In</Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
