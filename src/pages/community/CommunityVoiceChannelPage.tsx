import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useParams } from 'react-router';
import {
  useChat,
  useConnectionState,
  useIsSpeaking,
  useLocalParticipant,
  useParticipants,
  useTracks,
  VideoTrack,
} from '@livekit/components-react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Users,
  Volume2,
  MessageSquare,
  Send,
  ScreenShare,
  ScreenShareOff,
} from 'lucide-react';
import { ConnectionState, Track } from 'livekit-client';

import { useVoiceSession } from '@/features/voice/voice-session.context';

const AVATAR_COLORS = ['#5865f2', '#3ba55d', '#faa61a', '#ed4245', '#eb459e', '#00a8fc'];

const avatarColor = (id: string) => {
  let sum = 0;
  for (let i = 0; i < id.length; i += 1) sum += id.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
};

const formatTime = (timestamp: number) =>
  new Date(timestamp).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

type TrackRef = ReturnType<typeof useTracks>[number];

function gridClass(count: number) {
  if (count <= 1) return 'grid-cols-1 max-w-3xl';
  if (count === 2) return 'grid-cols-1 md:grid-cols-2 max-w-5xl';
  if (count <= 4) return 'grid-cols-2 max-w-5xl';
  return 'grid-cols-2 lg:grid-cols-3 max-w-6xl';
}

