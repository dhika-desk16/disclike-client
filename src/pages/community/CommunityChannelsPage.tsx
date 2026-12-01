
export default function CommunityChannelsPage() {
  return (
    <div className="space-y-4 p-4 lg:p-8">
      <div className="flex items-center justify-between pr-12">
        <h1 className="text-xl font-bold">Channels</h1>
        <span className="rounded border px-3 py-1.5 text-xs font-semibold">Create Channel update</span>
      </div>
      <div className="rounded border border-dashed p-4 text-xs text-muted-foreground">Tabel channel: nama, jenis (text / voice), kategori, aksi (Edit, Delete)</div>
    </div>
  );
}
