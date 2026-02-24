import type { LoginRequest, RegisterRequest, AuthResponse, User } from '@/types'
import { db, delay, createFakeJwt, MockApiError } from './mock-data'

/**
 * Mock auth service.
 *
 * Designed to mirror the interface of a real REST API so that swapping
 * to real endpoints later only requires changing this file.
 */
export const authService = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    await delay(500)

    const user = db.findUserByUsername(data.username)
    if (!user || !db.validatePassword(user.id, data.password)) {
      throw new MockApiError(400, 'Invalid credentials. Please try again.')
    }

    const access = createFakeJwt({ userId: user.id, role: user.role, type: 'access' })
    const refresh = createFakeJwt({ userId: user.id, role: user.role, type: 'refresh' })

    return { access, refresh, user }
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    await delay(600)

    const errors: Record<string, string[]> = {}

    if (db.findUserByUsername(data.username)) {
      errors.username = ['A user with this username already exists.']
    }
    if (db.users.some((u) => u.email === data.email)) {
      errors.email = ['A user with this email already exists.']
    }
    if (data.password !== data.password_confirm) {
      errors.password_confirm = ['Passwords do not match.']
    }

    if (Object.keys(errors).length > 0) {
      throw new MockApiError(400, 'Validation failed.', errors)
    }

    const user = db.createUser(data.username, data.email, data.password)

    const access = createFakeJwt({ userId: user.id, role: user.role, type: 'access' })
    const refresh = createFakeJwt({ userId: user.id, role: user.role, type: 'refresh' })

    return { access, refresh, user }
  },

  refreshToken: async (refresh: string): Promise<{ access: string }> => {
    await delay(200)
    // In a real app this would validate the refresh token server-side.
    // Here we just issue a new access token from the same payload.
    void refresh
    const access = createFakeJwt({ mock: true, type: 'access' })
    return { access }
  },

  getMe: async (userId?: number): Promise<User> => {
    await delay(200)
    // In the mock world the caller passes the userId parsed from the JWT.
    // If not supplied we fall back to the first user as a safe default.
    const user = userId ? db.findUserById(userId) : db.users[0]
    if (!user) {
      throw new MockApiError(401, 'User not found. Session expired.')
    }
    return user
  },
}
