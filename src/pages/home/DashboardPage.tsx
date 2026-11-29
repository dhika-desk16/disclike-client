
import {
  Activity,
  Bell,
  ChevronRight,
  CirclePlus,
  Compass,
  Headphones,
  MessageCircle,
  Mic,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Users,
  Video,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Data komunitas pengguna
const communities = [
  { id: 1, name: "Komunitas A", initial: "A" },
  { id: 2, name: "Komunitas B", initial: "B" },
  { id: 3, name: "Komunitas C", initial: "C" },
];

// Data direct messages
const directMessages = [
  { id: 1, name: "Andi", initial: "A", unread: 2 },
  { id: 2, name: "Budi", initial: "B", unread: 0 },
  { id: 3, name: "Citra", initial: "C", unread: 1 },
  { id: 4, name: "Dewi", initial: "D", unread: 0 },
];

// Data pesan terbaru
const recentMessages = [
  { id: 1, name: "Andi", initial: "A", message: "Oke, nanti saya kirim..." },
  { id: 2, name: "Citra", initial: "C", message: "Meeting jam 3 ya" },
  { id: 3, name: "Budi", initial: "B", message: "Terima kasih!" },
];

// Data notifikasi
const notifications = [
  { id: 1, message: "Andi mengirim permintaan pertemanan", time: "5 mnt lalu" },
  { id: 2, message: "Citra membalas pesan Anda di #general", time: "5 mnt lalu" },
  { id: 3, message: "Anda diundang ke Komunitas D", time: "5 mnt lalu" },
];

// Data pengguna yang sedang aktif
const activeUsers = [
  { id: 1, name: "Andi", initial: "A", status: "Sedang aktif" },
  { id: 2, name: "Budi", initial: "B", status: "Sedang aktif" },
  { id: 3, name: "Citra", initial: "C", status: "Sedang aktif" },
];

// Komponen avatar yang dapat digunakan kembali
function UserAvatar({
  initial,
  className = "",
}: {
  initial: string;
  className?: string;
}) {
  return (
    <Avatar className={`border border-border ${className}`}>
      <AvatarFallback className="bg-muted text-foreground">
        {initial}
      </AvatarFallback>
    </Avatar>
  );
}

// Komponen judul section
function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-sm font-semibold tracking-tight">
      {children}
    </h2>
  );
}

