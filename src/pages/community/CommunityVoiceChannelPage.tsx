import { useParams } from "react-router";


export default function CommunityVoiceChannelPage() {
  const { channelId = "1" } = useParams();
  return (
    <div className="flex h-full min-h-[560px] flex-col">
      <header className="flex h-12 shrink-0 items-center border-b px-3 text-sm font-bold">(v) Voice channel {channelId}</header>
      <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-4 lg:grid-cols-3">
        {[1, 2, 3, 4, 5].map((n) => (
          <div key={n} className="flex h-32 items-center justify-center rounded border border-dashed text-xs text-muted-foreground">
            Peserta {n}
          </div>
        ))}
      </div>
      <footer className="flex shrink-0 items-center justify-center gap-2 border-t p-3 text-xs">
        <span className="rounded border px-3 py-1.5">Mic</span>
        <span className="rounded border px-3 py-1.5">Camera</span>
        <span className="rounded border px-3 py-1.5 font-semibold">Leave Room</span>
      </footer>
    </div>
  );
}
