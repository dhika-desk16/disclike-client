export type PresenceStatus = 'online' | 'idle' | 'dnd' | 'invisible' | 'offline'
export type ChannelType = 'text' | 'voice'

export interface User {
  id: string
  username: string
  email: string
  displayName: string | null
  bio: string | null
  avatarUrl: string | null
  bannerUrl: string | null
}

export interface Community {
  id: string
  name: string
  description: string | null
  iconUrl: string | null
  bannerUrl: string | null
  ownerId: string
  requiresApproval: boolean
}

export interface Channel {
  id: string
  communityId: string
  categoryId: string | null
  name: string
  description: string | null
  type: ChannelType
  isPrivate: boolean
  position: number
  maxParticipants: number | null
}

export interface Message {
  id: string
  channelId: string
  author: Pick<User, 'id' | 'username' | 'displayName' | 'avatarUrl'>
  content: string
  replyToId: string | null
  isDeleted: boolean
  editedAt: string | null
  createdAt: string
  reactions: { emoji: string; count: number; reactedByMe: boolean }[]
}

export interface DmConversation { id: string; peer: User; unreadCount: number; lastMessage: string | null }
export interface DmMessage { id: string; conversationId: string; senderId: string; content: string; createdAt: string }
export interface Friend { user: User; presence: PresenceStatus }
export interface FriendRequest { id: string; sender: User; receiver: User; status: 'pending' | 'accepted' | 'rejected' | 'cancelled' }
export interface AppNotification { id: string; type: string; content: string; referenceType: string | null; referenceId: string | null; isRead: boolean; createdAt: string }
export interface Role { id: string; name: string; position: number; isDefault: boolean; permissions: string[] }
export interface Invitation { id: string; code: string; maxUses: number | null; useCount: number; expiresAt: string | null; revokedAt: string | null }
export interface UserSettings {
  dmPrivacy: 'everyone' | 'friends' | 'nobody'
  friendRequestPrivacy: 'everyone' | 'nobody'
  statusPreference: PresenceStatus
  notifyDm: boolean
  notifyMention: boolean
  notifyFriendRequest: boolean
  notifyCommunityInvite: boolean
  notifyCommunityActivity: boolean
  micDeviceId: string | null
  cameraDeviceId: string | null
}
