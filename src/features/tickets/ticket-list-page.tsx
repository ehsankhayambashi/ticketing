import { useCallback, useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ticketService } from '@/services/ticket-service'
import { useTicketStore } from '@/stores/ticket-store'
import { usePolling } from '@/hooks/use-polling'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Pagination } from '@/components/ui/pagination'
import { PageLoader } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { formatDate } from '@/lib/utils'
import { Plus, Search, Ticket as TicketIcon, ArrowRight } from 'lucide-react'
import type { Ticket, PaginatedResponse } from '@/types'

const PAGE_SIZE = 10

const statusOptions = [
  { value: '', label: 'All Statuses' },
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'closed', label: 'Closed' },
]

const priorityOptions = [
  { value: '', label: 'All Priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

export function TicketListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { refreshKey } = useTicketStore()
  const [data, setData] = useState<PaginatedResponse<Ticket> | null>(null)
  const [loading, setLoading] = useState(true)

  const status = searchParams.get('status') || ''
  const priority = searchParams.get('priority') || ''
  const search = searchParams.get('search') || ''
  const page = Number(searchParams.get('page')) || 1

  const fetchTickets = useCallback(async () => {
    try {
      const result = await ticketService.getTickets({ status: status as '' | 'open' | 'in_progress' | 'closed', priority: priority as '' | 'low' | 'medium' | 'high', search, page })
      setData(result)
    } catch {
      // Error handled by interceptor
    } finally {
      setLoading(false)
    }
  }, [status, priority, search, page])

  useEffect(() => {
    setLoading(true)
    fetchTickets()
  }, [fetchTickets, refreshKey])

  usePolling(fetchTickets, 15000)

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams)
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    params.delete('page')
    setSearchParams(params)
  }

  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 0

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">My Tickets</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage and track your support tickets
          </p>
        </div>
        <Link to="/tickets/create">
          <Button>
            <Plus className="h-4 w-4" />
            New Ticket
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search tickets..."
              value={search}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        <Select
          options={statusOptions}
          value={status}
          onChange={(e) => updateFilter('status', e.target.value)}
          className="sm:w-40"
        />
        <Select
          options={priorityOptions}
          value={priority}
          onChange={(e) => updateFilter('priority', e.target.value)}
          className="sm:w-40"
        />
      </div>

      {/* Content */}
      {loading ? (
        <PageLoader />
      ) : !data?.results.length ? (
        <EmptyState
          title="No tickets found"
          description="Create your first ticket to get started, or adjust your filters."
          icon={<TicketIcon className="h-8 w-8 text-muted-foreground" />}
          action={
            <Link to="/tickets/create">
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Create Ticket
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {data.results.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(p) => {
              const params = new URLSearchParams(searchParams)
              params.set('page', String(p))
              setSearchParams(params)
            }}
          />
        </>
      )}
    </div>
  )
}

function TicketCard({ ticket }: { ticket: Ticket }) {
  return (
    <Link
      to={`/tickets/${ticket.id}`}
      className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-muted-foreground">#{ticket.id}</span>
          <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
            {ticket.title}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="status" value={ticket.status} />
          <Badge variant="priority" value={ticket.priority} />
          <span className="text-xs text-muted-foreground">{formatDate(ticket.created_at)}</span>
        </div>
      </div>
      <ArrowRight className="hidden h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary sm:block" />
    </Link>
  )
}
