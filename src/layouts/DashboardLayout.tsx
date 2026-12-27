import { useEffect, useMemo, useState, type ReactNode } from "react";
import { NavLink, Outlet } from "react-router";

import { useMeCommunities } from "@/features/community/useMeCommunities";
import { useNotificationSocket } from "@/features/notification/useNotificationSocket";
import { NavDrawerContext } from "./navDrawerContext";
import { CommunityIconImage } from "@/features/community/CommunityIconImage";

function RailItem({
  to,
  end,
  title,
  onClick,
  children,
}: {
  to: string;
  end?: boolean;
  title: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      title={title}
      aria-label={title}
      onClick={onClick}
      className="group relative flex w-full justify-center"
    >
      {({ isActive }) => (
        <>
          <span
            className={`absolute left-0 top-1/2 w-1 -translate-y-1/2 rounded-r-full bg-white transition-all ${isActive ? "h-9" : "h-0 group-hover:h-5"}`}
          />
          <span
            className={`flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl text-sm font-semibold transition-colors group-hover:bg-[#222227] group-hover:text-white ${isActive ? "bg-[#222227] text-white" : "bg-[#121215] text-[#dbdee1]"}`}
          >
            {children}
          </span>
        </>
      )}
    </NavLink>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

export default function DashboardLayout() {
  useNotificationSocket();

  const { data, isLoading, isError, refetch } = useMeCommunities();
  const communities = data?.items ?? [];
  const [navOpen, setNavOpen] = useState(false);

  const drawer = useMemo(
    () => ({
      open: navOpen,
      close: () => setNavOpen(false),
      toggle: () => setNavOpen((value) => !value),
    }),
    [navOpen],
  );

  useEffect(() => {
    if (!navOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navOpen]);

  return (
    <NavDrawerContext.Provider value={drawer}>
      <div className="flex h-dvh overflow-hidden bg-[#050506] text-[#dbdee1] max-md:flex-col md:min-h-[600px]">
        <header className="flex h-11 shrink-0 items-center gap-2 border-b border-[#19191c] px-2 md:hidden">
          <button
            type="button"
            onClick={drawer.toggle}
            aria-label="Buka menu navigasi"
            aria-expanded={navOpen}
            className="flex size-9 items-center justify-center rounded-lg text-[#b5bac1] hover:bg-[#121215] hover:text-white"
          >
            <Icon path="M4 6h16M4 12h16M4 18h16" />
          </button>
          <span className="text-sm font-semibold text-white">Disclike</span>
        </header>

        {navOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/60 md:hidden"
            onClick={drawer.close}
            aria-hidden="true"
          />
        )}

        <nav
          aria-label="Komunitas"
          className={`fixed inset-y-0 left-0 z-40 flex w-[72px] shrink-0 flex-col items-center gap-2 overflow-y-auto bg-[#050506] py-3 transition-transform duration-200 [scrollbar-width:none] md:static md:z-auto md:translate-x-0 ${navOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <RailItem to="/" end title="Beranda" onClick={drawer.close}>
            <Icon path="m3 11 9-8 9 8M5 10v10h14V10" />
          </RailItem>

          <span className="h-px w-8 shrink-0 bg-[#19191c]" />

          {isLoading && <span className="text-xs text-[#949ba4]">...</span>}

          {isError && (
            <button
              type="button"
              onClick={() => void refetch()}
              title="Gagal memuat komunitas. Klik untuk mencoba lagi."
              aria-label="Muat ulang komunitas"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-sm text-red-300"
            >
              !
            </button>
          )}

          {!isLoading &&
            !isError &&
            communities.map((community) => (
              <RailItem
                key={community.id}
                to={`/community/${community.id}`}
                title={community.name}
              >
                <CommunityIconImage
                  communityId={community.id}
                  hasIcon={Boolean(community.iconUrl)}
                  className="flex size-full items-center justify-center overflow-hidden text-sm font-semibold"
                  fallback={community.name.trim().charAt(0).toUpperCase() || '?'}
                />
              </RailItem>
            ))}

          <RailItem to="/community/discover" title="Jelajahi komunitas" onClick={drawer.close}>
            <Icon path="M12 5v14M5 12h14" />
          </RailItem>

          <RailItem to="/community/manage" title="Kelola komunitas" onClick={drawer.close}>
            <Icon path="M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4" />
          </RailItem>
        </nav>

        <div className="flex min-h-0 min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </NavDrawerContext.Provider>
  );
}