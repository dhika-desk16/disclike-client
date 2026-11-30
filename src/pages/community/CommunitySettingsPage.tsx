export default function CommunitySettingsPage() {
  return (
    <div className="space-y-4 p-4 lg:p-8">
      <h1 className="text-xl font-bold">Overview Komunitas</h1>
      <div className="rounded border border-dashed p-6 text-xs text-muted-foreground">Banner &amp; ikon komunitas</div>
      <div className="max-w-md space-y-2 text-sm text-muted-foreground">
        <div className="rounded border p-2">Nama komunitas</div>
        <div className="rounded border p-2">Deskripsi</div>
        <div className="text-xs">Tombol: Batal, Save Changes</div>
      </div>
      <div className="max-w-md rounded border border-dashed p-3 text-xs text-muted-foreground">Danger Zone: Delete Community</div>
    </div>
  );
}
