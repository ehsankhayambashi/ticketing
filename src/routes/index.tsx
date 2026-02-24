import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/components/layout/app-layout'
import { AuthLayout } from '@/components/layout/auth-layout'
import { ProtectedRoute } from './protected-route'
import { AdminRoute } from './admin-route'
import { GuestRoute } from './guest-route'
import { LoginPage } from '@/pages/login-page'
import { RegisterPage } from '@/pages/register-page'
import { NotFoundPage } from '@/pages/not-found-page'
import { ForbiddenPage } from '@/pages/forbidden-page'
import { TicketListPage } from '@/features/tickets/ticket-list-page'
import { CreateTicketPage } from '@/features/tickets/create-ticket-page'
import { TicketDetailPage } from '@/features/tickets/ticket-detail-page'
import { AdminDashboardPage } from '@/features/admin/admin-dashboard-page'

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <TicketListPage /> },
          { path: '/tickets', element: <TicketListPage /> },
          { path: '/tickets/create', element: <CreateTicketPage /> },
          { path: '/tickets/:id', element: <TicketDetailPage /> },
          { path: '/forbidden', element: <ForbiddenPage /> },
          {
            element: <AdminRoute />,
            children: [
              { path: '/admin', element: <AdminDashboardPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
