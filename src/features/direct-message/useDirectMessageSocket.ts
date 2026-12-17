
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '@/features/auth/auth.store';
import { createSocket } from '@/lib/socket';

import { directMessageQueryKeys } from './useDirectMessages';

export function useDirectMessageSocket(conversationId?: string) {
    const accessToken = useAuthStore((state) => state.accessToken);
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!accessToken || !conversationId) return;

        const socket = createSocket(accessToken);


        const handleConnect = () => {
            socket.emit('direct:join', { conversationId });
        };


        const handleMessageChange = () => {
            queryClient.invalidateQueries({
                queryKey: directMessageQueryKeys.messages(conversationId),
            });

            queryClient.invalidateQueries({
                queryKey: directMessageQueryKeys.conversations(),
            });
        };

        socket.on('connect', handleConnect);

        socket.on('direct:message:created', handleMessageChange);
        socket.on('direct:message:updated', handleMessageChange);
        socket.on('direct:message:deleted', handleMessageChange);

        socket.connect();

        return () => {
            socket.off('connect', handleConnect);

            socket.off('direct:message:created', handleMessageChange);
            socket.off('direct:message:updated', handleMessageChange);
            socket.off('direct:message:deleted', handleMessageChange);


            socket.disconnect();
        };
    }, [accessToken, conversationId, queryClient]);
}
