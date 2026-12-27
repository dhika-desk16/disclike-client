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
    iconFile?: File | null;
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

export interface CreateInvitationRequest {
    maxUses: number;
    requiresApproval: boolean;
}

export interface CommunityInvitation {
    id: string;
    communityId: string;
    code: string;
    maxUses: number | null;
    useCount: number;
    expiresAt: string | null;
    requiresApproval: boolean;
    revokedAt: string | null;
    createdAt: string;
}

export interface CommunityInvitation {
    id: string;
    communityId: string;
    maxUses: number | null;
    useCount: number;
    code: string,
    expiresAt: string | null;
    requiresApproval: boolean;
    revokedAt: string | null;
    createdAt: string;
}

export interface CreateInvitationResponse extends CommunityInvitation {
    code: string;
}

export interface JoinCommunityInvitationResponse {
    message: string;
    status: 'pending' | 'joined';
    requestId?: string;
    communityId: string;
}

export type JoinRequestStatus =
    | 'pending'
    | 'approved'
    | 'rejected'
    | 'cancelled';

export interface JoinRequestUser {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
}

export interface JoinRequestInvitation {
    id: string;
    requiresApproval: boolean;
    maxUses: number | null;
    useCount: number;
    expiresAt: string | null;
}

export interface CommunityJoinRequest {
    id: string;
    status: JoinRequestStatus;
    message: string | null;
    createdAt: string;
    reviewedAt: string | null;
    user: JoinRequestUser | null;
    invitation: JoinRequestInvitation | null;
}

export interface CommunityJoinRequestsResponse {
    items: CommunityJoinRequest[];
    total: number;
}

export interface ReviewJoinRequestResponse {
    message: string;
    requestId: string;
    status: 'approved' | 'rejected';
    reviewedAt: string;
}


export interface CommunityMemberUser {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
}

export interface CommunityMember {
    id: string;
    user: CommunityMemberUser | null;
    nickname: string | null;
    joinedAt: string;
}

export interface CommunityMembersResponse {
    items: CommunityMember[];
    total: number;
    limit: number;
    offset: number;
}

export interface CommunityDetail {
    id: string;
    ownerId: string;
    name: string;
    description: string | null;
    iconUrl: string | null;
    visibility: 'public' | 'private';
    createdAt: string;
    updatedAt: string;
}

export interface CreateCommunityChannelCategoryRequest {
    name: string;
    position?: number;
}

export interface UpdateCommunityChannelCategoryRequest {
    name?: string;
    position?: number;
}

export interface CommunityChannelCategoryMutationResponse {
    message: string;
    category: CommunityChannelCategory;
}

export interface DeleteCommunityChannelCategoryResponse {
    message: string;
}


export interface UpdateCommunityChannelRequest {
    name?: string;
    description?: string | null;
    type?: 'text' | 'voice';
    position?: number;
    isPrivate?: boolean;
    categoryId?: string | null;
}

export interface UpdateCommunityChannelResponse {
    message: string;
    channel: CommunityChannel;
}
