import { useState, useCallback, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ticketService } from '@/services/ticket-service'
import { useAuthStore } from '@/stores/auth-store'
import { useTicketStore } from '@/stores/ticket-store'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { PageLoader } from '@/components/ui/spinner'
import { formatDate } from '@/lib/utils'
import { ArrowLeft, Trash2, MessageSquare, User, Clock } from 'lucide-react'
import type { Ticket, TicketResponse as TicketResponseType } from '@/types'

const responseSchema = z.object({
  message: z.string().min(1, 'Response message is required'),
})

type ResponseForm = z.infer<typeof responseSchema>

export function TicketDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { triggerRefresh } = useTicketStore()
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [responses, setResponses] = useState<TicketResponseType[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [submittingResponse, setSubmittingResponse] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ResponseForm>({
    resolver: zodResolver(responseSchema),
  })

  const fetchData = useCallback(async () => {
    if (!id) return
    try {
      const [ticketData, responsesData] = await Promise.all([
        ticketService.getTicket(Number(id)),
        ticketService.getResponses(Number(id)),
      ])
      setTicket(ticketData)
      setResponses(responsesData)
    } catch {
      navigate('/404', { replace: true })
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleDelete = async () => {
    if (!id || !confirm('Are you sure you want to delete this ticket?')) return
    setDeleting(true)
    try {
      await ticketService.deleteTicket(Number(id))
      triggerRefresh()
      navigate('/tickets')
    } catch {
      // Error handled by interceptor
    } finally {
      setDeleting(false)
    }
  }

  const onSubmitResponse = async (data: ResponseForm) => {
    if (!id) return
    setSubmittingResponse(true)
    try {
      const newResponse = await ticketService.addResponse(Number(id), data)
      setResponses((prev) => [...prev, newResponse])
      reset()
    } catch (err) {
      console.error(err instanceof Error ? err.message : 'Failed to add response')
    } finally {
      setSubmittingResponse(false)
    }
  }

  if (loading) return <PageLoader />
  if (!ticket) return null

  const isOwner = user?.id === ticket.user.id
  const isAdmin = user?.role === 'admin'
  const canDelete = isOwner || isAdmin

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to="/tickets"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Tickets
      </Link>

      {/* Ticket detail */}
      <div className="rounded-xl border border-border bg-card">
        <div className="flex flex-col gap-4 border-b border-border p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm text-muted-foreground">#{ticket.id}</span>
                <Badge variant="status" value={ticket.status} />
                <Badge variant="priority" value={ticket.priority} />
              </div>
              <h1 className="text-xl font-bold text-foreground">{ticket.title}</h1>
            </div>
            {canDelete && (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                loading={deleting}
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">Delete</span>
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" />
              {ticket.user.username}
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Created {formatDate(ticket.created_at)}
            </div>
            {ticket.updated_at !== ticket.created_at && (
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                Updated {formatDate(ticket.updated_at)}
              </div>
            )}
          </div>
        </div>

        <div className="p-6">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
            {ticket.description}
          </p>
        </div>
      </div>

      {/* Responses */}
      <div className="mt-8">
        <div className="mb-4 flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">
            Responses ({responses.length})
          </h2>
        </div>

        {responses.length > 0 ? (
          <div className="flex flex-col gap-3">
            {responses.map((response) => (
              <div
                key={response.id}
                className="rounded-xl border border-border bg-card p-4"
              >
                <div className="mb-2 flex items-center gap-3">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10">
                    <User className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-foreground">
                      {response.user.username}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(response.created_at)}
                    </span>
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground pl-10">
                  {response.message}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
            <p className="text-sm text-muted-foreground">No responses yet. Be the first to respond.</p>
          </div>
        )}

        {/* Add response form */}
        {ticket.status !== 'closed' && (
          <form
            onSubmit={handleSubmit(onSubmitResponse)}
            className="mt-4 rounded-xl border border-border bg-card p-4"
          >
            <Textarea
              id="response-message"
              placeholder="Write your response..."
              rows={3}
              error={errors.message?.message}
              {...register('message')}
            />
            <div className="mt-3 flex justify-end">
              <Button type="submit" size="sm" loading={submittingResponse}>
                Send Response
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
