import { useState } from 'react';
import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';

import authBackground from '@/assets/pictures/bg/background1.jpg';
import { getApiErrorMessage } from '@/lib/api';
import { communityService } from '@/features/community/community.service';
import { useJoinRequests, useReviewJoinRequest } from '@/features/community/useJoinRequests';
import type { JoinRequestStatus } from '@/features/community/community.types';
import type { Friendship } from '@/features/friendship/friendship.types';
import { useAuthStore } from '@/features/auth/auth.store';
import {
  useFriends,
  useIncomingRequests,
  useOutgoingRequests,
  useSendFriendRequest,
} from '@/features/friendship/useFriendships';

const statusLabels: Record<JoinRequestStatus, string> = {
  pending: 'Menunggu',
  approved: 'Disetujui',
  rejected: 'Ditolak',
  cancelled: 'Dibatalkan',
};
const statusOptions: (JoinRequestStatus | 'all')[] = ['pending', 'approved', 'rejected', 'cancelled', 'all'];
const MEMBER_PAGE_SIZE = 20;

const buttonClass =
  'rounded-lg border border-[#27272b] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#1c1c21] disabled:cursor-not-allowed disabled:opacity-40';
const primaryClass =
  'rounded-lg bg-[#5865f2] text-white transition hover:bg-[#4752c4] px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40';
const rowClass = 'flex flex-wrap items-center gap-3 border-t border-[#26262c] px-5 py-3.5 first:border-t-0 hover:bg-[#232329]';

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
const formatShortDate = (value: string) =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(value));

function Avatar({ name, src }: { name: string; src?: string | null }) {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#27272d] font-bold text-white">
      {src ? <img src={src} alt="" className="size-full object-cover" /> : name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );
}

function Note({ children }: { children: string }) {
  return <p className="py-12 text-center text-sm text-[#949ba4]">{children}</p>;
}

