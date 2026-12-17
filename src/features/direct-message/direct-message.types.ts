
export interface DirectMessageParticipant {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface DirectMessagePreview {
  id: string;
  authorId: string;
  content: string | null;
  createdAt: string;
  editedAt: string | null;
}

export interface DirectConversation {
  id: string;
  userOneId: string;
  userTwoId: string;
  createdAt: string;
  updatedAt: string;
  participant: DirectMessageParticipant;
  latestMessage: DirectMessagePreview | null;
}

export interface DirectMessage {
  id: string;
  conversationId: string;
  authorId: string;
  content: string | null;
  editedAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DirectMessagePagination {
  limit: number;
  offset: number;
  total: number;
  hasMore: boolean;
}

export interface DirectMessagesResult {
  messages: DirectMessage[];
  pagination: DirectMessagePagination;
}

export interface CreateConversationResponse {
  message: string;
  data: DirectConversation;
}

export interface DirectConversationsResponse {
  message: string;
  data: DirectConversation[];
}

export interface DirectMessagesResponse {
  message: string;
  data: DirectMessage[];
  pagination: DirectMessagePagination;
}

export interface DirectMessageResponse {
  message: string;
  data: DirectMessage;
}

export interface DirectMessageMutationResponse {
  message: string;
}
