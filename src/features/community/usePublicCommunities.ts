
import { useQuery } from '@tanstack/react-query';

import { communityService } from './community.service';

export const publicCommunitiesQueryKey = [
    'communities',
    'public',
];

export function usePublicCommunities() {
    return useQuery({
        queryKey: publicCommunitiesQueryKey,
        queryFn: () => communityService.getPublicCommunities(50),
    });
}
