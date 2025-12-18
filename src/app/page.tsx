import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Trophy, Shield, User } from "lucide-react"

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center space-y-12 py-12">
      <div className="text-center space-y-6 max-w-3xl">
        <h1 className="text-6xl font-extrabold tracking-tight lg:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent-foreground pb-2">
          SmashSlot
        </h1>
        <p className="text-2xl text-muted-foreground font-light">
          The ultimate badminton court booking experience.
          <br />
          <span className="text-base text-muted-foreground/80">Premium courts. Professional coaching. Top-tier equipment.</span>
        </p>
        
        <div className="flex justify-center gap-4 pt-4">
          <Link href="/booking">
            <Button size="lg" className="h-12 px-8 text-lg">
              Book a Court
            </Button>
          </Link>
          <Link href="/auth/signin">
            <Button variant="outline" size="lg" className="h-12 px-8 text-lg">
              Sign In
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
        <Card className="border-t-4 border-t-primary shadow-lg hover:shadow-xl transition-shadow bg-card">
          <CardHeader>
            <Trophy className="w-10 h-10 text-primary mb-2" />
            <CardTitle>Premium Courts</CardTitle>
            <CardDescription>
              Experience our 2 indoor AC courts and 2 outdoor courts with professional flooring.
            </CardDescription>
          </CardHeader>
        </Card>
        
        <Card className="border-t-4 border-t-secondary-foreground shadow-lg hover:shadow-xl transition-shadow bg-card">
          <CardHeader>
            <Shield className="w-10 h-10 text-secondary-foreground mb-2" />
            <CardTitle>Equipment Rental</CardTitle>
            <CardDescription>
              Don't have gear? Rent high-quality Yonex rackets and professional shoes on the spot.
            </CardDescription>
          </CardHeader>
        </Card>
        
        <Card className="border-t-4 border-t-accent-foreground shadow-lg hover:shadow-xl transition-shadow bg-card">
          <CardHeader>
            <User className="w-10 h-10 text-accent-foreground mb-2" />
            <CardTitle>Expert Coaching</CardTitle>
            <CardDescription>
              Book sessions with our certified coaches to take your game to the next level.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  )
}
