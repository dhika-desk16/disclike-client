
import {
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import { directMessageService } from './direct-message.service';

export const directMessageQueryKeys = {
    all: ['direct-messages'] as const,

    conversations: () =>
        [...directMessageQueryKeys.all, 'conversations'] as const,

    messages: (conversationId: string) =>
        [...directMessageQueryKeys.all, 'messages', conversationId] as const,
};

export function useDirectConversations() {
    return useQuery({
        queryKey: directMessageQueryKeys.conversations(),
        queryFn: directMessageService.getConversations,
        staleTime: 15_000,
    });
}

export function useDirectMessages(
    conversationId: string,
    limit = 30,
    offset = 0,
) {
    return useQuery({
        queryKey: [
            ...directMessageQueryKeys.messages(conversationId),
            limit,
            offset,
        ],
        queryFn: ({ signal }) =>
            directMessageService.getMessages(
                conversationId,
                { limit, offset },
                signal,
            ),
        enabled: Boolean(conversationId),
    });
}

export function useCreateConversation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: directMessageService.createConversation,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: directMessageQueryKeys.conversations(),
            });
        },
    });
}

export function useCreateDirectMessage(conversationId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (content: string) =>
            directMessageService.createMessage(conversationId, content),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: directMessageQueryKeys.messages(conversationId),
            });

            queryClient.invalidateQueries({
                queryKey: directMessageQueryKeys.conversations(),
            });
        },
    });
}

export function useUpdateDirectMessage(conversationId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            messageId,
            content,
        }: {
            messageId: string;
            content: string;
        }) =>
            directMessageService.updateMessage(
                conversationId,
                messageId,
                content,
            ),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: directMessageQueryKeys.messages(conversationId),
            });

            queryClient.invalidateQueries({
                queryKey: directMessageQueryKeys.conversations(),
            });
        },
    });
}

export function useDeleteDirectMessage(conversationId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (messageId: string) =>
            directMessageService.deleteMessage(conversationId, messageId),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: directMessageQueryKeys.messages(conversationId),
            });

            queryClient.invalidateQueries({
                queryKey: directMessageQueryKeys.conversations(),
            });
        },
    });
}
