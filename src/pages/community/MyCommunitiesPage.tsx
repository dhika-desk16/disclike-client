
import { Link } from 'react-router';

import { useMeCommunities } from '@/features/community/useMeCommunities';

function CommunityCard({
    community,
}: {
    community: {
        id: string;
        name: string;
        description: string | null;
        iconUrl: string | null;
        visibility: 'public' | 'private';
        createdAt: string;
    };
}) {
    return (
        <article className="flex flex-col overflow-hidden rounded-lg bg-[#2b2d31]">
            <div className="h-2 bg-[#5865f2]" />

            <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#5865f2] text-lg font-bold text-white">
                        {community.iconUrl ? (
                            <img
                                src={community.iconUrl}
                                alt={community.name}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            community.name.charAt(0).toUpperCase()
                        )}
                    </div>

                    <div className="min-w-0 flex-1">
                        <h2 className="truncate font-semibold text-white">
                            {community.name}
                        </h2>

                        <span className="text-xs text-[#949ba4]">
                            {community.visibility === 'public'
                                ? 'Publik'
                                : 'Privat'}
                        </span>
                    </div>
                </div>

                <p className="mt-4 min-h-10 text-sm leading-5 text-[#b5bac1]">
                    {community.description || 'Tidak ada deskripsi.'}
                </p>

                <p className="mt-3 text-xs text-[#80848e]">
                    Dibuat{' '}
                    {new Date(community.createdAt).toLocaleDateString('id-ID')}
                </p>

                <div className="mt-4 flex gap-2 border-t border-[#3f4147] pt-3">
                    <Link
                        to={`/community/${community.id}`}
                        className="flex-1 rounded bg-[#4e5058] px-3 py-2 text-center text-xs font-semibold text-white hover:bg-[#6d6f78]"
                    >
                        Buka
                    </Link>

                    <Link
                        to={`/community/${community.id}/settings`}
                        className="flex-1 rounded bg-[#5865f2] px-3 py-2 text-center text-xs font-semibold text-white hover:bg-[#4752c4]"
                    >
                        Kelola
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default function MyCommunitiesPage() {
    const {
        data,
        isLoading,
        isError,
        refetch,
    } = useMeCommunities();

    const communities = (data?.items ?? []).filter(
        (community) => community.isOwner,
    );

    return (
        <main className="min-w-0 flex-1 overflow-y-auto bg-[#18191c] p-4 text-[#dbdee1] [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin] lg:p-6">
            <div className="mx-auto max-w-5xl space-y-6">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Komunitas Saya
                        </h1>
                        <p className="mt-1 text-sm text-[#949ba4]">
                            Kelola komunitas yang Anda miliki.
                        </p>
                    </div>

                    <Link
                        to="/community/discover"
                        className="rounded bg-[#5865f2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4752c4]"
                    >
                        + Buat Komunitas
                    </Link>
                </header>

                {isLoading && (
                    <div className="rounded-lg bg-[#2b2d31] p-8 text-center text-sm text-[#949ba4]">
                        Memuat komunitas...
                    </div>
                )}

                {isError && (
                    <div className="rounded-lg bg-[#2b2d31] p-6 text-center">
                        <p className="text-sm text-[#f23f43]">
                            Gagal memuat komunitas.
                        </p>

                        <button
                            type="button"
                            onClick={() => void refetch()}
                            className="mt-3 rounded bg-[#4e5058] px-4 py-2 text-xs text-white hover:bg-[#6d6f78]"
                        >
                            Coba lagi
                        </button>
                    </div>
                )}

                {!isLoading && !isError && communities.length === 0 && (
                    <div className="rounded-lg border border-dashed border-[#4e5058] bg-[#2b2d31] p-10 text-center">
                        <h2 className="font-semibold text-white">
                            Anda belum memiliki komunitas
                        </h2>

                        <p className="mt-2 text-sm text-[#949ba4]">
                            Komunitas yang Anda buat akan ditampilkan di sini.
                        </p>

                        <Link
                            to="/community/discover"
                            className="mt-4 inline-block rounded bg-[#5865f2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4752c4]"
                        >
                            Buat komunitas pertama
                        </Link>
                    </div>
                )}

                {!isLoading && !isError && communities.length > 0 && (
                    <>
                        <div className="flex items-center justify-between">
                            <h2 className="text-xs font-bold uppercase tracking-wide text-[#b5bac1]">
                                Komunitas yang dikelola
                            </h2>

                            <span className="text-xs text-[#949ba4]">
                                {communities.length} komunitas
                            </span>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {communities.map((community) => (
                                <CommunityCard
                                    key={community.id}
                                    community={community}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </main>
    );
}
