
export interface VoiceChatMessage {
    id: string;
    senderIdentity: string;
    senderName: string;
    message: string;
    timestamp: number;
}

export interface VoiceChatPayload {
    type: 'chat';
    id: string;
    message: string;
    timestamp: number;
}
