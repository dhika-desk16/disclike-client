import { Link, NavLink, Outlet, useParams } from 'react-router';

import { useCommunity } from '@/features/community/useCommunity';
import { useCommunityChannels } from '@/features/community/useCommunityChannels';
import { useCommunityChannelCategories } from '@/features/community/useCommunityChannelCategories';
import { VoiceStatusBar } from '@/features/voice/VoiceStatusBar';

const navClass = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center gap-1.5 rounded px-2 py-[6px] text-[15px] font-medium transition ${isActive
        ? 'bg-[#404249] text-white'
        : 'text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]'
    }`;

/* ---------- ikon kecil ---------- */
function HashIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 shrink-0 text-[#80848e]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
        >
            <path d="M5 9h15M4 15h15M10 3 8 21M16 3l-2 18" />
        </svg>
    );
}

function VoiceIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 shrink-0 text-[#80848e]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M11 5 6 9H3v6h3l5 4V5Z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
        </svg>
    );
}

function GearIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            className="h-[18px] w-[18px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
        </svg>
    );
}

export default function CommunityLayout() {
    const { communityId = '' } = useParams();

    const {
        data: community,
        isLoading: isCommunityLoading,
        isError: isCommunityError,
        refetch: refetchCommunity,
    } = useCommunity(communityId);

    const {
        data: channelData,
        isLoading: isChannelsLoading,
        isError: isChannelsError,
        refetch: refetchChannels,
    } = useCommunityChannels(communityId);

    const {
        data: categoryData,
        isLoading: isCategoriesLoading,
        isError: isCategoriesError,
        refetch: refetchCategories,
    } = useCommunityChannelCategories(communityId);

    const base = `/community/${communityId}`;

    const channels = [...(channelData?.channels ?? [])].sort(
        (a, b) => a.position - b.position,
    );

    const categories = [...(categoryData?.categories ?? [])].sort(
        (a, b) => a.position - b.position,
    );

    const groupedCategories = categories.map((category) => ({
        ...category,
        textChannels: channels.filter(
            (channel) =>
                channel.categoryId === category.id &&
                channel.type === 'text',
        ),
        voiceChannels: channels.filter(
            (channel) =>
                channel.categoryId === category.id &&
                channel.type === 'voice',
        ),
    }));

    const uncategorizedChannels = channels.filter(
        (channel) =>
            !categories.some(
                (category) => category.id === channel.categoryId,
            ),
    );

    const uncategorizedTextChannels = uncategorizedChannels.filter(
        (channel) => channel.type === 'text',
    );

    const uncategorizedVoiceChannels = uncategorizedChannels.filter(
        (channel) => channel.type === 'voice',
    );

    const isChannelsLoadingCombined =
        isChannelsLoading || isCategoriesLoading;

    const isChannelsErrorCombined =
        isChannelsError || isCategoriesError;

    if (isCommunityLoading) {
        return (
            <div className="flex min-w-0 flex-1 items-center justify-center bg-[#313338]">
                <p className="text-sm text-[#949ba4]">
                    Memuat komunitas...
                </p>
            </div>
        );
    }

    if (isCommunityError || !community) {
        return (
            <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-3 bg-[#313338]">
                <p className="text-sm text-[#f23f43]">
                    Gagal memuat komunitas.
                </p>

                <button
                    type="button"
                    onClick={() => refetchCommunity()}
                    className="rounded bg-[#4e5058] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#6d6f78]"
                >
                    Coba lagi
                </button>

                <Link
                    to="/"
                    className="text-sm text-[#00a8fc] hover:underline"
                >
                    Kembali ke Dashboard
                </Link>
            </div>
        );
    }

    return (
        <>
            <aside className="hidden w-52 shrink-0 flex-col bg-[#2b2d31] md:flex lg:w-60">
                <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#1f2023] px-3 shadow-sm">
                    <div className="flex min-w-0 items-center gap-2">
                        {community.iconUrl ? (
                            <img
                                src={community.iconUrl}
                                alt={community.name}
                                className="h-7 w-7 shrink-0 rounded-full object-cover"
                            />
                        ) : (
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#5865f2] text-xs font-semibold text-white">
                                {community.name.charAt(0).toUpperCase()}
                            </div>
                        )}

                        <span className="truncate text-[15px] font-semibold text-white">
                            {community.name}
                        </span>
                    </div>

                    <Link
                        to={`${base}/settings`}
                        title="Settings"
                        aria-label="Settings"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-[#b5bac1] transition hover:bg-[#35373c] hover:text-[#dbdee1]"
                    >
                        <GearIcon />
                    </Link>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto p-2 [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
                    {isChannelsLoadingCombined ? (
                        <p className="px-2 text-xs text-[#949ba4]">
                            Memuat channel...
                        </p>
                    ) : isChannelsErrorCombined ? (
                        <div className="space-y-2 px-2">
                            <p className="text-xs text-[#f23f43]">
                                Gagal memuat channel atau kategori.
                            </p>

                            <button
                                type="button"
                                onClick={() => {
                                    refetchChannels();
                                    refetchCategories();
                                }}
                                className="rounded bg-[#4e5058] px-3 py-1 text-xs font-medium text-white transition hover:bg-[#6d6f78]"
                            >
                                Coba lagi
                            </button>
                        </div>
                    ) : (
                        <>
                            {groupedCategories.map((category) => (
                                <section key={category.id}>
                                    <p className="truncate px-1 pb-1 text-xs font-semibold uppercase tracking-wide text-[#949ba4] hover:text-[#dbdee1]">
                                        {category.name}
                                    </p>

                                    <nav
                                        aria-label={category.name}
                                        className="space-y-0.5"
                                    >
                                        {category.textChannels.map(
                                            (channel) => (
                                                <NavLink
                                                    key={channel.id}
                                                    to={`${base}/channel/${channel.id}`}
                                                    className={navClass}
                                                >
                                                    <HashIcon />
                                                    <span className="truncate">
                                                        {channel.name}
                                                    </span>
                                                </NavLink>
                                            ),
                                        )}

                                        {category.voiceChannels.map(
                                            (channel) => (
                                                <NavLink
                                                    key={channel.id}
                                                    to={`${base}/voice/${channel.id}`}
                                                    className={navClass}
                                                >
                                                    <VoiceIcon />
                                                    <span className="truncate">
                                                        {channel.name}
                                                    </span>
                                                </NavLink>
                                            ),
                                        )}

                                        {category.textChannels.length === 0 &&
                                            category.voiceChannels.length ===
                                            0 && (
                                                <p className="px-2 py-1 text-xs text-[#80848e]">
                                                    Belum ada channel.
                                                </p>
                                            )}
                                    </nav>
                                </section>
                            ))}

                            {uncategorizedChannels.length > 0 && (
                                <section>
                                    <p className="px-1 pb-1 text-xs font-semibold uppercase tracking-wide text-[#949ba4] hover:text-[#dbdee1]">
                                        Uncategorized
                                    </p>

                                    <nav
                                        aria-label="Uncategorized channels"
                                        className="space-y-0.5"
                                    >
                                        {uncategorizedTextChannels.map(
                                            (channel) => (
                                                <NavLink
                                                    key={channel.id}
                                                    to={`${base}/channel/${channel.id}`}
                                                    className={navClass}
                                                >
                                                    <HashIcon />
                                                    <span className="truncate">
                                                        {channel.name}
                                                    </span>
                                                </NavLink>
                                            ),
                                        )}

                                        {uncategorizedVoiceChannels.map(
                                            (channel) => (
                                                <NavLink
                                                    key={channel.id}
                                                    to={`${base}/voice/${channel.id}`}
                                                    className={navClass}
                                                >
                                                    <VoiceIcon />
                                                    <span className="truncate">
                                                        {channel.name}
                                                    </span>
                                                </NavLink>
                                            ),
                                        )}
                                    </nav>
                                </section>
                            )}

                            {categories.length === 0 &&
                                channels.length === 0 && (
                                    <p className="px-2 text-xs text-[#80848e]">
                                        Belum ada kategori atau channel.
                                    </p>
                                )}
                        </>
                    )}
                </div>

                <VoiceStatusBar />
                
                <div className="flex h-[52px] shrink-0 items-center bg-[#232428] px-3 text-xs text-[#949ba4]">
                    User panel
                </div>
            </aside>

            <div className="min-w-0 flex-1 overflow-hidden bg-[#313338]">
                <Outlet />
            </div>
        </>
    );
}