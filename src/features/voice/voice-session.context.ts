import { createContext, useContext } from 'react';
import type { ConnectionState, Room } from 'livekit-client';

export type VoiceSession = {
  communityId: string;
  channelId: string;
};

export type VoiceSessionValue = {
  room: Room;
  session: VoiceSession | null;
  connectionState: ConnectionState;
  isJoining: boolean;
  error: string | null;
  join: (communityId: string, channelId: string) => Promise<void>;
  leave: () => Promise<void>;
};

export const VoiceSessionContext = createContext<VoiceSessionValue | null>(null);

export function useVoiceSession() {
  const value = useContext(VoiceSessionContext);

  if (!value) {
    throw new Error('useVoiceSession harus dipakai di dalam VoiceSessionProvider.');
  }

  return value;
}