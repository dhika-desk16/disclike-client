export default function NotificationsPage() {
  return (
    <div className="space-y-4 p-4 lg:p-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Notifications</h1>
        <span className="rounded border px-3 py-1 text-xs">Tandai semua dibaca</span>
      </div>
      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
        {["Semua", "Belum dibaca", "Friend Request", "Pesan", "Komunitas"].map((f) => (
          <span key={f} className="rounded border px-3 py-1">{f}</span>
        ))}
      </div>
      <div className="rounded border border-dashed p-4 text-xs text-muted-foreground">Daftar notifikasi (AppNotification): belum dibaca / sudah dibaca, buka sumber aktivitas</div>
    </div>
  );
}
