import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';

import { useAuthStore } from '@/features/auth/auth.store';
import {
  useAcceptFriendRequest,
  useBlockedUsers,
  useBlockUser,
  useFriends,
  useIncomingRequests,
  useOutgoingRequests,
  useRejectFriendRequest,
  useRemoveFriendship,
  useSendFriendRequest,
  useUnblockUser,
} from '@/features/friendship/useFriendships';
import type {
  Friendship,
  FriendshipUser,
} from '@/features/friendship/friendship.types';
import { getApiErrorMessage } from '@/lib/api';
import { useUserSearch } from '@/features/user/useUserSearch';
import { useCreateConversation } from '@/features/direct-message/useDirectMessages';
import { usePresence } from '@/features/precense/usePresence';

const tabs = [
  { key: 'online', label: 'Online' },
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'blocked', label: 'Blocked' },
] as const;

type TabKey = (typeof tabs)[number]['key'];

const AVATAR_COLORS = ['#5865f2', '#3ba55d', '#faa61a', '#ed4245', '#eb459e', '#00a8fc'];

const avatarColor = (id: string) => {
  let sum = 0;
  for (let i = 0; i < id.length; i += 1) sum += id.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
};

function getOtherUser(
  friendship: Friendship,
  currentUserId: string,
): FriendshipUser | null {
  if (friendship.requester?.id === currentUserId) {
    return friendship.addressee;
  }

  if (friendship.addressee?.id === currentUserId) {
    return friendship.requester;
  }

  return null;
}

function getInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || '?';
}

/* ---------- komponen kecil ---------- */

function Avatar({ user }: { user: FriendshipUser }) {
  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.displayName}
        className="h-10 w-10 shrink-0 rounded-full bg-[#1e1f22] object-cover"
      />
    );
  }

  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
      style={{ backgroundColor: avatarColor(user.id) }}
    >
      {getInitial(user.displayName || user.username)}
    </div>
  );
}

function UserIdentity({ user }: { user: FriendshipUser }) {
  return (
    <div className="min-w-0 flex-1">
      <div className="flex min-w-0 items-baseline gap-2">
        <p className="truncate text-sm font-semibold text-white">
          {user.displayName}
        </p>
        <p className="truncate text-xs text-[#949ba4]">@{user.username}</p>
      </div>
    </div>
  );
}

type ButtonVariant = 'default' | 'primary' | 'success' | 'danger';

const buttonVariants: Record<ButtonVariant, string> = {
  default: 'bg-[#4e5058] text-white hover:bg-[#6d6f78]',
  primary: 'bg-[#5865f2] text-white hover:bg-[#4752c4]',
  success: 'bg-[#248046] text-white hover:bg-[#1a6334]',
  danger: 'border border-[#f23f43]/40 text-[#f23f43] hover:bg-[#f23f43]/10',
};

const buttonBase =
  'rounded px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50';

