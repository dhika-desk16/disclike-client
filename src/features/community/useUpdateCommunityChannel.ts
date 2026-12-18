
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { communityService } from './community.service';
import type { UpdateCommunityChannelRequest } from './community.types';

export const communityChannelsQueryKey = (communityId: string) => [
    'communities',
    'channels',
    communityId,
];

export function useUpdateCommunityChannel(communityId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            channelId,
            payload,
        }: {
            channelId: string;
            payload: UpdateCommunityChannelRequest;
        }) =>
            communityService.updateCommunityChannel(
                communityId,
                channelId,
                payload,
            ),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: communityChannelsQueryKey(communityId),
            });
        },
    });
}
