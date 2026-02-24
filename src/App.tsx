import { useEffect, useState } from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from '@/routes'
import { useAuthStore } from '@/stores/auth-store'
import { decodeFakeJwt } from '@/services/mock-data'
import { authService } from '@/services/auth-service'
import { PageLoader } from '@/components/ui/spinner'
import { Toaster } from 'sonner'

export default function App() {
  const { refreshToken, setAuth, logout } = useAuthStore()
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      if (refreshToken) {
        try {
          // Decode the stored refresh token to get the userId
          const payload = decodeFakeJwt(refreshToken)
          const userId = payload?.userId as number | undefined

          // Get a fresh access token (mock)
          const tokenResponse = await authService.refreshToken(refreshToken)

          // Fetch user profile from mock DB
          const user = await authService.getMe(userId)
          setAuth(user, tokenResponse.access, refreshToken)
        } catch {
          logout()
        }
      }
      setInitializing(false)
    }

    initAuth()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <PageLoader />
      </div>
    )
  }

  return (
    <>
      <Toaster position="top-right" richColors />
      <RouterProvider router={router} />
    </>
  )
}
