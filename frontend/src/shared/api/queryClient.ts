import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: any) => {
        if (!error?.status) return true;
        return error.status >= 500 && error.status < 600 && failureCount < 2;
      },
      retryDelay: (attempt) =>
        Math.min(1000 * 2 ** attempt, 5000),
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});
