import type {
  Ticket,
  TicketResponse,
  PaginatedResponse,
  CreateTicketRequest,
  UpdateTicketRequest,
  CreateResponseRequest,
  TicketFilters,
} from '@/types'
import { db, delay, MockApiError } from './mock-data'
import { useAuthStore } from '@/stores/auth-store'

const PAGE_SIZE = 10

/**
 * Get the currently authenticated user from Zustand, or throw 401.
 */
function currentUser() {
  const user = useAuthStore.getState().user
  if (!user) throw new MockApiError(401, 'Not authenticated.')
  return user
}

/**
 * Apply filters + search + pagination to a list of tickets.
 */
function paginateAndFilter(
  tickets: Ticket[],
  filters: TicketFilters
): PaginatedResponse<Ticket> {
  let filtered = [...tickets]

  if (filters.status) {
    filtered = filtered.filter((t) => t.status === filters.status)
  }
  if (filters.priority) {
    filtered = filtered.filter((t) => t.priority === filters.priority)
  }
  if (filters.search) {
    const q = filters.search.toLowerCase()
    filtered = filtered.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    )
  }

  // Sort newest first
  filtered.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  const page = filters.page || 1
  const start = (page - 1) * PAGE_SIZE
  const results = filtered.slice(start, start + PAGE_SIZE)

  return {
    count: filtered.length,
    next: start + PAGE_SIZE < filtered.length ? `?page=${page + 1}` : null,
    previous: page > 1 ? `?page=${page - 1}` : null,
    results,
  }
}

/**
 * Mock ticket service.
 *
 * Same interface as the real service so it can be swapped out by
 * simply changing the import.
 */
export const ticketService = {
  getTickets: async (filters: TicketFilters = {}): Promise<PaginatedResponse<Ticket>> => {
    await delay(350)
    const user = currentUser()
    const userTickets = db.getTicketsForUser(user.id)
    return paginateAndFilter(userTickets, filters)
  },

  getTicket: async (id: number): Promise<Ticket> => {
    await delay(300)
    const ticket = db.findTicketById(id)
    if (!ticket) throw new MockApiError(404, 'Ticket not found.')
    return ticket
  },

  createTicket: async (data: CreateTicketRequest): Promise<Ticket> => {
    await delay(500)
    const user = currentUser()

    if (!data.title || data.title.length < 3) {
      throw new MockApiError(400, 'Validation failed.', {
        title: ['Title must be at least 3 characters.'],
      })
    }
    if (!data.description || data.description.length < 10) {
      throw new MockApiError(400, 'Validation failed.', {
        description: ['Description must be at least 10 characters.'],
      })
    }

    return db.createTicket(user, data.title, data.description, data.priority)
  },

  updateTicket: async (id: number, data: UpdateTicketRequest): Promise<Ticket> => {
    await delay(400)
    const ticket = db.updateTicket(id, data)
    if (!ticket) throw new MockApiError(404, 'Ticket not found.')
    return ticket
  },

  deleteTicket: async (id: number): Promise<void> => {
    await delay(400)
    const user = currentUser()
    const ticket = db.findTicketById(id)

    if (!ticket) throw new MockApiError(404, 'Ticket not found.')
    if (ticket.user.id !== user.id && user.role !== 'admin') {
      throw new MockApiError(403, 'You do not have permission to delete this ticket.')
    }

    db.deleteTicket(id)
  },

  getResponses: async (ticketId: number): Promise<TicketResponse[]> => {
    await delay(250)
    const ticket = db.findTicketById(ticketId)
    if (!ticket) throw new MockApiError(404, 'Ticket not found.')
    return db.getResponsesForTicket(ticketId)
  },

  addResponse: async (ticketId: number, data: CreateResponseRequest): Promise<TicketResponse> => {
    await delay(400)
    const user = currentUser()
    const ticket = db.findTicketById(ticketId)
    if (!ticket) throw new MockApiError(404, 'Ticket not found.')
    if (ticket.status === 'closed') {
      throw new MockApiError(400, 'Cannot respond to a closed ticket.')
    }
    return db.addResponse(ticketId, user, data.message)
  },

  // --- Admin endpoints ---------------------------------------------------

  getAllTickets: async (filters: TicketFilters = {}): Promise<PaginatedResponse<Ticket>> => {
    await delay(350)
    const user = currentUser()
    if (user.role !== 'admin') {
      throw new MockApiError(403, 'Admin access required.')
    }
    return paginateAndFilter(db.getAllTickets(), filters)
  },

  updateTicketStatus: async (id: number, status: string): Promise<Ticket> => {
    await delay(400)
    const user = currentUser()
    if (user.role !== 'admin') {
      throw new MockApiError(403, 'Admin access required.')
    }
    const ticket = db.updateTicket(id, { status: status as Ticket['status'] })
    if (!ticket) throw new MockApiError(404, 'Ticket not found.')
    return ticket
  },
}
