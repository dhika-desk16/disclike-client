import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';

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

type VerificationStatus = 'loading' | 'success' | 'error' | 'missing-token';

const primaryButtonClass =
  'flex h-11 w-full items-center justify-center rounded bg-[#5865f2] text-sm font-medium text-white transition hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-50';
const secondaryButtonClass =
  'flex h-11 w-full items-center justify-center rounded bg-[#4e5058] text-sm font-medium text-white transition hover:bg-[#6d6f78]';
const alertClass =
  'rounded-md border border-[#f23f43]/40 bg-[#f23f43]/10 px-3 py-2.5 text-left text-sm text-[#f23f43]';
const linkClass = 'font-medium text-[#00a8fc] hover:underline';
const iconBase =
  'mx-auto flex h-14 w-14 items-center justify-center rounded-full text-2xl font-bold';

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
    result?.token === token && result.status === 'error' ? result.message : '';

  useEffect(() => {
    if (!token) return;

    let isMounted = true;

    let request = verificationRequestRef.current;

    if (!request || request.token !== token) {
      const promise = authService.verifyEmail({ token });

      request = { token, promise };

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
    <div className="space-y-6 text-center">
      {status === 'loading' && (
        <>
          <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-[#4e5058] border-t-[#5865f2]" />

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-white">Memverifikasi Email</h1>
            <p className="text-sm text-[#b5bac1]">
              Mohon tunggu. Kami sedang memverifikasi alamat email Anda.
            </p>
          </div>
        </>
      )}

      {status === 'success' && (
        <>
          <div className={`${iconBase} bg-[#3ba55d]/15 text-[#3ba55d]`}>✓</div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-white">
              Email Berhasil Diverifikasi
            </h1>
            <p className="text-sm text-[#b5bac1]">
              Akun Anda sudah terverifikasi. Silakan login untuk melanjutkan.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className={primaryButtonClass}
          >
            Masuk ke Akun
          </button>
        </>
      )}

      {status === 'error' && (
        <>
          <div className={`${iconBase} bg-[#f23f43]/15 text-[#f23f43]`}>✕</div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-white">Verifikasi Gagal</h1>
            <p className="text-sm text-[#b5bac1]">
              Tautan mungkin sudah kedaluwarsa atau tidak valid.
            </p>
          </div>

          <p role="alert" className={alertClass}>
            {errorMessage}
          </p>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => navigate('/resend-verification')}
              className={primaryButtonClass}
            >
              Kirim Ulang Email Verifikasi
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className={secondaryButtonClass}
            >
              Kembali ke Login
            </button>
          </div>
        </>
      )}

      {status === 'missing-token' && (
        <>
          <div className={`${iconBase} bg-[#faa61a]/15 text-[#faa61a]`}>!</div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-white">
              Token Tidak Ditemukan
            </h1>
            <p role="alert" className="text-sm text-[#b5bac1]">
              Tautan verifikasi tidak memiliki token. Silakan periksa kembali
              tautan dari email Anda.
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className={secondaryButtonClass}
            >
              Kembali ke Login
            </button>
            <p className="text-sm text-[#949ba4]">
              Perlu email baru?{' '}
              <Link to="/resend-verification" className={linkClass}>
                Kirim ulang
              </Link>
            </p>
          </div>
        </>
      )}
    </div>
  );
}