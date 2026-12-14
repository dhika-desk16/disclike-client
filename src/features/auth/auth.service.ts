import { api, getApiData } from '@/lib/api';

import type {
    AuthSession,
    AuthUser,
    LoginRequest,
    LogoutResponse,
    RegisterRequest,
    ResendVerificationRequest,
    ResendVerificationResponse,
    VerifyEmailRequest,
    VerifyEmailResponse,
} from './auth.types';

export const authService = {
    
    async register(payload: RegisterRequest): Promise<AuthUser> {
        const response = await api.post('/auth/register', payload);

        return getApiData(response);
    },

    
    async login(payload: LoginRequest): Promise<AuthSession> {
        const response = await api.post('/auth/login', payload);

        return getApiData(response);
    },

    
    async getCurrentUser(): Promise<AuthUser> {
        const response = await api.get('/auth/me');

        return getApiData(response);
    },

    
    async refresh(): Promise<AuthSession> {
        const response = await api.post('/auth/refresh');

        return getApiData(response);
    },

    
    async logout(): Promise<LogoutResponse> {
        const response = await api.post('/auth/logout');

        return getApiData(response);
    },

    
    async verifyEmail(
        payload: VerifyEmailRequest,
    ): Promise<VerifyEmailResponse> {
        const response = await api.post('/auth/verify-email', payload);

        return getApiData(response);
    },

    
    async resendVerification(
        payload: ResendVerificationRequest,
    ): Promise<ResendVerificationResponse> {
        const response = await api.post(
            '/auth/resend-verification',
            payload,
        );

        return getApiData(response);
    },
};
