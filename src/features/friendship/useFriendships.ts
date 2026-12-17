import {
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import { friendshipService } from './friendship.service';
import type { FriendshipPagination } from './friendship.types';

export const friendshipQueryKeys = {
    all: ['friendships'] as const,
    friends: (params?: FriendshipPagination) =>
        [...friendshipQueryKeys.all, 'friends', params] as const,
    incoming: (params?: FriendshipPagination) =>
        [...friendshipQueryKeys.all, 'incoming', params] as const,
    outgoing: (params?: FriendshipPagination) =>
        [...friendshipQueryKeys.all, 'outgoing', params] as const,
    blocked: () => [...friendshipQueryKeys.all, 'blocked'] as const,
};

function useInvalidateFriendships() {
    const queryClient = useQueryClient();

    return () =>
        queryClient.invalidateQueries({
            queryKey: friendshipQueryKeys.all,
        });
}

export function useFriends(params: FriendshipPagination = {}) {
    return useQuery({
        queryKey: friendshipQueryKeys.friends(params),
        queryFn: () => friendshipService.getFriends(params),
    });
}

export function useIncomingRequests(params: FriendshipPagination = {}) {
    return useQuery({
        queryKey: friendshipQueryKeys.incoming(params),
        queryFn: () => friendshipService.getIncomingRequests(params),
    });
}

export function useOutgoingRequests(params: FriendshipPagination = {}) {
    return useQuery({
        queryKey: friendshipQueryKeys.outgoing(params),
        queryFn: () => friendshipService.getOutgoingRequests(params),
    });
}

export function useBlockedUsers() {
    return useQuery({
        queryKey: friendshipQueryKeys.blocked(),
        queryFn: friendshipService.getBlockedUsers,
    });
}

export function useSendFriendRequest() {
    const invalidate = useInvalidateFriendships();

    return useMutation({
        mutationFn: friendshipService.sendRequest,
        onSuccess: invalidate,
    });
}

export function useAcceptFriendRequest() {
    const invalidate = useInvalidateFriendships();

    return useMutation({
        mutationFn: friendshipService.acceptRequest,
        onSuccess: invalidate,
    });
}

export function useRejectFriendRequest() {
    const invalidate = useInvalidateFriendships();

    return useMutation({
        mutationFn: friendshipService.rejectRequest,
        onSuccess: invalidate,
    });
}

export function useRemoveFriendship() {
    const invalidate = useInvalidateFriendships();

    return useMutation({
        mutationFn: friendshipService.removeFriendship,
        onSuccess: invalidate,
    });
}

export function useBlockUser() {
    const invalidate = useInvalidateFriendships();

    return useMutation({
        mutationFn: friendshipService.blockUser,
        onSuccess: invalidate,
    });
}

export function useUnblockUser() {
    const invalidate = useInvalidateFriendships();

    return useMutation({
        mutationFn: friendshipService.unblockUser,
        onSuccess: invalidate,
    });
}
