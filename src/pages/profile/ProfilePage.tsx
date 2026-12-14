
import { Link } from 'react-router';

import { useAuthStore } from '@/features/auth/auth.store';

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return (
      <div className="p-5 text-sm text-muted-foreground">
        Data profil belum tersedia.
      </div>
    );
  }

  const initials = user.displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  const joinedDate = user.createdAt
    ? new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(user.createdAt))
    : null;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 lg:p-6">
      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="h-32 bg-muted sm:h-44" />

        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="-mt-12 flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-card bg-muted text-2xl font-bold">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={`Avatar ${user.displayName}`}
                  className="size-full object-cover"
                />
              ) : (
                initials || '?'
              )}
            </div>

            <div className="min-w-0 pt-2">
              <h1 className="truncate text-xl font-bold">
                {user.displayName}
              </h1>

              <p className="text-sm text-muted-foreground">
                @{user.username}
              </p>
            </div>
          </div>

          <Link
            to="/profile/edit"
            className="inline-flex w-fit items-center justify-center rounded-lg border px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted"
          >
            Edit Profile
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Tentang Saya</h2>

          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {user.bio?.trim() || 'Pengguna ini belum menambahkan bio.'}
          </p>
        </div>

        <div className="space-y-4 rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Informasi Akun</h2>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="break-all text-sm">{user.email}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Username</p>
            <p className="text-sm">@{user.username}</p>
          </div>

          {joinedDate && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">
                Bergabung sejak
              </p>
              <p className="text-sm">{joinedDate}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
