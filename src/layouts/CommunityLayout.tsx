import { Link, NavLink, Outlet, useParams } from 'react-router';

import { useCommunity } from '@/features/community/useCommunity';
import { useCommunityChannels } from '@/features/community/useCommunityChannels';
import { useCommunityChannelCategories } from '@/features/community/useCommunityChannelCategories';
import { VoiceStatusBar } from '@/features/voice/VoiceStatusBar';
import { useState, type FormEvent } from 'react';
import type { CommunityChannelCategory } from '@/features/community/community.types';
import { useCreateCommunityChannelCategory } from '@/features/community/useCreateCommunityChannelCategory';
import { useUpdateCommunityChannelCategory } from '@/features/community/useUpdateCommunityChannelCategory';
import { useDeleteCommunityChannelCategory } from '@/features/community/useDeleteCommunityChannelCategory';
import { useNavDrawer } from './navDrawerContext';
import { UserPanel } from '@/features/user/UserPanel';
import { CommunityIconImage } from '@/features/community/CommunityIconImage';
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useUpdateCommunityChannel } from '@/features/community/useUpdateCommunityChannel';
import { SortableItem } from '@/features/community/SortableItem';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';

const navClass = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center gap-1.5 rounded px-2 py-[6px] text-[15px] font-medium transition ${isActive
        ? 'bg-[#404249] text-white'
        : 'text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]'
    }`;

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
    const { open: drawerOpen, close: closeDrawer } = useNavDrawer();

    const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
    const [editingCategory, setEditingCategory] =
        useState<CommunityChannelCategory | null>(null);

    const [categoryName, setCategoryName] = useState('');
    const [categoryPosition, setCategoryPosition] = useState('0');
    const [deletingCategory, setDeletingCategory] =
        useState<CommunityChannelCategory | null>(null);

    const createCategoryMutation =
        useCreateCommunityChannelCategory(communityId);

    const updateCategoryMutation =
        useUpdateCommunityChannelCategory(communityId);

    const deleteCategoryMutation =
        useDeleteCommunityChannelCategory(communityId);

    const isSavingCategory =
        createCategoryMutation.isPending ||
        updateCategoryMutation.isPending;

    function openCreateCategoryDialog() {
        setEditingCategory(null);
        setCategoryName('');
        setCategoryPosition(String(categories.length));
        createCategoryMutation.reset();
        updateCategoryMutation.reset();
        setCategoryDialogOpen(true);
    }

    function openEditCategoryDialog(
        category: CommunityChannelCategory,
    ) {
        setEditingCategory(category);
        setCategoryName(category.name);
        setCategoryPosition(String(category.position));
        createCategoryMutation.reset();
        updateCategoryMutation.reset();
        setCategoryDialogOpen(true);
    }

    async function handleCategorySubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        const name = categoryName.trim();
        const position = Number(categoryPosition);

        if (
            !name ||
            name.length > 100 ||
            !Number.isInteger(position) ||
            position < 0 ||
            position > 2147483647
        ) {
            return;
        }

        try {
            if (editingCategory) {
                await updateCategoryMutation.mutateAsync({
                    categoryId: editingCategory.id,
                    payload: { name, position },
                });
            } else {
                await createCategoryMutation.mutateAsync({
                    name,
                    position,
                });
            }

            setCategoryDialogOpen(false);
        } catch { /* empty */ }
    }

    async function handleDeleteCategory() {
        if (!deletingCategory) return;

        try {
            await deleteCategoryMutation.mutateAsync(
                deletingCategory.id,
            );

            setDeletingCategory(null);
        } catch { /* empty */ }
    }

    const updateChannelMutation = useUpdateCommunityChannel(communityId);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 5 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    async function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (!over || active.id === over.id) return;

        const activeId = String(active.id);
        const overId = String(over.id);

        // Urutan kategori.
        if (activeId.startsWith('category:') && overId.startsWith('category:')) {
            const activeCategoryId = activeId.replace('category:', '');
            const overCategoryId = overId.replace('category:', '');

            const oldIndex = categories.findIndex(
                (item) => item.id === activeCategoryId,
            );
            const newIndex = categories.findIndex(
                (item) => item.id === overCategoryId,
            );

            if (oldIndex < 0 || newIndex < 0) return;

            const reordered = arrayMove(categories, oldIndex, newIndex);

            try {
                await Promise.all(
                    reordered.map((category, position) =>
                        updateCategoryMutation.mutateAsync({
                            categoryId: category.id,
                            payload: { position },
                        }),
                    ),
                );
            } catch {
                await refetchCategories();
            }

            return;
        }

        // Urutan channel dalam kelompok kategori dan tipe yang sama.
        if (!activeId.startsWith('channel:') || !overId.startsWith('channel:')) {
            return;
        }

        const activeChannelId = activeId.replace('channel:', '');
        const overChannelId = overId.replace('channel:', '');

        const activeChannel = channels.find(
            (item) => item.id === activeChannelId,
        );
        const overChannel = channels.find(
            (item) => item.id === overChannelId,
        );

        if (
            !activeChannel ||
            !overChannel ||
            activeChannel.categoryId !== overChannel.categoryId ||
            activeChannel.type !== overChannel.type
        ) {
            return;
        }

        const group = channels.filter(
            (item) =>
                item.categoryId === activeChannel.categoryId &&
                item.type === activeChannel.type,
        );

        const oldIndex = group.findIndex((item) => item.id === activeChannelId);
        const newIndex = group.findIndex((item) => item.id === overChannelId);

        if (oldIndex < 0 || newIndex < 0) return;

        const reordered = arrayMove(group, oldIndex, newIndex);

        try {
            await Promise.all(
                reordered.map((channel, position) =>
                    updateChannelMutation.mutateAsync({
                        channelId: channel.id,
                        payload: { position },
                    }),
                ),
            );
        } catch {
            await refetchChannels();
        }
    }

    type CategoryMoveDirection = 'up' | 'down';

    const handleMoveCategory = async (
        categoryId: string,
        direction: CategoryMoveDirection,
    ) => {
        const currentIndex = categories.findIndex(
            (category) => category.id === categoryId,
        );

        if (currentIndex === -1) return;

        const targetIndex =
            direction === 'up' ? currentIndex - 1 : currentIndex + 1;

        if (targetIndex < 0 || targetIndex >= categories.length) return;

        const currentCategory = categories[currentIndex];
        const targetCategory = categories[targetIndex];

        try {
            await updateCategoryMutation.mutateAsync({
                categoryId: currentCategory.id,
                payload: {
                    position: targetCategory.position,
                },
            });

            await updateCategoryMutation.mutateAsync({
                categoryId: targetCategory.id,
                payload: {
                    position: currentCategory.position,
                },
            });
        } catch (error) {
            console.error('Gagal mengubah urutan kategori:', error);

            await refetchCategories();
        }
    };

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
            <div className="flex min-w-0 flex-1 items-center justify-center bg-[#18191c]">
                <p className="text-sm text-[#949ba4]">
                    Memuat komunitas...
                </p>
            </div>
        );
    }

    if (isCommunityError || !community) {
        return (
            <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-3 bg-[#18191c] p-4 text-center">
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
            <aside
                className={`fixed inset-y-0 left-[72px] z-40 flex w-60 shrink-0 flex-col bg-[#050506] border border-[#19191c] rounded-tl-xl transition-transform duration-200 md:static md:z-auto md:w-52 md:translate-x-0 lg:w-60 ${drawerOpen ? 'translate-x-0' : '-translate-x-[312px]'
                    }`}
            >
                <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#1f2023] px-3 shadow-sm">
                    <div className="flex min-w-0 items-center gap-2">
                        <CommunityIconImage
                            communityId={community.id}
                            hasIcon={Boolean(community.iconUrl)}
                            alt={community.name}
                            className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#5865f2] text-xs font-semibold text-white"
                            fallback={community.name.charAt(0).toUpperCase()}
                        />

                        <span className="truncate text-[15px] font-semibold text-white">
                            {community.name}
                        </span>
                    </div>

                    <Link
                        to={`${base}/settings`}
                        title="Settings"
                        aria-label="Settings"
                        onClick={closeDrawer}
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
                            <div className="flex items-center justify-between px-1">
                                <span className="text-xs font-semibold uppercase tracking-wide text-[#949ba4]">
                                    Kategori Channel
                                </span>

                                <button
                                    type="button"
                                    onClick={openCreateCategoryDialog}
                                    title="Tambah kategori"
                                    aria-label="Tambah kategori"
                                    className="flex h-6 w-6 items-center justify-center rounded text-[#949ba4] transition hover:bg-[#35373c] hover:text-white"
                                >
                                    +
                                </button>
                            </div>

                            <DndContext
                                sensors={sensors}
                                collisionDetection={closestCenter}
                                onDragEnd={handleDragEnd}
                            >
                                {/* Kategori */}
                                <SortableContext
                                    items={categories.map(
                                        (category) => `category:${category.id}`,
                                    )}
                                    strategy={verticalListSortingStrategy}
                                >
                                    {/* Kategori */}
                                    <div className="space-y-4">
                                        {groupedCategories.map((category, index) => (
                                            <section key={category.id}>
                                                {/* Header kategori */}
                                                <div className="group flex items-center justify-between gap-2 px-1 pb-1">
                                                    <p className="min-w-0 truncate text-xs font-semibold uppercase tracking-wide text-[#949ba4]">
                                                        {category.name}
                                                    </p>

                                                    <div className="flex shrink-0 items-center gap-1">
                                                        {/* Naikkan kategori */}
                                                        <button
                                                            type="button"
                                                            disabled={
                                                                index === 0 ||
                                                                updateCategoryMutation.isPending
                                                            }
                                                            onClick={() =>
                                                                handleMoveCategory(category.id, 'up')
                                                            }
                                                            title="Naikkan kategori"
                                                            aria-label={`Naikkan kategori ${category.name}`}
                                                            className="
                                                                rounded p-1 text-[#949ba4]
                                                                transition hover:bg-[#35373c]
                                                                hover:text-white
                                                                disabled:cursor-not-allowed
                                                                disabled:opacity-30
                                                            "
                                                        >
                                                            <ChevronUpIcon />
                                                        </button>

                                                        {/* Turunkan kategori */}
                                                        <button
                                                            type="button"
                                                            disabled={
                                                                index === groupedCategories.length - 1 ||
                                                                updateCategoryMutation.isPending
                                                            }
                                                            onClick={() =>
                                                                handleMoveCategory(category.id, 'down')
                                                            }
                                                            title="Turunkan kategori"
                                                            aria-label={`Turunkan kategori ${category.name}`}
                                                            className="
                            rounded p-1 text-[#949ba4]
                            transition hover:bg-[#35373c]
                            hover:text-white
                            disabled:cursor-not-allowed
                            disabled:opacity-30
                        "
                                                        >
                                                            <ChevronDownIcon />
                                                        </button>

                                                        {/* Edit */}
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditCategoryDialog(category)}
                                                            title="Edit kategori"
                                                            aria-label={`Edit kategori ${category.name}`}
                                                            className="rounded px-1 text-xs text-[#949ba4] hover:bg-[#35373c] hover:text-white"
                                                        >
                                                            Edit
                                                        </button>

                                                        {/* Hapus */}
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                deleteCategoryMutation.reset();
                                                                setDeletingCategory(category);
                                                            }}
                                                            title="Hapus kategori"
                                                            aria-label={`Hapus kategori ${category.name}`}
                                                            className="rounded px-1 text-xs text-[#ed4245] hover:bg-[#35373c]"
                                                        >
                                                            Hapus
                                                        </button>
                                                    </div>
                                                </div>

                                                <nav
                                                    aria-label={category.name}
                                                    className="space-y-0.5 border-b border-[#19191c]"
                                                >
                                                    {/* Channel teks */}
                                                    <SortableContext
                                                        items={category.textChannels.map(
                                                            (channel) => `channel:${channel.id}`,
                                                        )}
                                                        strategy={verticalListSortingStrategy}
                                                    >
                                                        {category.textChannels.map((channel) => (
                                                            <SortableItem
                                                                key={channel.id}
                                                                id={`channel:${channel.id}`}
                                                                label={`Geser channel ${channel.name}`}
                                                                className="group relative"
                                                            >
                                                                {(dragHandle) => (
                                                                    <>
                                                                        {dragHandle}

                                                                        <NavLink
                                                                            to={`${base}/channel/${channel.id}`}
                                                                            className={`${navClass} pl-6`}
                                                                            onClick={closeDrawer}
                                                                        >
                                                                            <HashIcon />
                                                                            <span className="truncate">
                                                                                {channel.name}
                                                                            </span>
                                                                        </NavLink>
                                                                    </>
                                                                )}
                                                            </SortableItem>
                                                        ))}
                                                    </SortableContext>

                                                    {/* Channel suara */}
                                                    <SortableContext
                                                        items={category.voiceChannels.map(
                                                            (channel) => `channel:${channel.id}`,
                                                        )}
                                                        strategy={verticalListSortingStrategy}
                                                    >
                                                        {category.voiceChannels.map((channel) => (
                                                            <SortableItem
                                                                key={channel.id}
                                                                id={`channel:${channel.id}`}
                                                                label={`Geser channel ${channel.name}`}
                                                                className="group relative"
                                                            >
                                                                {(dragHandle) => (
                                                                    <>
                                                                        {dragHandle}

                                                                        <NavLink
                                                                            to={`${base}/voice/${channel.id}`}
                                                                            className={`${navClass} pl-6`}
                                                                            onClick={closeDrawer}
                                                                        >
                                                                            <VoiceIcon />
                                                                            <span className="truncate">
                                                                                {channel.name}
                                                                            </span>
                                                                        </NavLink>
                                                                    </>
                                                                )}
                                                            </SortableItem>
                                                        ))}
                                                    </SortableContext>

                                                    {category.textChannels.length === 0 &&
                                                        category.voiceChannels.length === 0 && (
                                                            <p className="px-2 py-1 text-xs text-[#80848e]">
                                                                Belum ada channel.
                                                            </p>
                                                        )}
                                                </nav>
                                            </section>
                                        ))}
                                    </div>
                                </SortableContext>

                                {/* Uncategorized */}
                                {uncategorizedChannels.length > 0 && (
                                    <section>
                                        <p className="px-1 pb-1 text-xs font-semibold uppercase tracking-wide text-[#949ba4]">
                                            Uncategorized
                                        </p>

                                        <nav
                                            aria-label="Uncategorized channels"
                                            className="space-y-0.5"
                                        >
                                            <SortableContext
                                                items={uncategorizedTextChannels.map(
                                                    (channel) => `channel:${channel.id}`,
                                                )}
                                                strategy={verticalListSortingStrategy}
                                            >
                                                {uncategorizedTextChannels.map((channel) => (
                                                    <SortableItem
                                                        key={channel.id}
                                                        id={`channel:${channel.id}`}
                                                        label={`Geser channel ${channel.name}`}
                                                        className="group relative"
                                                    >
                                                        {(dragHandle) => (
                                                            <>
                                                                {dragHandle}

                                                                <NavLink
                                                                    to={`${base}/channel/${channel.id}`}
                                                                    className={`${navClass} pl-6`}
                                                                    onClick={closeDrawer}
                                                                >
                                                                    <HashIcon />
                                                                    <span className="truncate">
                                                                        {channel.name}
                                                                    </span>
                                                                </NavLink>
                                                            </>
                                                        )}
                                                    </SortableItem>
                                                ))}
                                            </SortableContext>

                                            <SortableContext
                                                items={uncategorizedVoiceChannels.map(
                                                    (channel) => `channel:${channel.id}`,
                                                )}
                                                strategy={verticalListSortingStrategy}
                                            >
                                                {uncategorizedVoiceChannels.map((channel) => (
                                                    <SortableItem
                                                        key={channel.id}
                                                        id={`channel:${channel.id}`}
                                                        label={`Geser channel ${channel.name}`}
                                                        className="group relative"
                                                    >
                                                        {(dragHandle) => (
                                                            <>
                                                                {dragHandle}

                                                                <NavLink
                                                                    to={`${base}/voice/${channel.id}`}
                                                                    className={`${navClass} pl-6`}
                                                                    onClick={closeDrawer}
                                                                >
                                                                    <VoiceIcon />
                                                                    <span className="truncate">
                                                                        {channel.name}
                                                                    </span>
                                                                </NavLink>
                                                            </>
                                                        )}
                                                    </SortableItem>
                                                ))}
                                            </SortableContext>
                                        </nav>
                                    </section>
                                )}
                            </DndContext>

                            {categories.length === 0 && channels.length === 0 && (
                                <p className="px-2 text-xs text-[#80848e]">
                                    Belum ada kategori atau channel.
                                </p>
                            )}
                        </>
                    )}
                </div>

                <VoiceStatusBar />

                <UserPanel onNavigate={closeDrawer} />
            </aside>


            {categoryDialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                    <form
                        onSubmit={handleCategorySubmit}
                        className="max-h-full w-full max-w-md space-y-4 overflow-y-auto rounded-lg border border-[#3f4147] bg-[#232428] p-4 shadow-xl sm:p-5"
                    >
                        <div>
                            <h2 className="text-lg font-semibold text-white">
                                {editingCategory
                                    ? 'Edit Kategori'
                                    : 'Buat Kategori'}
                            </h2>

                            <p className="mt-1 text-sm text-[#949ba4]">
                                Atur nama dan urutan kategori channel.
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="category-name"
                                className="text-sm font-medium text-[#dbdee1]"
                            >
                                Nama kategori
                            </label>

                            <input
                                id="category-name"
                                value={categoryName}
                                onChange={(event) =>
                                    setCategoryName(event.target.value)
                                }
                                maxLength={100}
                                required
                                autoFocus
                                placeholder="Contoh: GENERAL"
                                className="w-full rounded border border-[#3f4147] bg-[#18191c] px-3 py-2 text-base text-white outline-none focus:border-[#5865f2] sm:text-sm"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="category-position"
                                className="text-sm font-medium text-[#dbdee1]"
                            >
                                Posisi
                            </label>

                            <input
                                id="category-position"
                                type="number"
                                min={0}
                                max={2147483647}
                                step={1}
                                value={categoryPosition}
                                onChange={(event) =>
                                    setCategoryPosition(event.target.value)
                                }
                                required
                                className="w-full rounded border border-[#3f4147] bg-[#18191c] px-3 py-2 text-base text-white outline-none focus:border-[#5865f2] sm:text-sm"
                            />
                        </div>

                        {(createCategoryMutation.isError ||
                            updateCategoryMutation.isError) && (
                                <p className="text-sm text-[#ed4245]">
                                    {createCategoryMutation.error?.message ??
                                        updateCategoryMutation.error?.message ??
                                        'Gagal menyimpan kategori.'}
                                </p>
                            )}

                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                disabled={isSavingCategory}
                                onClick={() => setCategoryDialogOpen(false)}
                                className="rounded px-4 py-2 text-sm text-[#dbdee1] hover:bg-[#35373c] disabled:opacity-50"
                            >
                                Batal
                            </button>

                            <button
                                type="submit"
                                disabled={
                                    isSavingCategory ||
                                    !categoryName.trim() ||
                                    !Number.isInteger(Number(categoryPosition)) ||
                                    Number(categoryPosition) < 0
                                }
                                className="rounded bg-[#5865f2] px-4 py-2 text-sm font-medium text-white hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isSavingCategory
                                    ? 'Menyimpan...'
                                    : editingCategory
                                        ? 'Simpan perubahan'
                                        : 'Buat kategori'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {deletingCategory && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                    <div className="max-h-full w-full max-w-md space-y-4 overflow-y-auto rounded-lg border border-[#3f4147] bg-[#232428] p-4 shadow-xl sm:p-5">
                        <div>
                            <h2 className="text-lg font-semibold text-white">
                                Hapus kategori?
                            </h2>

                            <p className="mt-2 text-sm text-[#b5bac1]">
                                Kategori{' '}
                                <span className="font-semibold text-white">
                                    {deletingCategory.name}
                                </span>{' '}
                                akan dihapus. Channel di dalamnya tidak ikut
                                dihapus, tetapi akan menjadi uncategorized.
                            </p>
                        </div>

                        {deleteCategoryMutation.isError && (
                            <p className="text-sm text-[#ed4245]">
                                {deleteCategoryMutation.error.message ||
                                    'Gagal menghapus kategori.'}
                            </p>
                        )}

                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                disabled={deleteCategoryMutation.isPending}
                                onClick={() => setDeletingCategory(null)}
                                className="rounded px-4 py-2 text-sm text-[#dbdee1] hover:bg-[#35373c]"
                            >
                                Batal
                            </button>

                            <button
                                type="button"
                                disabled={deleteCategoryMutation.isPending}
                                onClick={handleDeleteCategory}
                                className="rounded bg-[#da373c] px-4 py-2 text-sm font-medium text-white hover:bg-[#a1282d] disabled:opacity-50"
                            >
                                {deleteCategoryMutation.isPending
                                    ? 'Menghapus...'
                                    : 'Hapus kategori'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="min-w-0 flex-1 overflow-hidden border border-l-0 border-[#19191c] bg-[#0a0a0c]">
                <Outlet />
            </div>
        </>
    );
}