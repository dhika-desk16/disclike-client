import { useParams } from "react-router";


export default function CommunityTextChannelPage() {
  const { channelId = "1" } = useParams();
  return (
    <div className="flex h-full min-h-[560px] overflow-hidden">
      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center justify-between border-b px-3 text-sm">
          <span className="font-bold"># channel {channelId}</span>
          <span className="rounded border px-2 py-0.5 text-xs text-muted-foreground">Cari</span>
        </header>
        <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm text-muted-foreground">
          <div className="rounded border border-dashed p-3">Daftar pesan (Message): reply, reaksi, edit, hapus</div>
          <div className="text-xs italic">Andi sedang mengetik...</div>
        </div>
        <footer className="shrink-0 border-t p-3 text-sm text-muted-foreground">Message composer</footer>
      </section>
      <aside className="hidden w-48 shrink-0 border-l bg-muted/20 p-3 text-xs lg:block">
        <p className="font-semibold uppercase text-muted-foreground">Members</p>
        <p className="mt-2 text-muted-foreground">Online / Idle / DND / Offline</p>
      </aside>
    </div>
  );
}
