import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { RoomAudioRenderer, RoomContext } from '@livekit/components-react';
import {
    ConnectionState,
    DisconnectReason,
    Room,
    RoomEvent,
} from 'livekit-client';

import { useAuthStore } from '@/features/auth/auth.store';
import { voiceService } from '@/features/voice/voice.service';
import {
    VoiceSessionContext,
    type VoiceSession,
    type VoiceSessionValue,
} from '@/features/voice/voice-session.context';

const STORAGE_KEY = 'voice-session';

function readStoredSession(): VoiceSession | null {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        return raw ? (JSON.parse(raw) as VoiceSession) : null;
    } catch {
        return null;
    }
}

function writeStoredSession(session: VoiceSession | null) {
    try {
        if (session) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
        else sessionStorage.removeItem(STORAGE_KEY);
    } catch { /* empty */ }
}

export function VoiceSessionProvider({ children }: { children: ReactNode }) {

    const [room] = useState(
        () => new Room({ adaptiveStream: true, dynacast: true }),
    );

    const user = useAuthStore((state) => state.user);

    const [session, setSession] = useState<VoiceSession | null>(null);
    const [connectionState, setConnectionState] = useState<ConnectionState>(
        room.state,
    );
    const [isJoining, setIsJoining] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sessionRef = useRef<VoiceSession | null>(null);
    const attemptRef = useRef(0);
    const unloadingRef = useRef(false);
    const hadUserRef = useRef(false);

    const updateSession = useCallback((next: VoiceSession | null) => {
        sessionRef.current = next;
        setSession(next);
    }, []);


    useEffect(() => {
        const handleState = (state: ConnectionState) => {
            setConnectionState(state);
        };

        const handleDisconnected = (reason?: DisconnectReason) => {
            updateSession(null);
            setIsJoining(false);


            if (!unloadingRef.current) writeStoredSession(null);


            if (reason !== undefined && reason !== DisconnectReason.CLIENT_INITIATED) {
                setError(
                    reason === DisconnectReason.DUPLICATE_IDENTITY
                        ? 'Akun Anda bergabung dari tab atau perangkat lain.'
                        : 'Koneksi voice terputus dan gagal tersambung kembali.',
                );
            }
        };

        const handlePageHide = () => {
            unloadingRef.current = true;
            void room.disconnect();
        };


        const handlePageShow = () => {
            unloadingRef.current = false;
        };

        room.on(RoomEvent.ConnectionStateChanged, handleState);
        room.on(RoomEvent.Disconnected, handleDisconnected);
        window.addEventListener('pagehide', handlePageHide);
        window.addEventListener('pageshow', handlePageShow);

        return () => {
            room.off(RoomEvent.ConnectionStateChanged, handleState);
            room.off(RoomEvent.Disconnected, handleDisconnected);
            window.removeEventListener('pagehide', handlePageHide);
            window.removeEventListener('pageshow', handlePageShow);
            void room.disconnect();
        };
    }, [room, updateSession]);

    const leave = useCallback(async () => {
        attemptRef.current += 1;
        writeStoredSession(null);
        updateSession(null);
        setError(null);
        setIsJoining(false);

        await room.disconnect();
    }, [room, updateSession]);

    const join = useCallback(
        async (communityId: string, channelId: string) => {
            const current = sessionRef.current;


            if (
                current?.communityId === communityId &&
                current.channelId === channelId &&
                room.state !== ConnectionState.Disconnected
            ) {
                return;
            }

            const attempt = ++attemptRef.current;
            const isStale = () => attempt !== attemptRef.current;

            setError(null);
            setIsJoining(true);

            try {

                if (room.state !== ConnectionState.Disconnected) {
                    await room.disconnect();
                }
                if (isStale()) return;

                updateSession({ communityId, channelId });

                const credentials = await voiceService.createToken(
                    communityId,
                    channelId,
                );
                if (isStale()) return;

                await room.connect(credentials.serverUrl, credentials.token);

                if (isStale()) {
                    await room.disconnect();
                    return;
                }

                writeStoredSession({ communityId, channelId });


                room.localParticipant.setCameraEnabled(true).catch(() => undefined);
            } catch {
                if (!isStale()) {
                    updateSession(null);
                    setError(
                        'Gagal bergabung ke voice channel. Periksa izin dan koneksi Anda.',
                    );
                }
            } finally {
                if (!isStale()) setIsJoining(false);
            }
        },
        [room, updateSession],
    );





    useEffect(() => {
        if (user) {
            hadUserRef.current = true;
            return;
        }

        if (!hadUserRef.current) return;
        hadUserRef.current = false;

        attemptRef.current += 1;
        writeStoredSession(null);
        void room.disconnect();
    }, [user, room]);


    const userId = user?.id;

    useEffect(() => {
        if (!userId) return;

        const stored = readStoredSession();
        if (!stored) return;


        queueMicrotask(() => {
            void join(stored.communityId, stored.channelId);
        });
    }, [userId, join]);

    const value = useMemo<VoiceSessionValue>(
        () => ({ room, session, connectionState, isJoining, error, join, leave }),
        [room, session, connectionState, isJoining, error, join, leave],
    );

    return (
        <VoiceSessionContext.Provider value={value}>
            <RoomContext.Provider value={room}>
                <RoomAudioRenderer />
                {children}
            </RoomContext.Provider>
        </VoiceSessionContext.Provider>
    );
}