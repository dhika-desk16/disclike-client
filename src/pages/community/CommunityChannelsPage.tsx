import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useParams } from 'react-router';

import authBackground from '@/assets/pictures/bg/background1.jpg';
import { getApiErrorMessage } from '@/lib/api';
import { useCommunityChannels } from '@/features/community/useCommunityChannels';
import { useCommunityChannelCategories } from '@/features/community/useCommunityChannelCategories';
import { useCreateCommunityChannel } from '@/features/community/useCreateCommunityChannel';
import { useUpdateCommunityChannel } from '@/features/community/useUpdateCommunityChannel';
import type {
    CommunityChannel,
    CreateCommunityChannelRequest,
    UpdateCommunityChannelRequest,
} from '@/features/community/community.types';

type ChannelFormData = {
    name: string;
    description: string;
    type: 'text' | 'voice';
    position: number;
    isPrivate: boolean;
    categoryId: string;
};

const initialForm: ChannelFormData = {
    name: '',
    description: '',
    type: 'text',
    position: 0,
    isPrivate: false,
    categoryId: '',
};

const types = [
    { value: 'text', label: 'Teks', hint: 'Kirim pesan, gambar, dan tautan.' },
    { value: 'voice', label: 'Suara', hint: 'Ngobrol lewat suara dan video.' },
] as const;

const icons = {
    text: 'M9 3 7 21M17 3l-2 18M4 9h17M3 15h17',
    voice: 'M4 9v6h4l5 4V5L8 9H4ZM17 9a5 5 0 0 1 0 6M20 6a9 9 0 0 1 0 12',
    lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
    edit: 'M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4',
};

const fieldClass =
    'mt-2 w-full rounded-xl border border-[#27272b] bg-[#050506] px-4 py-3 text-base font-normal text-white outline-none focus:border-[#8a8a93] disabled:opacity-50 sm:text-sm';

function Icon({ path }: { path: string }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={path} />
        </svg>
    );
}

