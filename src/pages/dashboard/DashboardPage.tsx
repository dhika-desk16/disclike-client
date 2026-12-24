import { Link } from 'react-router';

import { useAuthStore } from '@/features/auth/auth.store';
import { useMeCommunities } from '@/features/community/useMeCommunities';
import NotificationsPage from '../notifications/NotificationsPage';
import { getApiErrorMessage } from '@/lib/api';
import { useDirectConversations } from '@/features/direct-message/useDirectMessages';
import { OnlineFriendsSection } from '@/features/friendship/OnlineFriendsSection';

type CommunityItemProps = {
  id: string;
  name: string;
  description?: string | null;
  iconUrl?: string | null;
};

function CommunityItem({ id, name, description, iconUrl }: CommunityItemProps) {
  return (
    <Link
      to={`/community/${id}`}
      className="group flex items-center gap-3 rounded-lg bg-[#18191c] p-3 transition-colors hover:bg-[#35373c]"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#5865f2] font-semibold text-white transition-all group-hover:rounded-xl">
        {iconUrl ? (
          <img src={iconUrl} alt={name} className="h-full w-full object-cover" />
        ) : (
          name.charAt(0).toUpperCase()
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold text-white">{name}</p>
        <p className="truncate text-xs text-[#949ba4]">
          {description || 'Tidak ada deskripsi'}
        </p>
      </div>


    </Link>
  );
}

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const conversationsQuery = useDirectConversations();
  const conversations = conversationsQuery.data ?? [];

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useMeCommunities();

  const communities = data?.items ?? [];
  const ownedCommunities = communities.filter((community) => community.isOwner);
  const memberCommunities = communities.filter((community) => !community.isOwner);

  return (
    <div className="flex min-h-full w-full bg-[#18191c] text-[#dbdee1] border-y-[0.5px] border-[#2b2d31]">
      <div className="min-w-0 flex-1 space-y-4 overflow-y-auto p-4 [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin] lg:p-5">

        <section className="overflow-hidden rounded-lg bg-[#141518] border-[0.5px] border-[#2b2d31]">
          <div className="h-2 bg-[#5865f2]" />
          <div className="p-4">
            <h1 className="text-2xl font-bold text-white">
              Halo, {user?.displayName ?? user?.username ?? 'Pengguna'}
            </h1>

            <p className="mt-1 text-sm text-[#b5bac1]">
              Selamat datang kembali di Disclike.
            </p>
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">

          <section className="space-y-3 rounded-lg bg-[#141518] border-[0.5px] border-[#2b2d31] p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wide text-[#b5bac1]">
                Komunitas Saya
              </h2>

              <span className="text-xs text-[#949ba4]">
                {data?.total ?? 0} komunitas
              </span>
            </div>

            {isLoading && (
              <p className="text-sm text-[#949ba4]">
                Memuat komunitas...
              </p>
            )}

            {isError && (
              <div className="space-y-2">
                <p className="text-sm text-[#f23f43]">
                  Gagal memuat komunitas.
                </p>

                <button
                  type="button"
                  onClick={() => refetch()}
                  className="rounded bg-[#4e5058] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#6d6f78]"
                >
                  Coba lagi
                </button>
              </div>
            )}

            {!isLoading && !isError && communities.length === 0 && (
              <div className="rounded-lg border border-dashed border-[#4e5058] p-4 text-center">
                <p className="text-sm font-medium text-white">
                  Belum bergabung dengan komunitas.
                </p>

                <p className="mt-1 text-xs text-[#949ba4]">
                  Temukan komunitas dan mulai berinteraksi.
                </p>

                <Link
                  to="/community/discover"
                  className="mt-3 inline-block rounded bg-[#5865f2] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#4752c4]"
                >
                  Jelajahi komunitas
                </Link>
              </div>
            )}

            {!isLoading && !isError && ownedCommunities.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#949ba4]">
                  Pemilik
                </h3>

                {ownedCommunities.map((community) => (
                  <CommunityItem
                    key={community.id}
                    id={community.id}
                    name={community.name}
                    description={community.description}
                    iconUrl={community.iconUrl}
                  />
                ))}
              </div>
            )}

            {!isLoading && !isError && memberCommunities.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#949ba4]">
                  Anggota
                </h3>

                {memberCommunities.map((community) => (
                  <CommunityItem
                    key={community.id}
                    id={community.id}
                    name={community.name}
                    description={community.description}
                    iconUrl={community.iconUrl}
                  />
                ))}
              </div>
            )}
          </section>


          <section className="space-y-3 rounded-lg border-[0.5px] border-[#2b2d31] bg-[#141518] p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wide text-[#b5bac1]">
                Pesan Terbaru
              </h2>

              <Link
                to="/dm"
                className="text-xs font-medium text-[#00a8fc] hover:underline"
              >
                Buka DM
              </Link>
            </div>

            {conversationsQuery.isLoading && (
              <p className="py-4 text-center text-sm text-[#949ba4]">
                Memuat percakapan...
              </p>
            )}

            {conversationsQuery.isError && (
              <div className="space-y-2">
                <p className="text-sm text-[#f23f43]">
                  {getApiErrorMessage(
                    conversationsQuery.error,
                    'Gagal memuat pesan terbaru.',
                  )}
                </p>

                <button
                  type="button"
                  onClick={() => conversationsQuery.refetch()}
                  className="text-xs text-[#a5acf7] hover:underline"
                >
                  Coba lagi
                </button>
              </div>
            )}

            {!conversationsQuery.isLoading &&
              !conversationsQuery.isError &&
              conversations.length === 0 && (
                <div className="rounded-lg border border-dashed border-[#4e5058] p-5 text-center">
                  <p className="text-sm font-medium text-[#dbdee1]">
                    Belum ada percakapan.
                  </p>

                  <p className="mt-1 text-xs text-[#949ba4]">
                    Mulai percakapan dengan teman Anda.
                  </p>

                  <Link
                    to="/friends"
                    className="mt-3 inline-block rounded bg-[#5865f2] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#4752c4]"
                  >
                    Cari teman
                  </Link>
                </div>
              )}

            {!conversationsQuery.isLoading &&
              !conversationsQuery.isError &&
              conversations.length > 0 && (
                <div className="space-y-1">
                  {conversations.slice(0, 5).map((conversation) => {
                    const participant = conversation.participant;

                    return (
                      <Link
                        key={conversation.id}
                        to={`/dm/${conversation.id}`}
                        className="group flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-[#2b2d31]"
                      >
                        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#404249] text-sm font-semibold text-white">
                          {participant.avatarUrl ? (
                            <img
                              src={participant.avatarUrl}
                              alt={participant.displayName}
                              className="size-full object-cover"
                            />
                          ) : (
                            participant.displayName.charAt(0).toUpperCase()
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#dbdee1] group-hover:text-white">
                            {participant.displayName}
                          </p>

                          <p className="truncate text-xs text-[#949ba4]">
                            {conversation.latestMessage?.content ??
                              'Mulai percakapan'}
                          </p>
                        </div>

                        <span className="shrink-0 text-xs text-[#6d6f78]">
                          <span className="sr-only">Buka percakapan</span>

                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
          </section>

          <OnlineFriendsSection />

        </div>

        <section className="space-y-2 rounded-lg bg-[#141518] border-[0.5px] border-[#2b2d31] p-4">
          <div className="flex items-center justify-between">
            <NotificationsPage />
          </div>
        </section>
      </div>

      {/* <aside className="hidden w-60 shrink-0 border-l border-[#1f2023] bg-[#101113] p-4 xl:block">
        <p className="text-xs font-bold uppercase tracking-wide text-[#b5bac1]">
          Active Now
        </p>

        <p className="mt-2 text-sm text-[#949ba4]">
          Teman yang sedang aktif.
        </p>
      </aside> */}
    </div>
  );
}