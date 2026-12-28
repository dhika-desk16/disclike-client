import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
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
  ArrowLeft,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  ScreenShare,
  ScreenShareOff,
  Send,
  Users,
  Video,
  VideoOff,
  Volume2,
} from 'lucide-react';
import { ConnectionState, Track } from 'livekit-client';

import { useCommunityChannels } from '@/features/community/useCommunityChannels';
import { useVoiceSession } from '@/features/voice/voice-session.context';

const formatTime = (timestamp: number) =>
  new Date(timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

const headerClass = 'flex h-12 shrink-0 items-center gap-2.5 border-b border-[#26262c] px-4';

type TrackRef = ReturnType<typeof useTracks>[number];

function gridClass(count: number) {
  if (count <= 1) return 'grid-cols-1 max-w-3xl';
  if (count === 2) return 'grid-cols-1 md:grid-cols-2 max-w-5xl';
  if (count <= 4) return 'grid-cols-1 sm:grid-cols-2 max-w-5xl';
  return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl';
}

function ParticipantTile({ trackRef, isLocal }: { trackRef: TrackRef; isLocal: boolean }) {
  const participant = trackRef.participant;
  const isSpeaking = useIsSpeaking(participant);
  const displayName = participant.name || participant.identity;
  const publication = trackRef.publication;
  const cameraOn = !!publication && !!publication.track && !publication.isMuted;

  return (
    <div
      className={`relative aspect-video overflow-hidden rounded-2xl bg-[#18181c] ring-2 transition-shadow ${isSpeaking ? 'ring-[#23a55a]' : 'ring-transparent'}`}
    >
      {cameraOn ? (
        <VideoTrack trackRef={trackRef} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-[#2b2b31] text-2xl font-bold text-white sm:size-20 sm:text-3xl">
            {displayName.charAt(0).toUpperCase()}
          </div>
        </div>
      )}
      <div className="absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-lg bg-black/70 px-2.5 py-1 text-xs font-semibold text-white sm:text-sm">
        {!participant.isMicrophoneEnabled && <MicOff size={14} className="shrink-0 text-[#ff7a7d]" />}
        <span className="truncate">
          {displayName}
          {isLocal ? ' (Anda)' : ''}
        </span>
      </div>
    </div>
  );
}

function ScreenShareTile({ trackRef, isLocal }: { trackRef: TrackRef; isLocal: boolean }) {
  const participant = trackRef.participant;
  const displayName = participant.name || participant.identity;

  return (
    <div className="relative h-full min-h-0 w-full overflow-hidden rounded-2xl border border-[#26262c] bg-black">
      {trackRef.publication?.track ? (
        <VideoTrack trackRef={trackRef} className="h-full w-full object-contain" />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-[#949ba4]">
          Menunggu screen share...
        </div>
      )}
      <div className="absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-lg bg-black/70 px-2.5 py-1 text-xs font-semibold text-white sm:text-sm">
        <ScreenShare size={14} className="shrink-0" />
        <span className="truncate">
          {isLocal ? 'Anda sedang berbagi layar' : `${displayName} sedang berbagi layar`}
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
  className = '',
  children,
}: {
  title: string;
  onClick: () => void;
  disabled?: boolean;
  off?: boolean;
  active?: boolean;
  danger?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const color = danger
    ? 'bg-[#da373c] text-white hover:bg-[#b92f33] sm:w-16'
    : active
      ? 'bg-[#5865f2] text-white hover:bg-[#4752c4]'
      : off
        ? 'bg-[#3a1f22] text-[#ff7a7d] hover:bg-[#4a262a]'
        : 'bg-[#2b2b31] text-white hover:bg-[#38383f]';

  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className={`flex h-11 w-11 items-center justify-center rounded-xl transition disabled:cursor-not-allowed disabled:opacity-50 sm:h-12 sm:w-12 ${color} ${className}`}
    >
      {children}
    </button>
  );
}

function VoiceChannelChat({ onClose }: { onClose: () => void }) {
  const { chatMessages, send, isSending } = useChat();
  const { localParticipant } = useLocalParticipant();

  const [text, setText] = useState('');
  const [sendError, setSendError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const list = listRef.current;
    list?.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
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
    <div className="flex h-full min-h-0 w-full flex-col bg-[#111114] md:border-l md:border-[#26262c]">
      <header className={headerClass}>
        <button
          type="button"
          onClick={onClose}
          title="Kembali"
          aria-label="Tutup chat"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[#b5bac1] hover:bg-[#232329] hover:text-white md:hidden"
        >
          <ArrowLeft size={18} />
        </button>
        <MessageSquare size={18} className="shrink-0 text-[#949ba4]" />
        <span className="truncate font-bold text-white">Chat</span>
      </header>

      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto py-3 [scrollbar-width:thin]">
        {chatMessages.length === 0 && (
          <div className="px-6 py-10 text-center">
            <p className="font-bold text-white">Belum ada pesan</p>
            <p className="mt-1 text-sm text-[#949ba4]">Mulai percakapan dengan peserta lain.</p>
          </div>
        )}

        {chatMessages.map((message) => {
          const identity = message.from?.identity ?? 'unknown';
          const name = message.from?.name || identity;

          return (
            <div key={message.id ?? `${identity}-${message.timestamp}`} className="flex gap-3 px-4 py-2 hover:bg-[#18181c]">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#2b2b31] text-sm font-bold text-white">
                {name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="truncate text-[15px] font-semibold text-white">
                    {name}
                    {identity === localParticipant.identity ? ' (Anda)' : ''}
                  </span>
                  <span className="text-[11px] text-[#949ba4]">{formatTime(message.timestamp)}</span>
                </div>
                <p className="whitespace-pre-wrap break-words text-[15px] leading-[1.375rem] text-[#dbdee1]">
                  {message.message}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {sendError && <p role="alert" className="px-4 pb-1 text-xs text-[#ff7a7d]">{sendError}</p>}

      <form onSubmit={handleSubmit} className="shrink-0 px-3 pb-4 pt-2 md:px-4">
        <div className="flex items-center gap-2 rounded-xl border border-[#26262c] bg-[#232329] py-1.5 pl-4 pr-1.5 focus-within:border-[#5865f2]">
          <input
            value={text}
            maxLength={1000}
            aria-label="Tulis pesan"
            onChange={(event) => setText(event.target.value)}
            placeholder="Kirim pesan"
            className="min-w-0 flex-1 bg-transparent py-1 text-base text-white outline-none placeholder:text-[#8b8b94] md:text-[15px]"
          />
          <button
            type="submit"
            title="Kirim"
            aria-label="Kirim"
            disabled={!text.trim() || isSending}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#5865f2] text-white hover:bg-[#4752c4] disabled:bg-transparent disabled:text-[#6d6f78]"
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}

function VoiceRoomContent({
  channelName,
  onLeave,
  onToggleChat,
}: {
  channelName: string;
  onLeave: () => void;
  onToggleChat: () => void;
}) {
  const cameraTracks = useTracks([{ source: Track.Source.Camera, withPlaceholder: true }]);
  const screenTracks = useTracks([Track.Source.ScreenShare]);
  const participants = useParticipants();
  const connectionState = useConnectionState();
  const { localParticipant, isMicrophoneEnabled, isCameraEnabled, isScreenShareEnabled } =
    useLocalParticipant();

  const reconnecting =
    connectionState === ConnectionState.Reconnecting ||
    connectionState === ConnectionState.SignalReconnecting;

  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [micLoading, setMicLoading] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [screenLoading, setScreenLoading] = useState(false);
  const [screenError, setScreenError] = useState<string | null>(null);

  const toggleCamera = useCallback(async () => {
    setCameraLoading(true);
    setCameraError(null);

    try {
      await localParticipant.setCameraEnabled(!isCameraEnabled);
    } catch {
      setCameraError('Tidak dapat mengakses kamera. Periksa izin browser dan perangkat kamera.');
    } finally {
      setCameraLoading(false);
    }
  }, [localParticipant, isCameraEnabled]);

  const toggleMicrophone = useCallback(async () => {
    setMicLoading(true);
    setMicError(null);

    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } catch {
      setMicError('Tidak dapat mengakses mikrofon. Periksa izin browser dan perangkat audio.');
    } finally {
      setMicLoading(false);
    }
  }, [localParticipant, isMicrophoneEnabled]);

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
      await localParticipant.setScreenShareEnabled(!isScreenShareEnabled, { audio: false });
    } catch (err) {
      // User menekan "Batal" di dialog pilih layar -> bukan error
      const cancelled =
        err instanceof DOMException && (err.name === 'NotAllowedError' || err.name === 'AbortError');

      if (!cancelled) setScreenError('Tidak dapat membagikan layar. Periksa izin browser.');
    } finally {
      setScreenLoading(false);
    }
  }, [localParticipant, isScreenShareEnabled]);

  const errorMessage = micError ?? cameraError ?? screenError;
  const isMe = (trackRef: TrackRef) => trackRef.participant.identity === localParticipant.identity;
  const trackKey = (trackRef: TrackRef) => `${trackRef.participant.identity}-${trackRef.source}`;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-[#0a0a0c]">
      <header className={`${headerClass} justify-between bg-[#111114]`}>
        <div className="flex min-w-0 items-center gap-2.5">
          <Volume2 size={20} className="shrink-0 text-[#949ba4]" />
          <span className="truncate font-bold text-white">{channelName}</span>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#232329] px-2.5 py-1 text-xs font-semibold text-white">
          <Users size={14} />
          {participants.length}
          <span className="hidden sm:inline">peserta</span>
        </span>
      </header>

      {reconnecting && (
        <div role="status" className="shrink-0 bg-[#f0b232]/15 px-4 py-1.5 text-center text-xs font-semibold text-[#f0b232]">
          Koneksi terputus. Menghubungkan ulang...
        </div>
      )}

      {screenTracks.length > 0 ? (
        <div className="flex min-h-0 flex-1 flex-col gap-3 p-3">
          <div className={`grid min-h-0 flex-1 auto-rows-fr gap-3 ${screenTracks.length > 1 ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
            {screenTracks.map((trackRef) => (
              <ScreenShareTile key={trackKey(trackRef)} trackRef={trackRef} isLocal={isMe(trackRef)} />
            ))}
          </div>
          <div className="flex shrink-0 gap-3 overflow-x-auto p-0.5 [scrollbar-width:thin]">
            {cameraTracks.map((trackRef) => (
              <div key={trackKey(trackRef)} className="w-32 shrink-0 sm:w-44">
                <ParticipantTile trackRef={trackRef} isLocal={isMe(trackRef)} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        // m-auto (bukan items-center) supaya konten tidak terpotong di atas saat overflow
        <div className="flex min-h-0 flex-1 overflow-y-auto p-3 sm:p-4 [scrollbar-width:thin]">
          <div className={`m-auto grid w-full gap-3 ${gridClass(cameraTracks.length)}`}>
            {cameraTracks.map((trackRef) => (
              <ParticipantTile key={trackKey(trackRef)} trackRef={trackRef} isLocal={isMe(trackRef)} />
            ))}
          </div>
        </div>
      )}

      <footer className="flex shrink-0 flex-col items-center gap-2 px-3 pb-5 pt-2">
        {errorMessage && (
          <p role="alert" className="max-w-md text-center text-xs text-[#ff7a7d]">
            {errorMessage}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#26262c] bg-[#18181c] p-2">
          <ControlButton
            title={isMicrophoneEnabled ? 'Matikan Mic' : 'Nyalakan Mic'}
            onClick={() => void toggleMicrophone()}
            disabled={micLoading || reconnecting}
            off={!isMicrophoneEnabled}
          >
            {isMicrophoneEnabled ? <Mic size={20} /> : <MicOff size={20} />}
          </ControlButton>
          <ControlButton
            title={isCameraEnabled ? 'Matikan Kamera' : 'Nyalakan Kamera'}
            onClick={() => void toggleCamera()}
            disabled={cameraLoading || reconnecting}
            off={!isCameraEnabled}
          >
            {isCameraEnabled ? <Video size={20} /> : <VideoOff size={20} />}
          </ControlButton>
          {canShareScreen && (
            <ControlButton
              title={isScreenShareEnabled ? 'Hentikan Berbagi Layar' : 'Bagikan Layar'}
              onClick={() => void toggleScreenShare()}
              disabled={screenLoading || reconnecting}
              active={isScreenShareEnabled}
            >
              {isScreenShareEnabled ? <ScreenShareOff size={20} /> : <ScreenShare size={20} />}
            </ControlButton>
          )}
          {/* Hanya mobile: di desktop chat sudah tampil sebagai sidebar */}
          <ControlButton title="Buka Chat" onClick={onToggleChat} className="md:hidden">
            <MessageSquare size={20} />
          </ControlButton>
          <ControlButton title="Keluar" onClick={onLeave} danger>
            <PhoneOff size={20} />
          </ControlButton>
        </div>
      </footer>
    </div>
  );
}

export default function CommunityVoiceChannelPage() {
  const { communityId, channelId } = useParams<{ communityId: string; channelId: string }>();
  const { session, connectionState, isJoining, error, join, leave } = useVoiceSession();
  const { data: channelData } = useCommunityChannels(communityId ?? '');
  const channel = channelData?.channels.find((item) => item.id === channelId);
  const channelName = channel?.name ?? 'Voice channel';
  const [chatOpen, setChatOpen] = useState(false);

  const isHere = !!session && session.communityId === communityId && session.channelId === channelId;
  const inRoom =
    isHere &&
    (connectionState === ConnectionState.Connected ||
      connectionState === ConnectionState.Reconnecting ||
      connectionState === ConnectionState.SignalReconnecting);
  const connecting = isHere && !inRoom && (isJoining || connectionState === ConnectionState.Connecting);

  if (!communityId || !channelId) {
    return (
      <div className="flex h-full items-center justify-center bg-[#111114] p-4 text-center text-sm text-[#ff7a7d]">
        Komunitas atau channel tidak ditemukan.
      </div>
    );
  }

  if (connecting) {
    return (
      <div role="status" className="flex h-full items-center justify-center bg-[#111114] p-4 text-center text-sm text-[#949ba4]">
        Menyambungkan ke {channelName}...
      </div>
    );
  }

  if (inRoom) {
    return (
      <div className="relative flex h-full overflow-hidden md:min-h-[560px]">
        <div className="flex min-w-0 flex-1">
          <VoiceRoomContent
            channelName={channelName}
            onLeave={() => {
              setChatOpen(false);
              void leave();
            }}
            onToggleChat={() => setChatOpen((value) => !value)}
          />
        </div>

        {/* Mobile: overlay layar penuh. Desktop: sidebar tetap */}
        <aside className={`${chatOpen ? 'flex' : 'hidden'} fixed inset-0 z-40 md:static md:z-auto md:flex md:w-72 md:shrink-0 lg:w-80`}>
          <VoiceChannelChat onClose={() => setChatOpen(false)} />
        </aside>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-transparent">
      <header className={headerClass}>
        <Volume2 size={20} className="shrink-0 text-[#949ba4]" />
        <h2 className="truncate text-[15px] font-semibold text-white">
          <span className="truncate font-bold text-white">{channelName}</span>
        </h2>
        <span className="mx-1 hidden h-5 w-px bg-[#3f4147] sm:block" />

        <p className="hidden truncate text-sm text-[#949ba4] sm:block">
          {channel?.description ?? '...'}
        </p>

      </header>

      <div className="flex min-h-0 flex-1 overflow-y-auto p-4">
        <div className="m-auto w-full max-w-md rounded-3xl border border-[#26262c] bg-[#18181c] px-6 py-10 text-center">
          <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#2b2b31] text-white">
            <Volume2 size={36} />
          </div>
          <h1 className="mt-5 break-words text-2xl font-bold text-white">{channelName}</h1>
          <p className="mt-2 text-sm text-[#949ba4]">
            Bergabung untuk mulai mengobrol dengan anggota lain.
          </p>

          {session && !isHere && (
            <p className="mt-3 text-sm text-[#f0b232]">
              Anda sedang di voice channel lain. Bergabung di sini akan memindahkan Anda.
            </p>
          )}
          {error && (
            <p role="alert" className="mt-3 text-sm text-[#ff7a7d]">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              setChatOpen(false);
              void join(communityId, channelId);
            }}
            className="mt-6 w-full rounded-xl bg-[#5865f2] py-3 text-sm font-semibold text-white transition hover:bg-[#4752c4]"
          >
            {error ? 'Coba lagi' : 'Bergabung suara'}
          </button>
        </div>
      </div>
    </div>
  );
}