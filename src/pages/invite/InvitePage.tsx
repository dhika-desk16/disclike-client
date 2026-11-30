import { Link, useParams } from "react-router";

export default function InvitePage() {
  const { code } = useParams();
  return (
    <div className="mx-auto max-w-md space-y-3 p-4">
      <h1 className="text-xl font-bold">Undangan Komunitas</h1>
      <p className="text-sm text-muted-foreground">Kode: {code}</p>
      <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">
        Info komunitas / status invitation (tidak valid, kedaluwarsa, penuh, menunggu persetujuan admin)
      </div>
      <div className="flex gap-2 text-sm">
        <Link to="/" className="rounded border px-3 py-1.5">Batal</Link>
        <Link to="/community/1" className="rounded border px-3 py-1.5 font-semibold">Join</Link>
      </div>
    </div>
  );
}
