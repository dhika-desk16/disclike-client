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
import { getApiErrorMessage } from '@/lib/api';

type Filter = 'all' | 'unread' | 'friend' | 'message' | 'community';

const filters: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'unread', label: 'Belum dibaca' },
  { key: 'friend', label: 'Pertemanan' },
  { key: 'message', label: 'Pesan' },
  { key: 'community', label: 'Komunitas' },
];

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
  if (
    notification.type === 'friend_request'
  ) {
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

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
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
    if (filter === 'unread') {
      return notification.readAt === null;
    }

    if (filter === 'all') {
      return true;
    }

    return getCategory(notification.type) === filter;
  });

  const handleMarkRead = (notificationId: string) => {
    markReadMutation.mutate(notificationId);
  };

  const handleMarkAllRead = () => {
    markAllMutation.mutate();
  };

  return (
    <div className="w-full">
      <header className="flex w-full flex-wrap items-center justify-between gap-2 border-b border-[#2b2d31] px-3 py-3">
        <div>
          <h1 className="text-base font-bold">Notifications</h1>
          <p className="mt-0.5 text-xs text-[#949ba4]">
            {unreadCount} notifikasi belum dibaca
          </p>
        </div>

        <button
          type="button"
          onClick={handleMarkAllRead}
          disabled={unreadCount === 0 || markAllMutation.isPending}
          className="rounded border border-[#35373c] px-4 py-1.5 text-xs transition hover:bg-[#35373c] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {markAllMutation.isPending
            ? 'Memproses...'
            : 'Tandai semua dibaca'}
        </button>
      </header>

      <div className="w-full space-y-3 p-3">
        <div
          className="flex flex-wrap gap-1 text-xs"
          role="group"
          aria-label="Filter notifikasi"
        >
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={filter === item.key}
              onClick={() => setFilter(item.key)}
              className={`min-w-24 rounded border border-[#35373c] px-3 py-1.5 transition hover:bg-[#35373c] ${
                filter === item.key
                  ? 'bg-[#35373c] font-semibold text-white'
                  : 'text-[#b5bac1]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {notificationsQuery.isLoading && (
          <p className="py-8 text-center text-xs text-[#949ba4]">
            Memuat notifikasi...
          </p>
        )}

        {notificationsQuery.isError && (
          <div className="py-8 text-center">
            <p className="text-xs text-[#f23f43]">
              {getApiErrorMessage(
                notificationsQuery.error,
                'Gagal memuat notifikasi.',
              )}
            </p>

            <button
              type="button"
              onClick={() => void notificationsQuery.refetch()}
              className="mt-2 text-xs text-[#a5acf7] hover:underline"
            >
              Coba lagi
            </button>
          </div>
        )}

        {!notificationsQuery.isLoading &&
          !notificationsQuery.isError &&
          visibleNotifications.length > 0 && (
            <ul className="w-full space-y-1.5">
              {visibleNotifications.map((notification) => {
                const isRead = notification.readAt !== null;

                return (
                  <li
                    key={notification.id}
                    className={`flex items-center gap-3 border border-[#2b2d31] px-3 py-3 transition ${
                      isRead ? 'bg-[#1e1f22]' : 'bg-[#202226]'
                    }`}
                  >
                    <span
                      aria-label={isRead ? 'Sudah dibaca' : 'Belum dibaca'}
                      className={`size-2.5 shrink-0 rounded-full ${
                        isRead ? 'bg-transparent' : 'bg-[#5865f2]'
                      }`}
                    />

                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#35373c] text-sm font-semibold text-white">
                      {notification.title.trim().charAt(0).toUpperCase() || 'N'}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs ${
                          isRead
                            ? 'text-[#b5bac1]'
                            : 'font-semibold text-white'
                        }`}
                      >
                        {notification.title}
                      </p>

                      {notification.body && (
                        <p className="mt-1 text-xs text-[#949ba4]">
                          {notification.body}
                        </p>
                      )}

                      <p className="mt-1 text-[10px] text-[#6d6f78]">
                        {formatNotificationDate(notification.createdAt)}
                      </p>
                    </div>

                    <Link
                      to={getNotificationLink(notification)}
                      onClick={() => {
                        if (!isRead) {
                          handleMarkRead(notification.id);
                        }
                      }}
                      className="shrink-0 px-2 text-xs text-[#a5acf7] hover:underline"
                    >
                      Buka
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

        {!notificationsQuery.isLoading &&
          !notificationsQuery.isError &&
          visibleNotifications.length === 0 && (
            <p className="py-8 text-center text-xs text-[#949ba4]">
              Tidak ada notifikasi untuk kategori ini.
            </p>
          )}

        {markReadMutation.isError && (
          <p role="alert" className="text-xs text-[#f23f43]">
            {getApiErrorMessage(
              markReadMutation.error,
              'Gagal menandai notifikasi sebagai dibaca.',
            )}
          </p>
        )}

        {markAllMutation.isError && (
          <p role="alert" className="text-xs text-[#f23f43]">
            {getApiErrorMessage(
              markAllMutation.error,
              'Gagal menandai semua notifikasi sebagai dibaca.',
            )}
          </p>
        )}
      </div>
    </div>
  );
}