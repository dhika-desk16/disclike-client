import { NavLink, Outlet } from "react-router";

const railClass = ({ isActive }: { isActive: boolean }) =>
  `flex h-10 w-10 items-center justify-center rounded-full border text-xs hover:bg-muted ${isActive ? "bg-muted font-semibold" : ""}`;


const communities = [
  { id: "1", label: "A" },
  { id: "2", label: "B" },
  { id: "3", label: "C" },
];

export default function DashboardLayout() {
  return (
    <div className="flex h-dvh min-h-[600px] overflow-hidden bg-background text-foreground">
      <nav
        aria-label="Komunitas"
        className="hidden w-[72px] shrink-0 flex-col items-center gap-3 border-r bg-muted/40 py-3 sm:flex"
      >
        <NavLink to="/" end className={railClass} title="Home">D</NavLink>
        <hr className="w-8" />
        {communities.map((c) => (
          <NavLink key={c.id} to={`/community/${c.id}`} className={railClass} title={`Komunitas ${c.label}`}>
            {c.label}
          </NavLink>
        ))}
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-dashed text-lg" title="Create / Join Community">
          +
        </span>
      </nav>

      <div className="flex min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
