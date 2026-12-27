import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { useAuthStore } from '@/features/auth/auth.store';
import { useMeCommunities } from '@/features/community/useMeCommunities';
import { useDirectConversations } from '@/features/direct-message/useDirectMessages';
import { OnlineFriendsSection } from '@/features/friendship/OnlineFriendsSection';
import { getApiErrorMessage } from '@/lib/api';
import NotificationsPage from '../notifications/NotificationsPage';

const panelClass = 'rounded-xl border border-[#19191c]';
const headingClass = 'text-base font-semibold text-white';
const mutedClass = 'text-sm text-[#949ba4]';
const buttonClass =
  'inline-flex items-center justify-center rounded-lg border border-[#19191c] px-4 py-2 text-sm font-medium text-[#dbdee1] transition hover:bg-[#151518] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
const rowClass =
  'group flex items-center gap-3 rounded-lg p-2.5 transition-colors hover:bg-[#101013]';

type AvatarProps = { name: string; imageUrl?: string | null };

function Avatar({ name, imageUrl }: AvatarProps) {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#19191c] font-semibold text-white">
      {imageUrl ? (
        <img src={imageUrl} alt="" className="size-full object-cover" />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </span>
  );
}

function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-3 rounded-xl border border-dashed border-[#19191c] p-6 text-center">
      <p className="text-sm font-medium text-white">{title}</p>
      {children}
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="space-y-2">
      <p className="text-sm text-[#ff9a9d]">{message}</p>
      <button type="button" onClick={onRetry} className={buttonClass}>
        Coba lagi
      </button>
    </div>
  );
}

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const conversationsQuery = useDirectConversations();
  const conversations = conversationsQuery.data ?? [];
  const { data, isLoading, isError, refetch } = useMeCommunities();

  const communities = data?.items ?? [];
  const groups = [
    { label: 'Pemilik', items: communities.filter((item) => item.isOwner) },
    { label: 'Anggota', items: communities.filter((item) => !item.isOwner) },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="flex min-h-full w-full text-[#dbdee1]">
      <div className="mx-auto w-full min-w-0 max-w-6xl space-y-4 p-3 sm:p-5 lg:space-y-5 lg:p-8">
        <header className={`${panelClass} space-y-5 p-5 sm:p-6`}>
          <div className="space-y-1">
            <h1 className="break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Halo, {user?.displayName ?? user?.username ?? 'Pengguna'}
            </h1>
            <p className={mutedClass}>Selamat datang kembali di Disclike.</p>
          </div>

          <nav aria-label="Aksi cepat" className="grid gap-2 sm:flex sm:flex-wrap">
            <Link to="/community/discover" className={buttonClass}>
              Jelajahi komunitas
            </Link>
            <Link to="/friends" className={buttonClass}>
              Cari teman
            </Link>
            <Link to="/dm" className={buttonClass}>
              Buka pesan
            </Link>
          </nav>
        </header>

        <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
          <section className={`${panelClass} space-y-4 p-4 sm:p-5`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className={headingClass}>Komunitas saya</h2>
              <span className={mutedClass}>{data?.total ?? 0} komunitas</span>
            </div>

            {isLoading && <p className={mutedClass}>Memuat komunitas...</p>}

            {isError && (
              <ErrorState message="Gagal memuat komunitas." onRetry={() => refetch()} />
            )}

            {!isLoading && !isError && communities.length === 0 && (
              <EmptyState title="Belum bergabung dengan komunitas.">
                <Link to="/community/discover" className={buttonClass}>
                  Jelajahi komunitas
                </Link>
              </EmptyState>
            )}

            {!isLoading &&
              !isError &&
              groups.map((group) => (
                <div key={group.label} className="space-y-1">
                  <h3 className="px-2.5 text-xs font-medium text-[#949ba4]">
                    {group.label}
                  </h3>

                  {group.items.map((community) => (
                    <Link
                      key={community.id}
                      to={`/community/${community.id}`}
                      className={rowClass}
                    >
                      <Avatar name={community.name} imageUrl={community.iconUrl} />
                      
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold">
                          {community.name}
                        </span>
                        <span className="block truncate text-xs text-[#949ba4]">
                          {community.description || 'Tidak ada deskripsi'}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              ))}
          </section>

          <section className={`${panelClass} space-y-4 p-4 sm:p-5`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className={headingClass}>Pesan terbaru</h2>
              <Link to="/dm" className="text-sm font-medium hover:underline">
                Lihat semua
              </Link>
            </div>

            {conversationsQuery.isLoading && (
              <p className={mutedClass}>Memuat percakapan...</p>
            )}

            {conversationsQuery.isError && (
              <ErrorState
                message={getApiErrorMessage(
                  conversationsQuery.error,
                  'Gagal memuat pesan terbaru.',
                )}
                onRetry={() => conversationsQuery.refetch()}
              />
            )}

            {!conversationsQuery.isLoading &&
              !conversationsQuery.isError &&
              conversations.length === 0 && (
                <EmptyState title="Belum ada percakapan.">
                  <Link to="/friends" className={buttonClass}>
                    Cari teman
                  </Link>
                </EmptyState>
              )}

            {!conversationsQuery.isLoading && !conversationsQuery.isError && (
              <div className="space-y-1">
                {conversations.slice(0, 5).map((conversation) => (
                  <Link
                    key={conversation.id}
                    to={`/dm/${conversation.id}`}
                    className={rowClass}
                  >
                    <Avatar
                      name={conversation.participant.displayName}
                      imageUrl={conversation.participant.avatarUrl}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">
                        {conversation.participant.displayName}
                      </span>
                      <span className="block truncate text-xs text-[#949ba4]">
                        {conversation.latestMessage?.content ?? 'Mulai percakapan'}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <div className="xl:hidden">
            <OnlineFriendsSection />
          </div>
        </div>

        <section className={`${panelClass} p-4 sm:p-5 [&>*]:w-full`}>
          <NotificationsPage />
        </section>
      </div>
    </div>
  );
}