import { useEffect, useState } from 'react';
import type { Socket } from 'socket.io-client';

import { useAuthStore } from '@/features/auth/auth.store';
import { createSocket } from '@/lib/socket';

export function useChannelSocket(
    communityId?: string,
    channelId?: string,
) {
    const accessToken = useAuthStore(
        (state) => state.accessToken,
    );

    const [socket, setSocket] = useState<Socket | null>(null);

    useEffect(() => {
        if (!accessToken || !communityId || !channelId) {
            return;
        }

        const client = createSocket(accessToken);

        client.on('connect', () => {
            setSocket(client);
            client.emit('channel:join', {
                communityId,
                channelId,
            });
        });

        client.connect();

        return () => {
            if (client.connected) {
                client.emit('channel:leave', {
                    channelId,
                });
            }

            client.disconnect();
        };
    }, [accessToken, communityId, channelId]);

    return socket;
}
