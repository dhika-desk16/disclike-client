
export default function CommunityMembersPage() {
  return (
    <div className="space-y-4 p-4 lg:p-8">
      <h1 className="text-xl font-bold">Members</h1>
      <div className="rounded border p-2 text-sm text-muted-foreground">Cari anggota / filter role</div>
      <div className="rounded border border-dashed p-4 text-xs text-muted-foreground">Tabel anggota: nama, role, tanggal bergabung, aksi (Kick)</div>
      <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">Permintaan bergabung (menunggu persetujuan): Setujui / Tolak</div>
    </div>
  );
}
