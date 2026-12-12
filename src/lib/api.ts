import axios, {
    AxiosError,
    type AxiosResponse,
} from 'axios';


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
