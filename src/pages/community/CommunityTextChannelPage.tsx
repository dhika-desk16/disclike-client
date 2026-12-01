
import { useState } from "react";
import { useParams } from "react-router";

type Message = {
  id: number;
  name: string;
  avatar: string;
  time: string;
  text: string;
  reactions?: string[];
};

const initialMessages: Message[] = [
  {
    id: 1,
    name: "Andi",
    avatar: "A",
    time: "10:02",
    text: "Selamat pagi semua, ada update untuk hari ini?",
    reactions: ["👍 1", "❤️ 1"],
  },
  {
    id: 2,
    name: "Citra",
    avatar: "C",
    time: "10:05",
    text: "Ada, rapat dimulai jam 3 sore.",
  },
  {
    id: 3,
    name: "username_saya",
    avatar: "U",
    time: "10:07",
    text: "Siap, saya hadir. (diedit)",
  },
  {
    id: 4,
    name: "Budi",
    avatar: "B",
    time: "10:10",
    text: "Saya kirim materinya nanti ya.",
  },
];

const members = [
  {
    status: "ONLINE",
    users: [
      { name: "Andi", avatar: "A" },
      { name: "username_saya", avatar: "U" },
    ],
  },
  {
    status: "IDLE",
    users: [{ name: "Budi", avatar: "B" }],
  },
  {
    status: "DO NOT DISTURB",
    users: [{ name: "Citra", avatar: "C" }],
  },
  {
    status: "OFFLINE",
    users: [
      { name: "Dewi", avatar: "D" },
      { name: "Eko", avatar: "E" },
    ],
  },
];

