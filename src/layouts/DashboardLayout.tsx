import { NavLink, Outlet } from "react-router";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded px-2 py-1 text-sm hover:bg-muted ${isActive ? "bg-muted font-semibold" : ""}`;

export default function DashboardLayout() {
  return (
    <div className="flex h-dvh min-h-[600px] overflow-hidden bg-background text-foreground">
      {/* Community rail */}
      <aside className="hidden w-14 shrink-0 border-r bg-muted/40 p-2 text-center text-[10px] sm:block">
        Rail
      </aside>

      {/* Navigasi utama */}
      <aside className="hidden w-52 shrink-0 flex-col border-r bg-muted/20 p-3 md:flex lg:w-60">
        <p className="mb-3 text-xs font-semibold uppercase text-muted-foreground">Navigasi</p>
        <nav className="space-y-1" aria-label="Navigasi utama">
          <NavLink to="/" end className={navClass}>Dashboard</NavLink>
          <NavLink to="/community" className={navClass}>Community</NavLink>
        </nav>
        <p className="mt-auto text-xs text-muted-foreground">User panel</p>
      </aside>

      {/* Konten halaman */}
      <main className="min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </main>

      {/* Active now */}
      <aside className="hidden w-48 shrink-0 border-l bg-muted/20 p-3 text-xs xl:block">
        Active Now
      </aside>
    </div>
  );
}
