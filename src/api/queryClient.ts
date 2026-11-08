import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './client'

/** 4xx responses won't change on retry (bad input, no permission), so fail fast. */
function isClientError(error: unknown) {
  return error instanceof ApiError && error.status >= 400 && error.status < 500
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is "fresh" for 30s: navigating between pages reuses it without refetching.
      staleTime: 30_000,
      retry: (failureCount, error) => !isClientError(error) && failureCount < 2,
    },
    mutations: {
      retry: false,
    },
  },
})
