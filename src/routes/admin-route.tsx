import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth-store'

export function AdminRoute() {
  const { user } = useAuthStore()

  if (user?.role !== 'admin') {
    return <Navigate to="/tickets" replace />
  }

  return <Outlet />
}
