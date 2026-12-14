import { useEffect, type ReactNode } from 'react';

import { authService } from './auth.service';
import { useAuthStore } from './auth.store';


let initializationPromise: Promise<void> | null = null;


function initializeAuth(): Promise<void> {
    if (!initializationPromise) {
        useAuthStore.getState().setStatus('loading');

        initializationPromise = authService.refresh()
            .then((session) => {
                useAuthStore.getState().setSession(session);
            })
            .catch(() => {
                useAuthStore.getState().clearSession();
            })
            .finally(() => {
                initializationPromise = null;
            });
    }

    return initializationPromise;
}

interface AuthInitializerProps {
    children: ReactNode;
}


export default function AuthInitializer({
    children,
}: AuthInitializerProps) {
    const status = useAuthStore((state) => state.status);

    useEffect(() => {
        void initializeAuth();
    }, []);

    if (status === 'idle' || status === 'loading') {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-sm text-muted-foreground">
                    Memulihkan sesi...
                </p>
            </div>
        );
    }

    return children;
}
