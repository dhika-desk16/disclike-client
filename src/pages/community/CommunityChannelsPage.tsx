
import { useState, type FormEvent } from 'react';
import { useParams } from 'react-router';

import { getApiErrorMessage } from '@/lib/api';

import { useCommunityChannels } from '@/features/community/useCommunityChannels';
import { useCommunityChannelCategories } from '@/features/community/useCommunityChannelCategories';
import { useCreateCommunityChannel } from '@/features/community/useCreateCommunityChannel';

import type { CommunityChannel, CreateCommunityChannelRequest, UpdateCommunityChannelRequest } from '@/features/community/community.types';
import { useUpdateCommunityChannel } from '@/features/community/useUpdateCommunityChannel';

type ChannelFormData = {
    name: string;
    description: string;
    type: 'text' | 'voice';
    position: number;
    isPrivate: boolean;
    categoryId: string;
};

const fieldClass =
    'w-full rounded bg-[#101113] px-3 py-2.5 text-sm text-[#dbdee1] outline-none transition focus:ring-2 focus:ring-[#5865f2] disabled:cursor-not-allowed disabled:opacity-50';

const labelClass =
    'text-xs font-bold uppercase tracking-wide text-[#b5bac1]';

const initialForm: ChannelFormData = {
    name: '',
    description: '',
    type: 'text',
    position: 0,
    isPrivate: false,
    categoryId: '',
};

