import { useState, type ReactNode } from 'react';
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
import type { Friendship, FriendshipUser } from '@/features/friendship/friendship.types';
import { getApiErrorMessage } from '@/lib/api';
import { useUserSearch } from '@/features/user/useUserSearch';
import { useCreateConversation } from '@/features/direct-message/useDirectMessages';
import { usePresence } from '@/features/precense/usePresence';

const tabs = [
  { key: 'online', label: 'Online' },
  { key: 'all', label: 'Semua' },
  { key: 'pending', label: 'Tertunda' },
  { key: 'blocked', label: 'Diblokir' },
  { key: 'add', label: 'Tambah Teman' },
] as const;

type TabKey = (typeof tabs)[number]['key'];

const icons = {
  friends: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 7M18 14a7 7 0 0 1 4 7',
  message: 'M4 4h16v12H9l-5 4z',
  check: 'm5 12 5 5 9-10',
  close: 'M6 6l12 12M18 6 6 18',
  more: 'M12 5h.01M12 12h.01M12 19h.01',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4',
  compass: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM15.5 8.5l-2 5-5 2 2-5z',
};

const inputClass =
  'w-full rounded-xl border border-[#27272b] bg-[#050506] px-4 py-3 text-base text-white outline-none transition placeholder:text-[#6d6f78] focus:border-[#8a8a93] sm:text-sm';

function Icon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

function getOtherUser(friendship: Friendship, currentUserId: string): FriendshipUser | null {
  if (friendship.requester?.id === currentUserId) return friendship.addressee;
  if (friendship.addressee?.id === currentUserId) return friendship.requester;
  return null;
}

function IconButton({ label, path, onClick, disabled }: { label: string; path: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex size-10 items-center justify-center rounded-full bg-[#19191d] text-[#c4c4cc] transition hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Icon path={path} />
    </button>
  );
}

function Row({ user, status, isOnline, children }: { user: FriendshipUser; status: string; isOnline?: boolean; children: ReactNode }) {
  return (
    <li className="group flex items-center gap-3 border-t border-[#1c1c20] px-2 py-3 transition-colors hover:rounded-xl hover:border-transparent hover:bg-[#141417]">
      <span className="relative shrink-0">
        <span className="flex size-10 items-center justify-center overflow-hidden rounded-full bg-[#27272d] font-bold text-white">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="size-full object-cover" />
          ) : (
            (user.displayName || user.username).trim().charAt(0).toUpperCase() || '?'
          )}
        </span>
        {isOnline !== undefined && (
          <span className={`absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-[3px] border-[#0a0a0c] ${isOnline ? 'bg-[#23a55a]' : 'bg-[#6d6f78]'}`} />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className="flex items-baseline gap-2">
          <span className="truncate text-[15px] font-semibold text-white">{user.displayName}</span>
          <span className="hidden truncate text-xs text-[#949ba4] group-hover:inline">@{user.username}</span>
        </p>
        <p className="truncate text-xs text-[#949ba4]">{status}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </li>
  );
}

function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <span className="flex size-20 items-center justify-center rounded-full bg-[#141417] text-[#6d6f78]">
        <Icon path={icons.friends} />
      </span>
      <p className="mt-4 font-semibold text-white">{title}</p>
      {hint && <p className="mt-1 max-w-sm text-sm text-[#949ba4]">{hint}</p>}
    </div>
  );
}

function ListTitle({ children }: { children: ReactNode }) {
  return <h2 className="px-2 pb-3 pt-6 text-sm font-semibold text-[#b5bac1]">{children}</h2>;
}

