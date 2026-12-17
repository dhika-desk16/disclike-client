import { useMutation, useQueryClient } from '@tanstack/react-query';

import { communityService } from './community.service';

import { meCommunitiesQueryKey } from './useMeCommunities';
import { publicCommunitiesQueryKey } from './usePublicCommunities';

export function useDeleteCommunity(communityId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => communityService.deleteCommunity(communityId),
        onSuccess: async () => {
            queryClient.removeQueries({
                queryKey: ['communities', 'detail', communityId],
                exact: true,
            });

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