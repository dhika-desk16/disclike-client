
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { userService } from './user.service';

export const userSearchQueryKeys = {
    all: ['users', 'search'] as const,
    search: (keyword: string) =>
        [...userSearchQueryKeys.all, keyword] as const,
};

const SEARCH_DEBOUNCE_MS = 350;
const MIN_SEARCH_LENGTH = 2;
const SEARCH_PAGE_SIZE = 20;

export function useUserSearch(keyword: string) {
    const normalizedKeyword = keyword.trim();

    const [debouncedKeyword, setDebouncedKeyword] =
        useState(normalizedKeyword);

    // Debounce input agar tidak request pada setiap ketikan.
    useEffect(() => {
        const timeout = window.setTimeout(() => {
            setDebouncedKeyword(normalizedKeyword);
        }, SEARCH_DEBOUNCE_MS);

        return () => window.clearTimeout(timeout);
    }, [normalizedKeyword]);

    const isSearchValid =
        debouncedKeyword.length >= MIN_SEARCH_LENGTH;

    const query = useQuery({
        queryKey: userSearchQueryKeys.search(debouncedKeyword),
        queryFn: ({ signal }) =>
            userService.searchUsers(
                {
                    q: debouncedKeyword,
                    limit: SEARCH_PAGE_SIZE,
                    offset: 0,
                },
                signal,
            ),
        enabled: isSearchValid,
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: 1,
    });

    return {
        ...query,
        isSearchValid,
        isDebouncing: normalizedKeyword !== debouncedKeyword,
        users: query.data?.users ?? [],
    };
}
