import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth-store'
import { authService } from '@/services/auth-service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MockApiError } from '@/services/mock-data'

const registerSchema = z
  .object({
    username: z.string().min(3, 'Username must be at least 3 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    password_confirm: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.password_confirm, {
    message: 'Passwords do not match',
    path: ['password_confirm'],
  })

type RegisterForm = z.infer<typeof registerSchema>

export function RegisterPage() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true)
    setServerError('')
    try {
      const response = await authService.register(data)
      setAuth(response.user, response.access, response.refresh)
      navigate('/tickets')
    } catch (err) {
      if (err instanceof MockApiError && err.data.errors) {
        const apiErrors = err.data.errors
        Object.entries(apiErrors).forEach(([field, messages]) => {
          if (field in registerSchema.shape) {
            setError(field as keyof RegisterForm, {
              message: messages[0],
            })
          }
        })
      } else {
        const message =
          err instanceof MockApiError
            ? err.data.message
            : 'Registration failed. Please try again.'
        setServerError(message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Create an account</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Get started with your new account
        </p>
      </div>

      {serverError && (
        <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <Input
          id="username"
          label="Username"
          placeholder="Choose a username"
          error={errors.username?.message}
          {...register('username')}
        />
        <Input
          id="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          id="password"
          label="Password"
          type="password"
          placeholder="Create a password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          id="password_confirm"
          label="Confirm Password"
          type="password"
          placeholder="Confirm your password"
          error={errors.password_confirm?.message}
          {...register('password_confirm')}
        />
        <Button type="submit" loading={loading} className="mt-2 w-full">
          Create Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
