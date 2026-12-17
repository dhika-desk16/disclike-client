import { api, getApiData } from '@/lib/api';

import type {
    UpdateProfileRequest,
    UpdateProfileResponse,
    UserSearchParams,
    UserSearchResponse,
} from './user.types';

interface UpdateProfileResult {
    message: string;
    data: UpdateProfileResponse;
}

export const userService = {
    async searchUsers(
        params: UserSearchParams,
        signal?: AbortSignal,
    ): Promise<UserSearchResponse> {
        const response = await api.get('/users/search', {
            params,
            signal,
        });

        return getApiData(response);
    },

    async updateProfile(
        payload: UpdateProfileRequest,
    ): Promise<UpdateProfileResult> {
        const response = await api.patch('/users/me', payload);

        return getApiData(response);
    },
};