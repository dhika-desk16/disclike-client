import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '@/features/auth/auth.store';
import { createSocket } from '@/lib/socket';

import { notificationQueryKeys } from './useNotifications';

export function useNotificationSocket() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!accessToken) return;

    // One socket connection handles notifications for the authenticated user.
    const socket = createSocket(accessToken);

    const handleNotificationChange = () => {
      queryClient.invalidateQueries({
        queryKey: notificationQueryKeys.all,
      });
    };

    socket.on('notification:new', handleNotificationChange);
    socket.on('notification:read', handleNotificationChange);
    socket.on('notification:read-all', handleNotificationChange);

    socket.connect();

    return () => {
      socket.off('notification:new', handleNotificationChange);
      socket.off('notification:read', handleNotificationChange);
      socket.off('notification:read-all', handleNotificationChange);

      socket.disconnect();
    };
  }, [accessToken, queryClient]);
}
