
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useParams } from 'react-router';

import {
  useCreateDirectMessage,
  useDeleteDirectMessage,
  useDirectConversations,
  useDirectMessages,
  useUpdateDirectMessage,
} from '@/features/direct-message/useDirectMessages';
import { useAuthStore } from '@/features/auth/auth.store';
import { getApiErrorMessage } from '@/lib/api';
import { useDirectMessageSocket } from '@/features/direct-message/useDirectMessageSocket';

export default function DirectMessagePage() {
  const { conversationId } = useParams();
  const currentUser = useAuthStore((state) => state.user);
  useDirectMessageSocket(conversationId);

  const [content, setContent] = useState('');
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const conversationsQuery = useDirectConversations();

  const conversation = conversationsQuery.data?.find(
    (item) => item.id === conversationId,
  );

  const messagesQuery = useDirectMessages(conversationId ?? '');
  const createMessage = useCreateDirectMessage(conversationId ?? '');
  const updateMessage = useUpdateDirectMessage(conversationId ?? '');
  const deleteMessage = useDeleteDirectMessage(conversationId ?? '');

  const messages = messagesQuery.data?.messages ?? [];
  const participant = conversation?.participant;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  async function handleSendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent || !conversationId || createMessage.isPending) {
      return;
    }

    try {
      await createMessage.mutateAsync(trimmedContent);
      setContent('');
    } catch {
      // Error ditampilkan melalui mutation state.
    }
  }

  async function handleEditMessage(messageId: string) {
    const trimmedContent = editingContent.trim();

    if (!trimmedContent || updateMessage.isPending) return;

    try {
      await updateMessage.mutateAsync({
        messageId,
        content: trimmedContent,
      });

      setEditingMessageId(null);
      setEditingContent('');
    } catch {
      // Error ditampilkan melalui mutation state.
    }
  }

  async function handleDeleteMessage(messageId: string) {
    if (deleteMessage.isPending) return;

    if (!window.confirm('Hapus pesan ini?')) return;

    try {
      await deleteMessage.mutateAsync(messageId);
    } catch {
      // Error ditampilkan melalui mutation state.
    }
  }

  if (!conversationId) {
    return (
      <div className="flex h-full min-h-[400px] items-center justify-center p-6 text-center">
        <div>
          <h1 className="text-lg font-semibold text-white">
            Direct Messages
          </h1>
          <p className="mt-2 text-sm text-[#949ba4]">
            Pilih percakapan atau mulai pesan baru melalui Friends.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-[560px] flex-col text-[#dbdee1]">
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-[#1f2023] px-4 shadow-sm">
        {participant?.avatarUrl ? (
          <img
            src={participant.avatarUrl}
            alt={participant.displayName}
            className="size-8 rounded-full object-cover"
          />
        ) : (
          <div className="flex size-8 items-center justify-center rounded-full bg-[#404249] text-sm font-semibold text-white">
            {participant?.displayName?.charAt(0).toUpperCase() ?? '?'}
          </div>
        )}

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {participant?.displayName ?? 'Percakapan'}
          </p>
          {participant && (
            <p className="truncate text-xs text-[#949ba4]">
              @{participant.username}
            </p>
          )}
        </div>
      </header>

      <section className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
          {conversationsQuery.isLoading && (
            <p className="py-6 text-center text-sm text-[#949ba4]">
              Memuat percakapan...
            </p>
          )}

          {conversationsQuery.isError && (
            <p role="alert" className="py-6 text-center text-sm text-[#f23f43]">
              {getApiErrorMessage(
                conversationsQuery.error,
                'Gagal memuat informasi percakapan.',
              )}
            </p>
          )}

          {!conversationsQuery.isLoading &&
            !conversationsQuery.isError &&
            !conversation && (
              <p className="py-6 text-center text-sm text-[#f23f43]">
                Percakapan tidak ditemukan atau Anda tidak memiliki akses.
              </p>
            )}

          {conversation && messagesQuery.isLoading && (
            <p className="py-6 text-center text-sm text-[#949ba4]">
              Memuat pesan...
            </p>
          )}

          {messagesQuery.isError && (
            <div className="py-6 text-center">
              <p role="alert" className="text-sm text-[#f23f43]">
                {getApiErrorMessage(
                  messagesQuery.error,
                  'Gagal memuat pesan.',
                )}
              </p>
              <button
                type="button"
                onClick={() => messagesQuery.refetch()}
                className="mt-2 text-xs text-[#a5acf7] hover:underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          {conversation &&
            !messagesQuery.isLoading &&
            !messagesQuery.isError &&
            messages.length === 0 && (
              <div className="flex h-full items-center justify-center text-center">
                <div>
                  <p className="text-sm font-medium text-[#dbdee1]">
                    Belum ada pesan.
                  </p>
                  <p className="mt-1 text-xs text-[#949ba4]">
                    Kirim pesan pertama untuk memulai percakapan.
                  </p>
                </div>
              </div>
            )}

          {messages.map((message) => {
            const isOwnMessage = message.authorId === currentUser?.id;
            const isEditing = editingMessageId === message.id;

            return (
              <div
                key={message.id}
                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[min(75%,640px)] rounded-xl px-3 py-2 ${isOwnMessage
                      ? 'bg-[#4752c4] text-white'
                      : 'bg-[#2b2d31] text-[#dbdee1]'
                    }`}
                >
                  {isEditing ? (
                    <div className="min-w-56 space-y-2">
                      <textarea
                        value={editingContent}
                        onChange={(event) =>
                          setEditingContent(event.target.value)
                        }
                        maxLength={4000}
                        rows={3}
                        className="w-full resize-y rounded bg-[#1e1f22] p-2 text-sm text-white outline-none focus:ring-1 focus:ring-[#5865f2]"
                      />

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMessageId(null);
                            setEditingContent('');
                          }}
                          className="text-xs text-[#dbdee1] hover:underline"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          disabled={
                            !editingContent.trim() ||
                            updateMessage.isPending
                          }
                          onClick={() => handleEditMessage(message.id)}
                          className="text-xs font-semibold text-white hover:underline disabled:opacity-50"
                        >
                          Simpan
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="whitespace-pre-wrap break-words text-sm">
                        {message.deletedAt
                          ? 'Pesan ini telah dihapus.'
                          : message.content}
                      </p>

                      <div className="mt-1 flex items-center justify-end gap-2 text-[10px] opacity-70">
                        {message.editedAt && !message.deletedAt && (
                          <span>Diedit</span>
                        )}
                        <time dateTime={message.createdAt}>
                          {new Date(message.createdAt).toLocaleTimeString(
                            'id-ID',
                            {
                              hour: '2-digit',
                              minute: '2-digit',
                            },
                          )}
                        </time>
                      </div>

                      {isOwnMessage && !message.deletedAt && (
                        <div className="mt-2 flex justify-end gap-3 border-t border-white/10 pt-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMessageId(message.id);
                              setEditingContent(message.content ?? '');
                            }}
                            className="text-[11px] opacity-70 hover:opacity-100"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(message.id)}
                            disabled={deleteMessage.isPending}
                            className="text-[11px] text-red-200 opacity-80 hover:opacity-100 disabled:opacity-50"
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}

          <div ref={messagesEndRef} />
        </div>

        <div className="shrink-0 border-t border-[#1f2023] p-3">
          {(createMessage.isError ||
            updateMessage.isError ||
            deleteMessage.isError) && (
              <p role="alert" className="mb-2 text-xs text-[#f23f43]">
                {getApiErrorMessage(
                  createMessage.error ||
                  updateMessage.error ||
                  deleteMessage.error,
                  'Operasi pesan gagal.',
                )}
              </p>
            )}

          <form onSubmit={handleSendMessage} className="flex items-end gap-2">
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder={
                conversation
                  ? `Kirim pesan ke ${participant?.displayName ?? 'pengguna'}`
                  : 'Memuat percakapan...'
              }
              maxLength={4000}
              rows={1}
              disabled={!conversation || messagesQuery.isError}
              className="max-h-36 min-h-10 flex-1 resize-y rounded-lg border border-[#3f4147] bg-[#2b2d31] px-3 py-2.5 text-sm text-[#dbdee1] outline-none placeholder:text-[#949ba4] focus:border-[#5865f2] disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={
                !content.trim() ||
                !conversation ||
                createMessage.isPending
              }
              className="h-10 shrink-0 rounded-lg bg-[#5865f2] px-4 text-sm font-semibold text-white transition hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {createMessage.isPending ? 'Mengirim...' : 'Kirim'}
            </button>
          </form>
          <p className="mt-1.5 text-[10px] text-[#6d6f78]">
            Maksimal 4.000 karakter.
          </p>
        </div>
      </section>
    </div>
  );
}
