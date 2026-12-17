import { useState } from 'react';
import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';

import { getApiErrorMessage } from '@/lib/api';
import { communityService } from '@/features/community/community.service';
import {
  useJoinRequests,
  useReviewJoinRequest,
} from '@/features/community/useJoinRequests';
import type { JoinRequestStatus } from '@/features/community/community.types';
import type { Friendship } from '@/features/friendship/friendship.types';
import { useAuthStore } from '@/features/auth/auth.store';
import { useFriends, useIncomingRequests, useOutgoingRequests, useSendFriendRequest } from '@/features/friendship/useFriendships';

type Tab = 'members' | 'requests';

const statusOptions: { value: JoinRequestStatus | 'all'; label: string }[] = [
  { value: 'pending', label: 'Menunggu' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'cancelled', label: 'Dibatalkan' },
  { value: 'all', label: 'Semua' },
];

const statusLabels: Record<JoinRequestStatus, string> = {
  pending: 'Menunggu',
  approved: 'Disetujui',
  rejected: 'Ditolak',
  cancelled: 'Dibatalkan',
};

const statusClasses: Record<JoinRequestStatus, string> = {
  pending: 'bg-[#faa61a]/15 text-[#faa61a]',
  approved: 'bg-[#3ba55d]/15 text-[#3ba55d]',
  rejected: 'bg-[#f23f43]/15 text-[#f23f43]',
  cancelled: 'bg-[#949ba4]/15 text-[#949ba4]',
};

const MEMBER_PAGE_SIZE = 20;

