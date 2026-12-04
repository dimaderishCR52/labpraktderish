import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from './http';
import { reportApiError } from './unauthorized';

export const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError: reportApiError }),
    mutationCache: new MutationCache({ onError: reportApiError }),
    defaultOptions: {
        queries: {
            staleTime: 30_000,
            retry: (failureCount, error) => {
                if (error instanceof ApiError && error.status !== null && error.status < 500) {
                    return false;
                }
                return failureCount < 1;
            },
        },
        mutations: { retry: false },
    },
});