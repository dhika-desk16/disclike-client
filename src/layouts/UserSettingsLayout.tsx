
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { authService } from '@/features/auth/auth.service';
import { useAuthStore } from '@/features/auth/auth.store';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded px-2 py-1.5 text-sm hover:bg-muted ${isActive ? 'bg-muted font-semibold' : ''
  }`;

export default function UserSettingsLayout() {
  const navigate = useNavigate();

  const clearSession = useAuthStore((state) => state.clearSession);

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {

      await authService.logout();
    } catch (error: unknown) {

      console.error('Logout request failed:', error);
    } finally {

      clearSession();


      navigate('/login', { replace: true });
    }
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <aside className="w-56 shrink-0 border-r bg-muted/30 p-3 lg:w-72">
        <p className="mb-3 text-xs font-semibold uppercase text-muted-foreground">
          Pengaturan Pengguna
        </p>

        <nav className="space-y-1" aria-label="Pengaturan pengguna">
          <NavLink to="/settings/account" className={navClass}>
            My Account &amp; Privacy
          </NavLink>

          <NavLink to="/settings/notifications" className={navClass}>
            Notifications, Presence &amp; Voice
          </NavLink>
        </nav>

        <hr className="my-3" />

        <Button
          type="button"
          variant="destructive"
          className="w-full justify-start"
          onClick={handleLogout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? 'Sedang keluar...' : 'Logout'}
        </Button>
      </aside>

      <main className="relative min-w-0 flex-1 overflow-y-auto">
        <Link
          to="/"
          aria-label="Tutup pengaturan"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border text-sm hover:bg-muted"
        >
          X
        </Link>

        <Outlet />
      </main>
    </div>
  );
}
