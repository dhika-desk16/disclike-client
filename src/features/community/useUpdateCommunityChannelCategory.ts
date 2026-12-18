
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { communityService } from './community.service';
import type { UpdateCommunityChannelCategoryRequest } from './community.types';
import { communityChannelCategoriesQueryKey } from './useCommunityChannelCategories';

export function useUpdateCommunityChannelCategory(communityId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            categoryId,
            payload,
        }: {
            categoryId: string;
            payload: UpdateCommunityChannelCategoryRequest;
        }) =>
            communityService.updateCommunityChannelCategory(
                communityId,
                categoryId,
                payload,
            ),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: communityChannelCategoriesQueryKey(communityId),
            });
        },
    });
}
