export default function CommunityTextChannelPage() {
  return (
    <div className="flex h-full min-h-[560px] overflow-hidden">
      {/* Channel sidebar */}
      <aside className="hidden w-48 shrink-0 border-r bg-muted/20 p-3 text-xs md:block">
        Channel Sidebar
      </aside>

      {/* Area chat */}
      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-10 shrink-0 items-center border-b px-3 text-sm font-bold"># general</header>
        <div className="flex-1 overflow-y-auto p-4 text-sm text-muted-foreground">Daftar pesan</div>
        <footer className="shrink-0 border-t p-3 text-sm text-muted-foreground">Message composer</footer>
      </section>

      {/* Member sidebar */}
      <aside className="hidden w-48 shrink-0 border-l bg-muted/20 p-3 text-xs lg:block">
        Member Sidebar
      </aside>
    </div>
  );
}
