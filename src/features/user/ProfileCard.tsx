import { useState, type ReactNode } from 'react';

interface ProfileCardProps {
  displayName: string;
  username: string;
  bio?: string | null;
  avatarUrl?: string | null;
  joinedDate?: string | null;
  action?: ReactNode;
}

function getBannerColor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 360;
  }
  return `hsl(${hash} 55% 40%)`;
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-xs font-bold uppercase tracking-wide text-[#b5bac1]">
      {children}
    </h3>
  );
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
    <div className="overflow-hidden rounded-lg border border-[#1e1f22] bg-[#232428] text-[#dbdee1] shadow-lg">
      {/* Banner */}
      <div
        className="h-24 sm:h-32"
        style={{ backgroundColor: getBannerColor(username || 'user') }}
      />

      {/* Avatar row */}
      <div className="flex items-start justify-between px-4">
        <div className="relative -mt-10 sm:-mt-12">
          <div className="flex size-20 items-center justify-center overflow-hidden rounded-full border-[6px] border-[#232428] bg-[#5865f2] text-xl font-bold text-white sm:size-24 sm:text-2xl">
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
            aria-label="Online"
            className="absolute bottom-1 right-1 size-5 rounded-full border-[4px] border-[#232428] bg-[#23a559]"
          />
        </div>

        {action && <div className="pt-3">{action}</div>}
      </div>

      {/* Info panel */}
      <div className="m-4 space-y-4 rounded-lg bg-[#111214] p-4">
        <div className="min-w-0">
          <h2 className="truncate text-xl font-bold leading-tight text-white">
            {displayName || 'Display Name'}
          </h2>

          <p className="truncate text-sm text-[#b5bac1]">
            @{username || 'username'}
          </p>
        </div>

        <hr className="border-[#3f4147]" />

        <div className="space-y-1.5">
          <SectionLabel>Tentang Saya</SectionLabel>

          <p className="min-h-6 whitespace-pre-wrap break-words text-sm leading-relaxed">
            {bio?.trim() || (
              <span className="text-[#949ba4]">Belum ada bio.</span>
            )}
          </p>
        </div>

        {joinedDate && (
          <div className="space-y-1.5">
            <SectionLabel>Member Sejak</SectionLabel>
            <p className="text-sm">{joinedDate}</p>
          </div>
        )}
      </div>
    </div>
  );
}