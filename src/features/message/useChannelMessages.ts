
import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useChannelSocket } from './useChannelSocket';
import { messageService } from './message.service';

import type {
    Message,
    MessagesResponse,
} from './message.types';

export function useChannelMessages(
    communityId?: string,
    channelId?: string,
) {
    const queryClient = useQueryClient();

    const queryKey = [
        'messages',
        communityId,
        channelId,
    ];

    const socket = useChannelSocket(
        communityId,
        channelId,
    );

    const query = useQuery({
        queryKey,
        queryFn: () =>
            messageService.getMessages(
                communityId!,
                channelId!,
                50,
            ),
        enabled: Boolean(communityId && channelId),
    });

    useEffect(() => {
        if (!socket || !channelId) return;

        const handleCreated = (message: Message) => {
            if (message.channelId !== channelId) return;

            queryClient.setQueryData<MessagesResponse>(
                queryKey,
                (current) => {
                    if (
                        current?.data.some(
                            (item) => item.id === message.id,
                        )
                    ) {
                        return current;
                    }

                    return {
                        message: 'Messages retrieved successfully',
                        data: [
                            message,
                            ...(current?.data ?? []),
                        ],
                        pagination: current?.pagination ?? {
                            limit: 50,
                            hasMore: false,
                        },
                    };
                },
            );
        };

        const handleUpdated = (message: Message) => {
            if (message.channelId !== channelId) return;

            queryClient.setQueryData<MessagesResponse>(
                queryKey,
                (current) => {
                    if (!current) return current;

                    return {
                        ...current,
                        data: current.data.map((item) =>
                            item.id === message.id
                                ? message
                                : item,
                        ),
                    };
                },
            );
        };

        const handleDeleted = (payload: {
            messageId: string;
            channelId: string;
        }) => {
            if (payload.channelId !== channelId) return;

            queryClient.setQueryData<MessagesResponse>(
                queryKey,
                (current) => {
                    if (!current) return current;

                    return {
                        ...current,
                        data: current.data.map((item) =>
                            item.id === payload.messageId
                                ? {
                                    ...item,
                                    content: null,
                                    isDeleted: true,
                                }
                                : item,
                        ),
                    };
                },
            );
        };

        socket.on('message:created', handleCreated);
        socket.on('message:updated', handleUpdated);
        socket.on('message:deleted', handleDeleted);

        return () => {
            socket.off('message:created', handleCreated);
            socket.off('message:updated', handleUpdated);
            socket.off('message:deleted', handleDeleted);
        };
    }, [socket, channelId, queryClient]);

    return {
        ...query,
        socket,
    };
}
