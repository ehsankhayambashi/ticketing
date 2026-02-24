import { useState, useCallback, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ticketService } from '@/services/ticket-service'
import { usePolling } from '@/hooks/use-polling'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Pagination } from '@/components/ui/pagination'
import { PageLoader } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { formatDate } from '@/lib/utils'
import { Search, Ticket as TicketIcon, ExternalLink, LayoutDashboard } from 'lucide-react'
import type { Ticket, PaginatedResponse, Status } from '@/types'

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

const statusChangeOptions = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'closed', label: 'Closed' },
]

export function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [data, setData] = useState<PaginatedResponse<Ticket> | null>(null)
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  const status = searchParams.get('status') || ''
  const priority = searchParams.get('priority') || ''
  const search = searchParams.get('search') || ''
  const page = Number(searchParams.get('page')) || 1

  const fetchTickets = useCallback(async () => {
    try {
      const result = await ticketService.getAllTickets({ status: status as '' | Status, priority: priority as '' | 'low' | 'medium' | 'high', search, page })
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
  }, [fetchTickets])

  usePolling(fetchTickets, 10000)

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

  const handleStatusChange = async (ticketId: number, newStatus: string) => {
    setUpdatingId(ticketId)
    try {
      await ticketService.updateTicketStatus(ticketId, newStatus)
      await fetchTickets()
    } catch {
      // Error handled
    } finally {
      setUpdatingId(null)
    }
  }

  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 0

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <LayoutDashboard className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Admin Dashboard</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          View and manage all tickets across the system
        </p>
      </div>

      {/* Stats */}
      {data && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Total" value={data.count} />
          <StatCard label="Open" value={data.results.filter(t => t.status === 'open').length} variant="info" />
          <StatCard label="In Progress" value={data.results.filter(t => t.status === 'in_progress').length} variant="warning" />
          <StatCard label="Closed" value={data.results.filter(t => t.status === 'closed').length} variant="muted" />
        </div>
      )}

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

      {/* Table */}
      {loading ? (
        <PageLoader />
      ) : !data?.results.length ? (
        <EmptyState
          title="No tickets found"
          description="No tickets match your current filters."
          icon={<TicketIcon className="h-8 w-8 text-muted-foreground" />}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">User</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Priority</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.results.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">#{ticket.id}</td>
                    <td className="px-4 py-3">
                      <Link to={`/tickets/${ticket.id}`} className="text-sm font-medium text-foreground hover:text-primary transition-colors">
                        {ticket.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{ticket.user.username}</td>
                    <td className="px-4 py-3">
                      <Badge variant="priority" value={ticket.priority} />
                    </td>
                    <td className="px-4 py-3">
                      <Select
                        options={statusChangeOptions}
                        value={ticket.status}
                        onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                        disabled={updatingId === ticket.id}
                        className="h-8 w-32 text-xs"
                      />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(ticket.created_at)}</td>
                    <td className="px-4 py-3">
                      <Link to={`/tickets/${ticket.id}`}>
                        <Button variant="ghost" size="sm">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {data.results.map((ticket) => (
              <div key={ticket.id} className="rounded-xl border border-border bg-card p-4">
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <span className="font-mono text-xs text-muted-foreground">#{ticket.id}</span>
                    <Link to={`/tickets/${ticket.id}`} className="block text-sm font-medium text-foreground hover:text-primary mt-0.5">
                      {ticket.title}
                    </Link>
                  </div>
                  <Badge variant="priority" value={ticket.priority} />
                </div>
                <div className="mb-3 flex items-center gap-4 text-xs text-muted-foreground">
                  <span>{ticket.user.username}</span>
                  <span>{formatDate(ticket.created_at)}</span>
                </div>
                <Select
                  options={statusChangeOptions}
                  value={ticket.status}
                  onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                  disabled={updatingId === ticket.id}
                  className="h-8 text-xs"
                />
              </div>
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

function StatCard({
  label,
  value,
  variant = 'default',
}: {
  label: string
  value: number
  variant?: 'default' | 'info' | 'warning' | 'muted'
}) {
  const variants = {
    default: 'bg-card border-border',
    info: 'bg-blue-50 border-blue-200',
    warning: 'bg-warning/10 border-warning/30',
    muted: 'bg-muted/50 border-border',
  }

  return (
    <div className={`rounded-xl border p-4 ${variants[variant]}`}>
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold text-foreground">{value}</p>
    </div>
  )
}
