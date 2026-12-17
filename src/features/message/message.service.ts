
import { api, getApiData } from '@/lib/api';

import type {
    MessagesResponse,
    MessageMutationResponse,
    MessageReactionsResponse,
    CreateMessageRequest,
    UpdateMessageRequest,
    MessageReactionRequest,
    MessageAttachmentMutationResponse,
} from './message.types';

export const messageService = {
    async getMessages(
        communityId: string,
        channelId: string,
        limit = 50,
    ): Promise<MessagesResponse> {
        const response = await api.get(
            `/community/${communityId}/channels/${channelId}/messages`,
            { params: { limit } },
        );

        return getApiData(response);
    },

    async createMessage(
        communityId: string,
        channelId: string,
        payload: CreateMessageRequest,
    ): Promise<MessageMutationResponse> {
        const response = await api.post(
            `/community/${communityId}/channels/${channelId}/messages`,
            payload,
        );

        return getApiData(response);
    },

    async updateMessage(
        communityId: string,
        channelId: string,
        messageId: string,
        payload: UpdateMessageRequest,
    ): Promise<MessageMutationResponse> {
        const response = await api.patch(
            `/community/${communityId}/channels/${channelId}/messages/${messageId}`,
            payload,
        );

        return getApiData(response);
    },

    async deleteMessage(
        communityId: string,
        channelId: string,
        messageId: string,
    ): Promise<{ message: string }> {
        const response = await api.delete(
            `/community/${communityId}/channels/${channelId}/messages/${messageId}`,
        );

        return getApiData(response);
    },

    async getReactions(
        communityId: string,
        channelId: string,
        messageId: string,
    ): Promise<MessageReactionsResponse> {
        const response = await api.get(
            `/community/${communityId}/channels/${channelId}/messages/${messageId}/reactions`,
        );

        return getApiData(response);
    },

    async addReaction(
        communityId: string,
        channelId: string,
        messageId: string,
        payload: MessageReactionRequest,
    ) {
        const response = await api.post(
            `/community/${communityId}/channels/${channelId}/messages/${messageId}/reactions`,
            payload,
        );

        return getApiData(response);
    },

    async removeReaction(
        communityId: string,
        channelId: string,
        messageId: string,
        payload: MessageReactionRequest,
    ) {
        const response = await api.delete(
            `/community/${communityId}/channels/${channelId}/messages/${messageId}/reactions`,
            { data: payload },
        );

        return getApiData(response);
    },


    async uploadAttachment(
        communityId: string,
        channelId: string,
        messageId: string,
        file: File,
    ): Promise<MessageAttachmentMutationResponse> {
        const formData = new FormData();
        formData.append('file', file);

        const response = await api.post(
            `/community/${communityId}/channels/${channelId}/messages/${messageId}/attachments`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            },
        );

        return getApiData(response);
    },

    async downloadAttachment(
        communityId: string,
        channelId: string,
        messageId: string,
        attachmentId: string,
    ): Promise<Blob> {
        const response = await api.get(
            `/community/${communityId}/channels/${channelId}/messages/${messageId}/attachments/${attachmentId}`,
            {
                responseType: 'blob',
            },
        );

        return response.data;
    },
};
