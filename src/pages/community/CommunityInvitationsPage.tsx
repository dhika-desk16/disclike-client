
export default function CommunityInvitationsPage() {
  return (
    <div className="space-y-4 p-4 lg:p-8">
      <h1 className="text-xl font-bold">Invitations</h1>
      <div className="rounded border border-dashed p-4 text-xs text-muted-foreground">
        Form buat invitation: masa berlaku, batas penggunaan, perlu persetujuan admin, tombol Generate
      </div>
      <div className="rounded border border-dashed p-4 text-xs text-muted-foreground">Tabel invitation: kode, pembuat, penggunaan, kedaluwarsa, Revoke</div>
    </div>
  );
}
