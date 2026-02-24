import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { ticketService } from '@/services/ticket-service'
import { useTicketStore } from '@/stores/ticket-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { ArrowLeft } from 'lucide-react'
import { MockApiError } from '@/services/mock-data'

const createTicketSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200, 'Title is too long'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  priority: z.enum(['low', 'medium', 'high'], {
    required_error: 'Please select a priority',
  }),
})

type CreateTicketForm = z.infer<typeof createTicketSchema>

const priorityOptions = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

export function CreateTicketPage() {
  const navigate = useNavigate()
  const { triggerRefresh } = useTicketStore()
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTicketForm>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: {
      priority: 'medium',
    },
  })

  const onSubmit = async (data: CreateTicketForm) => {
    setLoading(true)
    setServerError('')
    try {
      const ticket = await ticketService.createTicket(data)
      triggerRefresh()
      navigate(`/tickets/${ticket.id}`)
    } catch (err) {
      const message =
        err instanceof MockApiError
          ? err.data.message
          : 'Failed to create ticket. Please try again.'
      setServerError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Create New Ticket</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Fill in the details to submit a new support ticket.
          </p>
        </div>

        {serverError && (
          <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <Input
            id="title"
            label="Title"
            placeholder="Brief summary of the issue"
            error={errors.title?.message}
            {...register('title')}
          />
          <Textarea
            id="description"
            label="Description"
            placeholder="Describe the issue in detail..."
            rows={5}
            error={errors.description?.message}
            {...register('description')}
          />
          <Select
            id="priority"
            label="Priority"
            options={priorityOptions}
            error={errors.priority?.message}
            {...register('priority')}
          />
          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" loading={loading}>
              Submit Ticket
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
