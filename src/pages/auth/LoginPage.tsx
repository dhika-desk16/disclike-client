import { Link } from "react-router";


export default function LoginPage() {
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">Masuk</h1>
      <p className="text-sm text-muted-foreground">Masuk ke akun Anda.</p>
      <div className="space-y-2 text-sm">
        <div className="rounded border p-2 text-muted-foreground">Email / Username</div>
        <div className="rounded border p-2 text-muted-foreground">Password</div>
      </div>
      <p className="rounded border border-dashed p-2 text-xs text-muted-foreground">Pesan kesalahan login</p>
      <Link to="/" className="block rounded border p-2 text-center text-sm font-semibold">Login (ke Dashboard)</Link>
      <p className="text-center text-sm">
        Belum punya akun? <Link to="/register" className="underline">Register</Link>
      </p>
    </div>
  );
}
