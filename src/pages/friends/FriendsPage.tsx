import { useState } from "react";
import { Link, useSearchParams } from "react-router";

type Status = "online" | "idle" | "dnd" | "offline";

type Friend = {
  id: string; // sama dengan id percakapan DM
  name: string;
  status: Status;
};

// Data dummy, ganti dengan data dari API
const friends: Friend[] = [
  { id: "1", name: "Andi", status: "online" },
  { id: "3", name: "Budi", status: "idle" },
  { id: "2", name: "Citra", status: "dnd" },
  { id: "4", name: "Dewi", status: "offline" },
];

const pendingCount = 2;

const tabs = [
  { key: "online", label: "Online" },
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "blocked", label: "Blocked" },
];

const statusLabel: Record<Status, string> = {
  online: "Online",
  idle: "Idle",
  dnd: "Do Not Disturb",
  offline: "Offline",
};

const statusDot: Record<Status, string> = {
  online: "bg-foreground",
  idle: "bg-muted-foreground",
  dnd: "bg-foreground",
  offline: "bg-background",
};

const actionClass =
  "min-w-20 rounded border px-4 py-1 text-center text-xs hover:bg-muted";

function FriendItem({ friend }: { friend: Friend }) {
  return (
    <li className="flex flex-wrap items-center gap-3 border px-3 py-2">
      <div className="relative flex size-8 shrink-0 items-center justify-center rounded-full border bg-muted text-xs">
        {friend.name.charAt(0)}
        <span
          aria-hidden="true"
          className={`absolute -bottom-0.5 -right-0.5 flex size-3 items-center justify-center rounded-full border border-foreground ${statusDot[friend.status]}`}
        >
          {friend.status === "dnd" && <span className="h-0.5 w-1.5 rounded-full bg-background" />}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{friend.name}</p>
        <p className="text-xs text-muted-foreground">{statusLabel[friend.status]}</p>
      </div>

      <div className="flex gap-2">
        <Link to={`/dm/${friend.id}`} className={actionClass}>
          Message
        </Link>
        <button type="button" className={actionClass}>
          Unfriend
        </button>
      </div>
    </li>
  );
}

export default function FriendsPage() {
  const [params] = useSearchParams();
  const tab = params.get("tab") ?? "online";
  const [query, setQuery] = useState("");

  const tabLabel = tabs.find((t) => t.key === tab)?.label ?? tab;
  const visibleFriends = friends.filter(
    (f) =>
      (tab !== "online" || f.status !== "offline") &&
      f.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="w-full">
      <header className="flex w-full flex-wrap items-center gap-x-8 gap-y-2 border-b px-3 py-2">
        <h1 className="text-base font-bold">Friends</h1>

        <nav className="flex flex-wrap gap-1 text-xs" aria-label="Tab friends">
          {tabs.map((t) => (
            <Link
              key={t.key}
              to={`/friends?tab=${t.key}`}
              aria-current={tab === t.key ? "page" : undefined}
              className={`min-w-20 rounded border px-3 py-1 text-center hover:bg-muted ${tab === t.key ? "bg-muted font-semibold" : ""}`}
            >
              {t.label}
              {t.key === "pending" && pendingCount > 0 && ` (${pendingCount})`}
            </Link>
          ))}
        </nav>

        {/* Form tambah teman ada di tab Pending */}
        <Link
          to="/friends?tab=pending"
          className="ml-auto rounded bg-foreground px-8 py-1 text-xs font-semibold text-background hover:opacity-90"
        >
          Add Friend
        </Link>
      </header>

      <div className="w-full space-y-3 p-3">
        {tab === "pending" ? (
          <>
            <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">Add Friend: input username + Kirim Permintaan</div>
            <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">Permintaan masuk: Accept / Reject</div>
            <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">Permintaan terkirim: Batalkan</div>
          </>
        ) : tab === "blocked" ? (
          <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">Daftar pengguna yang diblokir</div>
        ) : (
          <>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari teman"
              aria-label="Cari teman"
              className="w-full rounded border bg-background px-3 py-1.5 text-xs"
            />

            <h2 className="pt-1 text-[10px] font-semibold uppercase">
              {tabLabel} - {visibleFriends.length}
            </h2>

            {visibleFriends.length > 0 ? (
              <ul className="w-full space-y-1">
                {visibleFriends.map((f) => (
                  <FriendItem key={f.id} friend={f} />
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">Teman tidak ditemukan.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}