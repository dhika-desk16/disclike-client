import axios, {
    AxiosError,
    type AxiosResponse,
    type InternalAxiosRequestConfig,
} from 'axios';

import { useAuthStore } from '@/features/auth/auth.store';

import type { AuthSession } from '@/features/auth/auth.types';


declare module 'axios' {
    interface InternalAxiosRequestConfig<D = any> {
        _retry?: boolean;
    }
}

export interface ApiSuccessResponse<T> {
    success: true;
    message: string;
    data: T;
    meta: unknown;
    timestamp: string;
    path: string;
}

export interface ApiErrorDetail {
    message: string;
}

export interface ApiErrorResponse {
    success: false;
    message: string;
    error: {
        code: string;
        details: ApiErrorDetail[] | null;
    };
    timestamp: string;
    path: string;
}


const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
    throw new Error(
        'VITE_API_BASE_URL belum dikonfigurasi. Periksa file .env.local.',
    );
}


export const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
    },
    timeout: 15_000,
});


export function getApiData<T>(
    response: AxiosResponse<ApiSuccessResponse<T>>,
): T {
    return response.data.data;
}


export function getApiErrorMessage(
    error: unknown,
    fallback = 'Terjadi kesalahan. Silakan coba kembali.',
): string {
    if (!axios.isAxiosError<ApiErrorResponse>(error)) {
        return fallback;
    }

    const response = error.response?.data;

    if (!response) {
        return error.code === AxiosError.ERR_NETWORK
            ? 'Tidak dapat terhubung ke server.'
            : fallback;
    }

    if (response.error?.details?.length) {
        return response.error.details
            .map((detail) => detail.message)
            .join(', ');
    }

    return response.message || fallback;
}


const AUTH_ENDPOINTS_WITHOUT_RETRY = [
    '/auth/login',
    '/auth/register',
    '/auth/refresh',
    '/auth/logout',
    '/auth/verify-email',
    '/auth/resend-verification',
];


function isExcludedAuthEndpoint(url: string | undefined): boolean {
    if (!url) {
        return false;
    }

    return AUTH_ENDPOINTS_WITHOUT_RETRY.some((endpoint) =>
        url.endsWith(endpoint),
    );
}


let refreshPromise: Promise<string> | null = null;


async function refreshAccessToken(): Promise<string> {
    const response = await api.post<ApiSuccessResponse<AuthSession>>(
        '/auth/refresh',
    );

    const session = getApiData(response);

    useAuthStore.getState().setSession(session);

    return session.accessToken;
}


api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const accessToken = useAuthStore.getState().accessToken;

        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        return config;
    },
);


api.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
        if (!axios.isAxiosError(error)) {
            return Promise.reject(error);
        }

        const originalRequest = error.config;

        if (
            !originalRequest ||
            error.response?.status !== 401 ||
            originalRequest._retry ||
            isExcludedAuthEndpoint(originalRequest.url)
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {

            if (!refreshPromise) {
                refreshPromise = refreshAccessToken().finally(() => {
                    refreshPromise = null;
                });
            }

            const newAccessToken = await refreshPromise;


            originalRequest.headers.Authorization =
                `Bearer ${newAccessToken}`;

            return api(originalRequest);
        } catch (refreshError) {

            useAuthStore.getState().clearSession();

            return Promise.reject(refreshError);
        }
    },
);
