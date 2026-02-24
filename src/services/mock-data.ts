import type {
  User,
  Ticket,
  TicketResponse,
  Priority,
  Status,
} from '@/types'

// ---------------------------------------------------------------------------
// Fake JWT helpers
// ---------------------------------------------------------------------------

function base64url(str: string): string {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function createFakeJwt(payload: Record<string, unknown>): string {
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = base64url(
    JSON.stringify({ ...payload, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 })
  )
  const signature = base64url('fake-signature-for-demo')
  return `${header}.${body}.${signature}`
}

export function decodeFakeJwt(token: string): Record<string, unknown> | null {
  try {
    const body = token.split('.')[1]
    return JSON.parse(atob(body.replace(/-/g, '+').replace(/_/g, '/')))
  } catch {
    return null
  }
}

// ---------------------------------------------------------------------------
// Simulated network delay
// ---------------------------------------------------------------------------

export function delay(ms: number = 400): Promise<void> {
  const jitter = Math.random() * 200
  return new Promise((resolve) => setTimeout(resolve, ms + jitter))
}

// ---------------------------------------------------------------------------
// Mock error creator
// ---------------------------------------------------------------------------

export class MockApiError extends Error {
  status: number
  data: { message: string; errors?: Record<string, string[]> }

  constructor(status: number, message: string, errors?: Record<string, string[]>) {
    super(message)
    this.name = 'MockApiError'
    this.status = status
    this.data = { message, errors }
  }
}

// ---------------------------------------------------------------------------
// In-memory database
// ---------------------------------------------------------------------------

let nextUserId = 3
let nextTicketId = 6
let nextResponseId = 8

const defaultUsers: User[] = [
  { id: 1, username: 'admin', email: 'admin@example.com', role: 'admin' },
  { id: 2, username: 'user', email: 'user@example.com', role: 'user' },
]

const defaultTickets: Ticket[] = [
  {
    id: 1,
    title: 'Unable to login to the dashboard',
    description: 'I am getting an error "Invalid credentials" when trying to login to the admin dashboard. I have verified my password is correct. This started happening after the last update. Please investigate and resolve this issue.',
    priority: 'high',
    status: 'open',
    user: defaultUsers[1],
    created_at: '2026-02-10T08:30:00Z',
    updated_at: '2026-02-10T08:30:00Z',
  },
  {
    id: 2,
    title: 'Feature request: Dark mode support',
    description: 'It would be great to have a dark mode option in the application. Many users prefer dark themes, especially when working in low-light environments. This would improve the user experience significantly.',
    priority: 'low',
    status: 'open',
    user: defaultUsers[1],
    created_at: '2026-02-12T14:15:00Z',
    updated_at: '2026-02-12T14:15:00Z',
  },
  {
    id: 3,
    title: 'PDF export is generating blank pages',
    description: 'When exporting reports to PDF, the generated file contains blank pages between sections. This issue occurs on all browsers. Screenshots attached. The data appears correctly on screen but the export is broken.',
    priority: 'medium',
    status: 'in_progress',
    user: defaultUsers[1],
    created_at: '2026-02-15T10:00:00Z',
    updated_at: '2026-02-18T09:20:00Z',
  },
  {
    id: 4,
    title: 'API rate limiting is too aggressive',
    description: 'The current rate limit of 100 requests per minute is too low for our automated integration. We need at least 500 requests per minute to keep our data synchronized. Can this be increased for API key authenticated requests?',
    priority: 'high',
    status: 'in_progress',
    user: defaultUsers[0],
    created_at: '2026-02-17T16:45:00Z',
    updated_at: '2026-02-19T11:30:00Z',
  },
  {
    id: 5,
    title: 'Notification emails not being received',
    description: 'Users are reporting that notification emails for ticket updates are not being delivered. This has been happening for approximately 2 days. SMTP settings appear to be correct in the configuration.',
    priority: 'medium',
    status: 'closed',
    user: defaultUsers[1],
    created_at: '2026-02-08T09:00:00Z',
    updated_at: '2026-02-20T15:00:00Z',
  },
]

const defaultResponses: TicketResponse[] = [
  {
    id: 1,
    ticket: 1,
    user: defaultUsers[0],
    message: 'We are investigating this issue. Can you tell us which browser you are using?',
    created_at: '2026-02-10T10:00:00Z',
  },
  {
    id: 2,
    ticket: 1,
    user: defaultUsers[1],
    message: 'I am using Chrome 120 on Windows 11. The issue also happens in Firefox.',
    created_at: '2026-02-10T11:30:00Z',
  },
  {
    id: 3,
    ticket: 3,
    user: defaultUsers[0],
    message: 'We have identified the issue with the PDF export. Working on a fix now.',
    created_at: '2026-02-18T09:20:00Z',
  },
  {
    id: 4,
    ticket: 4,
    user: defaultUsers[0],
    message: 'We are reviewing the rate limit configuration and will update you shortly.',
    created_at: '2026-02-19T11:30:00Z',
  },
  {
    id: 5,
    ticket: 5,
    user: defaultUsers[0],
    message: 'The SMTP configuration had an authentication error. It has been fixed.',
    created_at: '2026-02-20T14:00:00Z',
  },
  {
    id: 6,
    ticket: 5,
    user: defaultUsers[1],
    message: 'Confirmed. I am receiving emails again. Thank you!',
    created_at: '2026-02-20T15:00:00Z',
  },
  {
    id: 7,
    ticket: 2,
    user: defaultUsers[0],
    message: 'Thanks for the suggestion! We have added dark mode to our roadmap for Q2 2026.',
    created_at: '2026-02-13T08:00:00Z',
  },
]

// Passwords stored as plain text for demo purposes only.
// In a real app, these would be hashed with bcrypt.
const passwords: Map<number, string> = new Map([
  [1, 'admin123'],
  [2, 'user123'],
])

// ---------------------------------------------------------------------------
// Database singleton (in-memory, resets on page refresh)
// ---------------------------------------------------------------------------

class MockDatabase {
  users: User[]
  tickets: Ticket[]
  responses: TicketResponse[]
  passwords: Map<number, string>

  constructor() {
    this.users = [...defaultUsers]
    this.tickets = [...defaultTickets]
    this.responses = [...defaultResponses]
    this.passwords = new Map(passwords)
  }

  // --- Users ---------------------------------------------------------------

  findUserByUsername(username: string): User | undefined {
    return this.users.find((u) => u.username === username)
  }

  findUserById(id: number): User | undefined {
    return this.users.find((u) => u.id === id)
  }

  createUser(username: string, email: string, password: string): User {
    const user: User = { id: nextUserId++, username, email, role: 'user' }
    this.users.push(user)
    this.passwords.set(user.id, password)
    return user
  }

  validatePassword(userId: number, password: string): boolean {
    return this.passwords.get(userId) === password
  }

  // --- Tickets -------------------------------------------------------------

  getTicketsForUser(userId: number): Ticket[] {
    return this.tickets.filter((t) => t.user.id === userId)
  }

  getAllTickets(): Ticket[] {
    return [...this.tickets]
  }

  findTicketById(id: number): Ticket | undefined {
    return this.tickets.find((t) => t.id === id)
  }

  createTicket(user: User, title: string, description: string, priority: Priority): Ticket {
    const now = new Date().toISOString()
    const ticket: Ticket = {
      id: nextTicketId++,
      title,
      description,
      priority,
      status: 'open',
      user,
      created_at: now,
      updated_at: now,
    }
    this.tickets.push(ticket)
    return ticket
  }

  updateTicket(id: number, updates: Partial<Pick<Ticket, 'title' | 'description' | 'priority' | 'status'>>): Ticket | undefined {
    const ticket = this.findTicketById(id)
    if (!ticket) return undefined
    Object.assign(ticket, updates, { updated_at: new Date().toISOString() })
    return ticket
  }

  deleteTicket(id: number): boolean {
    const idx = this.tickets.findIndex((t) => t.id === id)
    if (idx === -1) return false
    this.tickets.splice(idx, 1)
    this.responses = this.responses.filter((r) => r.ticket !== id)
    return true
  }

  // --- Responses -----------------------------------------------------------

  getResponsesForTicket(ticketId: number): TicketResponse[] {
    return this.responses.filter((r) => r.ticket === ticketId)
  }

  addResponse(ticketId: number, user: User, message: string): TicketResponse {
    const response: TicketResponse = {
      id: nextResponseId++,
      ticket: ticketId,
      user,
      message,
      created_at: new Date().toISOString(),
    }
    this.responses.push(response)
    // Also update the ticket's updated_at
    const ticket = this.findTicketById(ticketId)
    if (ticket) ticket.updated_at = new Date().toISOString()
    return response
  }
}

export const db = new MockDatabase()
