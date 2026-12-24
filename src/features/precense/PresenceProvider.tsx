
import {
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

import { useAuthStore } from '@/features/auth/auth.store';
import { createSocket } from '@/lib/socket';

import {
    PresenceContext,
    type PresenceContextValue,
} from './presence.context';

type PresencePayload = {
    userId?: unknown;
};

type PresenceSnapshotPayload = {
    userIds?: unknown;
};

type PresenceState = {
    accessToken: string | null;
    onlineUserIds: Set<string>;
    isPresenceConnected: boolean;
};

const INITIAL_PRESENCE_STATE: PresenceState = {
    accessToken: null,
    onlineUserIds: new Set(),
    isPresenceConnected: false,
};

export function PresenceProvider({ children }: { children: ReactNode }) {
    const accessToken = useAuthStore((state) => state.accessToken);

    const [presenceState, setPresenceState] = useState<PresenceState>(
        INITIAL_PRESENCE_STATE,
    );

    useEffect(() => {
        if (!accessToken) return;

        const socket = createSocket(accessToken);

        const handleConnect = () => {
            console.log('[Presence] Connected:', socket.id);

            setPresenceState((previous) => ({
                accessToken,
                onlineUserIds:
                    previous.accessToken === accessToken
                        ? previous.onlineUserIds
                        : new Set(),
                isPresenceConnected: true,
            }));

            socket.emit('presence:sync');
        };

        const handleDisconnect = (reason: string) => {
            console.log('[Presence] Disconnected:', reason);

            setPresenceState({
                accessToken,
                onlineUserIds: new Set(),
                isPresenceConnected: false,
            });
        };

        const handleSnapshot = (payload: PresenceSnapshotPayload) => {
            console.log('[Presence] Snapshot received:', payload);
            if (!Array.isArray(payload?.userIds)) return;

            const userIds = payload.userIds.filter(
                (userId): userId is string =>
                    typeof userId === 'string' && userId.length > 0,
            );

            setPresenceState((previous) => ({
                accessToken,
                onlineUserIds: new Set(userIds),
                isPresenceConnected:
                    previous.accessToken === accessToken &&
                    previous.isPresenceConnected,
            }));
        };

        const handleOnline = (payload: PresencePayload) => {
            if (typeof payload?.userId !== 'string') return;
            console.log('[Presence] Friend online:', payload);

            setPresenceState((previous) => {
                const onlineUserIds =
                    previous.accessToken === accessToken
                        ? new Set(previous.onlineUserIds)
                        : new Set<string>();

                onlineUserIds.add(payload.userId as string);

                return {
                    accessToken,
                    onlineUserIds,
                    isPresenceConnected: previous.isPresenceConnected,
                };
            });
        };

        const handleOffline = (payload: PresencePayload) => {
            if (typeof payload?.userId !== 'string') return;
            console.log('[Presence] Friend offline:', payload);

            setPresenceState((previous) => {
                const onlineUserIds =
                    previous.accessToken === accessToken
                        ? new Set(previous.onlineUserIds)
                        : new Set<string>();

                onlineUserIds.delete(payload.userId as string);

                return {
                    accessToken,
                    onlineUserIds,
                    isPresenceConnected: previous.isPresenceConnected,
                };
            });
        };

        socket.on('connect', handleConnect);
        socket.on('disconnect', handleDisconnect);
        socket.on('presence:snapshot', handleSnapshot);
        socket.on('presence:online', handleOnline);
        socket.on('presence:offline', handleOffline);

        socket.connect();

        return () => {
            socket.off('connect', handleConnect);
            socket.off('disconnect', handleDisconnect);
            socket.off('presence:snapshot', handleSnapshot);
            socket.off('presence:online', handleOnline);
            socket.off('presence:offline', handleOffline);

            socket.disconnect();
        };
    }, [accessToken]);

    const value = useMemo<PresenceContextValue>(
        () => ({
            onlineUserIds:
                presenceState.accessToken === accessToken
                    ? presenceState.onlineUserIds
                    : new Set(),
            isPresenceConnected:
                presenceState.accessToken === accessToken &&
                presenceState.isPresenceConnected,
        }),
        [accessToken, presenceState],
    );

    return (
        <PresenceContext.Provider value={value}>
            {children}
        </PresenceContext.Provider>
    );
}
