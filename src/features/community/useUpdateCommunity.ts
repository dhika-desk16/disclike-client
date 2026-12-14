
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { communityService } from './community.service';

import type { UpdateCommunityRequest } from './community.types';

import { meCommunitiesQueryKey } from './useMeCommunities';
import { publicCommunitiesQueryKey } from './usePublicCommunities';

export function useUpdateCommunity(communityId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: UpdateCommunityRequest) =>
            communityService.updateCommunity(communityId, payload),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: meCommunitiesQueryKey,
                }),
                queryClient.invalidateQueries({
                    queryKey: publicCommunitiesQueryKey,
                }),
                queryClient.invalidateQueries({
                    queryKey: ['communities', 'detail', communityId],
                }),
            ]);
        },
    });
}