export default function FriendsPage() {
  const [params] = useSearchParams();
  const requestedTab = params.get('tab');
  const tab: TabKey = tabs.find((item) => item.key === requestedTab)?.key ?? 'online';

  const currentUserId = useAuthStore((state) => state.user)?.id ?? '';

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
  const createConversation = useCreateConversation();
  const navigate = useNavigate();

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

  const openChat = (userId: string) =>
    runAction(async () => {
      const conversation = await createConversation.mutateAsync(userId);
      navigate(`/dm/${conversation.id}`);
    }, 'Percakapan berhasil dibuka.');

  const queryError =
    tab === 'all' || tab === 'online'
      ? friendsQuery.error
      : tab === 'pending'
        ? incomingQuery.error || outgoingQuery.error
        : tab === 'blocked'
          ? blockedQuery.error
          : null;

  const keyword = query.trim().toLowerCase();
  const visibleFriends = friends.flatMap((friendship) => {
    const user = getOtherUser(friendship, currentUserId);

    if (!user) return [];
    if (tab === 'online' && !onlineUserIds.has(user.id)) return [];
    if (!`${user.displayName} ${user.username}`.toLowerCase().includes(keyword)) return [];

    return [{ friendship, user }];
  });

  const isListTab = tab === 'online' || tab === 'all';

  return (
    <div className="flex h-full min-h-0 w-full flex-col text-[#dbdee1]">
      <header className="flex h-14 shrink-0 items-center gap-4 overflow-x-auto border-b border-[#19191c] px-4 [scrollbar-width:none]">
        <span className="flex shrink-0 items-center gap-2 font-semibold text-white">
          <Icon path={icons.friends} />
          Teman
        </span>
        <span className="size-1 shrink-0 rounded-full bg-[#4a4a52]" />

        <nav className="flex shrink-0 items-center gap-1" aria-label="Tab teman">
          {tabs.map((item) => {
            const active = tab === item.key;
            const style =
              item.key === 'add'
                ? active ? 'bg-[#222227] text-white' : 'ml-2 bg-white text-black hover:bg-white/85'
                : active ? 'bg-[#222227] text-white' : 'text-[#949ba4] hover:bg-[#141417] hover:text-white';

            return (
              <Link
                key={item.key}
                to={`/friends?tab=${item.key}`}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition ${style}`}
              >
                {item.label}
                {item.key === 'pending' && incoming.length > 0 && (
                  <span className="rounded-full bg-[#da373c] px-1.5 text-[11px] font-bold text-white">
                    {incoming.length}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 [scrollbar-width:thin] lg:px-8">
        {feedback && <p role="status" className="mb-3 text-sm text-[#4cc97f]">{feedback}</p>}
        {(error || queryError) && (
          <p role="alert" className="mb-3 text-sm text-[#ff7a7d]">
            {error || getApiErrorMessage(queryError)}
          </p>
        )}

        {isListTab && (
          <>
            <div className="relative">
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari teman"
                aria-label="Cari teman"
                className={`${inputClass} pl-12`}
              />
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6d6f78]">
                <Icon path={icons.search} />
              </span>
            </div>

            {friendsQuery.isLoading || (tab === 'online' && !isPresenceConnected) ? (
              <p className="py-10 text-center text-sm text-[#949ba4]">Memuat teman...</p>
            ) : friendsQuery.isError ? (
              <button type="button" onClick={() => friendsQuery.refetch()} className="mt-4 text-sm text-white underline">
                Coba lagi
              </button>
            ) : visibleFriends.length === 0 ? (
              <Empty
                title={keyword ? 'Teman tidak ditemukan' : tab === 'online' ? 'Belum ada yang online' : 'Belum punya teman'}
                hint={keyword ? undefined : 'Tambahkan teman lewat tab Tambah Teman.'}
              />
            ) : (
              <>
                <ListTitle>
                  {tab === 'online' ? 'Online' : 'Semua teman'} - {visibleFriends.length}
                </ListTitle>
                <ul>
                  {visibleFriends.map(({ friendship, user }) => {
                    const isOnline = onlineUserIds.has(user.id);

                    return (
                      <Row key={friendship.id} user={user} isOnline={isOnline} status={isOnline ? 'Online' : 'Offline'}>
                        <IconButton label="Kirim pesan" path={icons.message} disabled={isMutating} onClick={() => void openChat(user.id)} />

                        <details className="relative">
                          <summary aria-label="Opsi lain" className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full bg-[#19191d] text-[#c4c4cc] hover:bg-white hover:text-black [&::-webkit-details-marker]:hidden">
                            <Icon path={icons.more} />
                          </summary>
                          <div
                            onClick={(event) => event.currentTarget.parentElement?.removeAttribute('open')}
                            className="absolute right-0 z-10 mt-2 w-44 rounded-xl border border-[#27272b] bg-[#111114] p-1.5 shadow-2xl"
                          >
                            <button type="button" disabled={isMutating} onClick={() => void runAction(() => removeFriendship.mutateAsync(friendship.id), 'Pertemanan berhasil dihapus.')} className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#ff7a7d] hover:bg-[#1c1c21]">
                              Hapus teman
                            </button>
                            <button type="button" disabled={isMutating} onClick={() => void runAction(() => blockUser.mutateAsync(user.id), 'Pengguna berhasil diblokir.')} className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#ff7a7d] hover:bg-[#1c1c21]">
                              Blokir
                            </button>
                          </div>
                        </details>
                      </Row>
                    );
                  })}
                </ul>
              </>
            )}
          </>
        )}

        {tab === 'add' && (
          <>
            <h2 className="text-xl font-bold text-white">Tambah Teman</h2>
            <p className="mt-1 text-sm text-[#b5bac1]">Cari teman lewat username atau nama mereka.</p>

            <input
              type="search"
              value={searchKeyword}
              onChange={(event) => setSearchKeyword(event.target.value)}
              placeholder="Masukkan username, minimal 2 karakter"
              aria-label="Cari pengguna"
              maxLength={50}
              className={`${inputClass} mt-4`}
            />

            {searchKeyword.trim().length >= 2 ? (
              userSearchQuery.isDebouncing || userSearchQuery.isFetching ? (
                <p className="mt-4 text-sm text-[#949ba4]">Mencari pengguna...</p>
              ) : userSearchQuery.isError ? (
                <div role="alert" className="mt-4 text-sm text-[#ff7a7d]">
                  {getApiErrorMessage(userSearchQuery.error, 'Gagal mencari pengguna.')}{' '}
                  <button type="button" onClick={() => userSearchQuery.refetch()} className="text-white underline">
                    Coba lagi
                  </button>
                </div>
              ) : userSearchQuery.users.length === 0 ? (
                <Empty title="Pengguna tidak ditemukan" hint="Periksa lagi ejaan username-nya." />
              ) : (
                <ul className="mt-4">
                  {userSearchQuery.users.map((user) => {
                    const relation = friends.some((item) => getOtherUser(item, currentUserId)?.id === user.id)
                      ? 'Sudah berteman'
                      : outgoing.some((item) => item.addressee?.id === user.id)
                        ? 'Permintaan terkirim'
                        : incoming.some((item) => item.requester?.id === user.id)
                          ? 'Menunggu jawaban Anda'
                          : null;

                    return (
                      <Row key={user.id} user={user} status={relation ?? user.bio ?? `@${user.username}`}>
                        <IconButton label="Kirim pesan" path={icons.message} disabled={isMutating} onClick={() => void openChat(user.id)} />
                        {!relation && (
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={() => void runAction(() => sendRequest.mutateAsync(user.id), 'Permintaan pertemanan dikirim.')}
                            className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-black hover:bg-white/85 disabled:opacity-40"
                          >
                            Tambah
                          </button>
                        )}
                      </Row>
                    );
                  })}
                </ul>
              )
            ) : (
              <div className="mt-8 border-t border-[#1c1c20] pt-6">
                <h3 className="font-bold text-white">Cara lain mencari teman</h3>
                <Link to="/community/discover" className="mt-3 inline-flex items-center gap-3 rounded-xl border border-[#27272b] px-4 py-3 text-sm font-semibold text-white hover:bg-[#141417]">
                  <Icon path={icons.compass} />
                  Jelajahi komunitas
                  <span aria-hidden="true">›</span>
                </Link>
              </div>
            )}
          </>
        )}

        {tab === 'pending' && (
          incomingQuery.isLoading || outgoingQuery.isLoading ? (
            <p className="py-10 text-center text-sm text-[#949ba4]">Memuat permintaan...</p>
          ) : incoming.length + outgoing.length === 0 ? (
            <Empty title="Tidak ada permintaan tertunda" />
          ) : (
            <>
              {incoming.length > 0 && <ListTitle>Permintaan masuk - {incoming.length}</ListTitle>}
              <ul>
                {incoming.map((friendship) =>
                  friendship.requester ? (
                    <Row key={friendship.id} user={friendship.requester} status="Ingin berteman dengan Anda">
                      <IconButton label="Terima" path={icons.check} disabled={isMutating} onClick={() => void runAction(() => acceptRequest.mutateAsync(friendship.id), 'Permintaan pertemanan diterima.')} />
                      <IconButton label="Tolak" path={icons.close} disabled={isMutating} onClick={() => void runAction(() => rejectRequest.mutateAsync(friendship.id), 'Permintaan pertemanan ditolak.')} />
                    </Row>
                  ) : null,
                )}
              </ul>

              {outgoing.length > 0 && <ListTitle>Permintaan terkirim - {outgoing.length}</ListTitle>}
              <ul>
                {outgoing.map((friendship) =>
                  friendship.addressee ? (
                    <Row key={friendship.id} user={friendship.addressee} status="Menunggu jawaban">
                      <IconButton label="Batalkan" path={icons.close} disabled={isMutating} onClick={() => void runAction(() => removeFriendship.mutateAsync(friendship.id), 'Permintaan pertemanan dibatalkan.')} />
                    </Row>
                  ) : null,
                )}
              </ul>
            </>
          )
        )}

        {tab === 'blocked' && (
          blockedQuery.isLoading ? (
            <p className="py-10 text-center text-sm text-[#949ba4]">Memuat daftar blokir...</p>
          ) : blockedUsers.length === 0 ? (
            <Empty title="Belum ada yang diblokir" />
          ) : (
            <>
              <ListTitle>Diblokir - {blockedUsers.length}</ListTitle>
              <ul>
                {blockedUsers.map((block) => {
                  const user = block.user;
                  if (!user) return null;

                  return (
                    <Row key={block.id} user={user} status="Diblokir">
                      <button type="button" disabled={isMutating} onClick={() => void runAction(() => unblockUser.mutateAsync(user.id), 'Pengguna berhasil dibuka blokirnya.')} className="rounded-lg border border-[#27272b] px-3 py-2 text-sm font-semibold text-white hover:bg-[#1c1c21]">
                        Buka blokir
                      </button>
                    </Row>
                  );
                })}
              </ul>
            </>
          )
        )}
      </div>
    </div>
  );
}