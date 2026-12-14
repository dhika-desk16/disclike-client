import { VoiceStatusBar } from "@/features/voice/VoiceStatusBar";
import { NavLink, Outlet } from "react-router";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded px-2 py-[7px] text-[15px] font-medium transition ${
    isActive
      ? "bg-[#404249] text-white"
      : "text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]"
  }`;

const AVATAR_COLORS = ["#5865f2", "#3ba55d", "#faa61a", "#ed4245", "#eb459e", "#00a8fc"];

const conversations = [
  { id: "1", name: "Andi" },
  { id: "2", name: "Citra" },
  { id: "3", name: "Budi" },
  { id: "4", name: "Dewi" },
];

const avatarColor = (id: string) =>
  AVATAR_COLORS[Number(id) % AVATAR_COLORS.length];

export default function HomeLayout() {
  return (
    <>
      <aside className="hidden w-52 shrink-0 flex-col bg-[#2b2d31] md:flex lg:w-60">
        <div className="flex h-12 shrink-0 items-center border-b border-[#1f2023] px-2.5 shadow-sm">
          <input
            readOnly
            placeholder="Cari atau mulai percakapan"
            className="h-7 w-full rounded bg-[#1e1f22] px-2 text-sm text-[#dbdee1] outline-none placeholder:text-[#949ba4]"
          />
        </div>

        <div className="flex-1 overflow-y-auto [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
          <nav className="space-y-0.5 p-2" aria-label="Navigasi utama">
            <NavLink to="/friends" className={navClass}>Friends</NavLink>
            <NavLink to="/notifications" className={navClass}>Notifications</NavLink>
            <NavLink to="/profile" className={navClass}>Profile</NavLink>
            <NavLink to="/settings" className={navClass}>Settings</NavLink>
          </nav>

          <p className="px-4 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-[#949ba4] hover:text-[#dbdee1]">
            Direct Messages
          </p>

          <nav className="space-y-0.5 px-2 pb-2" aria-label="Direct messages">
            {conversations.map((c) => (
              <NavLink key={c.id} to={`/dm/${c.id}`} className={navClass}>
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: avatarColor(c.id) }}
                >
                  {c.name[0]?.toUpperCase()}
                </span>
                <span className="truncate">{c.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <VoiceStatusBar />
        <div className="flex h-[52px] shrink-0 items-center bg-[#232428] px-3 text-xs text-[#949ba4]">
          User panel
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto bg-[#313338]">
        <Outlet />
      </main>
    </>
  );
}