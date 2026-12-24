import { VoiceStatusBar } from '@/features/voice/VoiceStatusBar';
import { useDirectConversations } from '@/features/direct-message/useDirectMessages';
import { getApiErrorMessage } from '@/lib/api';
import { NavLink, Outlet } from 'react-router';
import { useUnreadNotificationCount } from '@/features/notification/useNotifications';
import { useNavDrawer } from './navDrawerContext';
import { UserPanel } from '@/features/user/UserPanel';
import { PresenceProvider } from '@/features/precense/PresenceProvider';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded px-2 py-[7px] text-[15px] font-medium transition ${isActive
    ? 'bg-[#404249] text-white'
    : 'text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]'
  }`;

export default function HomeLayout() {
  const conversationsQuery = useDirectConversations();
  const { open, close } = useNavDrawer();

  const unreadNotificationQuery = useUnreadNotificationCount();
  const unreadNotificationCount = unreadNotificationQuery.data ?? 0;
  const conversations = conversationsQuery.data ?? [];

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-[72px] z-40 flex w-60 shrink-0 flex-col border-[#2b2d31] bg-[#101113] transition-transform duration-200 md:static md:z-auto md:w-52 md:translate-x-0 md:rounded-xl md:rounded-b-none md:rounded-e-none md:border-[0.5px] md:border-e-0 lg:w-60 ${open ? 'translate-x-0' : '-translate-x-[312px]'
          }`}
      >
        <div className="flex h-12 shrink-0 items-center border-b border-[#1f2023] px-2.5 shadow-sm">
          <input
            readOnly
            placeholder="Cari atau mulai percakapan"
            className="h-7 w-full rounded bg-[#1e1f22] px-2 text-sm text-[#dbdee1] outline-none placeholder:text-[#949ba4]"
          />
        </div>

        <div className="flex-1 overflow-y-auto [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
          <nav className="space-y-0.5 p-2" aria-label="Navigasi utama">
            <NavLink to="/friends" className={navClass} onClick={close}>
              Friends
            </NavLink>
            <NavLink
              to="/notifications"
              className={navClass}
              onClick={close}
            >
              <span className="min-w-0 flex-1">Notifications</span>

              {unreadNotificationCount > 0 && (
                <span className="flex min-w-5 items-center justify-center rounded-full bg-[#ed4245] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {unreadNotificationCount > 99
                    ? '99+'
                    : unreadNotificationCount}
                </span>
              )}
            </NavLink>
            <NavLink to="/profile" className={navClass} onClick={close}>
              Profile
            </NavLink>
          </nav>

          <div className="px-4 pb-1 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#949ba4]">
              Direct Messages
            </p>
          </div>

          <nav className="space-y-0.5 px-2 pb-2" aria-label="Direct messages">
            {conversationsQuery.isLoading && (
              <p className="px-2 py-3 text-xs text-[#949ba4]">
                Memuat percakapan...
              </p>
            )}

            {conversationsQuery.isError && (
              <div className="px-2 py-2">
                <p className="text-xs text-[#f23f43]">
                  {getApiErrorMessage(
                    conversationsQuery.error,
                    'Gagal memuat percakapan.',
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => conversationsQuery.refetch()}
                  className="mt-2 text-xs text-[#a5acf7] hover:underline"
                >
                  Coba lagi
                </button>
              </div>
            )}

            {!conversationsQuery.isLoading &&
              !conversationsQuery.isError &&
              conversations.length === 0 && (
                <p className="px-2 py-3 text-xs text-[#6d6f78]">
                  Belum ada percakapan.
                </p>
              )}

            {conversations.map((conversation) => {
              const participant = conversation.participant;

              return (
                <NavLink
                  key={conversation.id}
                  to={`/dm/${conversation.id}`}
                  className={navClass}
                  onClick={close}
                >
                  <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#404249] text-xs font-semibold text-white">
                    {participant.avatarUrl ? (
                      <img
                        src={participant.avatarUrl}
                        alt={participant.displayName}
                        className="size-full object-cover"
                      />
                    ) : (
                      participant.displayName.charAt(0).toUpperCase()
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">
                      {participant.displayName}
                    </p>
                    <p className="truncate text-xs text-[#949ba4]">
                      {conversation.latestMessage?.content ??
                        'Mulai percakapan'}
                    </p>
                  </div>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <VoiceStatusBar />

        <UserPanel onNavigate={close} />
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto bg-[#18191c]">
        <PresenceProvider>
          <Outlet />
        </PresenceProvider>
      </main>
    </>
  );
}