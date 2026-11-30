import { NavLink, Outlet } from "react-router";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded px-2 py-1 text-sm hover:bg-muted ${isActive ? "bg-muted font-semibold" : ""}`;


const conversations = [
  { id: "1", name: "Andi" },
  { id: "2", name: "Citra" },
  { id: "3", name: "Budi" },
  { id: "4", name: "Dewi" },
];

export default function HomeLayout() {
  return (
    <>
      <aside className="hidden w-52 shrink-0 flex-col border-r bg-muted/20 md:flex lg:w-60">
        <div className="p-2">
          <input
            readOnly
            placeholder="Cari atau mulai percakapan"
            className="w-full rounded border bg-background px-2 py-1 text-xs"
          />
        </div>
        <nav className="space-y-1 p-2" aria-label="Navigasi utama">
          <NavLink to="/friends" className={navClass}>Friends</NavLink>
          <NavLink to="/notifications" className={navClass}>Notifications</NavLink>
          <NavLink to="/profile" className={navClass}>Profile</NavLink>
          <NavLink to="/settings" className={navClass}>Settings</NavLink>
        </nav>
        <hr />
        <p className="px-3 pt-3 text-[10px] font-semibold uppercase text-muted-foreground">Direct Messages</p>
        <nav className="flex-1 space-y-1 overflow-y-auto p-2" aria-label="Direct messages">
          {conversations.map((c) => (
            <NavLink key={c.id} to={`/dm/${c.id}`} className={navClass}>{c.name}</NavLink>
          ))}
        </nav>
        <div className="border-t p-3 text-xs text-muted-foreground">User panel</div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </>
  );
}