function ParticipantTile({
  trackRef,
  isLocal,
}: {
  trackRef: TrackRef;
  isLocal: boolean;
}) {
  const participant = trackRef.participant;
  const isSpeaking = useIsSpeaking(participant);
  const displayName = participant.name || participant.identity;
  const micOn = participant.isMicrophoneEnabled;

  const publication = trackRef.publication;
  const cameraOn =
    !!publication && !!publication.track && !publication.isMuted;

  return (
    <div
      className={`relative aspect-video overflow-hidden rounded-lg bg-[#2b2d31] transition-shadow ${isSpeaking ? 'ring-[3px] ring-[#3ba55d]' : 'ring-1 ring-[#1f2023]'
        }`}
    >
      {cameraOn ? (
        <VideoTrack
          trackRef={trackRef}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-full text-3xl font-semibold text-white transition-shadow ${isSpeaking ? 'ring-4 ring-[#3ba55d]' : ''
              }`}
            style={{ backgroundColor: avatarColor(participant.identity) }}
          >
            {displayName.charAt(0).toUpperCase()}
          </div>
        </div>
      )}
      <div className="absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded bg-black/60 px-2 py-1 text-sm font-medium text-white">
        {!micOn && <MicOff size={14} className="shrink-0 text-[#f23f43]" />}
        <span className="truncate">
          {displayName}
          {isLocal ? ' (Anda)' : ''}
        </span>
      </div>
    </div>
  );
}

function ScreenShareTile({
  trackRef,
  isLocal,
}: {
  trackRef: TrackRef;
  isLocal: boolean;
}) {
  const participant = trackRef.participant;
  const displayName = participant.name || participant.identity;

  return (
    <div className="relative h-full min-h-0 w-full overflow-hidden rounded-lg bg-black ring-1 ring-[#1f2023]">
      {trackRef.publication?.track ? (
        <VideoTrack
          trackRef={trackRef}
          className="h-full w-full object-contain"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-[#949ba4]">
          Menunggu screen share...
        </div>
      )}

      <div className="absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded bg-black/60 px-2 py-1 text-sm font-medium text-white">
        <ScreenShare size={14} className="shrink-0 text-[#3ba55d]" />
        <span className="truncate">
          {isLocal
            ? 'Anda sedang berbagi layar'
            : `${displayName} sedang berbagi layar`}
        </span>
      </div>
    </div>
  );
}

function ControlButton({
  title,
  onClick,
  disabled,
  off,
  active,
  danger,
  children,
}: {
  title: string;
  onClick: () => void;
  disabled?: boolean;
  off?: boolean;
  active?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  const color = danger
    ? 'bg-[#da373c] text-white hover:bg-[#a12828]'
    : active
      ? 'bg-[#248046] text-white hover:bg-[#1a6334]'
      : off
        ? 'bg-white text-[#1e1f22] hover:bg-[#dbdee1]'
        : 'bg-[#2b2d31] text-white hover:bg-[#383a40]';

  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className={`flex h-12 w-12 items-center justify-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${color}`}
    >
      {children}
    </button>
  );
}

/* ---------- chat voice channel ---------- */
function VoiceChannelChat() {
  const { chatMessages, send, isSending } = useChat();
  const { localParticipant } = useLocalParticipant();

  const [text, setText] = useState('');
  const [sendError, setSendError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
  }, [chatMessages.length]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const content = text.trim();
    if (!content || isSending) return;

    setSendError(null);

    try {
      await send(content);
      setText('');
    } catch {
      setSendError('Pesan gagal dikirim.');
    }
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col border-l border-[#1f2023] bg-[#18191c]">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-[#1f2023] px-4 shadow-sm">
        <MessageSquare size={18} className="shrink-0 text-[#80848e]" />
        <span className="truncate text-[15px] font-semibold text-white">
          Chat
        </span>
      </header>

      <div
        ref={listRef}
        className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3 [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]"
      >
        {chatMessages.length === 0 && (
          <p className="py-6 text-center text-sm text-[#949ba4]">
            Belum ada pesan. Mulai percakapan!
          </p>
        )}

        {chatMessages.map((message) => {
          const identity = message.from?.identity ?? 'unknown';
          const name = message.from?.name || identity;
          const isMe = identity === localParticipant.identity;

          return (
            <div
              key={message.id ?? `${identity}-${message.timestamp}`}
              className="flex gap-3"
            >
              <div
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                style={{ backgroundColor: avatarColor(identity) }}
              >
                {name.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="truncate text-[15px] font-medium text-white">
                    {name}
                    {isMe ? ' (Anda)' : ''}
                  </span>
                  <span className="text-[11px] text-[#949ba4]">
                    {formatTime(message.timestamp)}
                  </span>
                </div>

                <p className="whitespace-pre-wrap break-words text-[15px] leading-[1.375rem] text-[#dbdee1]">
                  {message.message}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {sendError && (
        <p className="px-4 pb-1 text-xs text-[#f23f43]">{sendError}</p>
      )}

      <form onSubmit={handleSubmit} className="shrink-0 px-4 pb-5 pt-2">
        <div className="flex items-center gap-2 rounded-lg bg-[#383a40] px-3">
          <input
            value={text}
            maxLength={1000}
            onChange={(event) => setText(event.target.value)}
            placeholder="Kirim pesan"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] text-[#dbdee1] outline-none placeholder:text-[#6d6f78]"
          />

          <button
            type="submit"
            title="Kirim"
            aria-label="Kirim"
            disabled={!text.trim() || isSending}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-[#b5bac1] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}

function VoiceRoomContent({
  onLeave,
}: {
  onLeave: () => void;
}) {
  const cameraTracks = useTracks([
    {
      source: Track.Source.Camera,
      withPlaceholder: true,
    },
  ]);
  const screenTracks = useTracks([Track.Source.ScreenShare]);

  const participants = useParticipants();
  const connectionState = useConnectionState();
  const {
    localParticipant,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenShareEnabled,
  } = useLocalParticipant();

  const reconnecting =
    connectionState === ConnectionState.Reconnecting ||
    connectionState === ConnectionState.SignalReconnecting;

  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const toggleCamera = useCallback(async () => {
    setCameraLoading(true);
    setCameraError(null);

    try {
      await localParticipant.setCameraEnabled(!isCameraEnabled);
    } catch {
      setCameraError(
        'Tidak dapat mengakses kamera. Periksa izin browser dan perangkat kamera.',
      );
    } finally {
      setCameraLoading(false);
    }
  }, [localParticipant, isCameraEnabled]);

  const [micLoading, setMicLoading] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const toggleMicrophone = useCallback(async () => {
    setMicLoading(true);
    setMicError(null);

    try {
      await localParticipant.setMicrophoneEnabled(
        !isMicrophoneEnabled,
      );
    } catch {
      setMicError('Tidak dapat mengakses mikrofon. Periksa izin browser dan perangkat audio.');
    } finally {
      setMicLoading(false);
    }
  }, [localParticipant, isMicrophoneEnabled]);

  const [screenLoading, setScreenLoading] = useState(false);
  const [screenError, setScreenError] = useState<string | null>(null);

  // getDisplayMedia tidak tersedia di sebagian besar browser mobile
  const canShareScreen =
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getDisplayMedia === 'function';

  const toggleScreenShare = useCallback(async () => {
    setScreenLoading(true);
    setScreenError(null);

    try {
      // Audio layar tidak diikutkan karena backend hanya mengizinkan SCREEN_SHARE (video)
      await localParticipant.setScreenShareEnabled(!isScreenShareEnabled, {
        audio: false,
      });
    } catch (err) {
      // User menekan "Batal" di dialog pilih layar -> bukan error
      const cancelled =
        err instanceof DOMException &&
        (err.name === 'NotAllowedError' || err.name === 'AbortError');

      if (!cancelled) {
        setScreenError('Tidak dapat membagikan layar. Periksa izin browser.');
      }
    } finally {
      setScreenLoading(false);
    }
  }, [localParticipant, isScreenShareEnabled]);

  const errorMessage = micError ?? cameraError ?? screenError;
  const hasScreenShare = screenTracks.length > 0;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-[#101113]">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-[#1f2023] bg-[#18191c] px-4 shadow-sm">
        <div className="flex min-w-0 items-center gap-2">
          <Volume2 size={20} className="shrink-0 text-[#80848e]" />
          <span className="truncate text-[15px] font-semibold text-white">
            Voice Channel
          </span>
        </div>

        <span className="flex items-center gap-1.5 text-xs text-[#b5bac1]">
          <Users size={14} />
          {participants.length} peserta
        </span>
      </header>

      {reconnecting && (
        <div
          role="status"
          className="shrink-0 bg-[#faa61a]/15 px-4 py-1.5 text-center text-xs font-medium text-[#faa61a]"
        >
          Koneksi terputus. Menghubungkan ulang...
        </div>
      )}

      {hasScreenShare ? (
        <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
          {/* Stage: layar yang dibagikan */}
          <div
            className={`grid min-h-0 flex-1 auto-rows-fr gap-3 ${screenTracks.length > 1 ? 'md:grid-cols-2' : 'grid-cols-1'
              }`}
          >
            {screenTracks.map((trackRef) => (
              <ScreenShareTile
                key={`${trackRef.participant.identity}-${trackRef.source}`}
                trackRef={trackRef}
                isLocal={
                  trackRef.participant.identity === localParticipant.identity
                }
              />
            ))}
          </div>

          {/* Strip peserta */}
          <div className="flex shrink-0 gap-3 overflow-x-auto pb-1 [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
            {cameraTracks.map((trackRef) => (
              <div
                key={`${trackRef.participant.identity}-${trackRef.source}`}
                className="w-44 shrink-0"
              >
                <ParticipantTile
                  trackRef={trackRef}
                  isLocal={
                    trackRef.participant.identity === localParticipant.identity
                  }
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-4 [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
          <div className={`grid w-full gap-3 ${gridClass(cameraTracks.length)}`}>
            {cameraTracks.map((trackRef) => (
              <ParticipantTile
                key={`${trackRef.participant.identity}-${trackRef.source}`}
                trackRef={trackRef}
                isLocal={
                  trackRef.participant.identity === localParticipant.identity
                }
              />
            ))}
          </div>
        </div>
      )}

      <footer className="flex shrink-0 flex-col items-center gap-3 px-4 pb-5 pt-3">
        {errorMessage && (
          <p
            role="alert"
            className="max-w-md rounded bg-[#f23f43]/10 px-3 py-1.5 text-center text-xs text-[#f23f43]"
          >
            {errorMessage}
          </p>
        )}

        <div className="flex items-center justify-center gap-3">
          <ControlButton
            title={isMicrophoneEnabled ? 'Matikan Mic' : 'Nyalakan Mic'}
            onClick={toggleMicrophone}
            disabled={micLoading || reconnecting}
            off={!isMicrophoneEnabled}
          >
            {isMicrophoneEnabled ? <Mic size={20} /> : <MicOff size={20} />}
          </ControlButton>

          <ControlButton
            title={isCameraEnabled ? 'Matikan Kamera' : 'Nyalakan Kamera'}
            onClick={toggleCamera}
            disabled={cameraLoading || reconnecting}
            off={!isCameraEnabled}
          >
            {isCameraEnabled ? <Video size={20} /> : <VideoOff size={20} />}
          </ControlButton>

          {canShareScreen && (
            <ControlButton
              title={
                isScreenShareEnabled ? 'Hentikan Berbagi Layar' : 'Bagikan Layar'
              }
              onClick={toggleScreenShare}
              disabled={screenLoading || reconnecting}
              active={isScreenShareEnabled}
            >
              {isScreenShareEnabled ? (
                <ScreenShareOff size={20} />
              ) : (
                <ScreenShare size={20} />
              )}
            </ControlButton>
          )}

          <ControlButton title="Keluar" onClick={onLeave} danger>
            <PhoneOff size={20} />
          </ControlButton>
        </div>
      </footer>
    </div>
  );
}

export default function CommunityVoiceChannelPage() {
  const { communityId, channelId } = useParams<{
    communityId: string;
    channelId: string;
  }>();

  const { session, connectionState, isJoining, error, join, leave } =
    useVoiceSession();

  const isHere =
    !!session &&
    session.communityId === communityId &&
    session.channelId === channelId;

  const inRoom =
    isHere &&
    (connectionState === ConnectionState.Connected ||
      connectionState === ConnectionState.Reconnecting ||
      connectionState === ConnectionState.SignalReconnecting);

  const connecting =
    isHere &&
    !inRoom &&
    (isJoining || connectionState === ConnectionState.Connecting);

  if (!communityId || !channelId) {
    return (
      <div className="flex h-full min-h-[560px] items-center justify-center bg-[#18191c] text-sm text-[#f23f43]">
        Community atau channel tidak ditemukan.
      </div>
    );
  }

  if (connecting) {
    return (
      <div className="flex h-full min-h-[560px] items-center justify-center bg-[#18191c] text-sm text-[#949ba4]">
        Menyambungkan ke voice channel...
      </div>
    );
  }

  if (inRoom) {
    return (
      <div className="flex h-full min-h-[560px] overflow-hidden">
        <div className="flex min-w-0 flex-1">
          <VoiceRoomContent onLeave={() => void leave()} />
        </div>

        <aside className="w-80 shrink-0">
          <VoiceChannelChat />
        </aside>
      </div>
    );
  }

  const inOtherChannel = !!session && !isHere;

  return (
    <div className="flex h-full min-h-[560px] flex-col bg-[#18191c]">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-[#1f2023] px-4 shadow-sm">
        <Volume2 size={20} className="text-[#80848e]" />
        <span className="text-[15px] font-semibold text-white">
          Voice Channel
        </span>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#2b2d31] text-[#80848e]">
          <Volume2 size={36} />
        </div>

        <h1 className="text-2xl font-bold text-white">
          Voice Channel
        </h1>

        <p className="max-w-xs text-sm text-[#b5bac1]">
          Bergabung untuk mulai berkomunikasi dengan anggota lain.
        </p>

        {inOtherChannel && (
          <p className="max-w-xs text-xs text-[#faa61a]">
            Anda sedang berada di voice channel lain. Bergabung di sini akan
            memindahkan Anda.
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="max-w-xs rounded bg-[#f23f43]/10 px-3 py-1.5 text-xs text-[#f23f43]"
          >
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={() => void join(communityId, channelId)}
          className="mt-2 rounded bg-[#248046] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#1a6334]"
        >
          {error ? 'Coba Lagi' : 'Bergabung Suara'}
        </button>
      </div>
    </div>
  );
}