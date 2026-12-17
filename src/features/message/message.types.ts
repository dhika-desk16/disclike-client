
export interface Message {
    id: string;
    channelId: string;
    authorId: string;
    replyToId: string | null;
    content: string | null;
    type: 'default' | 'system';
    editedAt: string | null;
    deletedAt: string | null;
    createdAt: string;
    updatedAt: string;
    isDeleted?: boolean;

    attachments?: MessageAttachment[];
}

export interface MessageReaction {
    id: string;
    messageId: string;
    userId: string;
    emoji: string;
    createdAt: string;
}

export interface GroupedMessageReaction {
    emoji: string;
    count: number;
    reactedByMe: boolean;
}

export interface MessagesResponse {
    message: string;
    data: Message[];
    pagination: {
        limit: number;
        hasMore: boolean;
    };
}

export interface MessageMutationResponse {
    message: string;
    data: Message;
}

export interface MessageReactionsResponse {
    message: string;
    data: GroupedMessageReaction[];
}

export interface CreateMessageRequest {
    content: string;
    replyToId?: string;
}

export interface UpdateMessageRequest {
    content: string;
}

export interface MessageReactionRequest {
    emoji: string;
}


export interface MessageAttachment {
    id: string;
    messageId: string;
    fileName: string;
    mimeType: string | null;
    fileSize: string | null;
    createdAt: string;
    downloadUrl: string;
}

export interface MessageAttachmentMutationResponse {
    message: string;
    data: MessageAttachment;
}