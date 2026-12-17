
import { NavLink, Outlet } from "react-router";

import { useMeCommunities } from "@/features/community/useMeCommunities";
import { useNotificationSocket } from "@/features/notification/useNotificationSocket";

const railClass = ({ isActive }: { isActive: boolean }) =>
  `flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden text-base font-semibold text-white transition-all duration-200 hover:rounded-2xl hover:bg-[#5865f2] ${isActive ? "rounded-2xl bg-[#5865f2]" : "rounded-[24px] bg-[#18191c]"
  }`;

function RailItem({
  to,
  end,
  title,
  children,
}: {
  to: string;
  end?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      title={title}
      aria-label={title}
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

export default function DashboardLayout() {

  useNotificationSocket();

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useMeCommunities();

  const communities = data?.items ?? [];

  return (
    <div className="flex h-dvh min-h-[600px] overflow-hidden bg-[#101113] text-[#dbdee1]">
      <nav
        aria-label="Komunitas"
        className="hidden w-[72px] shrink-0 flex-col items-center gap-2 overflow-y-auto bg-[#101113] py-3 [scrollbar-width:none] sm:flex"
      >
        <RailItem to="/" end title="Home">
          D
        </RailItem>

        <RailItem to="/community/manage" title="Komunitas Saya">
          <span className="text-xl">⚙</span>
        </RailItem>

        <hr className="my-1 h-0.5 w-8 shrink-0 rounded border-0 bg-[#35363c]" />

        {isLoading && (
          <span className="text-xs text-[#949ba4]">...</span>
        )}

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

        {!isLoading && !isError && communities.map((community) => (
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

        <RailItem to="/community/discover" title="Discover Communities">
          <span className="text-2xl text-[#3ba55d]">+</span>
        </RailItem>
      </nav>

      <div className="flex min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
