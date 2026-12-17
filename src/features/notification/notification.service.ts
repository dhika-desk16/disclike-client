import { api, getApiData } from '@/lib/api';

import type {
  MarkAllNotificationsResponse,
  NotificationResponse,
  NotificationsResponse,
  NotificationsResult,
} from './notification.types';

const BASE_URL = '/notifications';

export const notificationService = {
  async getNotifications(
    params: { limit?: number; offset?: number } = {},
    signal?: AbortSignal,
  ): Promise<NotificationsResult> {
    const response = await api.get(BASE_URL, {
      params,
      signal,
    });

    const result = getApiData<NotificationsResponse>(response);

    return {
      notifications: result.data,
      meta: result.meta,
    };
  },

  async getUnreadCount(): Promise<number> {
    const response = await api.get(`${BASE_URL}/unread-count`);

    return getApiData<number>(response);
  },

  async markAsRead(notificationId: string) {
    const response = await api.patch(
      `${BASE_URL}/${notificationId}/read`,
    );

    return getApiData<NotificationResponse>(response);
  },

  async markAllAsRead(): Promise<MarkAllNotificationsResponse> {
    const response = await api.patch(`${BASE_URL}/read-all`);

    return getApiData<MarkAllNotificationsResponse>(response);
  },
};
