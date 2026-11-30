import { Link } from "react-router";


export default function DashboardPage() {
  return (
    <div className="flex min-h-full">
      <div className="min-w-0 flex-1 space-y-4 p-4 lg:p-5">
        <section className="rounded border p-4">
          <h1 className="text-xl font-bold">Halo, username</h1>
          <p className="mt-1 text-xs text-muted-foreground">Avatar, status kehadiran, tombol Create / Join</p>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="space-y-2 rounded border p-4">
            <h2 className="text-sm font-bold">Komunitas Saya</h2>
            <Link to="/community/1" className="block rounded border p-2 text-sm">Komunitas A</Link>
            <Link to="/community/2" className="block rounded border p-2 text-sm">Komunitas B</Link>
            <Link to="/community/3" className="block rounded border p-2 text-sm">Komunitas C</Link>
          </section>
          <section className="space-y-2 rounded border p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Pesan Terbaru</h2>
              <Link to="/dm" className="text-xs underline">Buka DM</Link>
            </div>
            <Link to="/dm/1" className="block rounded border p-2 text-sm">Andi</Link>
            <Link to="/dm/2" className="block rounded border p-2 text-sm">Citra</Link>
            <Link to="/dm/3" className="block rounded border p-2 text-sm">Budi</Link>
          </section>
        </div>

        <section className="space-y-2 rounded border p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Notifikasi Terbaru</h2>
            <Link to="/notifications" className="text-xs underline">Lihat semua</Link>
          </div>
          <div className="rounded border p-2 text-sm text-muted-foreground">Daftar notifikasi (AppNotification)</div>
        </section>
      </div>

      <aside className="hidden w-48 shrink-0 border-l bg-muted/20 p-3 text-xs xl:block">
        <p className="font-semibold uppercase text-muted-foreground">Active Now</p>
        <p className="mt-2 text-muted-foreground">Teman yang sedang aktif</p>
      </aside>
    </div>
  );
}
