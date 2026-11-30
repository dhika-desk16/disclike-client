import { useParams } from "react-router";


export default function DirectMessagePage() {
  const { conversationId } = useParams();

  if (!conversationId) {
    return (
      <div className="p-4 lg:p-5">
        <h1 className="text-xl font-bold">Direct Messages</h1>
        <p className="mt-1 text-sm text-muted-foreground">Pilih percakapan atau mulai pesan baru.</p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-[560px] overflow-hidden">
      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center border-b px-3 text-sm font-bold">Percakapan {conversationId}</header>
        <div className="flex-1 overflow-y-auto p-4 text-sm text-muted-foreground">
          <div className="rounded border border-dashed p-3">Daftar pesan (DmMessage)</div>
        </div>
        <footer className="shrink-0 border-t p-3 text-sm text-muted-foreground">Message composer</footer>
      </section>
      <aside className="hidden w-48 shrink-0 border-l bg-muted/20 p-3 text-xs lg:block">
        <p className="font-semibold uppercase text-muted-foreground">Profil</p>
        <p className="mt-2 text-muted-foreground">Avatar, bio, Unfriend, Block</p>
      </aside>
    </div>
  );
}
