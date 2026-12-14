
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { communityService } from './community.service';

import { meCommunitiesQueryKey } from './useMeCommunities';
import { publicCommunitiesQueryKey } from './usePublicCommunities';

export function useJoinCommunity() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (communityId: string) =>
            communityService.joinCommunity(communityId),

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
