import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router';

import { communityService } from '@/features/community/community.service';
import type { CommunityInvitation, CreateInvitationResponse } from '@/features/community/community.types';
import { getApiErrorMessage } from '@/lib/api';
import authBackground from '@/assets/pictures/bg/background1.jpg';

type InvitationStatus = 'active' | 'limit' | 'expired' | 'revoked';

const statusLabels: Record<InvitationStatus, string> = {
  active: 'Aktif',
  limit: 'Batas tercapai',
  expired: 'Kedaluwarsa',
  revoked: 'Dicabut',
};
const statusOrder: Record<InvitationStatus, number> = { active: 0, limit: 1, expired: 2, revoked: 3 };

const buildInvitationUrl = (code: string) => `${window.location.origin}/invite/${code}`;
const formatDate = (date: string) =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));

function getStatus(invitation: CommunityInvitation, now: number): InvitationStatus {
  if (invitation.revokedAt) return 'revoked';
  if (invitation.maxUses !== null && invitation.useCount >= invitation.maxUses) return 'limit';
  if (invitation.expiresAt && new Date(invitation.expiresAt).getTime() <= now) return 'expired';
  return 'active';
}

const buttonClass =
  'rounded-lg border border-[#27272b] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#1c1c21] disabled:cursor-not-allowed disabled:opacity-40';
const primaryClass =
  'rounded-lg bg-[#5865f2] text-white transition hover:bg-[#4752c4] px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40';

