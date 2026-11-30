import { Outlet } from "react-router";

export default function AuthLayout() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4 text-foreground">
      <div className="w-full max-w-sm rounded border p-6">
        <Outlet />
      </div>
    </div>
  );
}
