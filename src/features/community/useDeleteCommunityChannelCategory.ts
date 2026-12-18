
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { communityService } from './community.service';
import { communityChannelCategoriesQueryKey } from './useCommunityChannelCategories';
import { communityChannelsQueryKey } from './useCreateCommunityChannel';

export function useDeleteCommunityChannelCategory(communityId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (categoryId: string) =>
            communityService.deleteCommunityChannelCategory(
                communityId,
                categoryId,
            ),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: communityChannelCategoriesQueryKey(communityId),
                }),
                queryClient.invalidateQueries({
                    queryKey: communityChannelsQueryKey(communityId),
                }),
            ]);
        },
    });
}