function formatDate(value: string) {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function formatShortDate(value: string) {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(
    new Date(value),
  );
}

function getInitials(displayName: string) {
  return displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

/* ---------- komponen kecil ---------- */

function Avatar({
  name,
  src,
  size = 'md',
}: {
  name: string;
  src?: string | null;
  size?: 'md' | 'lg';
}) {
  const sizeClass = size === 'lg' ? 'h-12 w-12 text-base' : 'h-10 w-10 text-sm';

  if (src) {
    return (
      <img
        src={src}
        alt={`Avatar ${name}`}
        className={`${sizeClass} shrink-0 rounded-full bg-[#101113] object-cover`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-[#5865f2] font-bold text-white`}
    >
      {getInitials(name) || '?'}
    </div>
  );
}

function RefreshButton({
  onClick,
  loading,
}: {
  onClick: () => void;
  loading: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="shrink-0 rounded-md bg-[#404249] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#4e5058] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? 'Memuat...' : 'Refresh'}
    </button>
  );
}

function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="divide-y divide-[#3f4147]">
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

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="px-6 py-12 text-center">
      <p className="text-sm font-medium text-[#dbdee1]">{title}</p>
      <p className="mt-1 text-xs text-[#949ba4]">{description}</p>
    </div>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
      <p role="alert" className="text-sm text-[#f23f43]">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded bg-[#404249] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#4e5058]"
      >
        Coba Lagi
      </button>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count?: number;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`-mb-px flex items-center gap-2 border-b-2 px-1 pb-3 text-sm font-medium transition ${active
        ? 'border-[#5865f2] text-white'
        : 'border-transparent text-[#949ba4] hover:text-[#dbdee1]'
        }`}
    >
      {label}
      {count !== undefined && count > 0 && (
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${active ? 'bg-[#5865f2] text-white' : 'bg-[#383a40] text-[#b5bac1]'
            }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}



function getFriendshipState(
  targetUserId: string,
  currentUserId: string,
  friends: Friendship[],
  incoming: Friendship[],
  outgoing: Friendship[],
): 'self' | 'friends' | 'pending_sent' | 'pending_received' | 'none' {
  if (targetUserId === currentUserId) return 'self';

  if (
    friends.some(
      (item) =>
        item.requester?.id === targetUserId ||
        item.addressee?.id === targetUserId,
    )
  ) {
    return 'friends';
  }

  if (outgoing.some((item) => item.addressee?.id === targetUserId)) {
    return 'pending_sent';
  }

  if (incoming.some((item) => item.requester?.id === targetUserId)) {
    return 'pending_received';
  }

  return 'none';
}


export default function CommunityMembersPage() {
  const { communityId = '' } = useParams();

  // Current authenticated user
  const currentUser = useAuthStore((state) => state.user);
  const currentUserId = currentUser?.id ?? '';

  // Friendship queries
  const friendsQuery = useFriends({ limit: 100, offset: 0 });
  const incomingQuery = useIncomingRequests({ limit: 100, offset: 0 });
  const outgoingQuery = useOutgoingRequests({ limit: 100, offset: 0 });

  // Send friend request mutation
  const sendFriendRequest = useSendFriendRequest();

  const friends = friendsQuery.data ?? [];
  const incomingRequests = incomingQuery.data ?? [];
  const outgoingRequests = outgoingQuery.data ?? [];

  const friendshipLoading =
    friendsQuery.isLoading ||
    incomingQuery.isLoading ||
    outgoingQuery.isLoading;

  const [tab, setTab] = useState<Tab>('members');


  const [searchKeyword, setSearchKeyword] = useState('');

  const normalizedSearch = searchKeyword.trim();
  const isMemberSearchActive = normalizedSearch.length >= 2;


  /* members */
  const [memberPage, setMemberPage] = useState(1);

  const membersQuery = useQuery({
    queryKey: ['community-members', communityId, memberPage],
    queryFn: () =>
      communityService.getCommunityMembers(
        communityId,
        MEMBER_PAGE_SIZE,
        (memberPage - 1) * MEMBER_PAGE_SIZE,
      ),
    enabled: Boolean(communityId),
  });

  // Ambil seluruh anggota komunitas hanya ketika pencarian aktif.
  const allMembersQuery = useQuery({
    queryKey: ['community-members-search', communityId],
    queryFn: async () => {
      const firstPage = await communityService.getCommunityMembers(
        communityId,
        MEMBER_PAGE_SIZE,
        0,
      );

      const allItems = [...firstPage.items];
      let offset = firstPage.limit;

      // Ambil halaman berikutnya sampai seluruh anggota diperoleh.
      while (offset < firstPage.total) {
        const page = await communityService.getCommunityMembers(
          communityId,
          MEMBER_PAGE_SIZE,
          offset,
        );

        allItems.push(...page.items);
        offset += page.limit;
      }

      return allItems;
    },
    enabled: Boolean(communityId) && isMemberSearchActive,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    retry: 1,
  });

  const members = membersQuery.data?.items ?? [];
  const memberTotal = membersQuery.data?.total ?? 0;
  const memberTotalPages = Math.max(1, Math.ceil(memberTotal / MEMBER_PAGE_SIZE));

  const filteredMembers = (allMembersQuery.data ?? []).filter((member) => {
    const keyword = normalizedSearch.toLocaleLowerCase('id-ID');

    const username = member.user?.username?.toLocaleLowerCase('id-ID') ?? '';
    const displayName =
      member.user?.displayName?.toLocaleLowerCase('id-ID') ?? '';
    const nickname = member.nickname?.toLocaleLowerCase('id-ID') ?? '';

    return (
      username.includes(keyword) ||
      displayName.includes(keyword) ||
      nickname.includes(keyword)
    );
  });

  const displayedMembers = isMemberSearchActive
    ? filteredMembers
    : members;

  const isMembersLoading = isMemberSearchActive
    ? allMembersQuery.isLoading
    : membersQuery.isLoading;

  const isMembersError = isMemberSearchActive
    ? allMembersQuery.isError
    : membersQuery.isError;

  const membersError = isMemberSearchActive
    ? allMembersQuery.error
    : membersQuery.error;

  const refreshMembers = () =>
    isMemberSearchActive
      ? allMembersQuery.refetch()
      : membersQuery.refetch();

  /* join requests */
  const [status, setStatus] = useState<JoinRequestStatus | 'all'>('pending');

  const query = useJoinRequests(
    communityId,
    status === 'all' ? undefined : status,
  );

  const reviewMutation = useReviewJoinRequest(communityId);

  const requests = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const pendingBadge = status === 'pending' ? total : undefined;

  async function handleReview(requestId: string, action: 'approve' | 'reject') {
    const confirmed = window.confirm(
      action === 'approve'
        ? 'Setujui permintaan bergabung ini?'
        : 'Tolak permintaan bergabung ini?',
    );

    if (!confirmed) return;

    try {
      await reviewMutation.mutateAsync({ requestId, action });
    } catch {
      // Error ditampilkan melalui reviewMutation.error.
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 text-[#dbdee1] lg:p-8">
      <div>
        <h1 className="text-xl font-bold text-white">Members</h1>
        <p className="mt-1 text-sm text-[#b5bac1]">
          Kelola anggota dan permintaan bergabung ke komunitas.
        </p>
      </div>

      {/* Tabs */}
      <div role="tablist" className="flex gap-6 border-b border-[#3f4147]">
        <TabButton
          active={tab === 'members'}
          onClick={() => setTab('members')}
          label="Anggota"
          count={memberTotal}
        />
        <TabButton
          active={tab === 'requests'}
          onClick={() => setTab('requests')}
          label="Permintaan Bergabung"
          count={pendingBadge}
        />
      </div>

      {/* ================= ANGGOTA ================= */}
      {tab === 'members' && (
        <section className="overflow-hidden rounded-lg border border-[#3f4147] bg-[#2b2d31]">
          {sendFriendRequest.isError && (
            <p
              role="alert"
              className="border-b border-[#f23f43]/30 bg-[#f23f43]/5 px-4 py-3 text-xs text-[#f23f43]"
            >
              {getApiErrorMessage(
                sendFriendRequest.error,
                'Gagal mengirim permintaan pertemanan.',
              )}
            </p>
          )}

          {sendFriendRequest.isSuccess && (
            <p
              role="status"
              className="border-b border-[#3ba55d]/30 bg-[#3ba55d]/5 px-4 py-3 text-xs text-[#3ba55d]"
            >
              Permintaan pertemanan berhasil dikirim.
            </p>
          )}
          <div className="flex items-center justify-between gap-3 border-b border-[#3f4147] px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-wide text-[#b5bac1]">
              {memberTotal} anggota terdaftar
            </p>
            <RefreshButton
              onClick={() => membersQuery.refetch()}
              loading={membersQuery.isFetching}
            />
          </div>

          {/* User search */}
          <div className="space-y-3 border-b border-[#3f4147] p-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Cari Pengguna
              </h2>
              <p className="mt-1 text-xs text-[#949ba4]">
                Temukan anggota Disclike berdasarkan nama atau username.
              </p>
            </div>

            <input
              type="search"
              value={searchKeyword}
              onChange={(event) => setSearchKeyword(event.target.value)}
              placeholder="Cari username atau nama pengguna..."
              maxLength={50}
              className="w-full rounded-md border border-[#3f4147] bg-[#1e1f22] px-3 py-2.5 text-sm text-white outline-none placeholder:text-[#72767d] focus:border-[#5865f2]"
              aria-label="Cari pengguna"
            />

            {normalizedSearch.length < 2 && (
              <p className="text-xs text-[#949ba4]">
                Masukkan minimal 2 karakter untuk mencari anggota komunitas.
              </p>
            )}

            {isMemberSearchActive && (
              <div className="space-y-2">
                {allMembersQuery.isLoading && (
                  <p className="text-xs text-[#949ba4]">
                    Memuat anggota komunitas...
                  </p>
                )}

                {allMembersQuery.isError && (
                  <ErrorState
                    message={getApiErrorMessage(
                      allMembersQuery.error,
                      'Gagal mencari anggota komunitas.',
                    )}
                    onRetry={() => allMembersQuery.refetch()}
                  />
                )}

                {!allMembersQuery.isLoading &&
                  !allMembersQuery.isError &&
                  filteredMembers.length === 0 && (
                    <EmptyState
                      title="Anggota tidak ditemukan"
                      description="Tidak ada anggota yang cocok dengan pencarian."
                    />
                  )}

                {!allMembersQuery.isError && filteredMembers.length > 0 && (
                  <p className="text-xs text-[#949ba4]">
                    Ditemukan {filteredMembers.length} anggota.
                  </p>
                )}
              </div>
            )}
          </div>

          {isMembersLoading && <SkeletonRows />}

          {isMembersError && (
            <ErrorState
              message={getApiErrorMessage(
                membersError,
                'Gagal memuat daftar anggota.',
              )}
              onRetry={refreshMembers}
            />
          )}


          {!isMembersLoading &&
            !isMembersError &&
            displayedMembers.length > 0 && (
              <>
                <ul className="divide-y divide-[#3f4147]">
                  {members.map((member) => {
                    const userName =
                      member.user?.displayName ||
                      member.user?.username ||
                      'Pengguna tidak tersedia';

                    return (
                      <li
                        key={member.id}
                        className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-[#35373c]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar name={userName} src={member.user?.avatarUrl} />

                          <div className="min-w-0">
                            <div className="flex min-w-0 items-baseline gap-2">
                              <p className="truncate text-sm font-semibold text-white">
                                {userName}
                              </p>
                              <p className="truncate text-xs text-[#949ba4]">
                                @{member.user?.username ?? 'unknown'}
                              </p>
                            </div>

                            {member.nickname && (
                              <p className="truncate text-xs text-[#b5bac1]">
                                Nickname: {member.nickname}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-2">
                          <span className="rounded-full bg-[#3ba55d]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#3ba55d]">
                            Aktif
                          </span>

                          <span className="text-[11px] text-[#949ba4]">
                            Bergabung {formatShortDate(member.joinedAt)}
                          </span>

                          {member.user?.id &&
                            (() => {
                              const relation = getFriendshipState(
                                member.user.id,
                                currentUserId,
                                friends,
                                incomingRequests,
                                outgoingRequests,
                              );

                              if (relation === 'self') return null;

                              if (relation === 'friends') {
                                return (
                                  <span className="rounded-md bg-[#3ba55d]/15 px-3 py-1.5 text-xs font-semibold text-[#3ba55d]">
                                    Friends
                                  </span>
                                );
                              }

                              if (relation === 'pending_sent') {
                                return (
                                  <span className="rounded-md bg-[#faa61a]/15 px-3 py-1.5 text-xs font-semibold text-[#faa61a]">
                                    Request Sent
                                  </span>
                                );
                              }

                              if (relation === 'pending_received') {
                                return (
                                  <span className="rounded-md bg-[#5865f2]/15 px-3 py-1.5 text-xs font-semibold text-[#8e98ff]">
                                    Incoming Request
                                  </span>
                                );
                              }

                              return (
                                <button
                                  type="button"
                                  onClick={() =>
                                    sendFriendRequest.mutate(member.user!.id)
                                  }
                                  disabled={
                                    friendshipLoading ||
                                    sendFriendRequest.isPending
                                  }
                                  className="rounded-md bg-[#5865f2] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {sendFriendRequest.isPending &&
                                    sendFriendRequest.variables === member.user.id
                                    ? 'Sending...'
                                    : 'Add Friend'}
                                </button>
                              );
                            })()}
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#3f4147] px-4 py-3">
                  <p className="text-xs text-[#949ba4]">
                    Halaman {memberPage} dari {memberTotalPages}
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMemberPage((page) => page - 1)}
                      disabled={memberPage <= 1 || membersQuery.isFetching}
                      className="rounded-md bg-[#404249] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#4e5058] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Sebelumnya
                    </button>

                    <button
                      type="button"
                      onClick={() => setMemberPage((page) => page + 1)}
                      disabled={
                        memberPage >= memberTotalPages || membersQuery.isFetching
                      }
                      className="rounded-md bg-[#5865f2] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Berikutnya
                    </button>
                  </div>
                </div>
              </>
            )}
        </section>
      )}

      {/* ================= JOIN REQUESTS ================= */}
      {tab === 'requests' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter status"
              className="flex flex-wrap gap-1 rounded-lg bg-[#101113] p-1"
            >
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setStatus(option.value)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${status === option.value
                    ? 'bg-[#404249] text-white'
                    : 'text-[#949ba4] hover:text-[#dbdee1]'
                    }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-[#949ba4]">{total} permintaan</span>
              <RefreshButton
                onClick={() => query.refetch()}
                loading={query.isFetching}
              />
            </div>
          </div>

          {reviewMutation.isError && (
            <p
              role="alert"
              className="rounded-md border border-[#f23f43]/30 bg-[#f23f43]/5 p-3 text-sm text-[#f23f43]"
            >
              {getApiErrorMessage(
                reviewMutation.error,
                'Gagal memproses permintaan.',
              )}
            </p>
          )}

          {reviewMutation.isSuccess && (
            <p
              role="status"
              className="rounded-md border border-[#3ba55d]/30 bg-[#3ba55d]/5 p-3 text-sm text-[#3ba55d]"
            >
              {reviewMutation.data.message}
            </p>
          )}

          {query.isLoading && (
            <div className="overflow-hidden rounded-lg border border-[#3f4147] bg-[#2b2d31]">
              <SkeletonRows count={3} />
            </div>
          )}

          {query.isError && (
            <div className="overflow-hidden rounded-lg border border-[#f23f43]/30 bg-[#f23f43]/5">
              <ErrorState
                message={getApiErrorMessage(
                  query.error,
                  'Gagal memuat permintaan bergabung.',
                )}
                onRetry={() => query.refetch()}
              />
            </div>
          )}

          {!query.isLoading && !query.isError && requests.length === 0 && (
            <div className="rounded-lg border border-dashed border-[#3f4147] bg-[#2b2d31]">
              <EmptyState
                title="Tidak ada permintaan"
                description="Belum ada permintaan bergabung dengan status ini."
              />
            </div>
          )}

          {!query.isLoading && !query.isError && requests.length > 0 && (
            <div className="space-y-3">
              {requests.map((request) => {
                const userName =
                  request.user?.displayName ||
                  request.user?.username ||
                  'Pengguna tidak tersedia';

                const isPending = request.status === 'pending';

                const isProcessing =
                  reviewMutation.isPending &&
                  reviewMutation.variables?.requestId === request.id;

                return (
                  <article
                    key={request.id}
                    className="overflow-hidden rounded-lg border border-[#3f4147] bg-[#2b2d31]"
                  >
                    <div className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar
                            name={userName}
                            src={request.user?.avatarUrl}
                            size="lg"
                          />

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                              {userName}
                            </p>
                            <p className="truncate text-xs text-[#949ba4]">
                              @{request.user?.username ?? 'unknown'}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#949ba4]">
                              Diajukan {formatDate(request.createdAt)}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[request.status]}`}
                        >
                          {statusLabels[request.status]}
                        </span>
                      </div>

                      {request.message && (
                        <blockquote className="rounded-md border-l-2 border-[#5865f2] bg-[#101113] px-3 py-2">
                          <p className="whitespace-pre-wrap break-words text-sm text-[#dbdee1]">
                            {request.message}
                          </p>
                        </blockquote>
                      )}

                      {(request.invitation || request.reviewedAt) && (
                        <div className="flex flex-wrap gap-2 text-[11px] text-[#b5bac1]">
                          {request.invitation && (
                            <>
                              <span className="rounded bg-[#101113] px-2 py-1">
                                Persetujuan:{' '}
                                {request.invitation.requiresApproval
                                  ? 'Wajib'
                                  : 'Tidak wajib'}
                              </span>
                              <span className="rounded bg-[#101113] px-2 py-1">
                                Penggunaan: {request.invitation.useCount} /{' '}
                                {request.invitation.maxUses ?? '∞'}
                              </span>
                              <span className="rounded bg-[#101113] px-2 py-1">
                                Kedaluwarsa:{' '}
                                {request.invitation.expiresAt
                                  ? formatDate(request.invitation.expiresAt)
                                  : 'Tidak ada'}
                              </span>
                            </>
                          )}

                          {request.reviewedAt && (
                            <span className="rounded bg-[#101113] px-2 py-1">
                              Ditinjau {formatDate(request.reviewedAt)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {isPending && (
                      <div className="flex justify-end gap-2 border-t border-[#3f4147] bg-[#2b2d31] px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleReview(request.id, 'reject')}
                          disabled={reviewMutation.isPending}
                          className="rounded-md border border-[#f23f43]/40 px-4 py-1.5 text-xs font-semibold text-[#f23f43] transition hover:bg-[#f23f43]/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isProcessing &&
                            reviewMutation.variables?.action === 'reject'
                            ? 'Menolak...'
                            : 'Reject'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleReview(request.id, 'approve')}
                          disabled={reviewMutation.isPending}
                          className="rounded-md bg-[#3ba55d] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2d8b4e] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isProcessing &&
                            reviewMutation.variables?.action === 'approve'
                            ? 'Menyetujui...'
                            : 'Approve'}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}