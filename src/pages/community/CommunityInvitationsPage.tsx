import { useCallback, useEffect, useMemo, useState } from 'react';

import { communityService } from '@/features/community/community.service';
import type {
  CommunityInvitation,
  CreateInvitationResponse,
} from '@/features/community/community.types';

import { getApiErrorMessage } from '@/lib/api';
import { useParams } from 'react-router';

type InvitationStatus = 'Active' | 'Limit Reached' | 'Expired' | 'Revoked';

const buildInvitationUrl = (code: string) =>
  `${window.location.origin}/invite/${code}`;

// Urutan tampil: Active paling atas, Revoked paling bawah
const STATUS_ORDER: Record<InvitationStatus, number> = {
  Active: 0,
  'Limit Reached': 1,
  Expired: 2,
  Revoked: 3,
};

const getInvitationStatus = (
  invitation: CommunityInvitation,
  now: number,
): InvitationStatus => {
  if (invitation.revokedAt) return 'Revoked';

  if (
    invitation.maxUses !== null &&
    invitation.useCount >= invitation.maxUses
  ) {
    return 'Limit Reached';
  }

  if (invitation.expiresAt && new Date(invitation.expiresAt).getTime() <= now) {
    return 'Expired';
  }

  return 'Active';
};

const statusStyle: Record<InvitationStatus, string> = {
  Active: 'bg-[#248046]/20 text-[#3ba55d]',
  Revoked: 'bg-[#f23f43]/15 text-[#f23f43]',
  Expired: 'bg-[#faa61a]/15 text-[#faa61a]',
  'Limit Reached': 'bg-[#f0883e]/15 text-[#f0883e]',
};

