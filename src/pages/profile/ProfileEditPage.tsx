import { Link } from "react-router";

export default function ProfileEditPage() {
  return (
    <div className="space-y-4 p-4 lg:p-5">
      <h1 className="text-xl font-bold">Edit Profile</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="rounded border border-dashed p-3 text-xs">Ubah avatar / banner</div>
          <div className="rounded border p-2">Username</div>
          <div className="rounded border p-2">Display Name</div>
          <div className="rounded border p-2">Bio</div>
          <p className="rounded border border-dashed p-2 text-xs">Pesan kesalahan validasi</p>
          <div className="flex gap-2 text-foreground">
            <Link to="/profile" className="rounded border px-3 py-1.5 text-sm">Batal</Link>
            <Link to="/profile" className="rounded border px-3 py-1.5 text-sm font-semibold">Simpan</Link>
          </div>
        </div>
        <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">Pratinjau profil</div>
      </div>
    </div>
  );
}
