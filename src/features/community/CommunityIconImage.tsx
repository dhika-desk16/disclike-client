
import type { ReactNode } from 'react';

import { useCommunityIcon } from './useCommunityIcon';

interface CommunityIconImageProps {
    communityId: string;
    hasIcon: boolean;
    className?: string;
    imageClassName?: string;
    alt?: string;
    fallback?: ReactNode;
}

export function CommunityIconImage({
    communityId,
    hasIcon,
    className,
    imageClassName = 'size-full object-cover',
    alt = '',
    fallback,
}: CommunityIconImageProps) {
    const { imageUrl } = useCommunityIcon(communityId, hasIcon);

    return (
        <span className={className}>
            {imageUrl ? (
                <img
                    src={imageUrl}
                    alt={alt}
                    className={imageClassName}
                />
            ) : (
                fallback
            )}
        </span>
    );
}
