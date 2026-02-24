import { useState, useEffect, useCallback, useRef } from 'react'
import type { ApiError } from '@/types'
import { MockApiError } from '@/services/mock-data'

interface UseApiOptions<T> {
  onSuccess?: (data: T) => void
  onError?: (error: ApiError) => void
  immediate?: boolean
}

export function useApi<T>(
  apiCall: () => Promise<T>,
  deps: unknown[] = [],
  options: UseApiOptions<T> = {}
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(options.immediate !== false)
  const [error, setError] = useState<ApiError | null>(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const execute = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await apiCall()
      if (mountedRef.current) {
        setData(result)
        options.onSuccess?.(result)
      }
      return result
    } catch (err) {
      const apiError: ApiError =
        err instanceof MockApiError
          ? { message: err.data.message, errors: err.data.errors }
          : { message: err instanceof Error ? err.message : 'An unexpected error occurred' }

      if (mountedRef.current) {
        setError(apiError)
        options.onError?.(apiError)
      }
      throw apiError
    } finally {
      if (mountedRef.current) {
        setLoading(false)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    if (options.immediate !== false) {
      execute()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [execute])

  return { data, loading, error, execute, setData }
}
