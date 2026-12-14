import { api, getApiData } from '@/lib/api';

import type {
    CommunityChannelCategoriesResponse,
    CommunityChannelsResponse,
    CommunityDetail,
    CreateCommunityChannelRequest,
    CreateCommunityChannelResponse,
    CreateCommunityRequest,
    MeCommunitiesResponse,
    PublicCommunitiesResponse,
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

    async createCommunity(
        payload: CreateCommunityRequest,
    ): Promise<CommunityDetail> {
        const response = await api.post('/community', payload);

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

};