export default function CommunityChannelPage() {
  const { channelId } = useParams();

  const [messages, setMessages] = useState(initialMessages);
  const [newMessage, setNewMessage] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const sendMessage = () => {
    if (!newMessage.trim()) return;

    setMessages([
      ...messages,
      {
        id: Date.now(),
        name: "username_saya",
        avatar: "U",
        time: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        text: newMessage,
      },
    ]);

    setNewMessage("");
    setReplyTo(null);
  };

  const deleteMessage = (id: number) => {
    setMessages(messages.filter((msg) => msg.id !== id));
  };

  const startEdit = (msg: Message) => {
    setEditingId(msg.id);
    setEditText(msg.text);
  };

  const saveEdit = () => {
    setMessages(
      messages.map((msg) =>
        msg.id === editingId
          ? { ...msg, text: editText + " (diedit)" }
          : msg
      )
    );
    setEditingId(null);
  };

  const filteredMessages = messages.filter((msg) =>
    msg.text.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-screen min-w-0 bg-white text-gray-900">

      {/* AREA CHAT */}
      <main className="flex min-w-0 flex-1 flex-col">

        {/* HEADER */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4">
          <div className="min-w-0">
            <h2 className="text-sm font-bold">
              # {channelId === "1" ? "general" : "general"}
            </h2>
            <p className="text-xs text-gray-500">
              Diskusi umum komunitas
            </p>
          </div>

          <input
            type="text"
            placeholder="Cari"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-36 rounded border px-3 py-1.5 text-xs outline-none focus:border-blue-500 sm:w-48"
          />
        </header>

        {/* DAFTAR PESAN */}
        <section className="flex-1 space-y-8 overflow-y-auto p-4">

          {filteredMessages.map((msg) => (
            <div key={msg.id} className="group">

              <div className="flex gap-3">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-gray-100 text-sm">
                  {msg.avatar}
                </div>

                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-bold">
                      {msg.name}
                    </span>
                    <span className="text-[10px] text-gray-500">
                      Hari ini {msg.time}
                    </span>
                  </div>

                  {editingId === msg.id ? (
                    <div className="mt-2 space-y-2">
                      <input
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full rounded border p-2 text-sm outline-none"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEditingId(null)}
                          className="rounded border px-3 py-1 text-xs"
                        >
                          Batal
                        </button>
                        <button
                          onClick={saveEdit}
                          className="rounded bg-black px-3 py-1 text-xs text-white"
                        >
                          Simpan
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-sm">
                      {msg.text}
                    </p>
                  )}

                  {msg.reactions && (
                    <div className="mt-3 flex gap-2">
                      {msg.reactions.map((reaction) => (
                        <button
                          key={reaction}
                          className="rounded-full border px-3 py-1 text-[10px] hover:bg-gray-100"
                        >
                          {reaction}
                        </button>
                      ))}
                    </div>
                  )}

                  {replyTo === msg.name && (
                    <p className="mt-2 text-xs text-blue-600">
                      Membalas pesan {msg.name}
                    </p>
                  )}

                  {/* TOMBOL AKSI */}
                  <div className="mt-3 flex flex-wrap gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                    <button
                      onClick={() =>
                        setMessages(messages.map((m) =>
                          m.id === msg.id
                            ? {
                                ...m,
                                reactions: [
                                  ...(m.reactions || []),
                                  "👍 1",
                                ],
                              }
                            : m
                        ))
                      }
                      className="rounded border px-3 py-1 text-xs hover:bg-gray-100"
                    >
                      React
                    </button>

                    <button
                      onClick={() => setReplyTo(msg.name)}
                      className="rounded border px-3 py-1 text-xs hover:bg-gray-100"
                    >
                      Reply
                    </button>

                    {msg.name === "username_saya" && (
                      <>
                        <button
                          onClick={() => startEdit(msg)}
                          className="rounded border px-3 py-1 text-xs hover:bg-gray-100"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => deleteMessage(msg.id)}
                          className="rounded border px-3 py-1 text-xs hover:bg-gray-100"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>

                </div>
              </div>
            </div>
          ))}

        </section>

        {/* INDIKATOR MENGETIK */}
        <div className="px-4 pb-2 text-[10px] italic text-gray-500">
          Andi sedang mengetik...
        </div>

        {/* MODE BALAS PESAN */}
        {replyTo && (
          <div className="mx-4 mb-2 flex justify-between rounded border bg-gray-50 p-2 text-xs">
            Membalas pesan {replyTo}
            <button onClick={() => setReplyTo(null)}>
              Batal
            </button>
          </div>
        )}

        {/* INPUT PESAN */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex shrink-0 items-center gap-3 border-t p-3"
        >
          <button
            type="button"
            className="text-xl font-bold"
            aria-label="Tambah lampiran"
          >
            +
          </button>

          <input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Kirim msg ke #general"
            className="min-w-0 flex-1 rounded border px-3 py-3 text-xs outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            className="rounded bg-black px-5 py-2 text-xs text-white hover:bg-gray-800"
          >
            Send
          </button>
        </form>

      </main>

      {/* SIDEBAR ANGGOTA */}
      <aside className="hidden w-44 shrink-0 overflow-y-auto border-l bg-gray-50 p-3 lg:block">

        {members.map((group) => (
          <section key={group.status} className="mb-5">

            <h3 className="mb-3 text-[10px] font-bold">
              {group.status} - {group.users.length}
            </h3>

            <div className="space-y-3">
              {group.users.map((user) => (
                <div
                  key={user.name}
                  className="flex items-center gap-2"
                >
                  <div className="relative">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full border bg-gray-200 text-xs">
                      {user.avatar}
                    </div>

                    <span
                      className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border ${
                        group.status === "ONLINE"
                          ? "bg-black"
                          : group.status === "IDLE"
                          ? "bg-gray-400"
                          : group.status === "DO NOT DISTURB"
                          ? "bg-black"
                          : "bg-white"
                      }`}
                    />
                  </div>

                  <span className="truncate text-[11px]">
                    {user.name}
                  </span>
                </div>
              ))}
            </div>

          </section>
        ))}

      </aside>

    </div>
  );
}
