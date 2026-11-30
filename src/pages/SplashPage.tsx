import { Link } from "react-router";


export default function SplashPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 p-4 text-center">
      <div className="flex h-24 w-24 items-center justify-center rounded-full border text-4xl font-bold">D</div>
      <h1 className="text-2xl font-bold">Disclike</h1>
      <p className="text-sm text-muted-foreground">Memeriksa sesi login...</p>
      <div className="flex gap-3 text-sm">
        <Link to="/" className="underline">Sesi aktif: Dashboard</Link>
        <Link to="/login" className="underline">Tidak ada sesi: Login</Link>
      </div>
    </div>
  );
}
