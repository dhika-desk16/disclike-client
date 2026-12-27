import { api, getApiData } from '@/lib/api';

import type {
    CommunityChannelCategoriesResponse,
    CommunityChannelCategoryMutationResponse,
    CommunityChannelsResponse,
    CommunityDetail,
    CommunityInvitation,
    CommunityJoinRequestsResponse,
    CommunityMembersResponse,
    CreateCommunityChannelCategoryRequest,
    CreateCommunityChannelRequest,
    CreateCommunityChannelResponse,
    CreateCommunityRequest,
    CreateInvitationRequest,
    CreateInvitationResponse,
    DeleteCommunityChannelCategoryResponse,
    JoinCommunityInvitationResponse,
    JoinRequestStatus,
    MeCommunitiesResponse,
    PublicCommunitiesResponse,
    ReviewJoinRequestResponse,
    UpdateCommunityChannelCategoryRequest,
    UpdateCommunityChannelRequest,
    UpdateCommunityChannelResponse,
    UpdateCommunityRequest,
    UpdateCommunityResponse,
} from './community.types';

export const communityService = {
    async getMeCommunities(): Promise<MeCommunitiesResponse> {
        const response = await api.get('/community/me');

        return getApiData(response);
    },

    async getPublicCommunities(
        limit = 50,
    ): Promise<PublicCommunitiesResponse> {
        const response = await api.get('/community/public', {
            params: { limit },
        });

        return getApiData(response);
    },

    async joinCommunity(
        communityId: string,
    ): Promise<{ message: string }> {
        const response = await api.post(
            `/community/${communityId}/join`,
        );

        return getApiData(response);
    },

    async getCommunity(communityId: string): Promise<CommunityDetail> {
        const response = await api.get(`/community/${communityId}`);

        return getApiData(response);
    },


    async getCommunityIcon(communityId: string): Promise<Blob> {
        const response = await api.get<Blob>(
            `/community/${communityId}/icon`,
            {
                responseType: 'blob',
                headers: {
                    Accept: 'image/*',
                },
            },
        );

        return response.data;
    },


    async getCommunityChannels(
        communityId: string,
    ): Promise<CommunityChannelsResponse> {
        const response = await api.get(
            `/community/${communityId}/channels`,
        );

        return getApiData(response);
    },
    async getCommunityChannelCategories(
        communityId: string,
    ): Promise<CommunityChannelCategoriesResponse> {
        const response = await api.get(
            `/community/${communityId}/channel-categories`,
        );

        return getApiData(response);
    },



    async createCommunityChannelCategory(
        communityId: string,
        payload: CreateCommunityChannelCategoryRequest,
    ): Promise<CommunityChannelCategoryMutationResponse> {
        const response = await api.post(
            `/community/${communityId}/channel-categories`,
            payload,
        );

        return getApiData(response);
    },


    async updateCommunityChannelCategory(
        communityId: string,
        categoryId: string,
        payload: UpdateCommunityChannelCategoryRequest,
    ): Promise<CommunityChannelCategoryMutationResponse> {
        const response = await api.patch(
            `/community/${communityId}/channel-categories/${categoryId}`,
            payload,
        );

        return getApiData(response);
    },


    async deleteCommunityChannelCategory(
        communityId: string,
        categoryId: string,
    ): Promise<DeleteCommunityChannelCategoryResponse> {
        const response = await api.delete(
            `/community/${communityId}/channel-categories/${categoryId}`,
        );

        return getApiData(response);
    },

    async createCommunity(
        payload: CreateCommunityRequest,
    ): Promise<CommunityDetail> {
        const formData = new FormData();

        formData.append('name', payload.name);
        formData.append('visibility', payload.visibility);

        if (payload.description) {
            formData.append('description', payload.description);
        }

        if (payload.iconFile) {
            formData.append('file', payload.iconFile);
        }

        const response = await api.post('/community', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        return getApiData(response);
    },

    async updateCommunity(
        communityId: string,
        payload: UpdateCommunityRequest,
    ): Promise<UpdateCommunityResponse> {
        const response = await api.patch(
            `/community/${communityId}`,
            payload,
        );

        return getApiData(response);
    },

    async createCommunityChannel(
        communityId: string,
        payload: CreateCommunityChannelRequest,
    ): Promise<CreateCommunityChannelResponse> {
        const response = await api.post(
            `/community/${communityId}/channels`,
            payload,
        );

        return getApiData(response);
    },
    async updateCommunityChannel(
        communityId: string,
        channelId: string,
        payload: UpdateCommunityChannelRequest,
    ): Promise<UpdateCommunityChannelResponse> {
        const response = await api.patch(
            `/community/${communityId}/channels/${channelId}`,
            payload,
        );

        return getApiData(response);
    },

    async createInvitation(
        communityId: string,
        payload: CreateInvitationRequest,
    ): Promise<CreateInvitationResponse> {
        const response = await api.post(
            `/community/${communityId}/invitations`,
            payload,
        );

        return getApiData(response);
    },


    async getCommunityInvitations(
        communityId: string,
    ): Promise<CommunityInvitation[]> {
        const response = await api.get(
            `/community/${communityId}/invitations`,
        );

        return getApiData(response);
    },

    async revokeInvitation(
        communityId: string,
        invitationId: string,
    ): Promise<CommunityInvitation> {
        const response = await api.patch(
            `/community/${communityId}/invitations/${invitationId}/revoke`,
        );

        return getApiData(response);
    },

    async joinCommunityInvitation(
        code: string,
    ): Promise<JoinCommunityInvitationResponse> {
        const response = await api.post(
            `/community/invitations/${encodeURIComponent(code)}/join`,
        );

        return getApiData(response);
    },


    async getJoinRequests(
        communityId: string,
        status?: JoinRequestStatus,
    ): Promise<CommunityJoinRequestsResponse> {
        const response = await api.get(
            `/community/${communityId}/join-requests`,
            {
                params: status ? { status } : undefined,
            },
        );

        return getApiData(response);
    },

    async approveJoinRequest(
        communityId: string,
        requestId: string,
    ): Promise<ReviewJoinRequestResponse> {
        const response = await api.patch(
            `/community/${communityId}/join-requests/${requestId}/approve`,
        );

        return getApiData(response);
    },

    async rejectJoinRequest(
        communityId: string,
        requestId: string,
    ): Promise<ReviewJoinRequestResponse> {
        const response = await api.patch(
            `/community/${communityId}/join-requests/${requestId}/reject`,
        );

        return getApiData(response);
    },


    async getCommunityMembers(
        communityId: string,
        limit = 20,
        offset = 0,
    ): Promise<CommunityMembersResponse> {
        const response = await api.get(
            `/community/${communityId}/members`,
            {
                params: { limit, offset },
            },
        );

        return getApiData(response);
    },

    async deleteCommunity(
        communityId: string,
    ): Promise<{ message: string }> {
        const response = await api.delete(`/community/${communityId}`);

        return getApiData(response);
    },
};


