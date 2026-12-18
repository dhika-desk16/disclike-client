import { Link } from 'react-router';

import { useMe } from '@/features/auth/useMe';
import { useLogout } from './useLogout';

function UserIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[18px] w-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[18px] w-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5M21 12H9" />
    </svg>
  );
}

const iconButtonClass =
  'flex h-8 w-8 shrink-0 items-center justify-center rounded text-[#b5bac1] transition hover:bg-[#35373c] hover:text-[#dbdee1] disabled:opacity-50';

export function UserPanel({ onNavigate }: { onNavigate?: () => void }) {
  const { data: me, isLoading } = useMe();
  const logoutMutation = useLogout();

  const displayName = me?.displayName ?? me?.username ?? 'Pengguna';
  const username = me?.username ? `@${me.username}` : '';
  const avatarUrl = me?.avatarUrl ?? null;

  return (
    <div className="flex h-[52px] shrink-0 items-center gap-2 bg-[#232428] px-2">
      <Link
        to="/profile"
        onClick={onNavigate}
        className="flex min-w-0 flex-1 items-center gap-2 rounded px-1 py-1 transition hover:bg-[#35373c]"
      >
        <div className="relative shrink-0">
          <div className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-[#5865f2] text-xs font-semibold text-white">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="size-full object-cover"
              />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-[3px] border-[#232428] bg-[#23a559]" />
        </div>

        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-semibold text-white">
            {isLoading ? 'Memuat...' : displayName}
          </p>
          {username && (
            <p className="truncate text-xs text-[#949ba4]">{username}</p>
          )}
        </div>
      </Link>

      <Link
        to="/profile"
        onClick={onNavigate}
        title="Profil"
        aria-label="Profil"
        className={iconButtonClass}
      >
        <UserIcon />
      </Link>

      <button
        type="button"
        onClick={() => logoutMutation.mutate()}
        disabled={logoutMutation.isPending}
        title="Keluar"
        aria-label="Keluar"
        className={`${iconButtonClass} hover:text-[#f23f43]`}
      >
        <LogoutIcon />
      </button>
    </div>
  );
}