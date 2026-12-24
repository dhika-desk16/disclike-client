
import { Link } from 'react-router';

import { useFriends } from '@/features/friendship/useFriendships';
import type {
  Friendship,
  FriendshipUser,
} from '@/features/friendship/friendship.types';
import { useAuthStore } from '@/features/auth/auth.store';
import { getApiErrorMessage } from '@/lib/api';
import { usePresence } from '@/features/precense/usePresence';
function getOtherUser(
  friendship: Friendship,
  currentUserId: string,
): FriendshipUser | null {
  if (friendship.requester?.id === currentUserId) {
    return friendship.addressee;
  }

  if (friendship.addressee?.id === currentUserId) {
    return friendship.requester;
  }

  return null;
}

export function OnlineFriendsSection() {
  const currentUserId = useAuthStore((state) => state.user?.id ?? '');
  const { onlineUserIds, isPresenceConnected } = usePresence();

  const friendsQuery = useFriends({ limit: 100, offset: 0 });
  const friendships = friendsQuery.data ?? [];

  const onlineFriends = friendships
    .map((friendship) => ({
      friendshipId: friendship.id,
      user: getOtherUser(friendship, currentUserId),
    }))
    .filter(
      (
        item,
      ): item is {
        friendshipId: string;
        user: FriendshipUser;
      } =>
        item.user !== null && onlineUserIds.has(item.user.id),
    );

  return (
    <section className="space-y-3 rounded-lg border-[0.5px] border-[#2b2d31] bg-[#141518] p-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#b5bac1]">
            Online Friends
          </h2>

          <p className="mt-1 text-xs text-[#949ba4]">
            {onlineFriends.length} teman sedang online
          </p>
        </div>

        <Link
          to="/friends?tab=online"
          className="text-xs font-medium text-[#00a8fc] hover:underline"
        >
          Lihat semua
        </Link>
      </div>

      {friendsQuery.isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex animate-pulse items-center gap-3">
              <div className="size-9 rounded-full bg-[#2b2d31]" />
              <div className="h-3 w-28 rounded bg-[#2b2d31]" />
            </div>
          ))}
        </div>
      ) : friendsQuery.isError ? (
        <div className="space-y-2">
          <p className="text-sm text-[#f23f43]">
            {getApiErrorMessage(
              friendsQuery.error,
              'Gagal memuat daftar teman.',
            )}
          </p>

          <button
            type="button"
            onClick={() => friendsQuery.refetch()}
            className="text-xs text-[#a5acf7] hover:underline"
          >
            Coba lagi
          </button>
        </div>
      ) : !isPresenceConnected ? (
        <p className="py-3 text-center text-sm text-[#949ba4]">
          Menghubungkan ke layanan status online...
        </p>
      ) : onlineFriends.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#4e5058] p-5 text-center">
          <p className="text-sm font-medium text-[#dbdee1]">
            Belum ada teman yang online.
          </p>

          <p className="mt-1 text-xs text-[#949ba4]">
            Teman yang sedang aktif akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          {onlineFriends.slice(0, 6).map(({ friendshipId, user }) => (
            <div
              key={friendshipId}
              className="flex items-center gap-3 rounded-lg p-2"
            >
              <div className="relative shrink-0">
                <div className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-[#404249] text-sm font-semibold text-white">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.displayName}
                      className="size-full object-cover"
                    />
                  ) : (
                    (user.displayName || user.username)
                      .charAt(0)
                      .toUpperCase()
                  )}
                </div>

                <span
                  className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[#141518] bg-[#23a55a]"
                  aria-label="Online"
                  title="Online"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#dbdee1]">
                  {user.displayName}
                </p>

                <p className="truncate text-xs text-[#949ba4]">
                  @{user.username}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
