import { Link } from "react-router";


export default function RegisterPage() {
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">Daftar</h1>
      <p className="text-sm text-muted-foreground">Buat akun baru.</p>
      <div className="space-y-2 text-sm text-muted-foreground">
        <div className="rounded border p-2">Username</div>
        <div className="rounded border p-2">Email</div>
        <div className="rounded border p-2">Password</div>
        <div className="rounded border p-2">Konfirmasi Password</div>
        <div className="text-xs">[ ] Saya menyetujui persyaratan penggunaan</div>
      </div>
      <p className="rounded border border-dashed p-2 text-xs text-muted-foreground">Pesan validasi</p>
      <Link to="/login" className="block rounded border p-2 text-center text-sm font-semibold">Register (ke Login)</Link>
      <p className="text-center text-sm">
        Sudah punya akun? <Link to="/login" className="underline">Login</Link>
      </p>
    </div>
  );
}
