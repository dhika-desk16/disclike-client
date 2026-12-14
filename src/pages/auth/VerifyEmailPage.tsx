
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { Button } from '@/components/ui/button';
import { authService } from '@/features/auth/auth.service';
import { getApiErrorMessage } from '@/lib/api';

type VerificationResult =
    | {
        token: string;
        status: 'success';
        message: string;
    }
    | {
        token: string;
        status: 'error';
        message: string;
    };

type VerificationStatus =
    | 'loading'
    | 'success'
    | 'error'
    | 'missing-token';

export default function VerifyEmailPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const token = searchParams.get('token');

    const [result, setResult] = useState<VerificationResult | null>(null);

    const verificationRequestRef = useRef<{
        token: string;
        promise: ReturnType<typeof authService.verifyEmail>;
    } | null>(null);

    const status: VerificationStatus = !token
        ? 'missing-token'
        : result?.token === token
            ? result.status
            : 'loading';

    const errorMessage =
        result?.token === token && result.status === 'error'
            ? result.message
            : '';

    useEffect(() => {
        if (!token) return;

        let isMounted = true;

        let request = verificationRequestRef.current;

        if (!request || request.token !== token) {
            const promise = authService.verifyEmail({ token });

            request = {
                token,
                promise,
            };

            verificationRequestRef.current = request;
        }

        request.promise
            .then((response) => {
                if (!isMounted) return;

                if (response.verified) {
                    setResult({
                        token,
                        status: 'success',
                        message: 'Email berhasil diverifikasi.',
                    });
                } else {
                    setResult({
                        token,
                        status: 'error',
                        message: 'Verifikasi email belum berhasil.',
                    });
                }
            })
            .catch((error: unknown) => {
                if (!isMounted) return;

                setResult({
                    token,
                    status: 'error',
                    message: getApiErrorMessage(
                        error,
                        'Verifikasi email gagal. Tautan mungkin sudah kedaluwarsa atau tidak valid.',
                    ),
                });
            });

        return () => {
            isMounted = false;
        };
    }, [token]);

    return (
        <div className="space-y-5 text-center">
            {status === 'loading' && (
                <>
                    <h1 className="text-xl font-bold">
                        Memverifikasi Email
                    </h1>

                    <p className="text-sm text-muted-foreground">
                        Mohon tunggu. Kami sedang memverifikasi alamat email Anda.
                    </p>
                </>
            )}

            {status === 'success' && (
                <>
                    <h1 className="text-xl font-bold">
                        Email Berhasil Diverifikasi
                    </h1>

                    <p className="text-sm text-muted-foreground">
                        Akun Anda sudah terverifikasi. Silakan login untuk
                        melanjutkan.
                    </p>

                    <Button
                        type="button"
                        className="w-full"
                        onClick={() => navigate('/login')}
                    >
                        Masuk ke Akun
                    </Button>
                </>
            )}

            {status === 'error' && (
                <>
                    <h1 className="text-xl font-bold">
                        Verifikasi Gagal
                    </h1>

                    <p
                        role="alert"
                        className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                    >
                        {errorMessage}
                    </p>

                    <p className="text-sm text-muted-foreground">
                        Tautan mungkin sudah kedaluwarsa atau tidak valid.
                        Silakan meminta email verifikasi baru.
                    </p>

                    <Button
                        type="button"
                        className="w-full"
                        variant="outline"
                        onClick={() => navigate('/login')}
                    >
                        Kembali ke Login
                    </Button>
                </>
            )}

            {status === 'missing-token' && (
                <>
                    <h1 className="text-xl font-bold">
                        Token Tidak Ditemukan
                    </h1>

                    <p
                        role="alert"
                        className="text-sm text-muted-foreground"
                    >
                        Tautan verifikasi tidak memiliki token. Silakan
                        periksa kembali tautan dari email Anda.
                    </p>

                    <Button
                        type="button"
                        className="w-full"
                        variant="outline"
                        onClick={() => navigate('/login')}
                    >
                        Kembali ke Login
                    </Button>
                </>
            )}
        </div>
    );
}
