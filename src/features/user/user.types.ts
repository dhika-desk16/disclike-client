
export interface SearchUser {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
    bio: string | null;
}

export interface UserSearchParams {
    q: string;
    limit?: number;
    offset?: number;
}

export interface UserSearchPagination {
    limit: number;
    offset: number;
}

export interface UserSearchResponse {
    users: SearchUser[];
    pagination: UserSearchPagination;
}

export interface UpdateProfileRequest {
    username?: string;
    displayName?: string;
    bio?: string | null;
    avatarUrl?: string | null;
}

export interface UpdateProfileResponse {
    id: string;
    email: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
    bio: string | null;
    emailVerifiedAt?: string | null;
    createdAt?: string;
}