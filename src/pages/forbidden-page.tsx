import { Link } from 'react-router-dom'
import { ShieldX } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ForbiddenPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 rounded-full bg-destructive/10 p-6">
        <ShieldX className="h-12 w-12 text-destructive" />
      </div>
      <h1 className="mb-2 text-4xl font-bold text-foreground">403</h1>
      <p className="mb-2 text-lg font-medium text-foreground">Access Denied</p>
      <p className="mb-8 max-w-md text-sm text-muted-foreground">
        You do not have permission to access this page.
      </p>
      <Link to="/tickets">
        <Button>Go to Tickets</Button>
      </Link>
    </div>
  )
}
