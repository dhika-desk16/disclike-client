import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';

import { router } from '@/app/router';
import AuthInitializer from '@/features/auth/AuthInitializer';
import { queryClient } from '@/lib/query-client';

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthInitializer>
                <RouterProvider router={router} />
            </AuthInitializer>
        </QueryClientProvider>
    );
}