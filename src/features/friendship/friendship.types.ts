export type FriendshipStatus = 'pending' | 'accepted' | 'rejected';

export interface FriendshipUser {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
}

export interface Friendship {
    id: string;
    status: FriendshipStatus;
    createdAt: string;
    updatedAt: string;
    requester: FriendshipUser | null;
    addressee: FriendshipUser | null;
}

export interface BlockedUser {
    id: string;
    createdAt: string;
    user: FriendshipUser | null;
}

export interface FriendshipPagination {
    limit?: number;
    offset?: number;
}

export interface FriendshipMutationResponse {
    message: string;
    data?: Friendship;
}

export interface FriendshipMessageResponse {
    message: string;
}
