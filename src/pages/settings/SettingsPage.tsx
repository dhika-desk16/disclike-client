// Wireframe 22: My Account & Privacy
export default function SettingsPage() {
  return (
    <div className="space-y-4 p-4 lg:p-8">
      <h1 className="text-xl font-bold">My Account &amp; Privacy</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-2 text-sm text-muted-foreground">
          <h2 className="font-semibold text-foreground">Akun</h2>
          <div className="rounded border p-2">Email (ubah)</div>
          <div className="rounded border p-2">Password saat ini / baru / konfirmasi</div>
          <div className="text-xs">Tombol: Simpan</div>
        </section>
        <section className="space-y-2 text-sm text-muted-foreground">
          <h2 className="font-semibold text-foreground">Privacy</h2>
          <div className="rounded border border-dashed p-2 text-xs">Siapa yang boleh mengirim DM</div>
          <div className="rounded border border-dashed p-2 text-xs">Siapa yang boleh mengirim friend request</div>
          <div className="rounded border p-2 text-xs">Kelola daftar blokir</div>
        </section>
      </div>
    </div>
  );
}
