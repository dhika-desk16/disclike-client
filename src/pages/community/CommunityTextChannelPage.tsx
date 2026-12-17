import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router';

import { useAuthStore } from '@/features/auth/auth.store';
import { messageService } from '@/features/message/message.service';
import { useChannelMessages } from '@/features/message/useChannelMessages';

import type { GroupedMessageReaction, Message, MessageAttachment, MessageReaction } from '@/features/message/message.types';
import { getApiErrorMessage } from '@/lib/api';

const QUICK_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🔥'];
const AVATAR_COLORS = ['#5865f2', '#3ba55d', '#faa61a', '#ed4245', '#eb459e', '#00a8fc'];
const GROUP_WINDOW_MS = 5 * 60 * 1000;

const avatarColor = (id: string) => {
  let sum = 0;
  for (let i = 0; i < id.length; i += 1) sum += id.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
};

const formatTime = (date: string) =>
  new Date(date).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const isSameDay = (a: string, b: string) =>
  new Date(a).toDateString() === new Date(b).toDateString();

/* ---------- ikon kecil ---------- */
function HashIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M5 9h15M4 15h15M10 3 8 21M16 3l-2 18" />
    </svg>
  );
}

function SmileIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M8 14s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01" />
    </svg>
  );
}

function ReplyIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 9V5l-7 7 7 7v-4c5 0 8 1.5 11 6-1-6-4-11-11-12Z" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ToolbarButton({
  title,
  onClick,
  danger,
  children,
}: {
  title: string;
  onClick: () => void;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`flex h-8 w-8 items-center justify-center rounded text-[#b5bac1] transition hover:bg-[#3c3e44] ${danger ? 'hover:text-[#f23f43]' : 'hover:text-[#dbdee1]'
        }`}
    >
      {children}
    </button>
  );
}