export default function CommunityInvitationsPage() {
  const { communityId } = useParams<{ communityId: string }>();

  const [maxUses, setMaxUses] = useState('10');
  const [requiresApproval, setRequiresApproval] = useState(true);
  const [invitations, setInvitations] = useState<CommunityInvitation[]>([]);
  const [created, setCreated] = useState<CreateInvitationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [currentTime] = useState(() => Date.now());

  const sorted = useMemo(
    () =>
      [...invitations].sort(
        (a, b) =>
          statusOrder[getStatus(a, currentTime)] - statusOrder[getStatus(b, currentTime)] ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [invitations, currentTime],
  );

  const fetchInvitations = useCallback(async () => {
    if (!communityId) return;

    setIsLoading(true);
    setError(null);

    try {
      setInvitations(await communityService.getCommunityInvitations(communityId));
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [communityId]);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      if (!communityId) return;

      try {
        const result = await communityService.getCommunityInvitations(communityId);
        if (isMounted) {
          setInvitations(result);
          setError(null);
        }
      } catch (err) {
        if (isMounted) setError(getApiErrorMessage(err));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    void load();

    return () => {
      isMounted = false;
    };
  }, [communityId]);

  useEffect(() => {
    if (!copiedId) return;
    const timer = setTimeout(() => setCopiedId(null), 2000);
    return () => clearTimeout(timer);
  }, [copiedId]);

  async function handleCreate() {
    if (!communityId) return;

    const parsed = Number(maxUses);

    if (!Number.isInteger(parsed) || parsed < 1) return setCreateError('Batas penggunaan minimal 1.');
    if (parsed > 10000) return setCreateError('Batas penggunaan maksimal 10.000.');

    setIsCreating(true);
    setCreateError(null);
    setCreated(null);
    setCopiedId(null);

    try {
      setCreated(await communityService.createInvitation(communityId, { maxUses: parsed, requiresApproval }));
      await fetchInvitations();
    } catch (err) {
      setCreateError(getApiErrorMessage(err));
    } finally {
      setIsCreating(false);
    }
  }

  async function copy(id: string, code: string) {
    try {
      await navigator.clipboard.writeText(buildInvitationUrl(code));
      setCopiedId(id);
      setActionError(null);
    } catch {
      setActionError('Gagal menyalin tautan undangan.');
    }
  }

  async function handleRevoke(invitationId: string) {
    if (!communityId || revokingId) return;
    if (!window.confirm('Apakah Anda yakin ingin mencabut undangan ini?')) return;

    setRevokingId(invitationId);
    setActionError(null);

    try {
      const updated = await communityService.revokeInvitation(communityId, invitationId);
      setInvitations((current) => current.map((item) => (item.id === invitationId ? updated : item)));
    } catch (err) {
      setActionError(getApiErrorMessage(err));
    } finally {
      setRevokingId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl text-[#dbdee1]">
      <header className="relative isolate flex min-h-40 flex-col justify-end overflow-hidden rounded-2xl p-6">
        <img src={authBackground} alt="" className="absolute inset-0 -z-10 size-full object-cover object-left brightness-75" />
        <h1 className="text-2xl font-bold text-white">Undangan</h1>
        <p className="mt-1 text-sm text-white/80">Buat dan kelola tautan untuk mengajak orang bergabung.</p>
      </header>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="min-w-0 space-y-4">
      <section className="rounded-2xl border border-[#26262c] bg-[#18181c] p-5">
        <h2 className="font-bold text-white">Buat tautan undangan</h2>

        <div className="mt-4 flex flex-wrap items-end gap-4">
          <label className="text-sm">
            <span className="mb-2 block">Batas penggunaan</span>
            <input
              type="number"
              min={1}
              max={10000}
              value={maxUses}
              onChange={(event) => setMaxUses(event.target.value)}
              className="w-36 rounded-lg border border-[#27272b] bg-[#050506] px-3 py-2.5 text-base text-white outline-none focus:border-[#8a8a93] sm:text-sm"
            />
          </label>

          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={requiresApproval}
              onChange={(event) => setRequiresApproval(event.target.checked)}
              className="size-4 accent-white"
            />
            Perlu persetujuan admin
          </label>

          <button type="button" onClick={() => void handleCreate()} disabled={isCreating} className={`${primaryClass} sm:ml-auto`}>
            {isCreating ? 'Membuat...' : 'Buat tautan'}
          </button>
        </div>

        {createError && <p role="alert" className="mt-3 text-sm text-[#ff7a7d]">{createError}</p>}

        {created && (
          <div role="status" className="mt-4 flex items-center gap-2 rounded-xl border border-[#3a3a42] bg-[#050506] p-2 pl-4">
            <span className="min-w-0 flex-1 truncate font-mono text-sm text-white">{buildInvitationUrl(created.code)}</span>
            <button type="button" onClick={() => void copy('new', created.code)} className={primaryClass}>
              {copiedId === 'new' ? 'Tersalin' : 'Salin'}
            </button>
          </div>
        )}
      </section>

      <div className="rounded-2xl border border-[#26262c] bg-[#18181c] overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#26262c] px-5 py-3">
        <h2 className="text-sm font-semibold text-white">{invitations.length} undangan</h2>
        <button type="button" onClick={() => void fetchInvitations()} disabled={isLoading} className="text-sm text-[#949ba4] hover:text-white">
          {isLoading ? 'Memuat...' : 'Muat ulang'}
        </button>
      </div>

      {(error || actionError) && (
        <p role="alert" className="px-5 pt-3 text-sm text-[#ff7a7d]">{error || actionError}</p>
      )}

      {isLoading ? (
        <p className="py-12 text-center text-sm text-[#949ba4]">Memuat daftar undangan...</p>
      ) : error ? null : sorted.length === 0 ? (
        <p className="py-12 text-center text-sm text-[#949ba4]">Belum ada undangan untuk komunitas ini.</p>
      ) : (
        <ul className="divide-y divide-[#26262c]">
          {sorted.map((invitation) => {
            const status = getStatus(invitation, currentTime);
            const isActive = status === 'active';

            return (
              <li key={invitation.id} className="flex flex-wrap items-center gap-3 px-5 py-4 hover:bg-[#232329]">
                <span className={`size-2.5 shrink-0 rounded-full ${isActive ? 'bg-[#23a55a]' : 'bg-[#52525b]'}`} />

                <div className="min-w-0 flex-1 basis-56">
                  <p className={`truncate font-mono text-sm font-semibold ${isActive ? 'text-white' : 'text-[#71717a]'}`}>
                    /invite/{invitation.code}
                  </p>
                  <p className="mt-1 text-xs text-[#949ba4]">
                    {statusLabels[status]}, dipakai {invitation.useCount} dari {invitation.maxUses ?? '∞'},{' '}
                    {invitation.requiresApproval ? 'perlu persetujuan' : 'tanpa persetujuan'}
                  </p>
                  <p className="text-xs text-[#71717a]">
                    Dibuat {formatDate(invitation.createdAt)}, kedaluwarsa{' '}
                    {invitation.expiresAt ? formatDate(invitation.expiresAt) : 'tidak ada'}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button type="button" className={buttonClass} disabled={!isActive} onClick={() => void copy(invitation.id, invitation.code)}>
                    {copiedId === invitation.id ? 'Tersalin' : 'Salin'}
                  </button>
                  {!invitation.revokedAt && (
                    <button type="button" className={`${buttonClass} !text-[#ff7a7d]`} disabled={revokingId !== null} onClick={() => void handleRevoke(invitation.id)}>
                      {revokingId === invitation.id ? 'Mencabut...' : 'Cabut'}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      </div>
      </div>

        <aside className="order-first rounded-2xl border border-[#26262c] bg-[#18181c] p-5 xl:order-none xl:sticky xl:top-0">
          <h2 className="text-sm font-semibold text-white">Ringkasan</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-1">
            {(
              [
                ['Aktif', invitations.filter((item) => getStatus(item, currentTime) === 'active').length],
                ['Tidak aktif', invitations.filter((item) => getStatus(item, currentTime) !== 'active').length],
                ['Total dipakai', invitations.reduce((sum, item) => sum + item.useCount, 0)],
                ['Perlu persetujuan', invitations.filter((item) => item.requiresApproval).length],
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