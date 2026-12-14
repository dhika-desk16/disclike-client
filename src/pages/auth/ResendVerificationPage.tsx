
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

import { authService } from '@/features/auth/auth.service';
import { getApiErrorMessage } from '@/lib/api';

export default function ResendVerificationPage() {
    const [email, setEmail] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setErrorMessage('');

        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail) {
            setErrorMessage('Email wajib diisi.');
            return;
        }

        setIsLoading(true);

        try {
            await authService.resendVerification({
                email: normalizedEmail,
            });

            setIsSubmitted(true);
        } catch (error: unknown) {
            setErrorMessage(
                getApiErrorMessage(
                    error,
                    'Permintaan gagal diproses. Silakan coba kembali.',
                ),
            );
        } finally {
            setIsLoading(false);
        }
    }

    if (isSubmitted) {
        return (
            <div className="space-y-5 text-center">
                <div className="space-y-2">
                    <h1 className="text-xl font-bold">
                        Permintaan Diproses
                    </h1>

                    <p className="text-sm text-muted-foreground">
                        Jika akun memenuhi syarat, email verifikasi akan
                        dikirim. Silakan periksa inbox dan folder spam Anda.
                    </p>
                </div>

                <div className="rounded-md border p-3 text-left text-sm">
                    <p className="font-medium">Email tujuan</p>
                    <p className="mt-1 break-all text-muted-foreground">
                        {email.trim().toLowerCase()}
                    </p>
                </div>

                <Link
                    to="/login"
                    className="flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                >
                    Kembali ke Login
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-xl font-bold">
                    Kirim Ulang Email Verifikasi
                </h1>

                <p className="text-sm text-muted-foreground">
                    Masukkan alamat email yang digunakan saat registrasi.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <label
                        htmlFor="email"
                        className="text-sm font-medium"
                    >
                        Email
                    </label>

                    <Input
                        id="email"
                        type="email"
                        placeholder="nama@email.com"
                        autoComplete="email"
                        maxLength={254}
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        disabled={isLoading}
                        required
                    />
                </div>

                {errorMessage && (
                    <div
                        role="alert"
                        className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                    >
                        {errorMessage}
                    </div>
                )}

                <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading}
                >
                    {isLoading ? 'Memproses...' : 'Kirim Ulang Email'}
                </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
                Sudah melakukan verifikasi?{' '}
                <Link
                    to="/login"
                    className="font-medium text-foreground underline underline-offset-4"
                >
                    Masuk
                </Link>
            </p>
        </div>
    );
}