export default function CommunityChannelsPage() {
    const { communityId = '' } = useParams();
    const dialogRef = useRef<HTMLDialogElement>(null);

    const channelsQuery = useCommunityChannels(communityId);
    const categoriesQuery = useCommunityChannelCategories(communityId);
    const createMutation = useCreateCommunityChannel(communityId);
    const updateMutation = useUpdateCommunityChannel(communityId);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingChannel, setEditingChannel] = useState<CommunityChannel | null>(null);
    const [form, setForm] = useState<ChannelFormData>(initialForm);
    const [successMessage, setSuccessMessage] = useState('');

    // Buka/tutup <dialog> mengikuti state; ref hanya disentuh di dalam effect.
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (isFormOpen && !dialog.open) dialog.showModal();
        if (!isFormOpen && dialog.open) dialog.close();
    }, [isFormOpen]);

    const channels = channelsQuery.data?.channels ?? [];
    const categories = categoriesQuery.data?.categories ?? [];
    const isPending = createMutation.isPending || updateMutation.isPending;
    const mutationError = editingChannel ? updateMutation.error : createMutation.error;

    const groups = [
        { id: '', name: 'Tanpa kategori' },
        ...categories.map((category) => ({ id: category.id, name: category.name })),
    ]
        .map((group) => ({
            ...group,
            items: channels
                .filter((channel) =>
                    group.id
                        ? channel.categoryId === group.id
                        : !categories.some((category) => category.id === channel.categoryId),
                )
                .sort((a, b) => a.position - b.position),
        }))
        .filter((group) => group.items.length > 0);

    function handleChange<K extends keyof ChannelFormData>(field: K, value: ChannelFormData[K]) {
        setForm((previous) => ({ ...previous, [field]: value }));
    }

    function openForm(channel: CommunityChannel | null) {
        setEditingChannel(channel);
        setForm(
            channel
                ? {
                      name: channel.name,
                      description: channel.description ?? '',
                      type: channel.type,
                      position: channel.position,
                      isPrivate: channel.isPrivate,
                      categoryId: channel.categoryId ?? '',
                  }
                : initialForm,
        );
        setSuccessMessage('');
        createMutation.reset();
        updateMutation.reset();
        setIsFormOpen(true);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const name = form.name.trim();
        if (!name) return;

        try {
            if (editingChannel) {
                const payload: UpdateCommunityChannelRequest = {
                    name,
                    description: form.description.trim() || null,
                    type: form.type,
                    position: form.position,
                    isPrivate: form.isPrivate,
                };
                const result = await updateMutation.mutateAsync({ channelId: editingChannel.id, payload });
                setSuccessMessage(`Channel "${result.channel.name}" berhasil diperbarui.`);
            } else {
                const payload: CreateCommunityChannelRequest = {
                    name,
                    description: form.description.trim() || undefined,
                    type: form.type,
                    position: form.position,
                    isPrivate: form.isPrivate,
                    categoryId: form.categoryId || null,
                };
                const result = await createMutation.mutateAsync(payload);
                setSuccessMessage(`Channel "${result.channel.name}" berhasil dibuat.`);
            }

            setIsFormOpen(false);
        } catch {
            // Error ditampilkan melalui mutation state.
        }
    }

    return (
        <div className="mx-auto w-full max-w-6xl text-[#dbdee1]">
            <header className="relative isolate flex min-h-40 flex-wrap items-end justify-between gap-3 overflow-hidden rounded-2xl p-6">
                <img src={authBackground} alt="" className="absolute inset-0 -z-10 size-full object-cover object-left brightness-75" />
                <div>
                    <h1 className="text-2xl font-bold text-white">Channel</h1>
                    <p className="mt-1 text-sm text-white/80">Susun ruang obrolan teks dan suara komunitas Anda.</p>
                </div>
                <button type="button" onClick={() => openForm(null)} className="rounded-lg bg-[#5865f2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4752c4]">
                    Buat channel
                </button>
            </header>

            {successMessage && <p role="status" className="mt-4 text-sm text-[#4cc97f]">{successMessage}</p>}

            {categoriesQuery.isError && (
                <p role="alert" className="mt-4 text-sm text-[#ff7a7d]">
                    {getApiErrorMessage(categoriesQuery.error, 'Gagal memuat kategori.')}{' '}
                    <button type="button" onClick={() => void categoriesQuery.refetch()} className="text-white underline">
                        Muat ulang
                    </button>
                </p>
            )}

            <div className="mt-5 grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_16rem]">
            <div className="min-w-0 space-y-4">
            {channelsQuery.isLoading ? (
                <p className="py-12 text-center text-sm text-[#949ba4]">Memuat channel...</p>
            ) : channelsQuery.isError ? (
                <p role="alert" className="py-8 text-sm text-[#ff7a7d]">
                    {getApiErrorMessage(channelsQuery.error, 'Gagal memuat channel.')}{' '}
                    <button type="button" onClick={() => void channelsQuery.refetch()} className="text-white underline">
                        Coba lagi
                    </button>
                </p>
            ) : channels.length === 0 ? (
                <p className="py-16 text-center text-sm text-[#949ba4]">Belum ada channel. Buat yang pertama.</p>
            ) : (
                groups.map((group) => (
                    <section key={group.id || 'none'} className="overflow-hidden rounded-2xl border border-[#26262c] bg-[#18181c]">
                        <h2 className="flex justify-between border-b border-[#26262c] px-5 py-3 text-sm font-semibold text-white">
                            {group.name}
                            <span className="font-normal text-[#949ba4]">{group.items.length}</span>
                        </h2>
                        <ul className="p-2">
                            {group.items.map((channel) => (
                                <li key={channel.id} className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-[#232329]">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#232329] text-[#dbdee1]">
                                        <Icon path={icons[channel.type]} />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="flex items-center gap-2 font-semibold text-white">
                                            <span className="truncate">{channel.name}</span>
                                            {channel.isPrivate && (
                                                <span className="text-[#8b8b94]" title="Privat">
                                                    <Icon path={icons.lock} />
                                                    <span className="sr-only">Privat</span>
                                                </span>
                                            )}
                                        </p>
                                        <p className="truncate text-xs text-[#8b8b94]">
                                            {channel.description || (channel.type === 'voice' ? 'Channel suara' : 'Channel teks')}
                                        </p>
                                    </div>
                                    <span className="hidden text-xs tabular-nums text-[#6d6f78] sm:inline">Posisi {channel.position}</span>
                                    <button type="button" aria-label={`Edit channel ${channel.name}`} title="Edit" onClick={() => openForm(channel)} className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#2b2b31] text-[#c4c4cc] hover:bg-white hover:text-black">
                                        <Icon path={icons.edit} />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))
            )}
            </div>

            <aside className="order-first rounded-2xl border border-[#26262c] bg-[#18181c] p-5 xl:order-none xl:sticky xl:top-0">
                <h2 className="text-sm font-semibold text-white">Ringkasan</h2>
                <dl className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-1">
                    {(
                        [
                            ['Channel teks', channels.filter((channel) => channel.type === 'text').length],
                            ['Channel suara', channels.filter((channel) => channel.type === 'voice').length],
                            ['Channel privat', channels.filter((channel) => channel.isPrivate).length],
                            ['Kategori', categories.length],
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

            <dialog
                ref={dialogRef}
                onClose={() => setIsFormOpen(false)}
                aria-labelledby="channel-dialog-title"
                onCancel={(event) => {
                    if (isPending) event.preventDefault();
                }}
                className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-[#27272b] bg-[#0b0b0d] p-6 text-[#dbdee1] shadow-2xl backdrop:bg-black/80"
            >
                <h2 id="channel-dialog-title" className="text-xl font-bold text-white">
                    {editingChannel ? 'Edit channel' : 'Buat channel'}
                </h2>

                <form onSubmit={handleSubmit} className="mt-5 space-y-5">
                    <fieldset disabled={isPending} className="space-y-2">
                        <legend className="mb-2 text-sm font-semibold text-white">Tipe channel</legend>
                        {types.map((type) => (
                            <label key={type.value} className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#222227] p-3.5 hover:bg-[#111114] has-[:checked]:border-white has-[:checked]:bg-[#141417]">
                                <Icon path={icons[type.value]} />
                                <span className="flex-1">
                                    <span className="block text-sm font-semibold text-white">{type.label}</span>
                                    <span className="block text-xs text-[#949ba4]">{type.hint}</span>
                                </span>
                                <input type="radio" name="type" checked={form.type === type.value} onChange={() => handleChange('type', type.value)} className="size-4 accent-white" />
                            </label>
                        ))}
                    </fieldset>

                    <label className="block text-sm font-semibold text-white">
                        Nama channel
                        <input required maxLength={100} value={form.name} disabled={isPending} placeholder="contoh: general" onChange={(event) => handleChange('name', event.target.value)} className={fieldClass} />
                    </label>

                    <label className="block text-sm font-semibold text-white">
                        Deskripsi
                        <textarea rows={3} maxLength={1000} value={form.description} disabled={isPending} onChange={(event) => handleChange('description', event.target.value)} className={`${fieldClass} resize-none`} />
                    </label>

                    <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
                        <label className="block text-sm font-semibold text-white">
                            Kategori
                            <select value={form.categoryId} disabled={isPending || Boolean(editingChannel) || categoriesQuery.isLoading || categoriesQuery.isError} onChange={(event) => handleChange('categoryId', event.target.value)} className={fieldClass}>
                                <option value="">Tanpa kategori</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="block text-sm font-semibold text-white">
                            Posisi
                            <input type="number" min={0} value={form.position} disabled={isPending} onChange={(event) => handleChange('position', Math.max(0, Number(event.target.value) || 0))} className={fieldClass} />
                        </label>
                    </div>

                    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-semibold text-white">
                        Channel privat
                        <input type="checkbox" checked={form.isPrivate} disabled={isPending} onChange={(event) => handleChange('isPrivate', event.target.checked)} className="size-5 accent-white" />
                    </label>

                    {mutationError && (
                        <p role="alert" className="text-sm text-[#ff7a7d]">
                            {getApiErrorMessage(mutationError, 'Gagal menyimpan channel.')}
                        </p>
                    )}

                    <div className="flex justify-end gap-3 border-t border-[#1c1c20] pt-4">
                        <button type="button" onClick={() => setIsFormOpen(false)} disabled={isPending} className="px-4 py-2 text-sm font-medium hover:text-white disabled:opacity-50">
                            Batal
                        </button>
                        <button type="submit" disabled={isPending || !form.name.trim()} className="rounded-lg bg-[#5865f2] px-5 py-2 text-sm font-semibold text-white hover:bg-[#4752c4] disabled:opacity-40">
                            {isPending ? 'Menyimpan...' : editingChannel ? 'Simpan perubahan' : 'Buat channel'}
                        </button>
                    </div>
                </form>
            </dialog>
        </div>
    );
}