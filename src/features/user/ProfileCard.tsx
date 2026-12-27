import { useState, type ReactNode } from 'react';

import bgFallback2 from '@/assets/pictures/bg/background2.jpg';

interface ProfileCardProps {
  displayName: string;
  username: string;
  bio?: string | null;
  avatarUrl?: string | null;
  joinedDate?: string | null;
  action?: ReactNode;
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <h3 className="text-xs font-semibold text-[#949ba4]">{children}</h3>;
}

export default function ProfileCard({
  displayName,
  username,
  bio,
  avatarUrl,
  joinedDate,
  action,
}: ProfileCardProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(avatarUrl) && failedUrl !== avatarUrl;

  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  return (
    <div className="overflow-hidden rounded-2xl border border-[#26262c] bg-[#18181c] text-[#dbdee1]">
      <img src={bgFallback2} alt="" className="h-28 w-full object-cover object-left brightness-75 sm:h-36" />

      <div className="flex flex-wrap items-start justify-between gap-2 px-5">
        <div className="relative -mt-12">
          <div className="flex size-24 items-center justify-center overflow-hidden rounded-full border-[6px] border-[#18181c] bg-[#2b2b31] text-2xl font-bold text-white">
            {showImage ? (
              <img
                src={avatarUrl!}
                alt={`Avatar ${displayName}`}
                onError={() => setFailedUrl(avatarUrl!)}
                className="size-full object-cover"
              />
            ) : (
              initials || '?'
            )}
          </div>
          <span
            role="img"
            aria-label="Online"
            className="absolute bottom-1 right-1 size-6 rounded-full border-[5px] border-[#18181c] bg-[#23a55a]"
          />
        </div>

        {action && <div className="pt-3">{action}</div>}
      </div>

      <div className="px-5 pb-6 pt-3">
        <h2 className="break-words text-2xl font-bold leading-tight text-white">
          {displayName || 'Nama tampilan'}
        </h2>
        <p className="truncate text-sm text-[#b5bac1]">@{username || 'username'}</p>

        <div className="mt-4 space-y-4 border-t border-[#26262c] pt-4">
          <div className="space-y-1">
            <SectionLabel>Tentang saya</SectionLabel>
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
              {bio?.trim() || <span className="text-[#8b8b94]">Belum ada bio.</span>}
            </p>
          </div>

          {joinedDate && (
            <div className="space-y-1">
              <SectionLabel>Anggota sejak</SectionLabel>
              <p className="text-sm">{joinedDate}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}