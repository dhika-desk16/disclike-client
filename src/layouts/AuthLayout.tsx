import { Outlet } from 'react-router';

import authBackground from '@/assets/pictures/bg/background1.jpg';

const messages = [
  { name: 'Raka', color: '#f5a623', time: '19.02', text: 'Mabar jam 8 jadi, kan?' },
  { name: 'Sinta', color: '#3ba55d', time: '19.03', text: 'Jadi! Aku sudah di voice.' },
  { name: 'Bimo', color: '#eb459e', time: '19.04', text: 'Tunggu, lagi ambil kopi' },
];

export default function AuthLayout() {
  return (
    <div className="relative isolate min-h-dvh text-[#dbe3ee]">
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[#0f1b29] bg-cover bg-center"
        style={{ backgroundImage: `url(${authBackground})` }}
      />

      <div className="mx-auto grid min-h-dvh max-w-7xl grid-cols-[minmax(0,1fr)] content-center items-center gap-6 px-3 py-6 sm:gap-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,32rem)]">
        <aside className="w-full max-w-lg space-y-3 justify-self-center text-center lg:space-y-8 lg:justify-self-start lg:text-left">
          <span className="text-2xl font-extrabold tracking-tight text-white">
            Disclike
          </span>

          <p className="hidden text-balance text-2xl font-extrabold leading-tight tracking-tight text-white sm:block lg:text-4xl xl:text-5xl">
            Tempat ngobrol bareng temanmu.
          </p>

          <div className="hidden lg:block [@media(max-height:700px)]:lg:hidden">

            <div
              aria-hidden="true"
              className="max-w-md rounded-2xl border border-white/15 bg-[#08111c]/70 shadow-2xl backdrop-blur-xl"
            >
              <div className="border-b border-white/10 px-5 py-3 font-semibold text-white">
                # nongkrong
              </div>

              <ul className="space-y-4 p-5">
                {messages.map((message) => (
                  <li key={message.name} className="flex gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-[#08111c]"
                      style={{ backgroundColor: message.color }}
                    >
                      {message.name[0]}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {message.name}{' '}
                        <span className="text-xs font-normal text-[#8797ad]">
                          {message.time}
                        </span>
                      </p>
                      <p className="text-sm text-[#c5d0de]">{message.text}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-2 border-t border-white/10 px-5 py-3 text-sm text-[#5fd58a]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#3ba55d]" />
                Voice: Santai, 3 orang terhubung
              </div>
            </div>
          </div>
        </aside>

        <main className="w-full max-w-lg justify-self-center rounded-2xl border border-white/10 bg-[#0d1826]/90 p-5 shadow-2xl backdrop-blur-xl sm:p-8 xl:p-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}