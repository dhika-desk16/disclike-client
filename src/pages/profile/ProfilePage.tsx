import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { authService } from '@/features/auth/auth.service';
import { useAuthStore } from '@/features/auth/auth.store';
import ProfileCard from '@/features/user/ProfileCard';

const panelClass = 'overflow-hidden rounded-2xl border border-[#26262c] bg-[#18181c]';
const titleClass = 'border-b border-[#26262c] px-5 py-3 text-sm font-semibold text-white';

export default function ProfilePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await authService.logout();
    } catch (error: unknown) {
      console.error('Logout request failed:', error);
    } finally {
      clearSession();
      navigate('/login', { replace: true });
    }
  }

  if (!user) {
    return <p className="p-8 text-sm text-[#949ba4]">Data profil belum tersedia.</p>;
  }

  const joinedDate = user.createdAt
    ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(
        new Date(user.createdAt),
      )
    : null;

  const fields = [
    ['Nama tampilan', user.displayName],
    ['Username', `@${user.username}`],
    ['Email', user.email],
  ];

  return (
    <div className="mx-auto w-full max-w-5xl p-4 text-[#dbdee1] lg:p-8">
      <h1 className="text-2xl font-bold text-white">Profil saya</h1>
      <p className="mt-1 text-sm text-[#949ba4]">Lihat tampilan profil dan kelola akun Anda.</p>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <ProfileCard
          displayName={user.displayName}
          username={user.username}
          bio={user.bio}
          avatarUrl={user.avatarUrl}
          joinedDate={joinedDate}
          action={
            <Link
              to="/profile/edit"
              className="inline-flex rounded-lg bg-[#5865f2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4752c4]"
            >
              Edit profil
            </Link>
          }
        />

        <div className="min-w-0 space-y-5">
          <section className={panelClass}>
            <h2 className={titleClass}>Akun saya</h2>
            <dl className="divide-y divide-[#26262c]">
              {fields.map(([label, value]) => (
                <div key={label} className="px-5 py-4 sm:flex sm:items-center sm:gap-4">
                  <dt className="w-36 shrink-0 text-sm text-[#949ba4]">{label}</dt>
                  <dd className="min-w-0 break-all text-sm font-medium text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={panelClass}>
            <h2 className={titleClass}>Sesi</h2>
            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <p className="text-sm text-[#949ba4]">Keluar dari akun Anda pada perangkat ini.</p>
              <button
                type="button"
                onClick={() => void handleLogout()}
                disabled={isLoggingOut}
                className="rounded-lg bg-[#da373c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#b92f33] disabled:opacity-50"
              >
                {isLoggingOut ? 'Sedang keluar...' : 'Keluar'}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}