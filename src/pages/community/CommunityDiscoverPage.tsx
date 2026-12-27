import { useMemo, useState } from 'react';
import { Link } from 'react-router';

import fallback from '@/assets/pictures/bg/background1.jpg';
import fallback2 from '@/assets/pictures/bg/background2.jpg';

import { useJoinCommunity } from '@/features/community/useMeCommunity';
import { useMeCommunities } from '@/features/community/useMeCommunities';
import { usePublicCommunities } from '@/features/community/usePublicCommunities';
import CreateCommunityModal from './CreateCommunityModal';
import { CommunityIconImage } from '@/features/community/CommunityIconImage';

const buttonClass =
    'shrink-0 rounded-lg border border-[#27272b] px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-[#151518] disabled:cursor-not-allowed disabled:opacity-50';

const tabs = [
    { id: 'all', label: 'Semua' },
    { id: 'joined', label: 'Sudah bergabung' },
    { id: 'new', label: 'Belum bergabung' },
] as const;
const bannerPositions = ['object-left', 'object-center', 'object-bottom', 'object-left-bottom'];

export default function CommunityDiscoverPage() {
    const [search, setSearch] = useState('');
    const [tab, setTab] = useState<(typeof tabs)[number]['id']>('all');
    const [isCreating, setIsCreating] = useState(false);

    const joinMutation = useJoinCommunity();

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

    const joinedIds = useMemo(
        () => new Set((joinedData?.items ?? []).map((community) => community.id)),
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

    const visibleCommunities = communities.filter(
        (community) => tab === 'all' || joinedIds.has(community.id) === (tab === 'joined'),
    );

    const isLoading = isPublicLoading || isJoinedLoading;
    const isError = isPublicError || isJoinedError;

    return (
        <main className="min-w-0 flex-1 overflow-y-auto bg-[#0a0a0c] text-[#dbdee1] [scrollbar-width:thin]">
            <div className="sticky top-0 z-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[#19191c] bg-[#0a0a0c] px-4 lg:px-6">
                <Link to="/" className="py-3 text-sm font-semibold text-white">
                    Beranda
                </Link>

                <nav aria-label="Filter komunitas" className="flex gap-5 overflow-x-auto">
                    {tabs.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            aria-pressed={tab === item.id}
                            onClick={() => setTab(item.id)}
                            className={`whitespace-nowrap border-b-2 py-3 text-sm font-semibold ${tab === item.id ? 'border-white text-white' : 'border-transparent text-[#949ba4] hover:text-white'}`}
                        >
                            {item.label}
                        </button>
                    ))}
                </nav>

                <input
                    type="search"
                    aria-label="Cari komunitas"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Cari komunitas"
                    className="mb-2 w-full rounded-lg border border-[#27272b] bg-[#050506] px-3 py-1.5 text-base text-white outline-none focus:border-[#55555c] sm:mb-0 sm:ml-auto sm:w-60 sm:text-sm"
                />
            </div>

            <header className="relative isolate overflow-hidden px-6 py-12 lg:px-16 lg:py-20">
                <img src={fallback} alt="" className="absolute inset-0 -z-10 size-full object-cover object-left brightness-75" />
                <h1 className="max-w-2xl text-3xl font-black uppercase leading-none tracking-tight text-white sm:text-5xl">
                    Temukan komunitasmu di Disclike
                </h1>
                <p className="mt-4 text-white/75">
                    Dari game, musik, sampai belajar, selalu ada tempat untukmu.
                </p>
                <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setIsCreating(true)}
                    className="mt-6 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-white/85"
                >
                    Buat komunitas
                </button>
            </header>

            <div className="mx-auto max-w-7xl space-y-5 p-4 lg:p-8">
                <h2 className="text-xl font-bold text-white">Komunitas publik</h2>

                {isLoading && <p className="text-sm text-[#949ba4]">Memuat komunitas...</p>}

                {isError && (
                    <div role="alert" className="space-y-3">
                        <p className="text-sm text-[#ff7a7d]">Gagal memuat data komunitas.</p>
                        <button
                            type="button"
                            onClick={() => {
                                refetchPublic();
                                refetchJoined();
                            }}
                            className={buttonClass}
                        >
                            Coba lagi
                        </button>
                    </div>
                )}

                {joinMutation.isError && (
                    <p role="alert" className="text-sm text-[#ff7a7d]">
                        Gagal bergabung dengan komunitas. Silakan coba lagi.
                    </p>
                )}

                {!isLoading && !isError && visibleCommunities.length === 0 && (
                    <p className="text-sm text-[#949ba4]">
                        {search ? 'Komunitas tidak ditemukan.' : 'Belum ada komunitas di sini.'}
                    </p>
                )}

                {!isLoading && !isError && visibleCommunities.length > 0 && (
                    <ul className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-4">
                        {visibleCommunities.map((community, index) => {
                            const isJoined = joinedIds.has(community.id);
                            const isJoining =
                                joinMutation.isPending && joinMutation.variables === community.id;

                            return (
                                <li
                                    key={community.id}
                                    className="flex flex-col overflow-hidden rounded-xl border border-[#1c1c20] bg-[#111114] transition hover:-translate-y-1 hover:border-[#34343a]"
                                >
                                    <div className="h-36 overflow-hidden">
                                        <CommunityIconImage
                                            communityId={community.id}
                                            hasIcon={Boolean(community.iconUrl)}
                                            className="block size-full"
                                            imageClassName={`size-full object-cover ${community.iconUrl
                                                ? 'scale-125 blur-xl'
                                                : bannerPositions[index % bannerPositions.length]
                                                }`}
                                            fallback={
                                                <img
                                                    src={fallback2}
                                                    alt=""
                                                    className={`size-full object-cover ${bannerPositions[index % bannerPositions.length]}`}
                                                />
                                            }
                                        />
                                    </div>

                                    <div className="relative flex flex-1 flex-col px-4 pb-4">
                                        <CommunityIconImage
                                            communityId={community.id}
                                            hasIcon={Boolean(community.iconUrl)}
                                            className="-mt-7 flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-[#111114] bg-[#1c1c20] text-xl font-bold text-white"
                                            fallback={community.name.charAt(0).toUpperCase()}
                                        />

                                        <h3 className="mt-3 truncate font-bold text-white">{community.name}</h3>
                                        <p className="mt-1 line-clamp-3 flex-1 text-sm text-[#b5bac1]">
                                            {community.description || 'Tidak ada deskripsi komunitas.'}
                                        </p>

                                        <div className="mt-5 flex items-center justify-between gap-2">
                                            <span className="text-xs text-[#80848e]">
                                                Sejak {new Date(community.createdAt).toLocaleDateString('id-ID')}
                                            </span>

                                            {isJoined ? (
                                                <Link to={`/community/${community.id}`} className={buttonClass}>
                                                    Buka
                                                </Link>
                                            ) : (
                                                <button
                                                    type="button"
                                                    disabled={joinMutation.isPending}
                                                    onClick={() => joinMutation.mutate(community.id)}
                                                    className={buttonClass}
                                                >
                                                    {isJoining ? 'Bergabung...' : 'Gabung'}
                                                </button>
                                            )}
                                        </div>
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