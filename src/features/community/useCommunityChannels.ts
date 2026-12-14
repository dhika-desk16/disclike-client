import { useQuery } from '@tanstack/react-query';

import { communityService } from './community.service';

export function useCommunityChannels(communityId: string) {
    return useQuery({
        queryKey: ['communities', 'channels', communityId],
        queryFn: () => communityService.getCommunityChannels(communityId),
        enabled: Boolean(communityId),
    });
}