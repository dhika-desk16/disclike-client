import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { authService } from '@/features/auth/auth.service';
import { useAuthStore } from '@/features/auth/auth.store';
import ProfileCard, { SectionLabel } from '@/features/user/ProfileCard';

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
    return (
      <div className="p-5 text-sm text-muted-foreground">
        Data profil belum tersedia.
      </div>
    );
  }

  const joinedDate = user.createdAt
    ? new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(user.createdAt))
    : null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 rounded-xl bg-[#313338] p-4 text-[#dbdee1] lg:p-6">
      <h1 className="text-xl font-bold text-white">Profil Saya</h1>

      <ProfileCard
        displayName={user.displayName}
        username={user.username}
        bio={user.bio}
        avatarUrl={user.avatarUrl}
        joinedDate={joinedDate}
        action={
          <Link
            to="/profile/edit"
            className="inline-flex items-center justify-center rounded-md bg-[#5865f2] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4752c4]"
          >
            Edit Profile
          </Link>
        }
      />

      {/* Account info */}
      <section className="space-y-4 rounded-lg bg-[#2b2d31] p-4">
        <h2 className="font-semibold text-white">Akun Saya</h2>

        <div className="space-y-4 rounded-lg bg-[#1e1f22] p-4">
          <div className="space-y-1">
            <SectionLabel>Display Name</SectionLabel>
            <p className="text-sm">{user.displayName}</p>
          </div>

          <div className="space-y-1">
            <SectionLabel>Username</SectionLabel>
            <p className="text-sm">@{user.username}</p>
          </div>

          <div className="space-y-1">
            <SectionLabel>Email</SectionLabel>
            <p className="break-all text-sm">{user.email}</p>
          </div>
        </div>
      </section>

      {/* Account actions */}
      <section className="space-y-3 rounded-lg bg-[#2b2d31] p-4">
        <h2 className="font-semibold text-white">Account Actions</h2>

        <div className="flex items-center justify-between gap-4 rounded-lg bg-[#1e1f22] p-4">
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-semibold text-white">Logout</p>
            <p className="text-xs text-[#949ba4]">
              Keluar dari akun Anda pada perangkat ini.
            </p>
          </div>

          <Button
            type="button"
            variant="destructive"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? 'Sedang keluar...' : 'Logout'}
          </Button>
        </div>
      </section>
    </div>
  );
}
