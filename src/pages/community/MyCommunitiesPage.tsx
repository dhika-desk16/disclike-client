import { useState } from 'react';
import { Link } from 'react-router';

import { useMeCommunities } from '@/features/community/useMeCommunities';
import CreateCommunityModal from './CreateCommunityModal';

const buttonClass =
    'rounded-lg border border-[#27272b] px-3 py-1.5 text-center text-sm font-medium text-white transition hover:bg-[#19191c]';
const fieldClass =
    'rounded-lg border border-[#27272b] bg-[#050506] px-3 py-2 text-base text-white outline-none focus:border-[#6d6f78] sm:text-sm';

export default function MyCommunitiesPage() {
    const { data, isLoading, isError, refetch } = useMeCommunities();
    const [isCreating, setIsCreating] = useState(false);
    const [tab, setTab] = useState<'owned' | 'joined'>('owned');
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState<'newest' | 'name'>('newest');
    const [visibility, setVisibility] = useState<'all' | 'public' | 'private'>('all');
    const [copyStatus, setCopyStatus] = useState<{ id: string; ok: boolean } | null>(null);

    const all = data?.items ?? [];
    const owned = all.filter((community) => community.isOwner);
    const joined = all.filter((community) => !community.isOwner);
    const source = tab === 'owned' ? owned : joined;
    const keyword = search.trim().toLowerCase();

    const communities = source
        .filter(
            (community) =>
                community.name.toLowerCase().includes(keyword) &&
                (visibility === 'all' || community.visibility === visibility),
        )
        .sort((a, b) =>
            sort === 'name'
                ? a.name.localeCompare(b.name, 'id')
                : Date.parse(b.createdAt) - Date.parse(a.createdAt),
        );

    async function copyLink(id: string) {
        try {
            await navigator.clipboard.writeText(`${window.location.origin}/community/${id}`);
            setCopyStatus({ id, ok: true });
        } catch {
            setCopyStatus({ id, ok: false });
        }
    }

    return (
        <main className="min-w-0 flex-1 overflow-y-auto bg-[#0a0a0c] p-4 text-[#dbdee1] [scrollbar-width:thin] lg:p-8">
            <div className="mx-auto max-w-4xl space-y-5">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-2xl font-bold text-white">Komunitas Saya</h1>
                    <button
                        type="button"
                        onClick={() => setIsCreating(true)}
                        className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-white/85"
                    >
                        Buat komunitas
                    </button>
                </header>

                <div className="flex gap-6 border-b border-[#19191c]">
                    {(
                        [
                            ['owned', 'Saya kelola', owned.length],
                            ['joined', 'Saya ikuti', joined.length],
                        ] as const
                    ).map(([id, label, count]) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={tab === id}
                            onClick={() => setTab(id)}
                            className={`border-b-2 pb-3 text-sm font-semibold ${tab === id ? 'border-white text-white' : 'border-transparent text-[#949ba4] hover:text-white'}`}
                        >
                            {label} ({count})
                        </button>
                    ))}
                </div>

                <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                    <input
                        type="search"
                        aria-label="Cari komunitas"
                        placeholder="Cari nama komunitas"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        className={fieldClass}
                    />
                    <select
                        aria-label="Visibilitas"
                        value={visibility}
                        onChange={(event) => setVisibility(event.target.value as typeof visibility)}
                        className={fieldClass}
                    >
                        <option value="all">Semua visibilitas</option>
                        <option value="public">Publik</option>
                        <option value="private">Privat</option>
                    </select>
                    <select
                        aria-label="Urutkan"
                        value={sort}
                        onChange={(event) => setSort(event.target.value as typeof sort)}
                        className={fieldClass}
                    >
                        <option value="newest">Terbaru dibuat</option>
                        <option value="name">Nama A–Z</option>
                    </select>
                </div>

                {isLoading && <p className="text-sm text-[#949ba4]">Memuat komunitas...</p>}

                {isError && (
                    <div role="alert" className="space-y-3">
                        <p className="text-sm text-[#ff7a7d]">Gagal memuat komunitas.</p>
                        <button type="button" onClick={() => void refetch()} className={buttonClass}>
                            Coba lagi
                        </button>
                    </div>
                )}

                {!isLoading && !isError && communities.length === 0 && (
                    <p className="py-12 text-center text-sm text-[#949ba4]">
                        {source.length > 0
                            ? 'Tidak ada komunitas yang cocok.'
                            : tab === 'owned'
                              ? 'Anda belum memiliki komunitas.'
                              : 'Anda belum mengikuti komunitas lain.'}
                    </p>
                )}

                {!isLoading && !isError && (
                    <ul className="divide-y divide-[#19191c]">
                        {communities.map((community) => {
                            const missing = [
                                !community.iconUrl && 'ikon',
                                !community.description && 'deskripsi',
                            ].filter(Boolean);

                            return (
                                <li key={community.id} className="flex flex-wrap items-center gap-4 py-4">
                                    <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#19191c] font-bold text-white">
                                        {community.iconUrl ? (
                                            <img src={community.iconUrl} alt="" className="size-full object-cover" />
                                        ) : (
                                            community.name.charAt(0).toUpperCase()
                                        )}
                                    </span>

                                    <div className="min-w-0 flex-1 basis-48">
                                        <h2 className="truncate font-semibold text-white">{community.name}</h2>
                                        <p className="text-xs text-[#80848e]">
                                            {community.visibility === 'public' ? 'Publik' : 'Privat'}, sejak{' '}
                                            {new Date(community.createdAt).toLocaleDateString('id-ID')}
                                        </p>
                                        {community.isOwner && missing.length > 0 && (
                                            <Link
                                                to={`/community/${community.id}/settings`}
                                                className="text-xs text-[#e0b34d] hover:underline"
                                            >
                                                Lengkapi {missing.join(' dan ')}
                                            </Link>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <Link to={`/community/${community.id}`} className={buttonClass}>
                                            Buka
                                        </Link>
                                        <button type="button" onClick={() => void copyLink(community.id)} className={buttonClass}>
                                            <span aria-live="polite">
                                                {copyStatus?.id === community.id
                                                    ? copyStatus.ok ? 'Tersalin' : 'Gagal menyalin'
                                                    : 'Salin tautan'}
                                            </span>
                                        </button>
                                        {community.isOwner && (
                                            <Link to={`/community/${community.id}/settings`} className={buttonClass}>
                                                Kelola
                                            </Link>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>

            {isCreating && <CreateCommunityModal onClose={() => setIsCreating(false)} />}
        </main>
    );
}