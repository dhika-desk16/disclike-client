import { create } from 'zustand';

import type { AuthSession, AuthUser } from './auth.types';


export type AuthStatus =
    | 'idle'
    | 'loading'
    | 'authenticated'
    | 'unauthenticated';


interface AuthState {
    user: AuthUser | null;
    accessToken: string | null;
    status: AuthStatus;


    setSession: (session: AuthSession) => void;


    setUser: (user: AuthUser) => void;


    setStatus: (status: AuthStatus) => void;


    clearSession: () => void;
}


export const useAuthStore = create<AuthState>()((set) => ({
    user: null,
    accessToken: null,
    status: 'idle',

    setSession: (session) => {
        set({
            user: session.user,
            accessToken: session.accessToken,
            status: 'authenticated',
        });
    },

    setUser: (user) => {
        set({ user });
    },

    setStatus: (status) => {
        set({ status });
    },

    clearSession: () => {
        set({
            user: null,
            accessToken: null,
            status: 'unauthenticated',
        });
    },
}));
