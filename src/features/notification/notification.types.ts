export type NotificationType =
  | 'friend_request'
  | 'friend_accepted'
  | 'community_invitation'
  | 'join_request'
  | 'message'
  | 'mention'
  | 'system';

export interface AppNotification {
  id: string;
  recipientId: string;
  actorId: string | null;
  messageId: string | null;
  type: NotificationType;
  title: string;
  body: string | null;
  data: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationMeta {
  limit: number;
  offset: number;
  unreadCount: number;
}

export interface NotificationsResult {
  notifications: AppNotification[];
  meta: NotificationMeta;
}

export interface NotificationsResponse {
  message: string;
  data: AppNotification[];
  meta: NotificationMeta;
}

export interface NotificationResponse {
  message: string;
  data: AppNotification;
}

export interface MarkAllNotificationsResponse {
  message: string;
  data: {
    updatedCount: number;
  };
}
