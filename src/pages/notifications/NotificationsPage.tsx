import { useState } from 'react';
import { Link } from 'react-router';

import {
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  useNotifications,
} from '@/features/notification/useNotifications';
import type {
  AppNotification,
  NotificationType,
} from '@/features/notification/notification.types';
import authBackground from '@/assets/pictures/bg/background1.jpg';
import { getApiErrorMessage } from '@/lib/api';

type Filter = 'all' | 'unread' | 'friend' | 'message' | 'community';

const filters: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'unread', label: 'Belum dibaca' },
  { key: 'friend', label: 'Pertemanan' },
  { key: 'message', label: 'Pesan' },
  { key: 'community', label: 'Komunitas' },
];

const icons: Record<Filter, string> = {
  all: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4',
  unread: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4',
  friend: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21a7 7 0 0 1 14 0M19 8v6M16 11h6',
  message: 'M4 4h16v12H9l-5 4z',
  community: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 7M18 14a7 7 0 0 1 4 7',
};

const categoryLabels: Record<Filter, string> = {
  all: 'Lainnya',
  unread: 'Lainnya',
  friend: 'Pertemanan',
  message: 'Pesan',
  community: 'Komunitas',
};

function getCategory(type: NotificationType): Filter {
  switch (type) {
    case 'friend_request':
    case 'friend_accepted':
      return 'friend';

    case 'message':
    case 'mention':
      return 'message';

    case 'community_invitation':
    case 'join_request':
      return 'community';

    default:
      return 'all';
  }
}

function getNotificationLink(notification: AppNotification): string {
  if (notification.type === 'friend_request') {
    return '/friends?tab=pending';
  }

  if (notification.type === 'friend_accepted') {
    return '/friends?tab=all';
  }

  if (notification.type === 'message') {
    const conversationId = notification.data?.conversationId;

    if (typeof conversationId === 'string' && conversationId.length > 0) {
      return `/dm/${encodeURIComponent(conversationId)}`;
    }
  }

  return '/notifications';
}

function formatNotificationDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function NotificationsPage() {
  const [filter, setFilter] = useState<Filter>('all');

  const notificationsQuery = useNotifications(100, 0);
  const markReadMutation = useMarkNotificationAsRead();
  const markAllMutation = useMarkAllNotificationsAsRead();

  const notifications = notificationsQuery.data?.notifications ?? [];
  const unreadCount = notificationsQuery.data?.meta.unreadCount ?? 0;

  const visibleNotifications = notifications.filter((notification) => {
    if (filter === 'unread') return notification.readAt === null;
    if (filter === 'all') return true;
    return getCategory(notification.type) === filter;
  });

  const isReady = !notificationsQuery.isLoading && !notificationsQuery.isError;
  const mutationError = markReadMutation.error ?? markAllMutation.error;

  return (
    <div className="w-full text-[#dbdee1]">
      <header className="relative isolate overflow-hidden px-5 py-9 lg:px-10 lg:py-12">
        <img src={authBackground} alt="" className="absolute inset-0 -z-10 size-full object-cover object-left brightness-75" />
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Notifikasi</h1>
            <p className="mt-2 text-sm text-white/80">
              {unreadCount > 0
                ? `Ada ${unreadCount} notifikasi yang belum Anda baca.`
                : 'Semua notifikasi sudah dibaca.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => markAllMutation.mutate()}
            disabled={unreadCount === 0 || markAllMutation.isPending}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {markAllMutation.isPending ? 'Memproses...' : 'Tandai semua dibaca'}
          </button>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-start gap-5 p-4 lg:grid-cols-[14rem_minmax(0,1fr)] lg:p-8">
        <div
          role="group"
          aria-label="Filter notifikasi"
          className="flex gap-1 overflow-x-auto rounded-2xl border border-[#232328] bg-[#121215] p-2 lg:sticky lg:top-4 lg:flex-col"
        >
          {filters.map((item) => {
            const count = notifications.filter((notification) =>
              item.key === 'all'
                ? true
                : item.key === 'unread'
                  ? notification.readAt === null
                  : getCategory(notification.type) === item.key,
            ).length;
            const isActive = filter === item.key;

            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => setFilter(item.key)}
                className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  isActive ? 'bg-white text-black' : 'text-[#c4c4cc] hover:bg-[#1c1c21] hover:text-white'
                }`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={icons[item.key]} />
                </svg>
                <span className="flex-1 text-left">{item.label}</span>
                <span className={`rounded-full px-2 text-xs ${isActive ? 'bg-black/10' : 'bg-[#222227]'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="min-w-0 space-y-3">
      {mutationError && (
        <p role="alert" className="text-sm text-[#ff7a7d]">
          {getApiErrorMessage(mutationError, 'Gagal menandai notifikasi sebagai dibaca.')}
        </p>
      )}

      {notificationsQuery.isLoading && (
        <p className="py-12 text-center text-sm text-[#949ba4]">Memuat notifikasi...</p>
      )}

      {notificationsQuery.isError && (
        <div role="alert" className="py-12 text-center">
          <p className="text-sm text-[#ff7a7d]">
            {getApiErrorMessage(notificationsQuery.error, 'Gagal memuat notifikasi.')}
          </p>
          <button
            type="button"
            onClick={() => void notificationsQuery.refetch()}
            className="mt-2 text-sm text-white hover:underline"
          >
            Coba lagi
          </button>
        </div>
      )}

      {isReady && visibleNotifications.length === 0 && (
        <div className="flex flex-col items-center py-20 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-[#151518] text-[#949ba4]">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d={icons[filter]} />
            </svg>
          </span>
          <p className="mt-4 font-semibold text-white">Belum ada apa-apa</p>
          <p className="mt-1 text-sm text-[#949ba4]">Notifikasi baru akan muncul di sini.</p>
        </div>
      )}

      {isReady && visibleNotifications.length > 0 && (
        <ul className="space-y-2.5">
          {visibleNotifications.map((notification) => {
            const isRead = notification.readAt !== null;
            const category = getCategory(notification.type);

            return (
              <li key={notification.id}>
                <Link
                  to={getNotificationLink(notification)}
                  onClick={() => {
                    if (!isRead) markReadMutation.mutate(notification.id);
                  }}
                  className={`grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 rounded-2xl border p-4 shadow-lg shadow-black/40 transition hover:-translate-y-0.5 hover:border-[#4a4a52] sm:grid-cols-[auto_minmax(0,1fr)_auto] ${
                    isRead ? 'border-[#1f1f24] bg-[#111114]' : 'border-[#3a3a42] bg-[#19191e]'
                  }`}
                >
                  <span className={`flex size-12 items-center justify-center rounded-xl ${isRead ? 'bg-[#1c1c21] text-[#a1a1aa]' : 'bg-white text-black'}`}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d={icons[category]} />
                    </svg>
                  </span>

                  <span className="min-w-0">
                    <span className={`block break-words text-[15px] text-white ${isRead ? 'font-medium' : 'font-bold'}`}>
                      {notification.title}
                    </span>
                    {notification.body && (
                      <span className="mt-0.5 block break-words text-sm leading-relaxed text-[#c4c4cc]">
                        {notification.body}
                      </span>
                    )}
                    <span className="mt-1 block text-xs text-[#8b8b94]">
                      {categoryLabels[category]}
                    </span>
                  </span>

                  <span className="col-start-2 flex items-center gap-3 text-xs text-[#a1a1aa] sm:col-start-3 sm:flex-col sm:items-end sm:gap-1">
                    <span className="whitespace-nowrap">
                      {formatNotificationDate(notification.createdAt)}
                    </span>
                    <span className={isRead ? 'text-[#71717a]' : 'font-semibold text-white'}>
                      {isRead ? 'Dibaca' : 'Baru'}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
        </div>
      </div>
    </div>
  );
}