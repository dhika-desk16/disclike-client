import { useMutation, useQueryClient } from '@tanstack/react-query';

import { communityService } from './community.service';
import type { CreateCommunityRequest } from './community.types';
import { meCommunitiesQueryKey } from './useMeCommunities';
import { publicCommunitiesQueryKey } from './usePublicCommunities';

export function useCreateCommunity() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateCommunityRequest) =>
            communityService.createCommunity(payload),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: meCommunitiesQueryKey,
                }),
                queryClient.invalidateQueries({
                    queryKey: publicCommunitiesQueryKey,
                }),
            ]);
        },
    });
}