import { useQuery } from '@tanstack/react-query';

import { communityService } from './community.service';

export const communityChannelCategoriesQueryKey = (
    communityId: string,
) => ['communities', 'channel-categories', communityId];

export function useCommunityChannelCategories(communityId: string) {
    return useQuery({
        queryKey: communityChannelCategoriesQueryKey(communityId),
        queryFn: () =>
            communityService.getCommunityChannelCategories(communityId),
        enabled: Boolean(communityId),
    });
}
