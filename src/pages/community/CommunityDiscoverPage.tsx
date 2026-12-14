import { useMemo, useState } from 'react';
import { Link } from 'react-router';

import { useMeCommunities } from '@/features/community/useMeCommunities';
import { usePublicCommunities } from '@/features/community/usePublicCommunities';
import { useJoinCommunity } from '@/features/community/useMeCommunity';
import { useCreateCommunity } from '@/features/community/useCreateCommunity';

const BANNER_COLORS = ['#5865f2', '#3ba55d', '#faa61a', '#ed4245', '#eb459e', '#00a8fc'];

const bannerColor = (id: string) => {
    let sum = 0;
    for (let i = 0; i < id.length; i += 1) sum += id.charCodeAt(i);
    return BANNER_COLORS[sum % BANNER_COLORS.length];
};

function SearchIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
        >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
        </svg>
    );
}

export default function CommunityDiscoverPage() {
    const [search, setSearch] = useState('');
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [visibility, setVisibility] = useState<'public' | 'private'>('public');

    const createMutation = useCreateCommunity();

    const handleCreateCommunity = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const normalizedName = name.trim();

        if (!normalizedName) return;

        createMutation.mutate(
            {
                name: normalizedName,
                description: description.trim() || undefined,
                visibility,
            },
            {
                onSuccess: () => {
                    setName('');
                    setDescription('');
                    setVisibility('public');
                    setShowCreateForm(false);
                },
            },
        );
    };

    const {
        data: publicData,
        isLoading: isPublicLoading,
        isError: isPublicError,
        refetch: refetchPublic,
    } = usePublicCommunities();

    const {
        data: joinedData,
        isLoading: isJoinedLoading,
        isError: isJoinedError,
        refetch: refetchJoined,
    } = useMeCommunities();

    const joinMutation = useJoinCommunity();

    const joinedIds = useMemo(
        () => new Set(
            (joinedData?.items ?? []).map((community) => community.id),
        ),
        [joinedData],
    );

    const communities = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return (publicData?.items ?? []).filter((community) =>
            `${community.name} ${community.description ?? ''}`
                .toLowerCase()
                .includes(keyword),
        );
    }, [publicData, search]);

    const isLoading = isPublicLoading || isJoinedLoading;
    const isError = isPublicError || isJoinedError;

    return (
        <main className="min-w-0 flex-1 overflow-y-auto bg-[#313338] text-[#dbdee1] [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
            <div className="mx-auto max-w-5xl space-y-5 p-4 lg:p-6">

                <header className="overflow-hidden rounded-lg bg-[#5865f2] px-6 py-8">
                    <Link
                        to="/"
                        className="text-xs font-medium text-white/80 hover:text-white hover:underline"
                    >
                        ← Kembali ke Dashboard
                    </Link>

                    <h1 className="mt-2 text-3xl font-extrabold text-white">
                        Jelajahi Komunitas
                    </h1>

                    <p className="mt-1 max-w-xl text-sm text-white/85">
                        Temukan komunitas publik dan bergabung dengan
                        orang-orang yang memiliki minat serupa.
                    </p>

                    <div className="relative mt-5 max-w-xl">
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari nama atau deskripsi komunitas..."
                            className="h-11 w-full rounded-md bg-[#1e1f22] pl-4 pr-10 text-[15px] text-[#dbdee1] outline-none placeholder:text-[#949ba4] [&::-webkit-search-cancel-button]:hidden"
                        />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#949ba4]">
                            <SearchIcon />
                        </span>
                    </div>
                </header>

                <section className="rounded-lg bg-[#2b2d31] p-4">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-sm font-semibold text-white">
                                Buat Komunitas
                            </h2>
                            <p className="mt-1 text-xs text-[#949ba4]">
                                Buat ruang komunitas baru dan undang anggota.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowCreateForm((previous) => !previous)}
                            className="shrink-0 rounded bg-[#5865f2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4752c4]"
                        >
                            {showCreateForm ? 'Tutup' : '+ Buat'}
                        </button>
                    </div>

                    {showCreateForm && (
                        <form onSubmit={handleCreateCommunity} className="mt-4 space-y-4">
                            <div>
                                <label htmlFor="community-name" className="mb-1 block text-xs font-medium text-[#b5bac1]">
                                    Nama komunitas
                                </label>
                                <input
                                    id="community-name"
                                    type="text"
                                    required
                                    maxLength={100}
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    placeholder="Contoh: Developer Indonesia"
                                    className="h-10 w-full rounded bg-[#1e1f22] px-3 text-sm text-white outline-none focus:ring-2 focus:ring-[#5865f2]"
                                />
                            </div>

                            <div>
                                <label htmlFor="community-description" className="mb-1 block text-xs font-medium text-[#b5bac1]">
                                    Deskripsi
                                </label>
                                <textarea
                                    id="community-description"
                                    rows={3}
                                    maxLength={500}
                                    value={description}
                                    onChange={(event) => setDescription(event.target.value)}
                                    placeholder="Jelaskan tujuan komunitas..."
                                    className="w-full resize-y rounded bg-[#1e1f22] px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-[#5865f2]"
                                />
                            </div>

                            <div>
                                <label htmlFor="community-visibility" className="mb-1 block text-xs font-medium text-[#b5bac1]">
                                    Visibilitas
                                </label>
                                <select
                                    id="community-visibility"
                                    value={visibility}
                                    onChange={(event) => setVisibility(event.target.value as 'public' | 'private')}
                                    className="h-10 w-full rounded bg-[#1e1f22] px-3 text-sm text-white outline-none focus:ring-2 focus:ring-[#5865f2]"
                                >
                                    <option value="public">Publik</option>
                                    <option value="private">Privat</option>
                                </select>
                            </div>

                            {createMutation.isError && (
                                <p role="alert" className="text-sm text-[#f23f43]">
                                    Gagal membuat komunitas. Silakan periksa data dan coba lagi.
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={createMutation.isPending || !name.trim()}
                                className="rounded bg-[#248046] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1a6334] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {createMutation.isPending ? 'Membuat...' : 'Buat Komunitas'}
                            </button>
                        </form>
                    )}
                </section>

                {isLoading && (
                    <div className="rounded-lg bg-[#2b2d31] p-8 text-center">
                        <p className="text-sm text-[#949ba4]">
                            Memuat komunitas...
                        </p>
                    </div>
                )}

                {isError && (
                    <div className="space-y-3 rounded-lg bg-[#2b2d31] p-6 text-center">
                        <p className="text-sm text-[#f23f43]">
                            Gagal memuat data komunitas.
                        </p>

                        <button
                            type="button"
                            onClick={() => {
                                refetchPublic();
                                refetchJoined();
                            }}
                            className="rounded bg-[#4e5058] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#6d6f78]"
                        >
                            Coba lagi
                        </button>
                    </div>
                )}

                {!isLoading && !isError && communities.length === 0 && (
                    <div className="rounded-lg border border-dashed border-[#4e5058] bg-[#2b2d31] p-8 text-center">
                        <p className="text-sm font-medium text-white">
                            {search
                                ? 'Komunitas tidak ditemukan.'
                                : 'Belum ada komunitas publik.'}
                        </p>

                        <p className="mt-1 text-xs text-[#949ba4]">
                            {search
                                ? 'Coba gunakan kata kunci lain.'
                                : 'Komunitas publik akan muncul di sini.'}
                        </p>
                    </div>
                )}

                {!isLoading && !isError && communities.length > 0 && (
                    <>
                        <div className="flex items-center justify-between">
                            <h2 className="text-xs font-bold uppercase tracking-wide text-[#b5bac1]">
                                Komunitas Publik
                            </h2>

                            <span className="text-xs text-[#949ba4]">
                                {communities.length} komunitas
                            </span>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {communities.map((community) => {
                                const isJoined = joinedIds.has(community.id);
                                const isJoining =
                                    joinMutation.isPending &&
                                    joinMutation.variables === community.id;

                                return (
                                    <article
                                        key={community.id}
                                        className="group flex min-w-0 flex-col overflow-hidden rounded-lg bg-[#2b2d31] transition hover:-translate-y-0.5 hover:shadow-xl"
                                    >
                                        <div
                                            className="h-20 shrink-0"
                                            style={{
                                                backgroundColor: bannerColor(community.id),
                                            }}
                                        />

                                        <div className="flex flex-1 flex-col px-4 pb-4">
                                            <div className="-mt-8 flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-[#2b2d31] bg-[#313338] text-xl font-semibold text-white">
                                                {community.iconUrl ? (
                                                    <img
                                                        src={community.iconUrl}
                                                        alt={community.name}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    community.name
                                                        .charAt(0)
                                                        .toUpperCase()
                                                )}
                                            </div>

                                            <h3 className="mt-2 truncate text-[15px] font-semibold text-white">
                                                {community.name}
                                            </h3>

                                            <span className="mt-0.5 flex items-center gap-1.5 text-xs text-[#949ba4]">
                                                <span className="h-2 w-2 rounded-full bg-[#3ba55d]" />
                                                Komunitas publik
                                            </span>

                                            <p className="mt-3 min-h-10 text-sm leading-5 text-[#b5bac1]">
                                                {community.description ||
                                                    'Tidak ada deskripsi komunitas.'}
                                            </p>

                                            <p className="mt-2 text-[11px] text-[#80848e]">
                                                Dibuat{' '}
                                                {new Date(
                                                    community.createdAt,
                                                ).toLocaleDateString('id-ID')}
                                            </p>

                                            <div className="mt-4 border-t border-[#3f4147] pt-3">
                                                {isJoined ? (
                                                    <Link
                                                        to={`/community/${community.id}`}
                                                        className="block rounded bg-[#4e5058] px-3 py-2 text-center text-xs font-medium text-white transition hover:bg-[#6d6f78]"
                                                    >
                                                        Buka komunitas
                                                    </Link>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            isJoinedLoading ||
                                                            isJoinedError ||
                                                            joinMutation.isPending
                                                        }
                                                        onClick={() =>
                                                            joinMutation.mutate(
                                                                community.id,
                                                            )
                                                        }
                                                        className="w-full rounded bg-[#248046] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#1a6334] disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        {isJoining
                                                            ? 'Bergabung...'
                                                            : 'Gabung'}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </>
                )}

                {joinMutation.isError && (
                    <div className="rounded-lg border border-[#f23f43]/40 bg-[#f23f43]/10 p-3">
                        <p className="text-sm text-[#f23f43]">
                            Gagal bergabung dengan komunitas.
                            Silakan coba lagi.
                        </p>
                    </div>
                )}

            </div>
        </main>
    );
}