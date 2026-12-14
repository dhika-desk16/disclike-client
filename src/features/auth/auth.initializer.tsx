import { useEffect, type ReactNode } from 'react';

import { authService } from './auth.service';
import { useAuthStore } from './auth.store';


let initializationPromise: Promise<void> | null = null;


function initializeAuth(): Promise<void> {
    if (initializationPromise) {
        return initializationPromise;
    }

    const authStore = useAuthStore.getState();

    authStore.setStatus('loading');

    initializationPromise = authService
        .refresh()
        .then((session) => {
            useAuthStore.getState().setSession(session);
        })
        .catch(() => {

            useAuthStore.getState().clearSession();
        })
        .finally(() => {
            initializationPromise = null;
        });

    return initializationPromise;
}

interface AuthInitializerProps {
    children: ReactNode;
}


export function AuthInitializer({
    children,
}: AuthInitializerProps) {
    useEffect(() => {
        void initializeAuth();
    }, []);

    return children;
}
