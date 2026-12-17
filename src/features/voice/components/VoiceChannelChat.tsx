import { useCallback, useEffect, useRef, useState } from 'react';
import { useRoomContext } from '@livekit/components-react';
import { RoomEvent } from 'livekit-client';
import { MessageSquare, Send } from 'lucide-react';

import type {
    VoiceChatMessage,
    VoiceChatPayload,
} from '../voice-chat.types';

const MAX_MESSAGE_LENGTH = 1000;
const GROUP_WINDOW_MS = 5 * 60 * 1000;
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

export function VoiceChannelChat() {
    const room = useRoomContext();

    const [messages, setMessages] = useState<VoiceChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [error, setError] = useState<string | null>(null);

    const bottomRef = useRef<HTMLDivElement>(null);


    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: 'smooth',
        });
    }, [messages]);


    useEffect(() => {
        const handleDataReceived = (
            payload: Uint8Array,
            participant?: { identity: string; name?: string },
        ) => {
            try {
                const decoded = new TextDecoder().decode(payload);
                const data = JSON.parse(decoded) as VoiceChatPayload;

                if (
                    data.type !== 'chat' ||
                    typeof data.id !== 'string' ||
                    typeof data.message !== 'string' ||
                    typeof data.timestamp !== 'number' ||
                    !participant
                ) {
                    return;
                }

                const message = data.message.trim();

                if (
                    !message ||
                    message.length > MAX_MESSAGE_LENGTH
                ) {
                    return;
                }

                setMessages((previous) => {

                    if (previous.some((item) => item.id === data.id)) {
                        return previous;
                    }

                    return [
                        ...previous,
                        {
                            id: data.id,
                            senderIdentity: participant.identity,
                            senderName: participant.name || participant.identity,
                            message,
                            timestamp: data.timestamp,
                        },
                    ];
                });
            } catch { /* empty */ }
        };

        room.on(RoomEvent.DataReceived, handleDataReceived);

        return () => {
            room.off(RoomEvent.DataReceived, handleDataReceived);
        };
    }, [room]);

    const sendMessage = useCallback(async () => {
        const message = input.trim();

        if (!message || message.length > MAX_MESSAGE_LENGTH) {
            return;
        }

        setError(null);

        const payload: VoiceChatPayload = {
            type: 'chat',
            id: crypto.randomUUID(),
            message,
            timestamp: Date.now(),
        };

        try {
            const encoded = new TextEncoder().encode(
                JSON.stringify(payload),
            );

            await room.localParticipant.publishData(encoded, {
                reliable: true,
            });


            setMessages((previous) => [
                ...previous,
                {
                    id: payload.id,
                    senderIdentity: room.localParticipant.identity,
                    senderName:
                        room.localParticipant.name ||
                        room.localParticipant.identity,
                    message,
                    timestamp: payload.timestamp,
                },
            ]);

            setInput('');
        } catch {
            setError('Pesan gagal dikirim. Periksa koneksi room.');
        }
    }, [input, room]);

    return (
        <section className="flex h-full min-h-0 w-full flex-col border-l border-[#1f2023] bg-[#18191c] text-[#dbdee1]">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b border-[#1f2023] px-4 shadow-sm">
                <MessageSquare size={18} className="shrink-0 text-[#80848e]" />
                <h2 className="truncate text-[15px] font-semibold text-white">
                    Chat Voice Channel
                </h2>
            </header>

            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto py-3 [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
                {messages.length === 0 && (
                    <div className="m-auto px-6 text-center">
                        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#2b2d31] text-[#80848e]">
                            <MessageSquare size={26} />
                        </div>
                        <p className="text-sm font-medium text-white">
                            Belum ada pesan.
                        </p>
                        <p className="mt-1 text-xs text-[#949ba4]">
                            Mulai percakapan dengan peserta lain. Pesan hanya
                            tersedia selama sesi room berlangsung.
                        </p>
                    </div>
                )}

                {messages.map((item, index) => {
                    const previous = messages[index - 1];
                    const isOwnMessage =
                        item.senderIdentity ===
                        room.localParticipant.identity;

                    const compact =
                        !!previous &&
                        previous.senderIdentity === item.senderIdentity &&
                        item.timestamp - previous.timestamp < GROUP_WINDOW_MS;

                    return (
                        <article
                            key={item.id}
                            className={`group flex gap-3 px-4 py-0.5 hover:bg-[#2e3035] ${
                                compact ? '' : 'mt-3'
                            }`}
                        >
                            <div className="w-8 shrink-0">
                                {compact ? (
                                    <time className="hidden pt-1 text-right text-[10px] leading-[22px] text-[#949ba4] group-hover:block">
                                        {formatTime(item.timestamp)}
                                    </time>
                                ) : (
                                    <div
                                        className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white"
                                        style={{
                                            backgroundColor: avatarColor(
                                                item.senderIdentity,
                                            ),
                                        }}
                                    >
                                        {item.senderName.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                {!compact && (
                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span className="truncate text-[15px] font-medium text-white">
                                            {isOwnMessage ? 'Anda' : item.senderName}
                                        </span>

                                        <time className="text-[11px] text-[#949ba4]">
                                            {formatTime(item.timestamp)}
                                        </time>
                                    </div>
                                )}

                                <p className="whitespace-pre-wrap break-words text-[15px] leading-[1.375rem] text-[#dbdee1]">
                                    {item.message}
                                </p>
                            </div>
                        </article>
                    );
                })}

                <div ref={bottomRef} />
            </div>

            <form
                className="shrink-0 px-4 pb-5 pt-2"
                onSubmit={(event) => {
                    event.preventDefault();
                    void sendMessage();
                }}
            >
                {error && (
                    <p role="alert" className="mb-2 text-xs text-[#f23f43]">
                        {error}
                    </p>
                )}

                <div className="flex items-end gap-2 rounded-lg bg-[#383a40] px-3">
                    <textarea
                        value={input}
                        onChange={(event) =>
                            setInput(event.target.value.slice(0, MAX_MESSAGE_LENGTH))
                        }
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' && !event.shiftKey) {
                                event.preventDefault();
                                void sendMessage();
                            }
                        }}
                        placeholder="Kirim pesan"
                        rows={1}
                        maxLength={MAX_MESSAGE_LENGTH}
                        className="max-h-32 min-h-[44px] flex-1 resize-none bg-transparent py-3 text-[15px] text-[#dbdee1] outline-none placeholder:text-[#6d6f78]"
                    />

                    <button
                        type="submit"
                        disabled={!input.trim()}
                        title="Kirim"
                        aria-label="Kirim pesan"
                        className="mb-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded text-[#b5bac1] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Send size={18} />
                    </button>
                </div>

                {input.length >= MAX_MESSAGE_LENGTH * 0.8 && (
                    <p className="mt-1 text-right text-[10px] text-[#949ba4]">
                        {input.length}/{MAX_MESSAGE_LENGTH}
                    </p>
                )}
            </form>
        </section>
    );
}