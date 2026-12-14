import {
    api,
    getApiData,
    type ApiSuccessResponse,
} from '@/lib/api';

import type { LiveKitTokenResponse } from './voice.types';

export const voiceService = {
    async createToken(
        communityId: string,
        channelId: string,
    ): Promise<LiveKitTokenResponse> {
        const response = await api.post<
            ApiSuccessResponse<LiveKitTokenResponse>
        >('/livekit/token', {
            communityId,
            channelId,
        });

        return getApiData(response);
    },
};
