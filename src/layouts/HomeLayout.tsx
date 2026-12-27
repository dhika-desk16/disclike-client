import { VoiceStatusBar } from '@/features/voice/VoiceStatusBar';
import { useDirectConversations } from '@/features/direct-message/useDirectMessages';
import { getApiErrorMessage } from '@/lib/api';
import { NavLink, Outlet, useLocation } from 'react-router';
import { useUnreadNotificationCount } from '@/features/notification/useNotifications';
import { useNavDrawer } from './navDrawerContext';
import { UserPanel } from '@/features/user/UserPanel';
import { PresenceProvider } from '@/features/precense/PresenceProvider';
import { OnlineFriendsSection } from '@/features/friendship/OnlineFriendsSection';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-[#18181c] text-white'
      : 'text-[#949ba4] hover:bg-[#101013] hover:text-white'
  }`;

const menu = [
  { to: '/friends', label: 'Teman' },
  { to: '/notifications', label: 'Notifikasi' },
  { to: '/profile', label: 'Profil' },
];

export default function HomeLayout() {
  const conversationsQuery = useDirectConversations();
  const { open, close } = useNavDrawer();
  const { pathname } = useLocation();

  const unreadCount = useUnreadNotificationCount().data ?? 0;
  const conversations = conversationsQuery.data ?? [];
  const showActivePanel = pathname === '/' || pathname.startsWith('/friends');

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-[72px] z-40 flex w-60 shrink-0 flex-col border-[#19191c] bg-[#050506] transition-transform duration-200 md:static md:z-auto md:w-56 md:translate-x-0 md:rounded-tl-xl md:border-l md:border-t lg:w-72 ${
          open ? 'translate-x-0' : '-translate-x-[312px]'
        }`}
      >
        <div className="flex h-12 shrink-0 items-center border-b border-[#19191c] px-2">
          <input
            readOnly
            aria-label="Cari percakapan"
            placeholder="Cari atau mulai percakapan"
            className="h-8 w-full rounded-lg bg-[#121215] px-3 text-sm text-white outline-none placeholder:text-[#949ba4]"
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
          <nav className="space-y-1 border-b border-[#19191c] p-2" aria-label="Navigasi utama">
            {menu.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass} onClick={close}>
                <span className="min-w-0 flex-1">{item.label}</span>

                {item.to === '/notifications' && unreadCount > 0 && (
                  <span className="rounded-full bg-[#da373c] px-1.5 text-[11px] font-bold text-white">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <p className="px-5 pb-1 pt-4 text-xs font-medium text-[#949ba4]">
            Pesan langsung
          </p>

          <nav className="space-y-0.5 px-2 pb-2" aria-label="Pesan langsung">
            {conversationsQuery.isLoading && (
              <p className="px-3 py-3 text-xs text-[#949ba4]">Memuat percakapan...</p>
            )}

            {conversationsQuery.isError && (
              <div className="px-3 py-2">
                <p className="text-xs text-[#ff7a7d]">
                  {getApiErrorMessage(conversationsQuery.error, 'Gagal memuat percakapan.')}
                </p>
                <button
                  type="button"
                  onClick={() => conversationsQuery.refetch()}
                  className="mt-2 text-xs text-white hover:underline"
                >
                  Coba lagi
                </button>
              </div>
            )}

            {!conversationsQuery.isLoading &&
              !conversationsQuery.isError &&
              conversations.length === 0 && (
                <p className="px-3 py-3 text-xs text-[#6d6f78]">Belum ada percakapan.</p>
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
                  <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#19191c] text-xs font-semibold text-white">
                    {participant.avatarUrl ? (
                      <img src={participant.avatarUrl} alt="" className="size-full object-cover" />
                    ) : (
                      participant.displayName.charAt(0).toUpperCase()
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{participant.displayName}</span>
                    <span className="block truncate text-xs font-normal text-[#949ba4]">
                      {conversation.latestMessage?.content ?? 'Mulai percakapan'}
                    </span>
                  </span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <VoiceStatusBar />

        <UserPanel onNavigate={close} />
      </aside>

      <main className="min-h-0 min-w-0 flex-1 border-l border-t border-[#19191c] bg-[#0a0a0c]">
        <PresenceProvider>
          <div className="flex h-full min-h-0 w-full">
            <div className="min-w-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
              <Outlet />
            </div>

            {showActivePanel && (
              <aside className="hidden w-80 shrink-0 overflow-y-auto border-l border-[#19191c] p-5 xl:block [&>*]:!border-0 [&>*]:!bg-transparent [&>*]:!p-0 [&_.border-dashed]:!border-0 [&_.border-dashed]:!p-0 [&_.border-dashed]:!text-left [&_h2]:!text-base [&_h2]:!normal-case [&_h2]:!tracking-normal [&_h2]:!text-white">
                <OnlineFriendsSection />
              </aside>
            )}
          </div>
        </PresenceProvider>
      </main>
    </>
  );
}