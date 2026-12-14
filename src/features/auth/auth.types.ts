
export interface AuthUser {
    id: string;
    email: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
    bio: string | null;
    emailVerifiedAt?: string | null;
    createdAt?: string;
}


export interface AuthSession {
    user: AuthUser;
    accessToken: string;
}


export interface RegisterRequest {
    email: string;
    username: string;
    displayName: string;
    password: string;
}


export interface LoginRequest {
    email: string;
    password: string;
}


export interface VerifyEmailRequest {
    token: string;
}


export interface ResendVerificationRequest {
    email: string;
}


export interface VerifyEmailResponse {
    verified: boolean;
}


export interface ResendVerificationResponse {
    accepted: boolean;
}


export interface LogoutResponse {
    loggedOut: boolean;
}
