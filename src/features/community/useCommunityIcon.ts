
import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { communityService } from './community.service';

export const communityIconQueryKey = (communityId: string) => [
    'communities',
    'icon',
    communityId,
];

export function useCommunityIcon(
    communityId: string,
    hasIcon: boolean,
) {
    const query = useQuery({
        queryKey: communityIconQueryKey(communityId),
        queryFn: () => communityService.getCommunityIcon(communityId),
        enabled: Boolean(communityId && hasIcon),
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
    });

    const imageUrl = useMemo(() => {
        if (!query.data) {
            return null;
        }

        return URL.createObjectURL(query.data);
    }, [query.data]);

    useEffect(() => {
        return () => {
            if (imageUrl) {
                URL.revokeObjectURL(imageUrl);
            }
        };
    }, [imageUrl]);

    return {
        imageUrl,
        isLoading: hasIcon && query.isLoading,
        isError: hasIcon && query.isError,
    };
}
