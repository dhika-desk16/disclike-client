import { useAuthStore } from "@/features/auth/auth.store";
import { useCommunity } from "@/features/community/useCommunity";
import { useDeleteCommunity } from "@/features/community/useDeleteCommunity";
import { getApiErrorMessage } from "@/lib/api";
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate, useParams } from "react-router";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded px-2.5 py-1.5 text-[15px] font-medium transition ${isActive
    ? "bg-[#404249] text-white"
    : "text-[#b5bac1] hover:bg-[#35373c] hover:text-[#dbdee1]"
  }`;
export default function CommunitySettingsLayout() {
  const { communityId = '' } = useParams();
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const { data: community } = useCommunity(communityId);
  const deleteMutation = useDeleteCommunity(communityId);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [confirmationName, setConfirmationName] = useState('');

  const base = `/community/${communityId}`;

  const isOwner = Boolean(
    community &&
    user &&
    community.ownerId === user.id
  );

  const canDelete =
    community &&
    confirmationName.trim() === community.name;

  async function handleDeleteCommunity() {
    if (!canDelete || deleteMutation.isPending) return;

    try {
      await deleteMutation.mutateAsync();

      setIsDeleteOpen(false);

      navigate('/', { replace: true });
    } catch {
      // Error ditampilkan melalui deleteMutation.isError.
    }
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-[#18191c] text-[#dbdee1]">
      <aside className="w-56 shrink-0 overflow-y-auto bg-[#101113] p-3 pt-6 [scrollbar-width:none] lg:w-64">
        <p className="mb-2 truncate px-2.5 text-xs font-bold uppercase tracking-wide text-[#949ba4]">
          Pengaturan Komunitas
        </p>

        <nav className="space-y-0.5" aria-label="Pengaturan komunitas">
          <NavLink to={`${base}/settings/overview`} className={navClass}>
            Overview
          </NavLink>

          <NavLink to={`${base}/settings/members`} className={navClass}>
            Members
          </NavLink>

          <NavLink to={`${base}/settings/invitations`} className={navClass}>
            Invitations
          </NavLink>

          <NavLink to={`${base}/settings/roles`} className={navClass}>
            Roles
          </NavLink>

          <NavLink to={`${base}/settings/channels`} className={navClass}>
            Channels
          </NavLink>
        </nav>

        {isOwner && (
          <>
            <hr className="my-2 border-0 border-t border-[#3f4147]" />

            <button
              type="button"
              onClick={() => {
                deleteMutation.reset();
                setConfirmationName('');
                setIsDeleteOpen(true);
              }}
              className="block w-full rounded px-2.5 py-1.5 text-left text-[15px] font-medium text-[#f23f43] transition hover:bg-[#f23f43]/10"
            >
              Delete Community
            </button>
          </>
        )}
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
        <div className="sticky top-0 z-10 flex h-0 justify-end">
          <Link
            to={base}
            aria-label="Tutup pengaturan"
            title="Tutup pengaturan"
            className="group mr-4 mt-4 flex flex-col items-center gap-1"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#949ba4] bg-[#18191c] text-[#949ba4] transition group-hover:border-[#dbdee1] group-hover:text-[#dbdee1]">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </span>

            <span className="text-[11px] font-bold text-[#949ba4] group-hover:text-[#dbdee1]">
              ESC
            </span>
          </Link>
        </div>

        <div className="mx-auto w-full max-w-full px-6 py-12 lg:px-10">
          <Outlet />
        </div>
      </main>

      {isDeleteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleteMutation.isPending) {
              setIsDeleteOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-community-title"
            className="w-full max-w-md space-y-5 rounded-lg border border-[#f23f43]/30 bg-[#2b2d31] p-6 shadow-2xl"
          >
            <div className="space-y-2">
              <h2
                id="delete-community-title"
                className="text-lg font-bold text-[#f23f43]"
              >
                Delete Community
              </h2>

              <p className="text-sm leading-relaxed text-[#b5bac1]">
                Anda akan menghapus komunitas{' '}
                <strong className="text-white">{community?.name}</strong>.
                Seluruh data komunitas, termasuk channel, anggota,
                pesan, dan konfigurasi terkait akan ikut terhapus.
              </p>

              <p className="text-sm font-semibold text-[#f23f43]">
                Tindakan ini permanen dan tidak dapat dibatalkan.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="delete-confirmation"
                className="text-xs font-bold uppercase tracking-wide text-[#b5bac1]"
              >
                Ketik nama komunitas untuk konfirmasi
              </label>

              <input
                id="delete-confirmation"
                type="text"
                autoComplete="off"
                value={confirmationName}
                onChange={(event) => {
                  setConfirmationName(event.target.value);
                  deleteMutation.reset();
                }}
                placeholder={community?.name}
                disabled={deleteMutation.isPending}
                className="w-full rounded border border-[#3f4147] bg-[#101113] px-3 py-2.5 text-sm text-white outline-none focus:border-[#f23f43] disabled:opacity-50"
              />
            </div>

            {deleteMutation.isError && (
              <p role="alert" className="text-sm text-[#f23f43]">
                {getApiErrorMessage(
                  deleteMutation.error,
                  'Gagal menghapus komunitas.',
                )}
              </p>
            )}

            <div className="flex justify-end gap-3 border-t border-[#3f4147] pt-4">
              <button
                type="button"
                onClick={() => setIsDeleteOpen(false)}
                disabled={deleteMutation.isPending}
                className="rounded px-4 py-2 text-sm font-medium text-[#dbdee1] transition hover:bg-[#404249] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteCommunity}
                disabled={!canDelete || deleteMutation.isPending}
                className="rounded bg-[#da373c] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#a1282d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {deleteMutation.isPending
                  ? 'Deleting...'
                  : 'Delete Community'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}