import { createContext } from 'react';

export type PresenceContextValue = {
  onlineUserIds: Set<string>;
  isPresenceConnected: boolean;
};

export const PresenceContext =
  createContext<PresenceContextValue | null>(null);