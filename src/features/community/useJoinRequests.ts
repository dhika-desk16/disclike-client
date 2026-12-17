
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { communityService } from './community.service';

import type { JoinRequestStatus } from './community.types';

export const communityJoinRequestsQueryKey = (
    communityId: string,
) => ['communities', 'join-requests', communityId] as const;

export function useJoinRequests(
    communityId: string,
    status?: JoinRequestStatus,
) {
    return useQuery({
        queryKey: [
            ...communityJoinRequestsQueryKey(communityId),
            status ?? 'all',
        ],
        queryFn: () =>
            communityService.getJoinRequests(communityId, status),
        enabled: Boolean(communityId),
    });
}

interface ReviewJoinRequestVariables {
    requestId: string;
    action: 'approve' | 'reject';
}

export function useReviewJoinRequest(communityId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            requestId,
            action,
        }: ReviewJoinRequestVariables) => {
            if (action === 'approve') {
                return communityService.approveJoinRequest(
                    communityId,
                    requestId,
                );
            }

            return communityService.rejectJoinRequest(
                communityId,
                requestId,
            );
        },

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: communityJoinRequestsQueryKey(communityId),
            });
        },
    });
}
