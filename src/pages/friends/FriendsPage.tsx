import { Link, useSearchParams } from "react-router";

const tabs = [
  { key: "online", label: "Online" },
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "blocked", label: "Blocked" },
];


export default function FriendsPage() {
  const [params] = useSearchParams();
  const tab = params.get("tab") ?? "online";

  return (
    <div className="space-y-4 p-4 lg:p-5">
      <h1 className="text-xl font-bold">Friends</h1>
      <nav className="flex flex-wrap gap-2 text-sm" aria-label="Tab friends">
        {tabs.map((t) => (
          <Link key={t.key} to={`/friends?tab=${t.key}`} className={`rounded border px-3 py-1 ${tab === t.key ? "bg-muted font-semibold" : ""}`}>
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === "pending" ? (
        <div className="space-y-3">
          <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">Add Friend: input username + Kirim Permintaan</div>
          <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">Permintaan masuk: Accept / Reject</div>
          <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">Permintaan terkirim: Batalkan</div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded border p-2 text-sm text-muted-foreground">Cari teman</div>
          <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">
            Daftar {tab} (Friend): avatar, nama, status, Message / Unfriend
          </div>
        </div>
      )}
    </div>
  );
}
