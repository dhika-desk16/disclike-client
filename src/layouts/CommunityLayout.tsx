import { Link, NavLink, Outlet, useParams } from "react-router";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded px-2 py-1 text-sm hover:bg-muted ${isActive ? "bg-muted font-semibold" : ""}`;


const textChannels = [
  { id: "1", name: "general" },
  { id: "2", name: "announcements" },
  { id: "3", name: "random" },
];
const voiceChannels = [
  { id: "1", name: "Lounge" },
  { id: "2", name: "Meeting" },
];

export default function CommunityLayout() {
  const { communityId } = useParams();
  const base = `/community/${communityId}`;

  return (
    <>
      <aside className="hidden w-52 shrink-0 flex-col border-r bg-muted/20 md:flex lg:w-60">
        <div className="flex h-12 shrink-0 items-center justify-between border-b px-3">
          <span className="truncate text-sm font-bold">Komunitas {communityId}</span>
          <Link to={`${base}/settings`} className="text-xs underline">Settings</Link>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-2">
          <section>
            <p className="px-2 pb-1 text-[10px] font-semibold uppercase text-muted-foreground">Text Channels</p>
            <nav aria-label="Text channels" className="space-y-1">
              {textChannels.map((c) => (
                <NavLink key={c.id} to={`${base}/channel/${c.id}`} className={navClass}># {c.name}</NavLink>
              ))}
            </nav>
          </section>
          <section>
            <p className="px-2 pb-1 text-[10px] font-semibold uppercase text-muted-foreground">Voice Channels</p>
            <nav aria-label="Voice channels" className="space-y-1">
              {voiceChannels.map((c) => (
                <NavLink key={c.id} to={`${base}/voice/${c.id}`} className={navClass}>(v) {c.name}</NavLink>
              ))}
            </nav>
          </section>
        </div>

        <div className="border-t p-3 text-xs text-muted-foreground">User panel</div>
      </aside>

      <div className="min-w-0 flex-1 overflow-hidden">
        <Outlet />
      </div>
    </>
  );
}
