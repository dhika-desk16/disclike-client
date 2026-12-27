import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router';

import { useAuthStore } from '@/features/auth/auth.store';
import { useCommunity } from '@/features/community/useCommunity';
import { useDeleteCommunity } from '@/features/community/useDeleteCommunity';
import { getApiErrorMessage } from '@/lib/api';

const sections = [
  { to: 'overview', label: 'Ringkasan', icon: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4' },
  { to: 'members', label: 'Anggota', icon: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 7M18 14a7 7 0 0 1 4 7' },
  { to: 'invitations', label: 'Undangan', icon: 'M3 6h18v12H3zM3 7l9 7 9-7' },
  { to: 'channels', label: 'Channel', icon: 'M9 3 7 21M17 3l-2 18M4 9h17M3 15h17' },
];

const navClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-[#1c1c21] text-white' : 'text-[#949ba4] hover:bg-[#111114] hover:text-white'
  }`;

function Icon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

export default function CommunitySettingsLayout() {
  const { communityId = '' } = useParams();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const user = useAuthStore((state) => state.user);
  const { data: community } = useCommunity(communityId);
  const deleteMutation = useDeleteCommunity(communityId);
  const [confirmationName, setConfirmationName] = useState('');

  const base = `/community/${communityId}`;
  const isOwner = Boolean(community && user && community.ownerId === user.id);
  const canDelete = Boolean(community && confirmationName.trim() === community.name);
  const isDeleting = deleteMutation.isPending;

  // ESC menutup pengaturan, kecuali dialog hapus sedang terbuka.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !dialogRef.current?.open) {
        navigate(base);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [base, navigate]);

  function openDeleteDialog() {
    deleteMutation.reset();
    setConfirmationName('');
    dialogRef.current?.showModal();
  }

  async function handleDeleteCommunity() {
    if (!canDelete || isDeleting) return;

    try {
      await deleteMutation.mutateAsync();
      dialogRef.current?.close();
      navigate('/', { replace: true });
    } catch {
      // Error ditampilkan melalui deleteMutation.isError.
    }
  }

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#0a0a0c] text-[#dbdee1] md:flex-row">
      <aside className="shrink-0 border-b border-[#19191c] bg-[#050506] p-3 md:flex md:w-64 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:pt-8">
        <div className="mb-3 flex items-center justify-between gap-3 px-3">
          <p className="truncate text-sm font-bold text-white">{community?.name ?? 'Pengaturan'}</p>
          <Link to={base} className="text-sm text-[#949ba4] hover:text-white md:hidden">
            Tutup
          </Link>
        </div>

        <nav className="flex gap-1 overflow-x-auto [scrollbar-width:none] md:flex-col" aria-label="Pengaturan komunitas">
          {sections.map((section) => (
            <NavLink key={section.to} to={`${base}/settings/${section.to}`} className={navClass}>
              <Icon path={section.icon} />
              {section.label}
            </NavLink>
          ))}
        </nav>

        {isOwner && (
          <div className="mt-2 border-t border-[#19191c] pt-2">
            <button type="button" onClick={openDeleteDialog} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-[#ff7a7d] hover:bg-[#da373c]/10">
              <Icon path="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3" />
              Hapus komunitas
            </button>
          </div>
        )}
      </aside>

      <main className="relative min-h-0 min-w-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
        <Link to={base} aria-label="Tutup pengaturan" className="group absolute right-5 top-6 hidden flex-col items-center gap-1 text-[#949ba4] hover:text-white md:flex">
          <span className="flex size-9 items-center justify-center rounded-full border border-[#3a3a42] group-hover:border-white">
            <Icon path="M6 6l12 12M18 6 6 18" />
          </span>
          <span className="text-[11px] font-bold">ESC</span>
        </Link>

        <div className="w-full px-5 py-8 md:pr-20 lg:pl-10">
          <Outlet />
        </div>
      </main>

      <dialog
        ref={dialogRef}
        aria-labelledby="delete-community-title"
        onCancel={(event) => {
          if (isDeleting) event.preventDefault();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#2f2f35] bg-[#111114] p-6 text-[#dbdee1] shadow-2xl backdrop:bg-black/80"
      >
        <h2 id="delete-community-title" className="text-xl font-bold text-white">
          Hapus {community?.name}?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#b5bac1]">
          Semua channel, anggota, pesan, dan konfigurasi akan ikut terhapus. Tindakan ini tidak dapat dibatalkan.
        </p>

        <label className="mt-5 block text-sm font-semibold text-white">
          Ketik nama komunitas untuk konfirmasi
          <input
            type="text"
            autoComplete="off"
            value={confirmationName}
            placeholder={community?.name}
            disabled={isDeleting}
            onChange={(event) => {
              setConfirmationName(event.target.value);
              deleteMutation.reset();
            }}
            className="mt-2 w-full rounded-xl border border-[#27272b] bg-[#050506] px-4 py-3 text-base font-normal text-white outline-none focus:border-[#da373c] sm:text-sm"
          />
        </label>

        {deleteMutation.isError && (
          <p role="alert" className="mt-3 text-sm text-[#ff7a7d]">
            {getApiErrorMessage(deleteMutation.error, 'Gagal menghapus komunitas.')}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={() => dialogRef.current?.close()} disabled={isDeleting} className="px-4 py-2 text-sm font-medium hover:text-white disabled:opacity-50">
            Batal
          </button>
          <button type="button" onClick={() => void handleDeleteCommunity()} disabled={!canDelete || isDeleting} className="rounded-lg bg-[#da373c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#b92f33] disabled:cursor-not-allowed disabled:opacity-40">
            {isDeleting ? 'Menghapus...' : 'Hapus komunitas'}
          </button>
        </div>
      </dialog>
    </div>
  );
}