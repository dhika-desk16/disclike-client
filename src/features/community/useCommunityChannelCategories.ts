import { useQuery } from '@tanstack/react-query';

import { communityService } from './community.service';

export function useCommunityChannelCategories(communityId: string) {
    return useQuery({
        queryKey: ['communities', 'channel-categories', communityId],
        queryFn: () =>
            communityService.getCommunityChannelCategories(communityId),
        enabled: Boolean(communityId),
    });
}