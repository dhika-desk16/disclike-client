import { useState } from "react";
import { Link } from "react-router";

type Category = "friend" | "message" | "community";

type AppNotification = {
  id: string;
  initial: string;
  text: string;
  time: string;
  category: Category;
  read: boolean;
  to: string; // sumber aktivitas
};

// Data dummy, ganti dengan data dari API
// TODO: sesuaikan rute "to" untuk notifikasi komunitas dan reaksi
const initialNotifications: AppNotification[] = [
  { id: "1", initial: "A", text: "Andi mengirim permintaan pertemanan", time: "5 mnt lalu", category: "friend", read: false, to: "/friends?tab=pending" },
  { id: "2", initial: "C", text: "Citra membalas msg Anda di #general", time: "20 mnt lalu", category: "community", read: false, to: "/" },
  { id: "3", initial: "B", text: "Budi mengirim msg baru", time: "1 jam lalu", category: "message", read: false, to: "/dm/3" },
  { id: "4", initial: "A", text: "Anda diterima di Komunitas D", time: "3 jam lalu", category: "community", read: true, to: "/" },
  { id: "5", initial: "D", text: "Dewi menerima permintaan pertemanan Anda", time: "Kemarin", category: "friend", read: true, to: "/friends?tab=all" },
  { id: "6", initial: "E", text: "Eko menambahkan reaksi pada msg Anda", time: "Kemarin", category: "message", read: true, to: "/" },
];

type Filter = "all" | "unread" | Category;

const filters: { key: Filter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "unread", label: "Belum dibaca" },
  { key: "friend", label: "Friend Request" },
  { key: "message", label: "Msg" },
  { key: "community", label: "Komunitas" },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState<Filter>("all");

  const visible = notifications.filter(
    (n) =>
      filter === "all" ||
      (filter === "unread" ? !n.read : n.category === filter),
  );
  const hasUnread = notifications.some((n) => !n.read);

  const markRead = (id: string) =>
    setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));

  const markAllRead = () =>
    setNotifications((list) => list.map((n) => ({ ...n, read: true })));

  return (
    <div className="w-full">
      <header className="flex w-full flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
        <h1 className="text-base font-bold">Notifications</h1>
        <button
          type="button"
          onClick={markAllRead}
          disabled={!hasUnread}
          className="rounded border px-8 py-1 text-xs hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          Tandai semua dibaca
        </button>
      </header>

      <div className="w-full space-y-3 p-3">
        <div className="flex flex-wrap gap-1 text-xs" role="group" aria-label="Filter notifikasi">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`min-w-24 rounded border px-3 py-1 hover:bg-muted ${filter === f.key ? "bg-muted font-semibold" : ""}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {visible.length > 0 ? (
          <ul className="w-full space-y-1.5">
            {visible.map((n) => (
              <li
                key={n.id}
                className={`flex items-center gap-3 border px-3 py-2 ${n.read ? "bg-muted/30" : "bg-background"}`}
              >
                <span
                  role="img"
                  aria-label={n.read ? "Sudah dibaca" : "Belum dibaca"}
                  className={`size-2.5 shrink-0 rounded-full border border-foreground ${n.read ? "" : "bg-foreground"}`}
                />
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full border bg-muted text-xs">
                  {n.initial}
                </div>
                <p className={`min-w-0 flex-1 text-xs ${n.read ? "" : "font-semibold"}`}>{n.text}</p>
                <span className="shrink-0 text-[10px] text-muted-foreground">{n.time}</span>
                <Link
                  to={n.to}
                  onClick={() => markRead(n.id)}
                  className="shrink-0 px-2 text-xs underline"
                >
                  Buka
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-muted-foreground">Tidak ada notifikasi.</p>
        )}

        {/* TODO: tampilkan hanya jika preferensi notifikasi nonaktif */}
        <div className="w-full border border-dashed p-2 text-center text-[10px] italic text-muted-foreground">
          Preferensi notifikasi dinonaktifkan: notifikasi tidak dikirim
        </div>
      </div>
    </div>
  );
}