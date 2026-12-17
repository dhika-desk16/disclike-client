import { Outlet } from 'react-router';

export default function AuthLayout() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-[#1e1f22] p-4 text-[#dbdee1]">
      <span className="text-2xl font-extrabold tracking-tight text-white">
        Disclike
      </span>

      <div className="w-full max-w-md rounded-lg bg-[#313338] p-6 shadow-2xl sm:p-8">
        <Outlet />
      </div>
    </div>
  );
}