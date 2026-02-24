export type Priority = 'low' | 'medium' | 'high'
export type Status = 'open' | 'in_progress' | 'closed'
export type Role = 'admin' | 'user'

export interface User {
  id: number
  username: string
  email: string
  role: Role
}

export interface Ticket {
  id: number
  title: string
  description: string
  priority: Priority
  status: Status
  user: User
  created_at: string
  updated_at: string
}

export interface TicketResponse {
  id: number
  ticket: number
  user: User
  message: string
  created_at: string
}

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  email: string
  password: string
  password_confirm: string
}

export interface AuthResponse {
  access: string
  refresh: string
  user: User
}

export interface CreateTicketRequest {
  title: string
  description: string
  priority: Priority
}

export interface UpdateTicketRequest {
  title?: string
  description?: string
  priority?: Priority
  status?: Status
}

export interface CreateResponseRequest {
  message: string
}

export interface TicketFilters {
  status?: Status | ''
  priority?: Priority | ''
  search?: string
  page?: number
}

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
}
