import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useParams } from 'react-router';

import { useCommunity } from '@/features/community/useCommunity';
import { useCommunityChannels } from '@/features/community/useCommunityChannels';
import { useCommunityChannelCategories } from '@/features/community/useCommunityChannelCategories';
import { useCreateCommunityChannelCategory } from '@/features/community/useCreateCommunityChannelCategory';
import { useUpdateCommunityChannelCategory } from '@/features/community/useUpdateCommunityChannelCategory';
import { useDeleteCommunityChannelCategory } from '@/features/community/useDeleteCommunityChannelCategory';
import { CommunityIconImage } from '@/features/community/CommunityIconImage';
import type { CommunityChannel, CommunityChannelCategory } from '@/features/community/community.types';
import { VoiceStatusBar } from '@/features/voice/VoiceStatusBar';
import { UserPanel } from '@/features/user/UserPanel';
import { useNavDrawer } from '@/layouts/navDrawerContext';

const MAX_POSITION = 2147483647;

const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
        isActive ? 'bg-[#2b2b31] text-white' : 'text-[#949ba4] hover:bg-[#1a1a1f] hover:text-white'
    }`;
const inputClass =
    'mt-2 w-full rounded-xl border border-[#26262c] bg-[#0a0a0c] px-4 py-3 text-base font-normal text-white outline-none focus:border-[#5865f2] sm:text-sm';
const cancelClass = 'px-4 py-2 text-sm font-medium text-[#dbdee1] hover:text-white disabled:opacity-50';

const icons = {
    text: 'M9 3 7 21M17 3l-2 18M4 9h17M3 15h17',
    voice: 'M11 5 6 9H3v6h3l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13',
    lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
    plus: 'M12 5v14M5 12h14',
    edit: 'M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4',
    trash: 'M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3',
    settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
};

function Icon({ path, className = 'size-4' }: { path: string; className?: string }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={path} />
        </svg>
    );
}

function Modal({ title, locked, onClose, children }: { title: string; locked: boolean; onClose: () => void; children: ReactNode }) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        if (dialog && !dialog.open) dialog.showModal();
    }, []);

    return (
        <dialog
            ref={ref}
            aria-label={title}
            onClose={onClose}
            onCancel={(event) => {
                if (locked) event.preventDefault();
            }}
            className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#26262c] bg-[#18181c] p-6 text-[#dbdee1] shadow-2xl backdrop:bg-black/80"
        >
            <h2 className="text-xl font-bold text-white">{title}</h2>
            {children}
        </dialog>
    );
}

export default function CommunityLayout() {
    const { communityId = '' } = useParams();
    const { open: drawerOpen, close: closeDrawer } = useNavDrawer();

    const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<CommunityChannelCategory | null>(null);
    const [deletingCategory, setDeletingCategory] = useState<CommunityChannelCategory | null>(null);
    const [categoryName, setCategoryName] = useState('');
    const [categoryPosition, setCategoryPosition] = useState('0');

    const createMutation = useCreateCommunityChannelCategory(communityId);
    const updateMutation = useUpdateCommunityChannelCategory(communityId);
    const deleteMutation = useDeleteCommunityChannelCategory(communityId);
    const isSaving = createMutation.isPending || updateMutation.isPending;
    const saveError = editingCategory ? updateMutation.error : createMutation.error;

    const communityQuery = useCommunity(communityId);
    const channelsQuery = useCommunityChannels(communityId);
    const categoriesQuery = useCommunityChannelCategories(communityId);

    const community = communityQuery.data;
    const base = `/community/${communityId}`;
    const channels = [...(channelsQuery.data?.channels ?? [])].sort((a, b) => a.position - b.position);
    const categories = [...(categoriesQuery.data?.categories ?? [])].sort((a, b) => a.position - b.position);
    const uncategorized = channels.filter(
        (channel) => !categories.some((category) => category.id === channel.categoryId),
    );

    const position = Number(categoryPosition);
    const isValid =
        categoryName.trim().length > 0 &&
        categoryName.trim().length <= 100 &&
        Number.isInteger(position) &&
        position >= 0 &&
        position <= MAX_POSITION;

    function openCategoryDialog(category: CommunityChannelCategory | null) {
        setEditingCategory(category);
        setCategoryName(category?.name ?? '');
        setCategoryPosition(String(category?.position ?? categories.length));
        createMutation.reset();
        updateMutation.reset();
        setCategoryDialogOpen(true);
    }

    async function handleCategorySubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!isValid) return;

        const payload = { name: categoryName.trim(), position };

        try {
            if (editingCategory) {
                await updateMutation.mutateAsync({ categoryId: editingCategory.id, payload });
            } else {
                await createMutation.mutateAsync(payload);
            }
            setCategoryDialogOpen(false);
        } catch {
            // Error ditampilkan dari mutation state.
        }
    }

    async function handleDeleteCategory() {
        if (!deletingCategory) return;

        try {
            await deleteMutation.mutateAsync(deletingCategory.id);
            setDeletingCategory(null);
        } catch {
            // Error ditampilkan dari mutation state.
        }
    }

    // Teks dulu, lalu suara, sama seperti sebelumnya.
    const renderChannels = (items: CommunityChannel[]) =>
        [...items]
            .sort((a, b) => Number(a.type === 'voice') - Number(b.type === 'voice'))
            .map((channel) => (
                <NavLink
                    key={channel.id}
                    to={`${base}/${channel.type === 'voice' ? 'voice' : 'channel'}/${channel.id}`}
                    className={navClass}
                    onClick={closeDrawer}
                >
                    <Icon path={icons[channel.type]} className="size-[18px]" />
                    <span className="min-w-0 flex-1 truncate">{channel.name}</span>
                    {channel.isPrivate && <Icon path={icons.lock} className="size-3.5" />}
                </NavLink>
            ));

    if (communityQuery.isLoading) {
        return (
            <div className="flex min-w-0 flex-1 items-center justify-center bg-[#111114]">
                <p className="text-sm text-[#949ba4]">Memuat komunitas...</p>
            </div>
        );
    }

    if (communityQuery.isError || !community) {
        return (
            <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-4 bg-[#111114] p-4 text-center">
                <p className="text-sm text-[#ff7a7d]">Gagal memuat komunitas.</p>
                <button type="button" onClick={() => void communityQuery.refetch()} className="rounded-lg bg-[#5865f2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4752c4]">
                    Coba lagi
                </button>
                <Link to="/" className="text-sm text-[#949ba4] hover:text-white">
                    Kembali ke Dashboard
                </Link>
            </div>
        );
    }

    return (
        <>
            <aside
                className={`fixed inset-y-0 left-[72px] z-40 flex w-60 shrink-0 flex-col border-[#26262c] bg-[#0a0a0c] transition-transform duration-200 md:static md:z-auto md:w-56 md:translate-x-0 md:rounded-tl-xl md:border-l md:border-t lg:w-64 ${drawerOpen ? 'translate-x-0' : '-translate-x-[312px]'}`}
            >
                <header className="flex h-14 shrink-0 items-center gap-2.5 border-b border-[#26262c] px-3">
                    <CommunityIconImage
                        communityId={community.id}
                        hasIcon={Boolean(community.iconUrl)}
                        alt={community.name}
                        className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#26262c] text-sm font-bold text-white"
                        fallback={community.name.charAt(0).toUpperCase()}
                    />
                    <span className="min-w-0 flex-1 truncate font-bold text-white">{community.name}</span>
                    <Link to={`${base}/settings`} title="Pengaturan" aria-label="Pengaturan" onClick={closeDrawer} className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[#b5bac1] hover:bg-[#232329] hover:text-white">
                        <Icon path={icons.settings} />
                    </Link>
                </header>

                <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-2 [scrollbar-width:thin]">
                    {channelsQuery.isLoading || categoriesQuery.isLoading ? (
                        <p className="px-2.5 text-sm text-[#949ba4]">Memuat channel...</p>
                    ) : channelsQuery.isError || categoriesQuery.isError ? (
                        <div role="alert" className="space-y-2 px-2.5 text-sm">
                            <p className="text-[#ff7a7d]">Gagal memuat channel atau kategori.</p>
                            <button
                                type="button"
                                onClick={() => {
                                    void channelsQuery.refetch();
                                    void categoriesQuery.refetch();
                                }}
                                className="text-white underline"
                            >
                                Coba lagi
                            </button>
                        </div>
                    ) : (
                        <>
                            {uncategorized.length > 0 && (
                                <nav aria-label="Channel tanpa kategori" className="space-y-0.5">
                                    {renderChannels(uncategorized)}
                                </nav>
                            )}

                            {categories.map((category) => {
                                const items = channels.filter((channel) => channel.categoryId === category.id);

                                return (
                                    <section key={category.id}>
                                        <div className="group flex items-center gap-1 px-2.5 pb-1">
                                            <p className="min-w-0 flex-1 truncate text-xs font-semibold text-[#949ba4]">
                                                {category.name}
                                            </p>
                                            <div className="flex gap-0.5 focus-within:opacity-100 md:opacity-0 md:group-hover:opacity-100">
                                                <button type="button" onClick={() => openCategoryDialog(category)} title="Edit kategori" aria-label={`Edit kategori ${category.name}`} className="rounded p-1 text-[#949ba4] hover:bg-[#232329] hover:text-white">
                                                    <Icon path={icons.edit} className="size-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        deleteMutation.reset();
                                                        setDeletingCategory(category);
                                                    }}
                                                    title="Hapus kategori"
                                                    aria-label={`Hapus kategori ${category.name}`}
                                                    className="rounded p-1 text-[#949ba4] hover:bg-[#232329] hover:text-[#ff7a7d]"
                                                >
                                                    <Icon path={icons.trash} className="size-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                        <nav aria-label={category.name} className="space-y-0.5">
                                            {renderChannels(items)}
                                            {items.length === 0 && (
                                                <p className="px-2.5 py-1 text-xs text-[#6d6f78]">Belum ada channel.</p>
                                            )}
                                        </nav>
                                    </section>
                                );
                            })}

                            <button type="button" onClick={() => openCategoryDialog(null)} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-[#949ba4] hover:bg-[#1a1a1f] hover:text-white">
                                <Icon path={icons.plus} />
                                Tambah kategori
                            </button>
                        </>
                    )}
                </div>

                <VoiceStatusBar />
                <UserPanel onNavigate={closeDrawer} />
            </aside>

            {categoryDialogOpen && (
                <Modal title={editingCategory ? 'Edit kategori' : 'Buat kategori'} locked={isSaving} onClose={() => setCategoryDialogOpen(false)}>
                    <form onSubmit={handleCategorySubmit} className="mt-5 space-y-4">
                        <label className="block text-sm font-semibold text-white">
                            Nama kategori
                            <input autoFocus required maxLength={100} value={categoryName} onChange={(event) => setCategoryName(event.target.value)} placeholder="Contoh: Umum" className={inputClass} />
                        </label>
                        <label className="block text-sm font-semibold text-white">
                            Posisi
                            <input type="number" required min={0} max={MAX_POSITION} step={1} value={categoryPosition} onChange={(event) => setCategoryPosition(event.target.value)} className={inputClass} />
                        </label>

                        {saveError && (
                            <p role="alert" className="text-sm text-[#ff7a7d]">
                                {saveError.message || 'Gagal menyimpan kategori.'}
                            </p>
                        )}

                        <div className="flex justify-end gap-2">
                            <button type="button" disabled={isSaving} onClick={() => setCategoryDialogOpen(false)} className={cancelClass}>
                                Batal
                            </button>
                            <button type="submit" disabled={isSaving || !isValid} className="rounded-lg bg-[#5865f2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4752c4] disabled:opacity-50">
                                {isSaving ? 'Menyimpan...' : editingCategory ? 'Simpan perubahan' : 'Buat kategori'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {deletingCategory && (
                <Modal title="Hapus kategori?" locked={deleteMutation.isPending} onClose={() => setDeletingCategory(null)}>
                    <p className="mt-2 text-sm text-[#b5bac1]">
                        Kategori <strong className="text-white">{deletingCategory.name}</strong> akan dihapus. Channel di dalamnya tidak ikut terhapus, hanya menjadi tanpa kategori.
                    </p>

                    {deleteMutation.isError && (
                        <p role="alert" className="mt-3 text-sm text-[#ff7a7d]">
                            {deleteMutation.error.message || 'Gagal menghapus kategori.'}
                        </p>
                    )}

                    <div className="mt-6 flex justify-end gap-2">
                        <button type="button" disabled={deleteMutation.isPending} onClick={() => setDeletingCategory(null)} className={cancelClass}>
                            Batal
                        </button>
                        <button type="button" disabled={deleteMutation.isPending} onClick={() => void handleDeleteCategory()} className="rounded-lg bg-[#da373c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#b92f33] disabled:opacity-50">
                            {deleteMutation.isPending ? 'Menghapus...' : 'Hapus kategori'}
                        </button>
                    </div>
                </Modal>
            )}

            <div className="min-w-0 flex-1 overflow-hidden border-t border-[#26262c] bg-[#111114]">
                <Outlet />
            </div>
        </>
    );
}