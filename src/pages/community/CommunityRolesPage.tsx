export default function CommunityRolesPage() {
  return (
    <div className="space-y-4 p-4 lg:p-8">
      <h1 className="text-xl font-bold">Roles &amp; Permissions</h1>
      <div className="grid gap-4 md:grid-cols-[200px_1fr]">
        <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">Daftar role: Owner, Admin, Moderator, Member + Buat Role</div>
        <div className="rounded border border-dashed p-3 text-xs text-muted-foreground">Toggle permission untuk role terpilih</div>
      </div>
    </div>
  );
}
