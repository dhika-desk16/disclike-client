import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '@/features/auth/auth.store';

import { userService } from './user.service';
import type { UpdateProfileRequest } from './user.types';

export const userQueryKeys = {
    all: ['users'] as const,
};

export function useUpdateProfile() {
    const queryClient = useQueryClient();
    const setUser = useAuthStore((state) => state.setUser);

    return useMutation({
        mutationFn: (payload: UpdateProfileRequest) =>
            userService.updateProfile(payload),

        onSuccess: async (result) => {

            setUser(result.data);


            await queryClient.invalidateQueries({
                queryKey: userQueryKeys.all,
            });
        },
    });
}