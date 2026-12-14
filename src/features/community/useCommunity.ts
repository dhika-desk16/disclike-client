import { useQuery } from '@tanstack/react-query';

import { communityService } from './community.service';

export function useCommunity(communityId: string) {
    return useQuery({
        queryKey: ['communities', 'detail', communityId],
        queryFn: () => communityService.getCommunity(communityId),
        enabled: Boolean(communityId),
    });
}