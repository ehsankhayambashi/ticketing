import { Outlet } from 'react-router-dom'
import { Ticket } from 'lucide-react'

export function AuthLayout() {
  return (
    <div className="flex min-h-screen">
      {/* Left side - branding */}
      <div className="hidden flex-1 flex-col items-center justify-center bg-primary p-12 lg:flex">
        <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-foreground/10">
          <Ticket className="h-8 w-8 text-primary-foreground" />
        </div>
        <h1 className="mb-3 text-3xl font-bold text-primary-foreground">TicketFlow</h1>
        <p className="max-w-md text-center text-lg leading-relaxed text-primary-foreground/70">
          A modern ticketing system to manage, track and resolve support requests efficiently.
        </p>
      </div>

      {/* Right side - form */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="flex items-center gap-2 mb-8 lg:hidden">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
            <Ticket className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">TicketFlow</span>
        </div>
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