function ErrorNote({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 py-4 text-sm text-[#ff7a7d]">
      {message}
      <button type="button" onClick={onRetry} className="text-white underline">
        Coba lagi
      </button>
    </div>
  );
}

function getRelation(
  targetId: string,
  currentUserId: string,
  friends: Friendship[],
  incoming: Friendship[],
  outgoing: Friendship[],
): string | null {
  if (targetId === currentUserId) return 'Anda';
  if (friends.some((item) => item.requester?.id === targetId || item.addressee?.id === targetId)) return 'Teman';
  if (outgoing.some((item) => item.addressee?.id === targetId)) return 'Permintaan terkirim';
  if (incoming.some((item) => item.requester?.id === targetId)) return 'Menunggu jawaban Anda';
  return null;
}

export default function CommunityMembersPage() {
  const { communityId = '' } = useParams();
  const currentUserId = useAuthStore((state) => state.user)?.id ?? '';

  const friendsQuery = useFriends({ limit: 100, offset: 0 });
  const incomingQuery = useIncomingRequests({ limit: 100, offset: 0 });
  const outgoingQuery = useOutgoingRequests({ limit: 100, offset: 0 });
  const sendFriendRequest = useSendFriendRequest();
  const friendshipLoading = friendsQuery.isLoading || incomingQuery.isLoading || outgoingQuery.isLoading;

  const [tab, setTab] = useState<'members' | 'requests'>('members');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [memberPage, setMemberPage] = useState(1);
  const [status, setStatus] = useState<JoinRequestStatus | 'all'>('pending');

  const normalizedSearch = searchKeyword.trim();
  const isSearching = normalizedSearch.length >= 2;

  const membersQuery = useQuery({
    queryKey: ['community-members', communityId, memberPage],
    queryFn: () =>
      communityService.getCommunityMembers(communityId, MEMBER_PAGE_SIZE, (memberPage - 1) * MEMBER_PAGE_SIZE),
    enabled: Boolean(communityId),
  });

  // Ambil seluruh anggota komunitas hanya ketika pencarian aktif.
  const allMembersQuery = useQuery({
    queryKey: ['community-members-search', communityId],
    queryFn: async () => {
      const firstPage = await communityService.getCommunityMembers(communityId, MEMBER_PAGE_SIZE, 0);
      const allItems = [...firstPage.items];
      let offset = firstPage.limit;

      while (offset < firstPage.total) {
        const page = await communityService.getCommunityMembers(communityId, MEMBER_PAGE_SIZE, offset);
        allItems.push(...page.items);
        offset += page.limit;
      }

      return allItems;
    },
    enabled: Boolean(communityId) && isSearching,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    retry: 1,
  });

  const memberTotal = membersQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(memberTotal / MEMBER_PAGE_SIZE));
  const keyword = normalizedSearch.toLocaleLowerCase('id-ID');
  const activeQuery = isSearching ? allMembersQuery : membersQuery;

  const displayedMembers = isSearching
    ? (allMembersQuery.data ?? []).filter((member) =>
      [member.user?.username, member.user?.displayName, member.nickname].some((value) =>
        value?.toLocaleLowerCase('id-ID').includes(keyword),
      ),
    )
    : (membersQuery.data?.items ?? []);

  const requestsQuery = useJoinRequests(communityId, status === 'all' ? undefined : status);
  const reviewMutation = useReviewJoinRequest(communityId);
  const requests = requestsQuery.data?.items ?? [];
  const requestTotal = requestsQuery.data?.total ?? 0;

  async function handleReview(requestId: string, action: 'approve' | 'reject') {
    const question = action === 'approve' ? 'Setujui permintaan bergabung ini?' : 'Tolak permintaan bergabung ini?';
    if (!window.confirm(question)) return;

    try {
      await reviewMutation.mutateAsync({ requestId, action });
    } catch {
      // Error ditampilkan melalui reviewMutation.error.
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl text-[#dbdee1]">
      <header className="relative isolate flex min-h-40 flex-col justify-end overflow-hidden rounded-2xl p-6">
        <img src={authBackground} alt="" className="absolute inset-0 -z-10 size-full object-cover object-left brightness-75" />
        <h1 className="text-2xl font-bold text-white">Anggota</h1>
        <p className="mt-1 text-sm text-white/80">Kelola anggota dan permintaan bergabung.</p>
      </header>

      <div role="tablist" className="mt-6 flex gap-6 border-b border-[#27272b]">
        {(
          [
            ['members', 'Anggota', memberTotal],
            ['requests', 'Permintaan bergabung', status === 'pending' ? requestTotal : 0],
          ] as const
        ).map(([key, label, count]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`border-b-2 pb-3 text-sm font-semibold ${tab === key ? 'border-white text-white' : 'border-transparent text-[#949ba4] hover:text-white'}`}
          >
            {label}
            {count > 0 && <span className="ml-2 rounded-full bg-[#222227] px-2 py-0.5 text-xs">{count}</span>}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="min-w-0">
          {tab === 'members' && (
            <section className="rounded-2xl border border-[#26262c] bg-[#18181c] overflow-hidden [&>:not(ul)]:mx-5 [&>:first-child]:mt-5 [&>input]:!w-[calc(100%-2.5rem)]">
              <input
                type="search"
                aria-label="Cari anggota"
                placeholder="Cari anggota, minimal 2 karakter"
                maxLength={50}
                value={searchKeyword}
                onChange={(event) => setSearchKeyword(event.target.value)}
                className="w-full rounded-xl border border-[#27272b] bg-[#050506] px-4 py-3 text-base text-white outline-none focus:border-[#8a8a93] sm:text-sm"
              />

              {sendFriendRequest.isError && (
                <p role="alert" className="mt-3 text-sm text-[#ff7a7d]">
                  {getApiErrorMessage(sendFriendRequest.error, 'Gagal mengirim permintaan pertemanan.')}
                </p>
              )}
              {sendFriendRequest.isSuccess && (
                <p role="status" className="mt-3 text-sm text-[#4cc97f]">Permintaan pertemanan berhasil dikirim.</p>
              )}

              <div className="flex items-center justify-between py-4 text-sm text-[#949ba4]">
                <span>{isSearching ? `${displayedMembers.length} hasil` : `${memberTotal} anggota`}</span>
                <button type="button" onClick={() => void activeQuery.refetch()} disabled={activeQuery.isFetching} className="hover:text-white">
                  {activeQuery.isFetching ? 'Memuat...' : 'Muat ulang'}
                </button>
              </div>

              {activeQuery.isLoading ? (
                <Note>Memuat anggota...</Note>
              ) : activeQuery.isError ? (
                <ErrorNote
                  message={getApiErrorMessage(activeQuery.error, 'Gagal memuat daftar anggota.')}
                  onRetry={() => void activeQuery.refetch()}
                />
              ) : displayedMembers.length === 0 ? (
                <Note>Anggota tidak ditemukan.</Note>
              ) : (
                <ul>
                  {displayedMembers.map((member) => {
                    const name = member.user?.displayName || member.user?.username || 'Pengguna tidak tersedia';
                    const userId = member.user?.id;
                    const relation = userId
                      ? getRelation(userId, currentUserId, friendsQuery.data ?? [], incomingQuery.data ?? [], outgoingQuery.data ?? [])
                      : null;

                    return (
                      <li key={member.id} className={rowClass}>
                        <Avatar name={name} src={member.user?.avatarUrl} />
                        <div className="min-w-0 flex-1 basis-40">
                          <p className="truncate font-semibold text-white">{member.nickname || name}</p>
                          <p className="truncate text-xs text-[#949ba4]">@{member.user?.username ?? 'unknown'}</p>
                        </div>
                        <span className="text-xs text-[#949ba4]">Bergabung {formatShortDate(member.joinedAt)}</span>
                        <div className="flex w-40 justify-end">
                          {relation ? (
                            <span className="text-xs text-[#949ba4]">{relation}</span>
                          ) : userId ? (
                            <button
                              type="button"
                              onClick={() => sendFriendRequest.mutate(userId)}
                              disabled={friendshipLoading || sendFriendRequest.isPending}
                              className={primaryClass}
                            >
                              {sendFriendRequest.isPending && sendFriendRequest.variables === userId ? 'Mengirim...' : 'Tambah teman'}
                            </button>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {!isSearching && memberTotal > MEMBER_PAGE_SIZE && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1c1c20] py-4">
                  <span className="text-sm text-[#949ba4]">Halaman {memberPage} dari {totalPages}</span>
                  <div className="flex gap-2">
                    <button type="button" className={buttonClass} disabled={memberPage <= 1 || membersQuery.isFetching} onClick={() => setMemberPage((page) => page - 1)}>
                      Sebelumnya
                    </button>
                    <button type="button" className={buttonClass} disabled={memberPage >= totalPages || membersQuery.isFetching} onClick={() => setMemberPage((page) => page + 1)}>
                      Berikutnya
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {tab === 'requests' && (
            <section className="rounded-2xl border border-[#26262c] bg-[#18181c] overflow-hidden [&>:not(ul)]:mx-5 [&>:first-child]:mt-5 [&>input]:!w-[calc(100%-2.5rem)]">
              <div role="group" aria-label="Filter status" className="flex flex-wrap gap-2">
                {statusOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={status === option}
                    onClick={() => setStatus(option)}
                    className={`rounded-full px-4 py-2 text-sm font-medium ${status === option ? 'bg-white text-black' : 'bg-[#151518] text-[#b5bac1] hover:text-white'}`}
                  >
                    {option === 'all' ? 'Semua' : statusLabels[option]}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between py-4 text-sm text-[#949ba4]">
                <span>{requestTotal} permintaan</span>
                <button type="button" onClick={() => void requestsQuery.refetch()} disabled={requestsQuery.isFetching} className="hover:text-white">
                  {requestsQuery.isFetching ? 'Memuat...' : 'Muat ulang'}
                </button>
              </div>

              {reviewMutation.isError && (
                <p role="alert" className="mb-3 text-sm text-[#ff7a7d]">
                  {getApiErrorMessage(reviewMutation.error, 'Gagal memproses permintaan.')}
                </p>
              )}
              {reviewMutation.isSuccess && (
                <p role="status" className="mb-3 text-sm text-[#4cc97f]">{reviewMutation.data.message}</p>
              )}

              {requestsQuery.isLoading ? (
                <Note>Memuat permintaan...</Note>
              ) : requestsQuery.isError ? (
                <ErrorNote
                  message={getApiErrorMessage(requestsQuery.error, 'Gagal memuat permintaan bergabung.')}
                  onRetry={() => void requestsQuery.refetch()}
                />
              ) : requests.length === 0 ? (
                <Note>Tidak ada permintaan dengan status ini.</Note>
              ) : (
                <ul>
                  {requests.map((request) => {
                    const name = request.user?.displayName || request.user?.username || 'Pengguna tidak tersedia';
                    const isProcessing = reviewMutation.isPending && reviewMutation.variables?.requestId === request.id;
                    const invitation = request.invitation;

                    return (
                      <li key={request.id} className={rowClass}>
                        <Avatar name={name} src={request.user?.avatarUrl} />
                        <div className="min-w-0 flex-1 basis-52">
                          <p className="truncate font-semibold text-white">{name}</p>
                          <p className="text-xs text-[#949ba4]">
                            @{request.user?.username ?? 'unknown'}, diajukan {formatDate(request.createdAt)}
                          </p>
                          {request.message && (
                            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-[#dbdee1]">{request.message}</p>
                          )}
                          {invitation && (
                            <p className="mt-1 text-xs text-[#71717a]">
                              Persetujuan {invitation.requiresApproval ? 'wajib' : 'tidak wajib'}, dipakai {invitation.useCount} dari{' '}
                              {invitation.maxUses ?? '∞'}, kedaluwarsa{' '}
                              {invitation.expiresAt ? formatDate(invitation.expiresAt) : 'tidak ada'}
                            </p>
                          )}
                          {request.reviewedAt && (
                            <p className="mt-1 text-xs text-[#71717a]">Ditinjau {formatDate(request.reviewedAt)}</p>
                          )}
                        </div>

                        {request.status === 'pending' ? (
                          <div className="flex gap-2">
                            <button type="button" className={buttonClass} disabled={reviewMutation.isPending} onClick={() => void handleReview(request.id, 'reject')}>
                              {isProcessing && reviewMutation.variables?.action === 'reject' ? 'Menolak...' : 'Tolak'}
                            </button>
                            <button type="button" className={primaryClass} disabled={reviewMutation.isPending} onClick={() => void handleReview(request.id, 'approve')}>
                              {isProcessing && reviewMutation.variables?.action === 'approve' ? 'Menyetujui...' : 'Setujui'}
                            </button>
                          </div>
                        ) : (
                          <span className="text-sm text-[#949ba4]">{statusLabels[request.status]}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}
        </div>

        <aside className="order-first rounded-2xl border border-[#26262c] bg-[#18181c] p-5 xl:order-none xl:sticky xl:top-0">
          <h2 className="text-sm font-semibold text-white">Ringkasan</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-1">
            {(
              [
                ['Total anggota', memberTotal],
                [status === 'all' ? 'Semua permintaan' : `Permintaan ${statusLabels[status].toLowerCase()}`, requestTotal],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-2 text-sm">
                <dt className="text-[#949ba4]">{label}</dt>
                <dd className="font-bold tabular-nums text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  );
}