function ActionButton({
  children,
  onClick,
  disabled,
  variant = 'default',
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${buttonBase} ${buttonVariants[variant]}`}
    >
      {children}
    </button>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <ul className="divide-y divide-[#3f4147] overflow-hidden rounded-lg border border-[#3f4147] bg-[#2b2d31]">
      {children}
    </ul>
  );
}

function Row({
  user,
  children,
  extra,
}: {
  user: FriendshipUser;
  children: React.ReactNode;
  extra?: React.ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-[#35373c]">
      <Avatar user={user} />
      <div className="min-w-0 flex-1">
        <UserIdentity user={user} />
        {extra}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>
    </li>
  );
}

function SectionHeader({
  title,
  count,
  description,
}: {
  title: string;
  count?: number;
  description?: string;
}) {
  return (
    <div>
      <h2 className="text-xs font-bold uppercase tracking-wide text-[#b5bac1]">
        {title}
        {count !== undefined && ` - ${count}`}
      </h2>
      {description && (
        <p className="mt-1 text-xs text-[#949ba4]">{description}</p>
      )}
    </div>
  );
}

function SkeletonRows({ count = 3 }: { count?: number }) {
  return (
    <div className="divide-y divide-[#3f4147] overflow-hidden rounded-lg border border-[#3f4147] bg-[#2b2d31]">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex animate-pulse items-center gap-3 px-4 py-3">
          <div className="h-10 w-10 rounded-full bg-[#383a40]" />
          <div className="space-y-2">
            <div className="h-3 w-32 rounded bg-[#383a40]" />
            <div className="h-3 w-20 rounded bg-[#383a40]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-[#4e5058] bg-[#2b2d31] px-6 py-10 text-center text-sm text-[#949ba4]">
      {children}
    </div>
  );
}

function Badge({
  tone,
  children,
}: {
  tone: 'green' | 'yellow' | 'blue';
  children: React.ReactNode;
}) {
  const tones = {
    green: 'bg-[#3ba55d]/15 text-[#3ba55d]',
    yellow: 'bg-[#faa61a]/15 text-[#faa61a]',
    blue: 'bg-[#5865f2]/20 text-[#a5acf7]',
  };

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

/* ---------- halaman ---------- */

export default function FriendsPage() {
  const [params] = useSearchParams();
  const requestedTab = params.get('tab') as TabKey | null;
  const tab: TabKey = tabs.some((item) => item.key === requestedTab)
    ? requestedTab!
    : 'online';

  const currentUser = useAuthStore((state) => state.user);
  const currentUserId = currentUser?.id ?? '';

  const [query, setQuery] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const userSearchQuery = useUserSearch(searchKeyword);

  const friendsQuery = useFriends({ limit: 100, offset: 0 });
  const incomingQuery = useIncomingRequests({ limit: 100, offset: 0 });
  const outgoingQuery = useOutgoingRequests({ limit: 100, offset: 0 });
  const blockedQuery = useBlockedUsers();

  const sendRequest = useSendFriendRequest();
  const acceptRequest = useAcceptFriendRequest();
  const rejectRequest = useRejectFriendRequest();
  const removeFriendship = useRemoveFriendship();
  const blockUser = useBlockUser();
  const unblockUser = useUnblockUser();
  const navigate = useNavigate();
  const createConversation = useCreateConversation();

  const { onlineUserIds, isPresenceConnected } = usePresence();

  const isMutating =
    createConversation.isPending ||
    sendRequest.isPending ||
    acceptRequest.isPending ||
    rejectRequest.isPending ||
    removeFriendship.isPending ||
    blockUser.isPending ||
    unblockUser.isPending;


  const incoming = incomingQuery.data ?? [];
  const outgoing = outgoingQuery.data ?? [];
  const friends = friendsQuery.data ?? [];
  const blockedUsers = blockedQuery.data ?? [];




  const filteredFriends = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return friends.filter((friendship) => {
      const user = getOtherUser(friendship, currentUserId);

      return (
        user &&
        `${user.displayName} ${user.username}`
          .toLowerCase()
          .includes(normalizedQuery)
      );
    });
  }, [friends, currentUserId, query]);

  async function runAction(action: () => Promise<unknown>, successMessage: string) {
    setError('');
    setFeedback('');

    try {
      await action();
      setFeedback(successMessage);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  const queryError =
    tab === 'all' || tab === 'online'
      ? friendsQuery.error
      : tab === 'pending'
        ? incomingQuery.error || outgoingQuery.error
        : blockedQuery.error;

  const searchLength = searchKeyword.trim().length;

  const onlineFriends = friends.filter((friendship) => {
    const user = getOtherUser(friendship, currentUserId);

    return user !== null && onlineUserIds.has(user.id);
  });

  return (
    <div className="flex h-full min-h-0 w-full flex-col text-[#dbdee1]">
      <header className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#1f2023] px-4 py-2 shadow-sm">
        <h1 className="text-[15px] font-semibold text-white">Friends</h1>

        <span className="hidden h-5 w-px bg-[#3f4147] sm:block" />

        <nav className="flex flex-wrap gap-1" aria-label="Friend tabs">
          {tabs.map((item) => {
            const active = tab === item.key;

            return (
              <Link
                key={item.key}
                to={`/friends?tab=${item.key}`}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 rounded px-3 py-1 text-sm font-medium transition ${active
                  ? 'bg-[#404249] text-white'
                  : 'text-[#b5bac1] hover:bg-[#35373c] hover:text-[#dbdee1]'
                  }`}
              >
                {item.label}
                {item.key === 'pending' && incoming.length > 0 && (
                  <span className="rounded-full bg-[#f23f43] px-1.5 text-[11px] font-bold leading-4 text-white">
                    {incoming.length}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <Link
          to="/friends?tab=pending"
          className="ml-auto rounded bg-[#248046] px-3 py-1 text-sm font-medium text-white transition hover:bg-[#1a6334]"
        >
          Add Friend
        </Link>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
        <div className="mx-auto w-full max-w-4xl space-y-5 p-4 lg:p-8">
          {feedback && (
            <p
              role="status"
              className="rounded-md border border-[#3ba55d]/30 bg-[#3ba55d]/10 px-3 py-2 text-sm text-[#3ba55d]"
            >
              {feedback}
            </p>
          )}

          {(error || queryError) && (
            <p
              role="alert"
              className="rounded-md border border-[#f23f43]/30 bg-[#f23f43]/10 px-3 py-2 text-sm text-[#f23f43]"
            >
              {error || getApiErrorMessage(queryError)}
            </p>
          )}

          {/* ================= ONLINE ================= */}
          {tab === 'online' && (
            <section className="space-y-3">
              <SectionHeader title="Online Friends" />

              {!isPresenceConnected ? (
                <EmptyState>
                  Menghubungkan ke layanan status online...
                </EmptyState>
              ) : friendsQuery.isLoading ? (
                <SkeletonRows />
              ) : friendsQuery.isError ? (
                <EmptyState>
                  Gagal memuat daftar teman. Silakan coba lagi.
                  <button
                    type="button"
                    onClick={() => friendsQuery.refetch()}
                    className="mt-2 block w-full text-center text-xs text-[#a5acf7] hover:underline"
                  >
                    Coba lagi
                  </button>
                </EmptyState>
              ) : onlineFriends.length > 0 ? (
                <>
                  <SectionHeader
                    title="Online Now"
                    count={onlineFriends.length}
                  />

                  <Card>
                    {onlineFriends.map((friendship) => {
                      const user = getOtherUser(friendship, currentUserId);

                      if (!user) return null;

                      return (
                        <Row key={friendship.id} user={user}>
                          <Badge tone="green">Online</Badge>
                        </Row>
                      );
                    })}
                  </Card>
                </>
              ) : (
                <EmptyState>
                  Tidak ada teman yang sedang online.
                </EmptyState>
              )}
            </section>
          )}

          {/* ================= ALL ================= */}
          {tab === 'all' && (
            <section className="space-y-4">
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari teman berdasarkan nama atau username"
                aria-label="Cari teman"
                className="w-full rounded bg-[#1e1f22] px-3 py-2.5 text-[15px] text-[#dbdee1] outline-none transition placeholder:text-[#6d6f78] focus:ring-2 focus:ring-[#5865f2]"
              />

              <SectionHeader title="All Friends" count={filteredFriends.length} />

              {friendsQuery.isLoading ? (
                <SkeletonRows />
              ) : filteredFriends.length > 0 ? (
                <Card>
                  {filteredFriends.map((friendship) => {
                    const user = getOtherUser(friendship, currentUserId);

                    if (!user) return null;

                    return (
                      <Row key={friendship.id} user={user}>
                        <ActionButton
                          variant="primary"
                          disabled={isMutating}
                          onClick={() =>
                            runAction(
                              async () => {
                                const conversation = await createConversation.mutateAsync(user.id);

                                navigate(`/dm/${conversation.id}`);
                              },
                              'Percakapan berhasil dibuka.',
                            )
                          }
                        >
                          {createConversation.isPending &&
                            createConversation.variables === user.id
                            ? 'Opening...'
                            : 'Message'}
                        </ActionButton>
                        <ActionButton
                          disabled={isMutating}
                          onClick={() =>
                            runAction(
                              () => blockUser.mutateAsync(user.id),
                              'Pengguna berhasil diblokir.',
                            )
                          }
                        >
                          Block
                        </ActionButton>
                        <ActionButton
                          variant="danger"
                          disabled={isMutating}
                          onClick={() =>
                            runAction(
                              () => removeFriendship.mutateAsync(friendship.id),
                              'Pertemanan berhasil dihapus.',
                            )
                          }
                        >
                          Unfriend
                        </ActionButton>
                      </Row>
                    );
                  })}
                </Card>
              ) : (
                <EmptyState>
                  {query
                    ? 'Teman tidak ditemukan.'
                    : 'Anda belum memiliki teman.'}
                </EmptyState>
              )}
            </section>
          )}

          {/* ================= PENDING ================= */}
          {tab === 'pending' && (
            <div className="space-y-8">
              {/* Add friend */}
              <section className="space-y-3 rounded-lg bg-[#2b2d31] p-5">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Add Friend
                  </h2>
                  <p className="mt-1 text-sm text-[#b5bac1]">
                    Cari pengguna berdasarkan username atau nama lengkap.
                  </p>
                </div>

                <input
                  type="search"
                  value={searchKeyword}
                  onChange={(event) => setSearchKeyword(event.target.value)}
                  placeholder="Cari username atau nama pengguna..."
                  aria-label="Cari pengguna"
                  maxLength={50}
                  className="w-full rounded bg-[#1e1f22] px-3 py-2.5 text-[15px] text-[#dbdee1] outline-none transition placeholder:text-[#6d6f78] focus:ring-2 focus:ring-[#5865f2]"
                />

                {searchLength < 2 && (
                  <p className="text-xs text-[#949ba4]">
                    Masukkan minimal 2 karakter untuk mencari pengguna.
                  </p>
                )}

                {searchLength >= 2 && (
                  <div className="space-y-2">
                    {(userSearchQuery.isDebouncing ||
                      userSearchQuery.isFetching) && (
                        <p className="text-xs text-[#949ba4]">
                          Mencari pengguna...
                        </p>
                      )}

                    {userSearchQuery.isError && (
                      <div className="flex items-center justify-between gap-3 rounded-md border border-[#f23f43]/30 bg-[#f23f43]/10 p-3">
                        <p className="text-sm text-[#f23f43]">
                          {getApiErrorMessage(
                            userSearchQuery.error,
                            'Gagal mencari pengguna.',
                          )}
                        </p>

                        <button
                          type="button"
                          onClick={() => userSearchQuery.refetch()}
                          className={`shrink-0 ${buttonBase} ${buttonVariants.default}`}
                        >
                          Coba Lagi
                        </button>
                      </div>
                    )}

                    {!userSearchQuery.isDebouncing &&
                      !userSearchQuery.isFetching &&
                      !userSearchQuery.isError &&
                      userSearchQuery.users.length === 0 && (
                        <EmptyState>Pengguna tidak ditemukan.</EmptyState>
                      )}

                    {!userSearchQuery.isDebouncing &&
                      !userSearchQuery.isError &&
                      userSearchQuery.users.length > 0 && (
                        <Card>
                          {userSearchQuery.users.map((user) => {
                            const isFriend = friends.some(
                              (friendship) =>
                                getOtherUser(friendship, currentUserId)?.id ===
                                user.id,
                            );

                            const hasOutgoingRequest = outgoing.some(
                              (friendship) =>
                                friendship.addressee?.id === user.id,
                            );

                            const hasIncomingRequest = incoming.some(
                              (friendship) =>
                                friendship.requester?.id === user.id,
                            );

                            return (
                              <Row
                                key={user.id}
                                user={user}
                                extra={
                                  user.bio ? (
                                    <p className="mt-0.5 line-clamp-2 text-xs text-[#b5bac1]">
                                      {user.bio}
                                    </p>
                                  ) : null
                                }
                              >
                                {isFriend ? (
                                  <Badge tone="green">Friends</Badge>
                                ) : hasOutgoingRequest ? (
                                  <Badge tone="yellow">Request Sent</Badge>
                                ) : hasIncomingRequest ? (
                                  <Badge tone="blue">Incoming Request</Badge>
                                ) : (
                                  <ActionButton
                                    variant="primary"
                                    disabled={isMutating}
                                    onClick={() =>
                                      runAction(
                                        async () => {
                                          const conversation = await createConversation.mutateAsync(user.id);

                                          navigate(`/dm/${conversation.id}`);
                                        },
                                        'Percakapan berhasil dibuka.',
                                      )
                                    }
                                  >
                                    {createConversation.isPending &&
                                      createConversation.variables === user.id
                                      ? 'Opening...'
                                      : 'Message'}
                                  </ActionButton>
                                )}
                              </Row>
                            );
                          })}
                        </Card>
                      )}
                  </div>
                )}
              </section>

              {/* Incoming */}
              <section className="space-y-3">
                <SectionHeader title="Incoming Requests" count={incoming.length} />

                {incomingQuery.isLoading ? (
                  <SkeletonRows count={2} />
                ) : incoming.length > 0 ? (
                  <Card>
                    {incoming.map((friendship) => {
                      const user = friendship.requester;

                      if (!user) return null;

                      return (
                        <Row key={friendship.id} user={user}>
                          <ActionButton
                            variant="success"
                            disabled={isMutating}
                            onClick={() =>
                              runAction(
                                () => acceptRequest.mutateAsync(friendship.id),
                                'Permintaan pertemanan diterima.',
                              )
                            }
                          >
                            Accept
                          </ActionButton>
                          <ActionButton
                            variant="danger"
                            disabled={isMutating}
                            onClick={() =>
                              runAction(
                                () => rejectRequest.mutateAsync(friendship.id),
                                'Permintaan pertemanan ditolak.',
                              )
                            }
                          >
                            Reject
                          </ActionButton>
                        </Row>
                      );
                    })}
                  </Card>
                ) : (
                  <EmptyState>Tidak ada permintaan pertemanan masuk.</EmptyState>
                )}
              </section>

              {/* Outgoing */}
              <section className="space-y-3">
                <SectionHeader title="Outgoing Requests" count={outgoing.length} />

                {outgoingQuery.isLoading ? (
                  <SkeletonRows count={2} />
                ) : outgoing.length > 0 ? (
                  <Card>
                    {outgoing.map((friendship) => {
                      const user = friendship.addressee;

                      if (!user) return null;

                      return (
                        <Row key={friendship.id} user={user}>
                          <ActionButton
                            variant="danger"
                            disabled={isMutating}
                            onClick={() =>
                              runAction(
                                () => removeFriendship.mutateAsync(friendship.id),
                                'Permintaan pertemanan dibatalkan.',
                              )
                            }
                          >
                            Cancel
                          </ActionButton>
                        </Row>
                      );
                    })}
                  </Card>
                ) : (
                  <EmptyState>Tidak ada permintaan pertemanan terkirim.</EmptyState>
                )}
              </section>
            </div>
          )}

          {/* ================= BLOCKED ================= */}
          {tab === 'blocked' && (
            <section className="space-y-3">
              <SectionHeader title="Blocked Users" count={blockedUsers.length} />

              {blockedQuery.isLoading ? (
                <SkeletonRows count={2} />
              ) : blockedUsers.length > 0 ? (
                <Card>
                  {blockedUsers.map((block) => {
                    if (!block.user) return null;

                    const blockedUser = block.user;

                    return (
                      <Row key={block.id} user={blockedUser}>
                        <ActionButton
                          disabled={isMutating}
                          onClick={() =>
                            runAction(
                              () => unblockUser.mutateAsync(blockedUser.id),
                              'Pengguna berhasil dibuka blokirnya.',
                            )
                          }
                        >
                          Unblock
                        </ActionButton>
                      </Row>
                    );
                  })}
                </Card>
              ) : (
                <EmptyState>Anda belum memblokir pengguna.</EmptyState>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}