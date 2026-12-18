
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { communityService } from './community.service';
import type { CreateCommunityChannelCategoryRequest } from './community.types';
import { communityChannelCategoriesQueryKey } from './useCommunityChannelCategories';

export function useCreateCommunityChannelCategory(communityId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateCommunityChannelCategoryRequest) =>
            communityService.createCommunityChannelCategory(
                communityId,
                payload,
            ),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: communityChannelCategoriesQueryKey(communityId),
            });
        },
    });
}
