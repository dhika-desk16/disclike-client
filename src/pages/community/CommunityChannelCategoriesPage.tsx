
import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router';

import { api, getApiData } from '@/lib/api';
import type {
    CommunityChannelCategory,
    CommunityChannelCategoriesResponse,
} from '@/features/community/community.types';

const categoryQueryKey = (communityId: string) => [
    'communities',
    'channel-categories',
    communityId,
];

function getErrorMessage(error: unknown): string {
    if (
        typeof error === 'object' &&
        error !== null &&
        'response' in error
    ) {
        const response = error.response;

        if (
            typeof response === 'object' &&
            response !== null &&
            'data' in response
        ) {
            const data = response.data;

            if (
                typeof data === 'object' &&
                data !== null &&
                'message' in data
            ) {
                const message = data.message;

                if (typeof message === 'string') return message;
                if (Array.isArray(message)) return message.join(', ');
            }
        }
    }

    return 'Terjadi kesalahan. Silakan coba kembali.';
}

export default function CommunityChannelCategoriesPage() {
    const { communityId } = useParams<{ communityId: string }>();
    const queryClient = useQueryClient();

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingCategory, setEditingCategory] =
        useState<CommunityChannelCategory | null>(null);

    const [name, setName] = useState('');
    const [position, setPosition] = useState('0');

    const {
        data,
        isLoading,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: categoryQueryKey(communityId ?? ''),
        queryFn: async () => {
            const response = await api.get(
                `/community/${communityId}/channel-categories`,
            );

            return getApiData<CommunityChannelCategoriesResponse>(response);
        },
        enabled: Boolean(communityId),
    });

    const categories = [...(data?.categories ?? [])].sort(
        (a, b) => a.position - b.position,
    );

    const createMutation = useMutation({
        mutationFn: async (payload: { name: string; position: number }) => {
            const response = await api.post(
                `/community/${communityId}/channel-categories`,
                payload,
            );

            return getApiData(response);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: categoryQueryKey(communityId ?? ''),
            });

            closeDialog();
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({
            categoryId,
            payload,
        }: {
            categoryId: string;
            payload: { name: string; position: number };
        }) => {
            const response = await api.patch(
                `/community/${communityId}/channel-categories/${categoryId}`,
                payload,
            );

            return getApiData(response);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: categoryQueryKey(communityId ?? ''),
            });

            closeDialog();
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (categoryId: string) => {
            await api.delete(
                `/community/${communityId}/channel-categories/${categoryId}`,
            );
        },
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: categoryQueryKey(communityId ?? ''),
                }),
                queryClient.invalidateQueries({
                    queryKey: ['communities', 'channels', communityId],
                }),
            ]);
        },
    });

    function closeDialog() {
        setIsDialogOpen(false);
        setEditingCategory(null);
        setName('');
        setPosition('0');
    }

    function openCreateDialog() {
        setEditingCategory(null);
        setName('');
        setPosition(String(categories.length));
        setIsDialogOpen(true);
    }

    function openEditDialog(category: CommunityChannelCategory) {
        setEditingCategory(category);
        setName(category.name);
        setPosition(String(category.position));
        setIsDialogOpen(true);
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const normalizedName = name.trim();
        const parsedPosition = Number(position);

        if (!normalizedName || normalizedName.length > 100) return;

        if (
            !Number.isInteger(parsedPosition) ||
            parsedPosition < 0 ||
            parsedPosition > 2147483647
        ) {
            return;
        }

        const payload = {
            name: normalizedName,
            position: parsedPosition,
        };

        if (editingCategory) {
            updateMutation.mutate({
                categoryId: editingCategory.id,
                payload,
            });
        } else {
            createMutation.mutate(payload);
        }
    }

    function handleDelete(category: CommunityChannelCategory) {
        const confirmed = window.confirm(
            `Hapus kategori "${category.name}"? Channel di dalam kategori ini tidak akan dihapus, tetapi akan menjadi tidak berkategori.`,
        );

        if (confirmed) {
            deleteMutation.mutate(category.id);
        }
    }

    const mutationError =
        createMutation.error ??
        updateMutation.error ??
        deleteMutation.error;

    const isSaving =
        createMutation.isPending || updateMutation.isPending;

    if (!communityId) {
        return (
            <div className="p-6 text-sm text-red-400">
                Community ID tidak ditemukan.
            </div>
        );
    }

    return (
        <div className="h-full overflow-y-auto bg-[#18191c] p-6 text-[#dbdee1]">
            <div className="mx-auto max-w-4xl space-y-6">
                <header className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">
                            Channel Categories
                        </h1>
                        <p className="mt-2 text-sm text-[#949ba4]">
                            Kelola kategori untuk mengelompokkan channel
                            dalam community.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateDialog}
                        className="rounded-md bg-[#5865f2] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4752c4]"
                    >
                        + Buat Kategori
                    </button>
                </header>

                {isLoading && (
                    <div className="rounded-lg border border-[#34363c] p-6 text-sm text-[#949ba4]">
                        Memuat kategori...
                    </div>
                )}

                {isError && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-5">
                        <p className="text-sm text-red-400">
                            {getErrorMessage(error)}
                        </p>
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="mt-3 text-sm font-medium text-[#a5adff] hover:underline"
                        >
                            Coba lagi
                        </button>
                    </div>
                )}

                {!isLoading && !isError && categories.length === 0 && (
                    <div className="rounded-lg border border-dashed border-[#41434b] px-6 py-12 text-center">
                        <h2 className="font-semibold">
                            Belum ada kategori
                        </h2>
                        <p className="mt-2 text-sm text-[#949ba4]">
                            Buat kategori untuk mulai mengelompokkan
                            channel community.
                        </p>
                        <button
                            type="button"
                            onClick={openCreateDialog}
                            className="mt-4 rounded-md bg-[#5865f2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4752c4]"
                        >
                            Buat Kategori Pertama
                        </button>
                    </div>
                )}

                {!isLoading && !isError && categories.length > 0 && (
                    <div className="overflow-hidden rounded-lg border border-[#34363c]">
                        <div className="grid grid-cols-[1fr_100px_140px] gap-4 border-b border-[#34363c] bg-[#202127] px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#949ba4]">
                            <span>Nama Kategori</span>
                            <span>Posisi</span>
                            <span className="text-right">Aksi</span>
                        </div>

                        {categories.map((category) => (
                            <div
                                key={category.id}
                                className="grid grid-cols-[1fr_100px_140px] items-center gap-4 border-b border-[#34363c] px-5 py-4 last:border-b-0"
                            >
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium">
                                        {category.name}
                                    </p>
                                    <p className="mt-1 text-xs text-[#949ba4]">
                                        ID: {category.id}
                                    </p>
                                </div>

                                <span className="text-sm tabular-nums text-[#b5bac1]">
                                    {category.position}
                                </span>

                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => openEditDialog(category)}
                                        className="rounded-md px-3 py-1.5 text-xs font-medium text-[#b5bac1] hover:bg-[#34363c] hover:text-white"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        disabled={deleteMutation.isPending}
                                        onClick={() => handleDelete(category)}
                                        className="rounded-md px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {mutationError && (
                    <div className="rounded-md border border-red-500/30 bg-red-500/5 p-3 text-sm text-red-400">
                        {getErrorMessage(mutationError)}
                    </div>
                )}
            </div>

            {isDialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="category-dialog-title"
                        className="w-full max-w-md rounded-lg border border-[#34363c] bg-[#232428] p-6 shadow-xl"
                    >
                        <h2
                            id="category-dialog-title"
                            className="text-lg font-semibold"
                        >
                            {editingCategory
                                ? 'Edit Kategori'
                                : 'Buat Kategori'}
                        </h2>

                        <p className="mt-1 text-sm text-[#949ba4]">
                            Atur nama dan urutan kategori channel.
                        </p>

                        <form
                            onSubmit={handleSubmit}
                            className="mt-5 space-y-4"
                        >
                            <div>
                                <label
                                    htmlFor="category-name"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Nama Kategori
                                </label>
                                <input
                                    id="category-name"
                                    autoFocus
                                    required
                                    minLength={1}
                                    maxLength={100}
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    placeholder="Contoh: GENERAL"
                                    className="w-full rounded-md border border-[#41434b] bg-[#18191c] px-3 py-2 text-sm outline-none focus:border-[#5865f2]"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="category-position"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Posisi
                                </label>
                                <input
                                    id="category-position"
                                    type="number"
                                    required
                                    min={0}
                                    max={2147483647}
                                    step={1}
                                    value={position}
                                    onChange={(event) =>
                                        setPosition(event.target.value)
                                    }
                                    className="w-full rounded-md border border-[#41434b] bg-[#18191c] px-3 py-2 text-sm outline-none focus:border-[#5865f2]"
                                />
                                <p className="mt-1 text-xs text-[#949ba4]">
                                    Angka lebih kecil akan ditampilkan lebih
                                    dahulu.
                                </p>
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={closeDialog}
                                    disabled={isSaving}
                                    className="rounded-md px-4 py-2 text-sm text-[#b5bac1] hover:bg-[#34363c]"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        isSaving ||
                                        !name.trim() ||
                                        !Number.isInteger(Number(position)) ||
                                        Number(position) < 0
                                    }
                                    className="rounded-md bg-[#5865f2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isSaving
                                        ? 'Menyimpan...'
                                        : editingCategory
                                          ? 'Simpan Perubahan'
                                          : 'Buat Kategori'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