// Halaman dashboard utama
export default function DashboardPage() {
  return (
    <div className="flex h-dvh min-h-[600px] overflow-hidden bg-background text-foreground">

      {/* Community navigation rail */}
      <aside className="hidden w-14 shrink-0 flex-col items-center border-r bg-muted/40 py-3 sm:flex">
        <div className="flex flex-col items-center gap-3">
          <Button
            variant="secondary"
            size="icon"
            className="size-10 rounded-full border"
            aria-label="Home"
          >
            <MessageCircle className="size-5" />
          </Button>

          <div className="h-px w-8 bg-border" />

          {["A", "B", "C"].map((item) => (
            <Button
              key={item}
              variant="outline"
              size="icon"
              className="size-10 rounded-full"
              aria-label={`Komunitas ${item}`}
            >
              {item}
            </Button>
          ))}

          <Button
            variant="outline"
            size="icon"
            className="size-10 rounded-full border-dashed"
            aria-label="Tambah komunitas"
          >
            <Plus className="size-5" />
          </Button>
        </div>
      </aside>

      {/* Direct message sidebar */}
      <aside className="hidden w-52 shrink-0 flex-col border-r bg-muted/20 md:flex lg:w-60">

        {/* Search */}
        <div className="p-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari atau mulai percakapan"
              className="h-9 pl-9 text-xs"
            />
          </div>
        </div>

        {/* Main navigation */}
        <nav className="space-y-1 px-2">
          {[
            { label: "Friends", icon: Users },
            { label: "Notifications", icon: Bell, count: 3 },
            { label: "Profile", icon: Activity },
            { label: "Settings", icon: Settings },
          ].map(({ label, icon: Icon, count }) => (
            <Button
              key={label}
              variant="ghost"
              className="h-9 w-full justify-start gap-3 text-sm font-normal"
            >
              <Icon className="size-4 text-muted-foreground" />
              <span>{label}</span>
              {count && (
                <Badge variant="secondary" className="ml-auto">
                  {count}
                </Badge>
              )}
            </Button>
          ))}
        </nav>

        {/* Direct messages */}
        <div className="mt-5 px-3">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-muted-foreground">
              Direct Messages
            </span>
            <Button variant="ghost" size="icon" className="size-6">
              <Plus className="size-4" />
            </Button>
          </div>

          <div className="space-y-1">
            {directMessages.map((user) => (
              <Button
                key={user.id}
                variant="ghost"
                className="h-10 w-full justify-start gap-2 px-2"
              >
                <UserAvatar initial={user.initial} className="size-6" />
                <span className="flex-1 truncate text-left text-sm">
                  {user.name}
                </span>
                {user.unread > 0 && (
                  <Badge className="size-5 justify-center rounded-full p-0 text-[10px]">
                    {user.unread}
                  </Badge>
                )}
              </Button>
            ))}
          </div>
        </div>

        {/* Current user profile */}
        <div className="mt-auto border-t bg-muted/40 p-3">
          <div className="flex items-center gap-2">
            <UserAvatar initial="U" className="size-9" />

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">
                username_saya
              </p>
              <p className="text-[11px] text-muted-foreground">
                Online
              </p>
            </div>

            <Button variant="ghost" size="icon" className="size-8">
              <Mic className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" className="size-8">
              <Headphones className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" className="size-8">
              <Settings className="size-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main dashboard */}
      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl space-y-4 p-4 lg:p-5">

          {/* Welcome section */}
          <section className="flex flex-wrap items-center justify-between gap-4 border bg-card p-4">
            <div className="flex items-center gap-3">
              <UserAvatar initial="U" className="size-12" />

              <div>
                <h1 className="text-lg font-semibold">
                  Halo, username_saya
                </h1>

                <p className="mb-1 text-xs text-muted-foreground">
                  Status kehadiran:
                </p>

                <Select defaultValue="online">
                  <SelectTrigger className="h-8 w-32 text-xs">
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">Online</SelectItem>
                    <SelectItem value="idle">Idle</SelectItem>
                    <SelectItem value="dnd">Do Not Disturb</SelectItem>
                    <SelectItem value="invisible">Invisible</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button className="min-w-20">
                <Plus className="mr-1 size-4" />
                Create
              </Button>
              <Button variant="outline" className="min-w-20">
                Join
              </Button>
            </div>
          </section>

          {/* Communities and recent messages */}
          <div className="grid gap-4 lg:grid-cols-2">

            {/* Communities */}
            <section className="border bg-card p-3">
              <div className="mb-3 flex items-center justify-between">
                <SectionHeading>Komunitas Saya</SectionHeading>
              </div>

              <div className="space-y-2">
                {communities.map((community) => (
                  <Button
                    key={community.id}
                    variant="outline"
                    className="h-12 w-full justify-start gap-3 rounded-none"
                  >
                    <UserAvatar
                      initial={community.initial}
                      className="size-8"
                    />
                    <span className="text-sm font-normal">
                      {community.name}
                    </span>
                  </Button>
                ))}
              </div>

              <div className="mt-3 flex justify-end">
                <Button variant="link" size="sm" className="text-xs">
                  Lihat semua <ChevronRight className="size-3" />
                </Button>
              </div>
            </section>

            {/* Recent messages */}
            <section className="border bg-card p-3">
              <div className="mb-3">
                <SectionHeading>Pesan Terbaru</SectionHeading>
              </div>

              <div className="space-y-2">
                {recentMessages.map((item) => (
                  <Button
                    key={item.id}
                    variant="outline"
                    className="h-auto min-h-12 w-full justify-start gap-3 rounded-none py-2"
                  >
                    <UserAvatar
                      initial={item.initial}
                      className="size-8"
                    />

                    <div className="min-w-0 text-left">
                      <p className="text-xs font-semibold">
                        {item.name}
                      </p>
                      <p className="truncate text-xs font-normal text-muted-foreground">
                        {item.message}
                      </p>
                    </div>
                  </Button>
                ))}
              </div>

              <div className="mt-3 flex justify-end">
                <Button variant="link" size="sm" className="text-xs">
                  Buka DM <ChevronRight className="size-3" />
                </Button>
              </div>
            </section>
          </div>

          {/* Recent notifications */}
          <section className="border bg-card p-3">
            <div className="mb-3">
              <SectionHeading>Notifikasi Terbaru</SectionHeading>
            </div>

            <div className="space-y-2">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className="flex min-h-12 items-center gap-3 border p-3"
                >
                  <span className="size-2.5 shrink-0 rounded-full bg-primary" />

                  <p className="min-w-0 flex-1 text-xs">
                    {notification.message}
                  </p>

                  <span className="shrink-0 text-[10px] text-muted-foreground">
                    {notification.time}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Active users sidebar */}
      <aside className="hidden w-48 shrink-0 border-l bg-muted/20 p-3 xl:block">
        <h2 className="mb-4 text-xs font-semibold uppercase">
          Active Now
        </h2>

        <div className="space-y-4">
          {activeUsers.map((user) => (
            <div key={user.id} className="flex items-center gap-2">
              <div className="relative">
                <UserAvatar initial={user.initial} className="size-9" />
                <span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-background bg-green-500" />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-semibold">{user.name}</p>
                <p className="truncate text-[10px] text-muted-foreground">
                  {user.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
