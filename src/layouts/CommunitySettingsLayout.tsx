import { Link, NavLink, Outlet, useParams } from "react-router";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded px-2.5 py-1.5 text-[15px] font-medium transition ${
    isActive
      ? "bg-[#404249] text-white"
      : "text-[#b5bac1] hover:bg-[#35373c] hover:text-[#dbdee1]"
  }`;

export default function CommunitySettingsLayout() {
  const { communityId } = useParams();
  const base = `/community/${communityId}`;

  return (
    <div className="flex h-dvh overflow-hidden bg-[#313338] text-[#dbdee1]">
      <aside className="w-56 shrink-0 overflow-y-auto bg-[#2b2d31] p-3 pt-6 [scrollbar-width:none] lg:w-64">
        <p className="mb-2 truncate px-2.5 text-xs font-bold uppercase tracking-wide text-[#949ba4]">
          Komunitas {communityId}
        </p>

        <nav className="space-y-0.5" aria-label="Pengaturan komunitas">
          <NavLink to={`${base}/settings/overview`} className={navClass}>Overview</NavLink>
          <NavLink to={`${base}/settings/members`} className={navClass}>Members</NavLink>
          <NavLink to={`${base}/settings/invitations`} className={navClass}>Invitations</NavLink>
          <NavLink to={`${base}/settings/roles`} className={navClass}>Roles</NavLink>
          <NavLink to={`${base}/settings/channels`} className={navClass}>Channels</NavLink>
        </nav>

        <hr className="my-2 border-0 border-t border-[#3f4147]" />

        <button
          type="button"
          className="block w-full rounded px-2.5 py-1.5 text-left text-[15px] font-medium text-[#f23f43] transition hover:bg-[#f23f43]/10"
        >
          Delete Community
        </button>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
        <div className="sticky top-0 z-10 flex h-0 justify-end">
          <Link
            to={base}
            aria-label="Tutup pengaturan"
            title="Tutup pengaturan"
            className="group mr-4 mt-4 flex flex-col items-center gap-1"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#949ba4] bg-[#313338] text-[#949ba4] transition group-hover:border-[#dbdee1] group-hover:text-[#dbdee1]">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </span>
            <span className="text-[11px] font-bold text-[#949ba4] group-hover:text-[#dbdee1]">
              ESC
            </span>
          </Link>
        </div>

        <div className="mx-auto w-full max-w-2xl px-6 py-12 lg:px-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}