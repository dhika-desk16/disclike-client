import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { notificationService } from './notification.service';

export const notificationQueryKeys = {
  all: ['notifications'] as const,

  lists: () => [...notificationQueryKeys.all, 'list'] as const,

  list: (limit: number, offset: number) =>
    [...notificationQueryKeys.lists(), limit, offset] as const,

  unreadCount: () =>
    [...notificationQueryKeys.all, 'unread-count'] as const,
};

export function useNotifications(limit = 20, offset = 0) {
  return useQuery({
    queryKey: notificationQueryKeys.list(limit, offset),
    queryFn: ({ signal }) =>
      notificationService.getNotifications(
        { limit, offset },
        signal,
      ),
  });
}

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: notificationQueryKeys.unreadCount(),
    queryFn: notificationService.getUnreadCount,
    staleTime: 15_000,
  });
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: notificationService.markAsRead,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: notificationQueryKeys.all,
      });
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: notificationService.markAllAsRead,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: notificationQueryKeys.all,
      });
    },
  });
}
