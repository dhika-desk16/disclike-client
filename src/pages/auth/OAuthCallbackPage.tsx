
import { useEffect } from 'react';
import { useNavigate } from 'react-router';

import { useAuthStore } from '@/features/auth/auth.store';

export default function OAuthCallbackPage() {
    const navigate = useNavigate();

    const status = useAuthStore((state) => state.status);

    useEffect(() => {
        if (status === 'authenticated') {
            navigate('/', { replace: true });
            return;
        }

        if (status === 'unauthenticated') {
            navigate('/login?oauth=failed', { replace: true });
        }
    }, [status, navigate]);

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="space-y-2 text-center">
                <h1 className="text-lg font-semibold">
                    Menyelesaikan autentikasi
                </h1>

                <p className="text-sm text-muted-foreground">
                    Mohon tunggu, kami sedang memulihkan sesi Anda.
                </p>
            </div>
        </div>
    );
}