function formatFileSize(size: string | null) {
  if (!size) return 'Ukuran tidak diketahui';

  const bytes = Number(size);

  if (!Number.isFinite(bytes) || bytes < 0) {
    return 'Ukuran tidak diketahui';
  }

  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/* ---------- lampiran ---------- */
function MessageAttachmentView({
  attachment,
  communityId,
  channelId,
  isOwn,
  onLoaded,
}: {
  attachment: MessageAttachment;
  communityId: string;
  channelId: string;
  isOwn: boolean;
  onLoaded?: () => void;
}) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const isImage = attachment.mimeType?.startsWith('image/') ?? false;

  useEffect(() => {
    if (!isImage) return;

    let objectUrl: string | null = null;
    let cancelled = false;

    const loadPreview = async () => {
      try {
        const blob = await messageService.downloadAttachment(
          communityId,
          channelId,
          attachment.messageId,
          attachment.id,
        );

        if (cancelled) return;

        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      } catch {
        if (!cancelled) {
          setError('Preview gambar tidak tersedia.');
        }
      }
    };

    void loadPreview();

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [
    isImage,
    communityId,
    channelId,
    attachment.messageId,
    attachment.id,
  ]);

  // Tutup lightbox dengan Esc
  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen]);

  const downloadFile = async () => {
    try {
      setDownloading(true);
      setError(null);

      const blob = await messageService.downloadAttachment(
        communityId,
        channelId,
        attachment.messageId,
        attachment.id,
      );

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = objectUrl;
      link.download = attachment.fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(objectUrl);
    } catch (downloadError) {
      setError(getApiErrorMessage(
        downloadError,
        'Gagal mengunduh lampiran.',
      ));
    } finally {
      setDownloading(false);
    }
  };

  /* ----- gambar: tampil langsung tanpa card ----- */
  if (isImage) {
    return (
      <div
        className={`flex max-w-full flex-col gap-1 ${isOwn ? 'items-end' : 'items-start'}`}
      >
        {previewUrl ? (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            title="Klik untuk memperbesar"
            className="block max-w-full cursor-zoom-in overflow-hidden rounded-lg bg-[#2b2d31] ring-1 ring-[#3f4147] transition hover:ring-[#5865f2]"
          >
            <img
              src={previewUrl}
              alt={attachment.fileName}
              onLoad={onLoaded}
              className="block max-h-72 max-w-full object-contain sm:max-w-sm"
            />
          </button>
        ) : error ? (
          <div className="flex h-24 w-56 items-center justify-center rounded-lg bg-[#2b2d31] px-3 text-center text-xs text-[#949ba4] ring-1 ring-[#3f4147]">
            {error}
          </div>
        ) : (
          <div className="h-48 w-64 max-w-full animate-pulse rounded-lg bg-[#2b2d31] ring-1 ring-[#3f4147]" />
        )}

        <div className="flex max-w-full items-center gap-2 text-[11px] text-[#949ba4]">
          <span className="max-w-[200px] truncate">{attachment.fileName}</span>
          <span>·</span>
          <span className="shrink-0">{formatFileSize(attachment.fileSize)}</span>
          <button
            type="button"
            onClick={() => void downloadFile()}
            disabled={downloading}
            className="shrink-0 text-[#00a8fc] hover:underline disabled:opacity-50"
          >
            {downloading ? 'Mengunduh...' : 'Unduh'}
          </button>
        </div>

        {lightboxOpen && previewUrl && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={attachment.fileName}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex cursor-zoom-out flex-col items-center justify-center gap-3 bg-black/85 p-6"
          >
            <img
              src={previewUrl}
              alt={attachment.fileName}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[85vh] max-w-[92vw] cursor-default rounded-lg object-contain shadow-2xl"
            />

            <div
              onClick={(event) => event.stopPropagation()}
              className="flex cursor-default items-center gap-3 text-sm text-[#dbdee1]"
            >
              <span className="max-w-[60vw] truncate">{attachment.fileName}</span>
              <button
                type="button"
                onClick={() => void downloadFile()}
                disabled={downloading}
                className="rounded bg-[#4e5058] px-3 py-1 text-xs font-medium text-white hover:bg-[#6d6f78] disabled:opacity-50"
              >
                {downloading ? 'Mengunduh...' : 'Unduh'}
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="rounded bg-[#4e5058] px-3 py-1 text-xs font-medium text-white hover:bg-[#6d6f78]"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ----- file lain (PDF dll): card ----- */
  return (
    <div
      className={`w-full max-w-sm rounded-lg border border-[#3f4147] bg-[#2b2d31] p-2.5 text-left ${isOwn ? 'ml-auto' : ''
        }`}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-[#383a40] text-xs font-bold text-[#b5bac1]">
          {attachment.mimeType === 'application/pdf' ? 'PDF' : 'FILE'}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-[#dbdee1]">
            {attachment.fileName}
          </p>
          <p className="text-xs text-[#949ba4]">
            {formatFileSize(attachment.fileSize)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void downloadFile()}
          disabled={downloading}
          className="shrink-0 rounded px-2 py-1 text-xs text-[#00a8fc] hover:bg-[#383a40] disabled:opacity-50"
        >
          {downloading ? 'Mengunduh...' : 'Unduh'}
        </button>
      </div>

      {error && (
        <p className="mt-2 text-xs text-[#f23f43]">{error}</p>
      )}
    </div>
  );
}

export default function CommunityChannelPage() {
  const { communityId, channelId } = useParams<{
    communityId: string;
    channelId: string;
  }>();

  const user = useAuthStore((state) => state.user);

  const {
    data,
    isLoading,
    isError,
    refetch,
    socket,
  } = useChannelMessages(communityId, channelId);

  const [newMessage, setNewMessage] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [pickerFor, setPickerFor] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_FILE_SIZE = 10 * 1024 * 1024;
  const MAX_ATTACHMENTS = 10;

  const ALLOWED_FILE_TYPES = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
  ];

  // Preview lokal untuk lampiran yang belum dikirim
  const selectedPreviews = useMemo(
    () =>
      selectedFiles.map((file) => ({
        file,
        url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      })),
    [selectedFiles],
  );

  useEffect(() => {
    return () => {
      selectedPreviews.forEach((item) => {
        if (item.url) URL.revokeObjectURL(item.url);
      });
    };
  }, [selectedPreviews]);

  const [reactions, setReactions] = useState<
    Record<string, GroupedMessageReaction[]>
  >({});

  useEffect(() => {
    if (!communityId || !channelId || !data?.data) return;

    let cancelled = false;

    const loadReactions = async () => {
      const results = await Promise.all(
        data.data.map(async (message) => {
          try {
            const response = await messageService.getReactions(
              communityId,
              channelId,
              message.id,
            );

            return [message.id, response.data] as const;
          } catch {
            return [message.id, []] as const;
          }
        }),
      );

      if (cancelled) return;

      setReactions(Object.fromEntries(results));
    };

    void loadReactions();

    return () => {
      cancelled = true;
    };
  }, [communityId, channelId, data?.data]);

  useEffect(() => {
    if (!socket || !channelId) return;

    const handleReactionAdded = (reaction: MessageReaction) => {
      setReactions((previous) => {
        const current = previous[reaction.messageId] ?? [];
        const existing = current.find(
          (item) => item.emoji === reaction.emoji,
        );

        if (existing) {
          return {
            ...previous,
            [reaction.messageId]: current.map((item) =>
              item.emoji === reaction.emoji
                ? {
                  ...item,
                  count: item.count + 1,
                  reactedByMe:
                    item.reactedByMe ||
                    reaction.userId === user?.id,
                }
                : item,
            ),
          };
        }

        return {
          ...previous,
          [reaction.messageId]: [
            ...current,
            {
              emoji: reaction.emoji,
              count: 1,
              reactedByMe: reaction.userId === user?.id,
            },
          ],
        };
      });
    };

    const handleReactionRemoved = (payload: {
      messageId: string;
      channelId: string;
      userId: string;
      emoji: string;
    }) => {
      if (payload.channelId !== channelId) return;

      setReactions((previous) => {
        const current = previous[payload.messageId] ?? [];

        const updated = current
          .map((item) =>
            item.emoji === payload.emoji
              ? {
                ...item,
                count: item.count - 1,
                reactedByMe:
                  payload.userId === user?.id
                    ? false
                    : item.reactedByMe,
              }
              : item,
          )
          .filter((item) => item.count > 0);

        return {
          ...previous,
          [payload.messageId]: updated,
        };
      });
    };

    socket.on('reaction:added', handleReactionAdded);
    socket.on('reaction:removed', handleReactionRemoved);

    return () => {
      socket.off('reaction:added', handleReactionAdded);
      socket.off('reaction:removed', handleReactionRemoved);
    };
  }, [socket, channelId, user?.id]);

  const messages = useMemo(() => {
    return [...(data?.data ?? [])]
      .reverse()
      .filter((message) =>
        (message.content ?? '')
          .toLowerCase()
          .includes(search.toLowerCase()),
      );
  }, [data?.data, search]);

  const getAuthorName = (message: Message) => {
    if (message.authorId === user?.id) {
      return user.displayName;
    }

    return `Pengguna ${message.authorId.slice(0, 8)}`;
  };

  const getRepliedMessage = (message: Message) => {
    if (!message.replyToId) return null;

    return (
      data?.data.find((item) => item.id === message.replyToId) ?? null
    );
  };

  const handleFileSelection = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.target.files ?? []);

    if (files.length === 0) return;

    setActionError(null);

    const invalidFile = files.find(
      (file) => !ALLOWED_FILE_TYPES.includes(file.type),
    );

    if (invalidFile) {
      setActionError(
        `${invalidFile.name}: format file tidak didukung.`,
      );
      event.target.value = '';
      return;
    }

    const oversizedFile = files.find(
      (file) => file.size > MAX_FILE_SIZE,
    );

    if (oversizedFile) {
      setActionError(
        `${oversizedFile.name}: ukuran file melebihi 10 MB.`,
      );
      event.target.value = '';
      return;
    }

    if (selectedFiles.length + files.length > MAX_ATTACHMENTS) {
      setActionError('Maksimal 10 lampiran untuk satu pesan.');
      event.target.value = '';
      return;
    }

    setSelectedFiles((previous) => [...previous, ...files]);

    event.target.value = '';
  };

  const sendMessage = () => {
    const content = newMessage.trim();
    const filesToUpload = [...selectedFiles];

    if (!content) {
      setActionError('Pesan harus diisi sebelum mengirim lampiran.');
      return;
    }

    if (!socket?.connected || !communityId || !channelId) {
      setActionError('Koneksi chat belum tersedia.');
      return;
    }

    setSending(true);
    setActionError(null);

    socket.emit(
      'message:create',
      {
        communityId,
        channelId,
        content,
        ...(replyTo ? { replyToId: replyTo.id } : {}),
      },
      async (response: {
        success?: boolean;
        message?: string;
        data?: {
          event?: string;
          data?: Message;
        };
      }) => {
        setSending(false);

        const createdMessage = response?.data?.data;

        if (!response?.success || !createdMessage?.id) {
          setActionError(response?.message ?? 'Pesan gagal dikirim.');
          return;
        }

        setNewMessage('');
        setReplyTo(null);
        setSelectedFiles([]);

        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }

        if (filesToUpload.length === 0) {
          setSending(false);
          return;
        }

        setUploading(true);

        try {
          for (const file of filesToUpload) {
            await messageService.uploadAttachment(
              communityId,
              channelId,
              createdMessage.id,
              file,
            );
          }

          await refetch();
        } catch (error) {
          // Pesan sudah terkirim, tetapi satu atau lebih lampiran gagal diunggah.
          setActionError(
            `Pesan terkirim, tetapi upload lampiran gagal: ${getApiErrorMessage(error, 'Silakan periksa koneksi dan coba kembali.')
            }`,
          );

          await refetch();
        } finally {
          setUploading(false);
          setSending(false);
        }
      },
    );
  };

  const startEdit = (message: Message) => {
    setEditingId(message.id);
    setEditText(message.content ?? '');
    setActionError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const saveEdit = async () => {
    if (!communityId || !channelId || !editingId) return;

    const content = editText.trim();

    if (!content) {
      setActionError('Pesan tidak boleh kosong.');
      return;
    }

    try {
      setActionError(null);

      await messageService.updateMessage(
        communityId,
        channelId,
        editingId,
        { content },
      );

      cancelEdit();
    } catch {
      setActionError('Gagal mengubah pesan.');
    }
  };

  const deleteMessage = async (messageId: string) => {
    if (!communityId || !channelId) return;

    try {
      setActionError(null);

      await messageService.deleteMessage(communityId, channelId, messageId);
    } catch {
      setActionError('Gagal menghapus pesan.');
    }
  };

  const toggleReaction = (messageId: string, emoji: string) => {
    if (!socket || !communityId || !channelId) return;

    const existing = reactions[messageId]?.find(
      (item) => item.emoji === emoji,
    );

    const event = existing?.reactedByMe ? 'reaction:remove' : 'reaction:add';

    socket.emit(event, {
      communityId,
      channelId,
      messageId,
      emoji,
    });

    setPickerFor(null);
  };

  const messagesContainerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const container = messagesContainerRef.current;

    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: 'smooth',
    });
  }, [data?.data]);

  // Gambar selesai dimuat -> tinggi list bertambah. Scroll ke bawah hanya
  // kalau user memang sedang di area bawah, supaya tidak mengganggu saat membaca riwayat.
  const handleAttachmentLoaded = () => {
    const container = messagesContainerRef.current;

    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;

    if (distanceFromBottom < 500) {
      container.scrollTo({ top: container.scrollHeight });
    }
  };

  if (!channelId) {
    return (
      <div className="flex h-full items-center justify-center bg-[#18191c] text-sm text-[#949ba4]">
        Pilih channel untuk mulai berdiskusi.
      </div>
    );
  }

  return (
    <div className="flex h-full min-w-0 bg-[#18191c] text-[#dbdee1]">
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[#1f2023] px-4 shadow-sm">
          <div className="flex min-w-0 items-center gap-2">
            <HashIcon className="h-5 w-5 shrink-0 text-[#80848e]" />
            <h2 className="truncate text-[15px] font-semibold text-white">
              channel
            </h2>
            <span className="mx-1 hidden h-5 w-px bg-[#3f4147] sm:block" />
            <p className="hidden truncate text-sm text-[#949ba4] sm:block">
              Diskusi komunitas
            </p>
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Cari"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-6 w-32 rounded bg-[#101113] py-0 pl-2 pr-7 text-sm text-[#dbdee1] outline-none transition-all placeholder:text-[#949ba4] focus:w-52 sm:w-40 sm:focus:w-60"
            />
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#949ba4]">
              <SearchIcon />
            </span>
          </div>
        </header>

        <section
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto pb-4 [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]"
        >
          <div className="px-4 pb-4 pt-8">
            <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-[#41434a] text-white">
              <HashIcon className="h-9 w-9" />
            </div>
            <h1 className="text-3xl font-bold text-white">
              Selamat datang di #channel
            </h1>
            <p className="mt-1 text-sm text-[#b5bac1]">
              Ini awal dari channel #channel.
            </p>
          </div>

          {isLoading && (
            <p className="py-6 text-center text-xs text-[#949ba4]">
              Memuat pesan...
            </p>
          )}

          {isError && (
            <div className="py-6 text-center text-sm">
              <p className="mb-2 text-[#f23f43]">Gagal memuat pesan.</p>

              <button
                onClick={() => refetch()}
                className="rounded bg-[#4e5058] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#6d6f78]"
              >
                Coba lagi
              </button>
            </div>
          )}

          {!isLoading && !isError && messages.length === 0 && (
            <p className="py-6 text-center text-sm text-[#949ba4]">
              {search
                ? 'Tidak ada pesan yang cocok.'
                : 'Belum ada pesan. Mulai percakapan!'}
            </p>
          )}

          {messages.map((message, index) => {
            const previous = messages[index - 1];
            const isOwnMessage = message.authorId === user?.id;
            const repliedMessage = getRepliedMessage(message);
            const authorName = getAuthorName(message);

            const newDay =
              !previous || !isSameDay(previous.createdAt, message.createdAt);

            const compact =
              !!previous &&
              !newDay &&
              !message.replyToId &&
              previous.authorId === message.authorId &&
              new Date(message.createdAt).getTime() -
              new Date(previous.createdAt).getTime() <
              GROUP_WINDOW_MS;

            const isEditing = editingId === message.id;
            const showToolbar =
              !message.isDeleted && !isEditing;
            const messageReactions = reactions[message.id] ?? [];
            const hasAttachments =
              !message.isDeleted && (message.attachments?.length ?? 0) > 0;

            return (
              <div key={message.id}>
                {newDay && (
                  <div className="mx-4 my-4 flex items-center gap-2 text-xs font-semibold text-[#949ba4]">
                    <span className="h-px flex-1 bg-[#3f4147]" />
                    {formatDate(message.createdAt)}
                    <span className="h-px flex-1 bg-[#3f4147]" />
                  </div>
                )}

                <div
                  onClick={() =>
                    setActiveId((current) =>
                      current === message.id ? null : message.id,
                    )
                  }
                  className={`group relative px-4 py-0.5 hover:bg-[#2e3035] ${compact ? '' : 'mt-4'
                    } ${activeId === message.id ? 'bg-[#2e3035]' : ''}`}
                >
                  {repliedMessage && (
                    <div
                      className={`mb-0.5 flex items-center gap-2 text-xs text-[#b5bac1] ${isOwnMessage
                        ? 'flex-row-reverse pr-[18px]'
                        : 'pl-[18px]'
                        }`}
                    >
                      <span
                        className={`mt-2 h-2.5 w-8 shrink-0 border-t-2 border-[#4e5058] ${isOwnMessage
                          ? 'rounded-tr-md border-r-2'
                          : 'rounded-tl-md border-l-2'
                          }`}
                      />
                      <span
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                        style={{ backgroundColor: avatarColor(repliedMessage.authorId) }}
                      >
                        {getAuthorName(repliedMessage)[0]?.toUpperCase()}
                      </span>
                      <span className="shrink-0 font-medium text-[#dbdee1]">
                        {getAuthorName(repliedMessage)}
                      </span>
                      <span className="truncate opacity-80">
                        {repliedMessage.isDeleted
                          ? 'Pesan telah dihapus.'
                          : repliedMessage.content}
                      </span>
                    </div>
                  )}

                  <div className={`flex gap-4 ${isOwnMessage ? 'flex-row-reverse' : ''}`}>
                    <div className="w-10 shrink-0">
                      {compact ? (
                        <span
                          className={`hidden pt-1 text-[10px] leading-[22px] text-[#949ba4] group-hover:block ${isOwnMessage ? 'text-left' : 'text-right'
                            }`}
                        >
                          {formatTime(message.createdAt)}
                        </span>
                      ) : (
                        <div
                          className="mt-0.5 flex h-10 w-10 items-center justify-center overflow-hidden rounded-full text-base font-semibold text-white"
                          style={{
                            backgroundColor: isOwnMessage && user?.avatarUrl
                              ? 'transparent'
                              : avatarColor(message.authorId),
                          }}
                        >
                          {isOwnMessage && user?.avatarUrl ? (
                            <img
                              src={user.avatarUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            authorName[0]?.toUpperCase() ?? 'U'
                          )}
                        </div>
                      )}
                    </div>

                    <div className={`min-w-0 flex-1 ${isOwnMessage ? 'text-right' : ''}`}>
                      {!compact && (
                        <div
                          className={`flex flex-wrap items-baseline gap-2 ${isOwnMessage ? 'flex-row-reverse' : ''
                            }`}
                        >
                          <span className="text-[15px] font-medium text-white hover:underline">
                            {authorName}
                          </span>
                          <span className="text-xs text-[#949ba4]">
                            {formatTime(message.createdAt)}
                          </span>
                        </div>
                      )}

                      {message.isDeleted ? (
                        <p className="text-[15px] italic text-[#80848e]">
                          Pesan telah dihapus.
                        </p>
                      ) : isEditing ? (
                        <div
                          className="mt-1 text-left"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <textarea
                            autoFocus
                            rows={2}
                            value={editText}
                            maxLength={4000}
                            onChange={(event) => setEditText(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter' && !event.shiftKey) {
                                event.preventDefault();
                                void saveEdit();
                              }
                              if (event.key === 'Escape') cancelEdit();
                            }}
                            className="w-full resize-none rounded-lg bg-[#383a40] px-3 py-2 text-[15px] text-[#dbdee1] outline-none"
                          />
                          <p className="mt-1 text-xs text-[#b5bac1]">
                            tekan Esc untuk{' '}
                            <button
                              type="button"
                              onClick={cancelEdit}
                              className="text-[#00a8fc] hover:underline"
                            >
                              batal
                            </button>{' '}
                            • Enter untuk{' '}
                            <button
                              type="button"
                              onClick={() => void saveEdit()}
                              className="text-[#00a8fc] hover:underline"
                            >
                              simpan
                            </button>
                          </p>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap break-words text-[15px] leading-[1.375rem] text-[#dbdee1]">
                          {message.content}
                          {message.editedAt && (
                            <span className="ml-1 text-[10px] text-[#949ba4]">
                              (diedit)
                            </span>
                          )}
                        </p>
                      )}

                      {hasAttachments && (
                        <div
                          onClick={(event) => event.stopPropagation()}
                          className={`mt-2 flex flex-wrap gap-2 text-left ${isOwnMessage ? 'justify-end' : 'justify-start'
                            }`}
                        >
                          {message.attachments?.map((attachment) => (
                            <MessageAttachmentView
                              key={attachment.id}
                              attachment={attachment}
                              communityId={communityId!}
                              channelId={channelId!}
                              isOwn={isOwnMessage}
                              onLoaded={handleAttachmentLoaded}
                            />
                          ))}
                        </div>
                      )}

                      {!message.isDeleted && messageReactions.length > 0 && (
                        <div
                          className={`mt-1 flex flex-wrap items-center gap-1 ${isOwnMessage ? 'justify-end' : ''
                            }`}
                          onClick={(event) => event.stopPropagation()}
                        >
                          {messageReactions.map((reaction) => (
                            <button
                              key={reaction.emoji}
                              type="button"
                              onClick={() =>
                                toggleReaction(message.id, reaction.emoji)
                              }
                              className={`flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm transition ${reaction.reactedByMe
                                ? 'border-[#5865f2] bg-[#5865f2]/25 text-[#dee0fc]'
                                : 'border-transparent bg-[#2b2d31] text-[#b5bac1] hover:border-[#4e5058]'
                                }`}
                            >
                              <span>{reaction.emoji}</span>
                              <span className="text-xs font-semibold">
                                {reaction.count}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {showToolbar && (
                    <div
                      onClick={(event) => event.stopPropagation()}
                      className={`absolute -top-4 z-10 rounded-md border border-[#26272b] bg-[#18191c] p-0.5 shadow-lg group-hover:flex ${isOwnMessage ? 'left-4' : 'right-4'
                        } ${activeId === message.id || pickerFor === message.id
                          ? 'flex'
                          : 'hidden'
                        }`}
                    >
                      <ToolbarButton
                        title="Tambah reaksi"
                        onClick={() =>
                          setPickerFor((current) =>
                            current === message.id ? null : message.id,
                          )
                        }
                      >
                        <SmileIcon />
                      </ToolbarButton>

                      <ToolbarButton
                        title="Balas"
                        onClick={() => setReplyTo(message)}
                      >
                        <ReplyIcon />
                      </ToolbarButton>

                      {isOwnMessage && (
                        <>
                          <ToolbarButton
                            title="Edit"
                            onClick={() => startEdit(message)}
                          >
                            <EditIcon />
                          </ToolbarButton>

                          <ToolbarButton
                            title="Hapus"
                            danger
                            onClick={() => void deleteMessage(message.id)}
                          >
                            <TrashIcon />
                          </ToolbarButton>
                        </>
                      )}
                    </div>
                  )}

                  {pickerFor === message.id && (
                    <div
                      onClick={(event) => event.stopPropagation()}
                      className={`absolute top-6 z-20 flex gap-0.5 rounded-lg border border-[#26272b] bg-[#2b2d31] p-1.5 shadow-xl ${isOwnMessage ? 'left-4' : 'right-4'
                        }`}
                    >
                      {QUICK_EMOJIS.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          title={`React ${emoji}`}
                          onClick={() => toggleReaction(message.id, emoji)}
                          className="flex h-9 w-9 items-center justify-center rounded text-xl transition hover:scale-110 hover:bg-[#3c3e44]"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        {actionError && (
          <p className="px-4 pb-2 text-xs text-[#f23f43]">{actionError}</p>
        )}

        <div className="shrink-0 px-4 pb-6">
          {replyTo && (
            <div className="flex items-center justify-between rounded-t-lg bg-[#2b2d31] px-4 py-2 text-xs text-[#b5bac1]">
              <span className="truncate">
                Membalas{' '}
                <span className="font-semibold text-white">
                  {getAuthorName(replyTo)}
                </span>
              </span>

              <button
                type="button"
                onClick={() => setReplyTo(null)}
                aria-label="Batal membalas"
                className="ml-3 shrink-0 text-base leading-none text-[#b5bac1] hover:text-white"
              >
                ✕
              </button>
            </div>
          )}

          {selectedFiles.length > 0 && (
            <div className="mb-2 rounded-lg border border-[#3f4147] bg-[#2b2d31] p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#dbdee1]">
                  Lampiran ({selectedFiles.length}/{MAX_ATTACHMENTS})
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedFiles([])}
                  disabled={sending}
                  className="text-xs text-[#f23f43] hover:underline disabled:opacity-50"
                >
                  Hapus semua
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedPreviews.map(({ file, url }, index) => (
                  <div
                    key={`${file.name}-${file.size}-${index}`}
                    className="group/file relative"
                  >
                    {url ? (
                      <img
                        src={url}
                        alt={file.name}
                        title={file.name}
                        className="h-20 w-20 rounded-md bg-[#1e1f22] object-cover ring-1 ring-[#3f4147]"
                      />
                    ) : (
                      <div
                        title={file.name}
                        className="flex h-20 w-28 flex-col items-center justify-center gap-1 rounded-md bg-[#383a40] px-2 ring-1 ring-[#3f4147]"
                      >
                        <span className="text-xs font-bold text-[#b5bac1]">PDF</span>
                        <span className="w-full truncate text-center text-[10px] text-[#949ba4]">
                          {file.name}
                        </span>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={sending}
                      onClick={() => {
                        setSelectedFiles((previous) =>
                          previous.filter((_, fileIndex) => fileIndex !== index),
                        );
                      }}
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#da373c] text-[10px] text-white shadow transition hover:bg-[#a12828] disabled:opacity-50"
                      aria-label={`Hapus ${file.name}`}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {uploading && (
            <p className="mb-2 text-xs text-[#b5bac1]">
              Mengunggah lampiran...
            </p>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
            className={`flex items-center gap-3 bg-[#383a40] px-4 ${replyTo ? 'rounded-b-lg' : 'rounded-lg'
              }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
              onChange={handleFileSelection}
              className="hidden"
            />

            <button
              type="button"
              title="Tambah lampiran"
              aria-label="Tambah lampiran"
              disabled={sending}
              onClick={() => fileInputRef.current?.click()}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xl text-[#b5bac1] transition hover:bg-[#4e5058] hover:text-white disabled:opacity-40"
            >
              +
            </button>

            <input
              value={newMessage}
              maxLength={4000}
              onChange={(event) => setNewMessage(event.target.value)}
              placeholder="Kirim pesan ke #channel"
              disabled={!socket?.connected || sending}
              className="min-w-0 flex-1 bg-transparent py-3 text-[15px] text-[#dbdee1] outline-none placeholder:text-[#6d6f78] disabled:cursor-not-allowed disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={
                !newMessage.trim() ||
                !socket?.connected ||
                sending ||
                uploading
              }
              className="rounded bg-[#5865f2] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {uploading
                ? 'Mengunggah...'
                : sending
                  ? 'Mengirim...'
                  : 'Kirim'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}