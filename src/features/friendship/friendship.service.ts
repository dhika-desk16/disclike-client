import { api, getApiData } from '@/lib/api';

import type {
    BlockedUser,
    Friendship,
    FriendshipMessageResponse,
    FriendshipMutationResponse,
    FriendshipPagination,
} from './friendship.types';

const BASE_URL = '/friendships';

export const friendshipService = {
    async getFriends(params?: FriendshipPagination): Promise<Friendship[]> {
        const response = await api.get(BASE_URL, { params });
        return getApiData(response);
    },

    async getIncomingRequests(
        params?: FriendshipPagination,
    ): Promise<Friendship[]> {
        const response = await api.get(`${BASE_URL}/requests/incoming`, {
            params,
        });
        return getApiData(response);
    },

    async getOutgoingRequests(
        params?: FriendshipPagination,
    ): Promise<Friendship[]> {
        const response = await api.get(`${BASE_URL}/requests/outgoing`, {
            params,
        });
        return getApiData(response);
    },

    async getBlockedUsers(): Promise<BlockedUser[]> {
        const response = await api.get(`${BASE_URL}/blocks`);
        return getApiData(response);
    },

    async sendRequest(userId: string): Promise<FriendshipMutationResponse> {
        const response = await api.post(`${BASE_URL}/requests/${userId}`);
        return getApiData(response);
    },

    async acceptRequest(
        friendshipId: string,
    ): Promise<FriendshipMutationResponse> {
        const response = await api.patch(
            `${BASE_URL}/requests/${friendshipId}/accept`,
        );
        return getApiData(response);
    },

    async rejectRequest(
        friendshipId: string,
    ): Promise<FriendshipMutationResponse> {
        const response = await api.patch(
            `${BASE_URL}/requests/${friendshipId}/reject`,
        );
        return getApiData(response);
    },

    async removeFriendship(
        friendshipId: string,
    ): Promise<FriendshipMessageResponse> {
        const response = await api.delete(`${BASE_URL}/${friendshipId}`);
        return getApiData(response);
    },

    async blockUser(userId: string): Promise<FriendshipMessageResponse> {
        const response = await api.post(`${BASE_URL}/blocks/${userId}`);
        return getApiData(response);
    },

    async unblockUser(userId: string): Promise<FriendshipMessageResponse> {
        const response = await api.delete(`${BASE_URL}/blocks/${userId}`);
        return getApiData(response);
    },
};
