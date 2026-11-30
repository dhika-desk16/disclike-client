import { Link } from "react-router";


export default function ProfilePage() {
  return (
    <div className="space-y-4 p-4 lg:p-5">
      <div className="rounded border border-dashed p-8 text-xs text-muted-foreground">Banner</div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Display Name</h1>
          <p className="text-xs text-muted-foreground">@username - Online</p>
        </div>
        <Link to="/profile/edit" className="rounded border px-3 py-1.5 text-sm font-semibold">Edit Profile</Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">Tentang saya (bio)</div>
        <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">Statistik: komunitas, teman, bergabung sejak</div>
      </div>
    </div>
  );
}
