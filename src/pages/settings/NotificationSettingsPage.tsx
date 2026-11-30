// Wireframe 23: Notifications, Presence & Voice
export default function NotificationSettingsPage() {
  return (
    <div className="space-y-4 p-4 lg:p-8">
      <h1 className="text-xl font-bold">Notifications, Presence &amp; Voice</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-2 text-sm text-muted-foreground">
          <h2 className="font-semibold text-foreground">Notifikasi</h2>
          <div className="rounded border border-dashed p-3 text-xs">Toggle: DM, mention, friend request, undangan, aktivitas komunitas</div>
        </section>
        <section className="space-y-2 text-sm text-muted-foreground">
          <h2 className="font-semibold text-foreground">Status Kehadiran</h2>
          <div className="rounded border border-dashed p-3 text-xs">Online / Idle / Do Not Disturb / Invisible</div>
        </section>
      </div>
      <section className="space-y-2 text-sm text-muted-foreground">
        <h2 className="font-semibold text-foreground">Voice &amp; Video</h2>
        <div className="rounded border border-dashed p-3 text-xs">Perangkat mikrofon &amp; kamera</div>
      </section>
    </div>
  );
}
