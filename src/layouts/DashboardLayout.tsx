import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet } from "react-router";

import { useMeCommunities } from "@/features/community/useMeCommunities";
import { useNotificationSocket } from "@/features/notification/useNotificationSocket";
import { NavDrawerContext } from "./navDrawerContext";

const railClass = ({ isActive }: { isActive: boolean }) =>
  `flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden text-base font-semibold text-white transition-all duration-200 hover:rounded-2xl hover:bg-[#5865f2] ${isActive ? "rounded-2xl bg-[#5865f2]" : "rounded-[24px] bg-[#18191c]"
  }`;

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
  children: React.ReactNode;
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
            className={`absolute left-0 top-1/2 w-1 -translate-y-1/2 rounded-r-full bg-white transition-all ${isActive ? "h-10" : "h-0 group-hover:h-5"
              }`}
          />
          <span className={railClass({ isActive })}>{children}</span>
        </>
      )}
    </NavLink>
  );
}

function MenuIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M4 6h16M4 12h16M4 18h16" />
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
      <div className="flex h-dvh overflow-hidden bg-[#101113] text-[#dbdee1] max-md:flex-col md:min-h-[600px]">
        {/* Top bar mobile */}
        <header className="flex h-11 shrink-0 items-center gap-2 border-b border-[#1f2023] bg-[#101113] px-2 md:hidden">
          <button
            type="button"
            onClick={drawer.toggle}
            aria-label="Buka menu navigasi"
            aria-expanded={navOpen}
            className="flex h-9 w-9 items-center justify-center rounded text-[#b5bac1] transition hover:bg-[#35373c] hover:text-white"
          >
            <MenuIcon />
          </button>
          <span className="text-sm font-semibold text-white">Menu</span>
        </header>

        {/* Backdrop mobile */}
        {navOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/60 md:hidden"
            onClick={drawer.close}
            aria-hidden="true"
          />
        )}

        <nav
          aria-label="Komunitas"
          className={`fixed inset-y-0 left-0 z-40 flex w-[72px] shrink-0 flex-col items-center gap-2 overflow-y-auto bg-[#101113] py-3 transition-transform duration-200 [scrollbar-width:none] md:static md:z-auto md:translate-x-0 ${navOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          <RailItem to="/" end title="Home">
            D
          </RailItem>

          <RailItem
            to="/community/manage"
            title="Komunitas Saya"
            onClick={drawer.close}
          >
            <span className="text-xl">⚙</span>
          </RailItem>

          <hr className="my-1 h-0.5 w-8 shrink-0 rounded border-0 bg-[#35363c]" />

          {isLoading && <span className="text-xs text-[#949ba4]">...</span>}

          {isError && (
            <button
              type="button"
              onClick={() => void refetch()}
              title="Gagal memuat komunitas. Klik untuk mencoba lagi."
              className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/20 text-sm text-red-300"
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
                {community.iconUrl ? (
                  <img
                    src={community.iconUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  community.name.trim().charAt(0).toUpperCase() || "?"
                )}
              </RailItem>
            ))}

          <RailItem
            to="/community/discover"
            title="Discover Communities"
            onClick={drawer.close}
          >
            <span className="text-2xl text-[#3ba55d]">+</span>
          </RailItem>
        </nav>

        <div className="flex min-h-0 min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </NavDrawerContext.Provider>
  );
}