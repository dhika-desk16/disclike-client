import { Link, NavLink, Outlet } from "react-router";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded px-2 py-1.5 text-sm hover:bg-muted ${isActive ? "bg-muted font-semibold" : ""}`;

export default function UserSettingsLayout() {
  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <aside className="w-56 shrink-0 border-r bg-muted/30 p-3 lg:w-72">
        <p className="mb-3 text-xs font-semibold uppercase text-muted-foreground">Pengaturan Pengguna</p>
        <nav className="space-y-1" aria-label="Pengaturan pengguna">
          <NavLink to="/settings/account" className={navClass}>My Account &amp; Privacy</NavLink>
          <NavLink to="/settings/notifications" className={navClass}>Notifications, Presence &amp; Voice</NavLink>
        </nav>
        <hr className="my-3" />
        <p className="px-2 text-sm underline">Logout</p>
      </aside>

      <main className="relative min-w-0 flex-1 overflow-y-auto">
        <Link
          to="/"
          aria-label="Tutup pengaturan"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border text-sm hover:bg-muted"
        >
          X
        </Link>
        <Outlet />
      </main>
    </div>
  );
}
