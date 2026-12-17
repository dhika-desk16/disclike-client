
import { api, getApiData } from '@/lib/api';

import type {
  CreateConversationResponse,
  DirectConversationsResponse,
  DirectMessageMutationResponse,
  DirectMessageResponse,
  DirectMessagesResponse,
  DirectMessagesResult,
} from './direct-message.types';

const BASE_URL = '/direct/conversations';

export const directMessageService = {
  async getConversations(): Promise<DirectConversationsResponse['data']> {
    const response = await api.get(BASE_URL);
    return getApiData<DirectConversationsResponse>(response).data;
  },

  async createConversation(
    userId: string,
  ): Promise<CreateConversationResponse['data']> {
    const response = await api.post(BASE_URL, { userId });
    return getApiData<CreateConversationResponse>(response).data;
  },

  async getMessages(
    conversationId: string,
    params: { limit?: number; offset?: number } = {},
    signal?: AbortSignal,
  ): Promise<DirectMessagesResult> {
    const response = await api.get(
      `${BASE_URL}/${conversationId}/messages`,
      { params, signal },
    );

    const result = getApiData<DirectMessagesResponse>(response);

    return {
      messages: result.data,
      pagination: result.pagination,
    };
  },

  async createMessage(
    conversationId: string,
    content: string,
  ): Promise<DirectMessageResponse['data']> {
    const response = await api.post(
      `${BASE_URL}/${conversationId}/messages`,
      { content },
    );

    return getApiData<DirectMessageResponse>(response).data;
  },

  async updateMessage(
    conversationId: string,
    messageId: string,
    content: string,
  ): Promise<DirectMessageResponse['data']> {
    const response = await api.patch(
      `${BASE_URL}/${conversationId}/messages/${messageId}`,
      { content },
    );

    return getApiData<DirectMessageResponse>(response).data;
  },

  async deleteMessage(
    conversationId: string,
    messageId: string,
  ): Promise<DirectMessageMutationResponse> {
    const response = await api.delete(
      `${BASE_URL}/${conversationId}/messages/${messageId}`,
    );

    return getApiData<DirectMessageMutationResponse>(response);
  },
};
