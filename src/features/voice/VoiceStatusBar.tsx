import { Link } from 'react-router';
import { ConnectionState } from 'livekit-client';
import { PhoneOff } from 'lucide-react';

import { useVoiceSession } from '@/features/voice/voice-session.context';

export function VoiceStatusBar() {
  const { session, connectionState, leave } = useVoiceSession();

  if (!session || connectionState === ConnectionState.Disconnected) {
    return null;
  }

  const reconnecting =
    connectionState === ConnectionState.Reconnecting ||
    connectionState === ConnectionState.SignalReconnecting;
  const connecting = connectionState === ConnectionState.Connecting;

  const label = reconnecting
    ? 'Menghubungkan ulang...'
    : connecting
      ? 'Menyambungkan...'
      : 'Suara terhubung';

  return (
    <div className="shrink-0 border-t border-[#1f2023] bg-[#232428] px-3 py-2">
      <div className="flex items-center gap-2">
        <Link
          to={`/community/${session.communityId}/voice/${session.channelId}`}
          className="min-w-0 flex-1 hover:underline"
        >
          <p
            className={`text-xs font-semibold ${
              reconnecting || connecting ? 'text-[#faa61a]' : 'text-[#3ba55d]'
            }`}
          >
            {label}
          </p>
          <p className="truncate text-xs text-[#949ba4]">Voice Channel</p>
        </Link>

        <button
          type="button"
          title="Keluar dari voice"
          aria-label="Keluar dari voice"
          onClick={() => void leave()}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-[#b5bac1] transition hover:bg-[#35373c] hover:text-[#f23f43]"
        >
          <PhoneOff size={16} />
        </button>
      </div>
    </div>
  );
}