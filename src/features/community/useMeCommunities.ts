import { useQuery } from '@tanstack/react-query';

import { communityService } from './community.service';

export const meCommunitiesQueryKey = ['communities', 'me'];

export function useMeCommunities() {
    return useQuery({
        queryKey: meCommunitiesQueryKey,
        queryFn: communityService.getMeCommunities,
    });
}