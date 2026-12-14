export interface Community {
    id: string;
    name: string;
    description: string | null;
    iconUrl: string | null;
    visibility: 'public' | 'private';
    joinedAt: string;
    createdAt: string;
    isOwner: boolean;
}

export interface MeCommunitiesResponse {
    items: Community[];
    total: number;
}


export interface CommunityDetail {
    id: string;
    name: string;
    description: string | null;
    iconUrl: string | null;
    visibility: 'public' | 'private';
    createdAt: string;
    updatedAt: string;
}

export interface CommunityChannel {
    id: string;
    communityId: string;
    categoryId: string | null;
    name: string;
    description: string | null;
    type: 'text' | 'voice';
    isPrivate: boolean;
    position: number;
    createdAt: string;
    updatedAt: string;
}

export interface CommunityChannelsResponse {
    message: string;
    channels: CommunityChannel[];
}

export interface CommunityChannelCategory {
    id: string;
    communityId: string;
    name: string;
    position: number;
    createdAt: string;
    updatedAt: string;
}

export interface CommunityChannelCategoriesResponse {
    message: string;
    categories: CommunityChannelCategory[];
}


export interface PublicCommunity {
    id: string;
    name: string;
    description: string | null;
    iconUrl: string | null;
    visibility: 'public' | 'private';
    createdAt: string;
}

export interface PublicCommunitiesResponse {
    items: PublicCommunity[];
    limit: number;
    hasMore: boolean;
}

export interface CreateCommunityRequest {
    name: string;
    description?: string;
    visibility: 'public' | 'private';
}

export interface UpdateCommunityRequest {
    name?: string;
    description?: string;
    visibility?: 'public' | 'private';
}

export interface UpdateCommunityResponse {
    message: string;
    community: CommunityDetail;
}

export interface CreateCommunityChannelRequest {
    name: string;
    description?: string;
    type: 'text' | 'voice';
    position: number;
    isPrivate: boolean;
    categoryId?: string | null;
}

export interface CreateCommunityChannelResponse {
    message: string;
    channel: CommunityChannel;
}