export default function CommunityInvitationsPage() {
  const { communityId } = useParams<{ communityId: string }>();

  const [maxUses, setMaxUses] = useState('10');
  const [requiresApproval, setRequiresApproval] = useState(true);

  const [invitations, setInvitations] = useState<CommunityInvitation[]>([]);
  const [createdInvitation, setCreatedInvitation] =
    useState<CreateInvitationResponse | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedInvitationId, setCopiedInvitationId] =
    useState<string | null>(null);

  const [currentTime] = useState(() => Date.now());

  const [revokingInvitationId, setRevokingInvitationId] =
    useState<string | null>(null);

  const [revokeError, setRevokeError] = useState<string | null>(null);

  const sortedInvitations = useMemo(() => {
    return [...invitations].sort((a, b) => {
      const statusDiff =
        STATUS_ORDER[getInvitationStatus(a, currentTime)] -
        STATUS_ORDER[getInvitationStatus(b, currentTime)];

      if (statusDiff !== 0) return statusDiff;

      // Status sama: yang terbaru di atas
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [invitations, currentTime]);

  const fetchInvitations = useCallback(async () => {
    if (!communityId) return;

    setIsLoading(true);
    setError(null);

    try {
      const result =
        await communityService.getCommunityInvitations(communityId);

      setInvitations(result);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [communityId]);

  useEffect(() => {
    let isMounted = true;

    const loadInvitations = async () => {
      if (!communityId) return;

      try {
        const result =
          await communityService.getCommunityInvitations(communityId);

        if (isMounted) {
          setInvitations(result);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(getApiErrorMessage(err));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadInvitations();

    return () => {
      isMounted = false;
    };
  }, [communityId]);

  // Reset status "Tersalin" setelah 2 detik
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (!copiedInvitationId) return;
    const timer = setTimeout(() => setCopiedInvitationId(null), 2000);
    return () => clearTimeout(timer);
  }, [copiedInvitationId]);

  const handleCreateInvitation = async () => {
    if (!communityId) return;

    const parsedMaxUses = Number(maxUses);

    if (!Number.isInteger(parsedMaxUses) || parsedMaxUses < 1) {
      setCreateError('Batas penggunaan minimal 1.');
      return;
    }

    if (parsedMaxUses > 10000) {
      setCreateError('Batas penggunaan maksimal 10.000.');
      return;
    }

    setIsCreating(true);
    setCreateError(null);
    setCreatedInvitation(null);
    setCopied(false);

    try {
      const result = await communityService.createInvitation(communityId, {
        maxUses: parsedMaxUses,
        requiresApproval,
      });

      setCreatedInvitation(result);

      await fetchInvitations();
    } catch (err) {
      setCreateError(getApiErrorMessage(err));
    } finally {
      setIsCreating(false);
    }
  };

  const handleCopyInvitation = async () => {
    if (!createdInvitation) return;

    try {
      await navigator.clipboard.writeText(
        buildInvitationUrl(createdInvitation.code),
      );
      setCopied(true);
    } catch {
      setCreateError('Gagal menyalin tautan undangan.');
    }
  };

  const handleCopyRowInvitation = async (invitation: CommunityInvitation) => {
    try {
      await navigator.clipboard.writeText(buildInvitationUrl(invitation.code));
      setCopiedInvitationId(invitation.id);
      setRevokeError(null);
    } catch {
      setRevokeError('Gagal menyalin tautan undangan.');
    }
  };

  const handleRevokeInvitation = async (invitationId: string) => {
    if (!communityId || revokingInvitationId) return;

    const confirmed = window.confirm(
      'Apakah Anda yakin ingin mencabut invitation ini?',
    );

    if (!confirmed) return;

    setRevokingInvitationId(invitationId);
    setRevokeError(null);

    try {
      const updatedInvitation = await communityService.revokeInvitation(
        communityId,
        invitationId,
      );

      setInvitations((current) =>
        current.map((invitation) =>
          invitation.id === invitationId ? updatedInvitation : invitation,
        ),
      );
    } catch (err) {
      setRevokeError(getApiErrorMessage(err));
    } finally {
      setRevokingInvitationId(null);
    }
  };

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(date));
  };

  const labelClass =
    'text-xs font-bold uppercase tracking-wide text-[#b5bac1]';

  const thClass = 'whitespace-nowrap px-4 py-3';
  const tdClass = 'whitespace-nowrap px-4 py-3';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Invitations</h1>
        <p className="mt-1 text-sm text-[#b5bac1]">
          Kelola tautan undangan untuk bergabung ke komunitas.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* KOLOM KIRI: Generate invitation */}
        <section className="space-y-4 rounded-lg bg-[#2b2d31] p-5 lg:sticky lg:top-6">
          <div>
            <h2 className="text-base font-semibold text-white">
              Generate Invitation
            </h2>
            <p className="mt-1 text-sm text-[#b5bac1]">
              Buat tautan undangan baru untuk komunitas ini.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="invite-max-uses" className={labelClass}>
              Batas Penggunaan
            </label>

            <input
              id="invite-max-uses"
              type="number"
              min={1}
              max={10000}
              value={maxUses}
              onChange={(event) => setMaxUses(event.target.value)}
              className="w-full rounded bg-[#101113] px-3 py-2.5 text-[15px] text-[#dbdee1] outline-none transition focus:ring-2 focus:ring-[#5865f2]"
            />

            <p className="text-xs text-[#949ba4]">
              Jumlah maksimal penggunaan tautan undangan.
            </p>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded bg-[#101113] px-3 py-2.5">
            <input
              type="checkbox"
              checked={requiresApproval}
              onChange={(event) => setRequiresApproval(event.target.checked)}
              className="size-4 accent-[#5865f2]"
            />

            <span className="text-sm text-[#dbdee1]">
              Memerlukan persetujuan admin
            </span>
          </label>

          {createError && (
            <p role="alert" className="text-sm text-[#f23f43]">
              {createError}
            </p>
          )}

          <button
            type="button"
            onClick={handleCreateInvitation}
            disabled={isCreating}
            className="w-full rounded bg-[#5865f2] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCreating ? 'Generating...' : 'Generate Invitation'}
          </button>

          {createdInvitation && (
            <div className="space-y-3 rounded-lg border border-[#3ba55d]/40 bg-[#3ba55d]/10 p-4">
              <p className="text-sm font-medium text-[#3ba55d]">
                Invitation berhasil dibuat.
              </p>

              <div className="break-all rounded bg-[#101113] p-3 font-mono text-xs text-[#dbdee1]">
                {buildInvitationUrl(createdInvitation.code)}
              </div>

              <button
                type="button"
                onClick={handleCopyInvitation}
                className={`w-full rounded px-4 py-2 text-sm font-medium text-white transition ${copied ? 'bg-[#248046]' : 'bg-[#4e5058] hover:bg-[#6d6f78]'
                  }`}
              >
                {copied ? 'Tersalin' : 'Copy Invitation Link'}
              </button>
            </div>
          )}
        </section>

        {/* KOLOM KANAN: Daftar invitation */}
        <section className="min-w-0 space-y-3">


          {error && (
            <div
              role="alert"
              className="rounded-lg border border-[#f23f43]/40 bg-[#f23f43]/10 p-4 text-sm text-[#f23f43]"
            >
              {error}
            </div>
          )}

          {revokeError && (
            <div
              role="alert"
              className="rounded-lg border border-[#f23f43]/40 bg-[#f23f43]/10 p-4 text-sm text-[#f23f43]"
            >
              {revokeError}
            </div>
          )}

          {isLoading ? (
            <div className="rounded-lg bg-[#2b2d31] p-8 text-center text-sm text-[#949ba4]">
              Memuat daftar invitation...
            </div>
          ) : error ? null : sortedInvitations.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#4e5058] bg-[#2b2d31] p-8 text-center text-sm text-[#949ba4]">
              Belum ada invitation untuk komunitas ini.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg bg-[#2b2d31] [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="border-b border-[#3f4147]">
                  <tr className="text-left text-xs font-bold uppercase tracking-wide text-[#949ba4]">
                    <th className={thClass}>Status</th>
                    <th className={thClass}>Link Invitation</th>
                    <th className={thClass}>Penggunaan</th>
                    <th className={thClass}>Persetujuan</th>
                    <th className={thClass}>Kedaluwarsa</th>
                    <th className={thClass}>Dibuat</th>
                    <th className={`${thClass} text-right`}>Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {sortedInvitations.map((invitation) => {
                    const status = getInvitationStatus(invitation, currentTime);
                    const isActive = status === 'Active';
                    const isRowCopied = copiedInvitationId === invitation.id;

                    return (
                      <tr
                        key={invitation.id}
                        className="border-b border-[#3f4147] text-[#dbdee1] transition-colors last:border-0 hover:bg-[#35373c]"
                      >
                        <td className={tdClass}>
                          <span
                            className={`inline-block whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium ${statusStyle[status]}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span
                              title={buildInvitationUrl(invitation.code)}
                              className="block max-w-[200px] truncate rounded bg-[#101113] px-2 py-1 font-mono text-xs text-[#b5bac1]"
                            >
                              /invite/{invitation.code}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleCopyRowInvitation(invitation)}
                              disabled={!isActive}
                              title={
                                isActive
                                  ? 'Salin link invitation'
                                  : 'Invitation tidak aktif'
                              }
                              className={`shrink-0 rounded px-3 py-1 text-xs font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-40 ${isRowCopied
                                  ? 'bg-[#248046]'
                                  : 'bg-[#4e5058] hover:bg-[#6d6f78]'
                                }`}
                            >
                              {isRowCopied ? 'Tersalin' : 'Salin'}
                            </button>
                          </div>
                        </td>

                        <td className={tdClass}>
                          {invitation.useCount} / {invitation.maxUses ?? '∞'}
                        </td>

                        <td className={tdClass}>
                          {invitation.requiresApproval ? 'Ya' : 'Tidak'}
                        </td>

                        <td className={`${tdClass} text-[#b5bac1]`}>
                          {invitation.expiresAt
                            ? formatDate(invitation.expiresAt)
                            : 'Tidak ada'}
                        </td>

                        <td className={`${tdClass} text-[#b5bac1]`}>
                          {formatDate(invitation.createdAt)}
                        </td>

                        <td className={`${tdClass} text-right`}>
                          {!invitation.revokedAt ? (
                            <button
                              type="button"
                              onClick={() =>
                                handleRevokeInvitation(invitation.id)
                              }
                              disabled={revokingInvitationId !== null}
                              className="rounded bg-[#da373c] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#a12828] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {revokingInvitationId === invitation.id
                                ? 'Revoking...'
                                : 'Revoke'}
                            </button>
                          ) : (
                            <span className="text-xs text-[#80848e]">
                              Tidak tersedia
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="mt-1 text-sm text-[#949ba4]">
                {invitations.length} invitation ditemukan.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchInvitations}
              disabled={isLoading}
              className="shrink-0 rounded bg-[#4e5058] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#6d6f78] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? 'Loading...' : 'Refresh'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}