export default function CommunityChannelsPage() {
    const { communityId = '' } = useParams();

    const updateMutation = useUpdateCommunityChannel(communityId);

    const [editingChannel, setEditingChannel] =
        useState<CommunityChannel | null>(null);

    const {
        data: channelResponse,
        isLoading: channelsLoading,
        isError: channelsError,
        error: channelsErrorData,
        refetch: refetchChannels,
    } = useCommunityChannels(communityId);

    const {
        data: categoryResponse,
        isLoading: categoriesLoading,
        isError: categoriesError,
        error: categoriesErrorData,
        refetch: refetchCategories,
    } = useCommunityChannelCategories(communityId);

    const createMutation = useCreateCommunityChannel(communityId);

    const [form, setForm] = useState<ChannelFormData>(initialForm);
    const [showForm, setShowForm] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const channels = channelResponse?.channels ?? [];
    const categories = categoryResponse?.categories ?? [];

    const isPending = createMutation.isPending || updateMutation.isPending;

    function handleChange<K extends keyof ChannelFormData>(
        field: K,
        value: ChannelFormData[K],
    ) {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));

        setSuccessMessage('');
        createMutation.reset();
    }

    function handleCancel() {
        setForm(initialForm);
        setShowForm(false);
        setSuccessMessage('');
        createMutation.reset();
    }
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const name = form.name.trim();

        if (!name) return;

        setSuccessMessage('');

        try {
            if (editingChannel) {
                const payload: UpdateCommunityChannelRequest = {
                    name,
                    description: form.description.trim() || null,
                    type: form.type,
                    position: form.position,
                    isPrivate: form.isPrivate,
                };

                const result = await updateMutation.mutateAsync({
                    channelId: editingChannel.id,
                    payload,
                });

                setSuccessMessage(
                    `Channel "${result.channel.name}" berhasil diperbarui.`,
                );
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

                setSuccessMessage(
                    `Channel "${result.channel.name}" berhasil dibuat.`,
                );
            }

            setForm(initialForm);
            setEditingChannel(null);
            setShowForm(false);
        } catch {
            // Error ditampilkan melalui mutation state.
        }
    }

    function handleEdit(channel: CommunityChannel) {
        setEditingChannel(channel);

        setForm({
            name: channel.name,
            description: channel.description ?? '',
            type: channel.type,
            position: channel.position,
            isPrivate: channel.isPrivate,
            categoryId: channel.categoryId ?? '',
        });

        setShowForm(true);
        setSuccessMessage('');

        createMutation.reset();
        updateMutation.reset();
    }

    return (
        <div className="h-full overflow-y-auto bg-[#18191c] text-[#dbdee1] [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
            <div className="space-y-6 p-4 pt-16 lg:p-10 lg:pt-10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-white">
                            Channel
                        </h1>
                        <p className="mt-1 text-sm text-[#b5bac1]">
                            Kelola channel dan akses privat komunitas.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setShowForm((previous) => !previous);
                            createMutation.reset();
                        }}
                        className="rounded bg-[#5865f2] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#4752c4]"
                    >
                        {showForm ? 'Tutup Form' : 'Create Channel'}
                    </button>
                </div>

                {successMessage && (
                    <p role="status" className="text-sm text-[#3ba55d]">
                        {successMessage}
                    </p>
                )}

                {showForm && (
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5 rounded-lg bg-[#2b2d31] p-5"
                    >
                        <h2 className="font-semibold text-white">
                            {editingChannel ? 'Edit Channel' : 'Buat Channel Baru'}
                        </h2>

                        <div className="space-y-2">
                            <label htmlFor="channel-name" className={labelClass}>
                                Nama channel
                            </label>

                            <input
                                id="channel-name"
                                type="text"
                                value={form.name}
                                onChange={(event) =>
                                    handleChange('name', event.target.value)
                                }
                                maxLength={100}
                                required
                                disabled={isPending}
                                placeholder="contoh: general"
                                className={fieldClass}
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="channel-description" className={labelClass}>
                                Deskripsi
                            </label>

                            <textarea
                                id="channel-description"
                                value={form.description}
                                onChange={(event) =>
                                    handleChange('description', event.target.value)
                                }
                                rows={3}
                                maxLength={1000}
                                disabled={isPending}
                                placeholder="Deskripsi channel..."
                                className={`${fieldClass} resize-y`}
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <label htmlFor="channel-type" className={labelClass}>
                                    Tipe channel
                                </label>

                                <select
                                    id="channel-type"
                                    value={form.type}
                                    onChange={(event) =>
                                        handleChange(
                                            'type',
                                            event.target.value as 'text' | 'voice',
                                        )
                                    }
                                    disabled={isPending}
                                    className={fieldClass}
                                >
                                    <option value="text">Text</option>
                                    <option value="voice">Voice</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="channel-position" className={labelClass}>
                                    Posisi
                                </label>

                                <input
                                    id="channel-position"
                                    type="number"
                                    min={0}
                                    value={form.position}
                                    onChange={(event) =>
                                        handleChange(
                                            'position',
                                            Math.max(0, Number(event.target.value) || 0),
                                        )
                                    }
                                    disabled={isPending}
                                    className={fieldClass}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="channel-category" className={labelClass}>
                                Kategori
                            </label>

                            <select
                                id="channel-category"
                                value={form.categoryId}
                                onChange={(event) =>
                                    handleChange('categoryId', event.target.value)
                                }
                                disabled={isPending || categoriesLoading || categoriesError}
                                className={fieldClass}
                            >
                                <option value="">Tanpa kategori</option>

                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>

                            {categoriesError && (
                                <p className="text-xs text-[#f23f43]">
                                    {getApiErrorMessage(
                                        categoriesErrorData,
                                        'Gagal memuat kategori.',
                                    )}
                                </p>
                            )}
                        </div>

                        <label className="flex cursor-pointer items-center gap-3">
                            <input
                                type="checkbox"
                                checked={form.isPrivate}
                                onChange={(event) =>
                                    handleChange('isPrivate', event.target.checked)
                                }
                                disabled={isPending}
                                className="size-4 accent-[#5865f2]"
                            />

                            <span className="text-sm text-[#dbdee1]">
                                Jadikan channel privat
                            </span>
                        </label>

                        {createMutation.isError && (
                            <p role="alert" className="text-sm text-[#f23f43]">
                                {getApiErrorMessage(
                                    createMutation.error,
                                    'Gagal membuat channel.',
                                )}
                            </p>
                        )}

                        <div className="flex justify-end gap-3 border-t border-[#3f4147] pt-4">
                            <button
                                type="button"
                                onClick={handleCancel}
                                disabled={isPending}
                                className="rounded px-4 py-2 text-sm text-white hover:underline disabled:opacity-50"
                            >
                                Batal
                            </button>


                            <button
                                type="submit"
                                disabled={isPending || !form.name.trim()}
                                className="rounded bg-[#5865f2] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isPending
                                    ? 'Menyimpan...'
                                    : editingChannel
                                        ? 'Simpan Perubahan'
                                        : 'Buat Channel'}
                            </button>
                        </div>
                    </form>
                )}

                <section className="space-y-3">
                    <h2 className="font-semibold text-white">
                        Daftar Channel
                    </h2>

                    {channelsLoading && (
                        <p className="text-sm text-[#949ba4]">
                            Memuat channel...
                        </p>
                    )}

                    {channelsError && (
                        <div className="space-y-2">
                            <p className="text-sm text-[#f23f43]">
                                {getApiErrorMessage(
                                    channelsErrorData,
                                    'Gagal memuat channel.',
                                )}
                            </p>

                            <button
                                type="button"
                                onClick={() => refetchChannels()}
                                className="text-sm text-[#5865f2] hover:underline"
                            >
                                Coba lagi
                            </button>
                        </div>
                    )}

                    {!channelsLoading && !channelsError && (
                        <div className="overflow-x-auto rounded-lg bg-[#2b2d31]">
                            <table className="w-full min-w-[600px] text-left text-sm">
                                <thead className="border-b border-[#3f4147] text-xs uppercase text-[#949ba4]">
                                    <tr>
                                        <th className="px-4 py-3">Nama</th>
                                        <th className="px-4 py-3">Tipe</th>
                                        <th className="px-4 py-3">Kategori</th>
                                        <th className="px-4 py-3">Akses</th>
                                        <th className="px-4 py-3">Posisi</th>
                                        <th className="px-4 py-3">Aksi</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {channels.map((channel) => {
                                        const category = categories.find(
                                            (item) => item.id === channel.categoryId,
                                        );

                                        return (
                                            <tr
                                                key={channel.id}
                                                className="border-b border-[#3f4147] last:border-0"
                                            >
                                                <td className="px-4 py-3 font-medium text-white">
                                                    {channel.name}
                                                </td>
                                                <td className="px-4 py-3 capitalize">
                                                    {channel.type}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {category?.name ?? 'Tanpa kategori'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {channel.isPrivate ? 'Privat' : 'Publik'}
                                                </td>
                                                <td className="px-4 py-3 tabular-nums">
                                                    {channel.position}
                                                </td>
                                                <td className="px-4 py-3 tabular-nums">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEdit(channel)}
                                                        className="rounded px-3 py-1.5 text-xs font-medium text-[#b5bac1] hover:bg-[#3f4147] hover:text-white"
                                                    >
                                                        Edit
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {channels.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="px-4 py-8 text-center text-[#949ba4]"
                                            >
                                                Belum ada channel.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                {categoriesLoading && (
                    <p className="text-xs text-[#949ba4]">
                        Memuat kategori...
                    </p>
                )}

                {categoriesError && (
                    <button
                        type="button"
                        onClick={() => refetchCategories()}
                        className="text-xs text-[#5865f2] hover:underline"
                    >
                        Muat ulang kategori
                    </button>
                )}
            </div>
        </div>
    );
}
