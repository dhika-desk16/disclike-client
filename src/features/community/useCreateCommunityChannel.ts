import { useMutation, useQueryClient } from '@tanstack/react-query';

import { communityService } from './community.service';
import type { CreateCommunityChannelRequest } from './community.types';

export const communityChannelsQueryKey = (communityId: string) => [
    'communities',
    'channels',
    communityId,
];

export function useCreateCommunityChannel(communityId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateCommunityChannelRequest) =>
            communityService.createCommunityChannel(communityId, payload),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: communityChannelsQueryKey(communityId),
            });
        },
    });
}