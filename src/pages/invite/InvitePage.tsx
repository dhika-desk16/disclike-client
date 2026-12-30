import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';

import { communityService } from '@/features/community/community.service';
import { getApiErrorMessage } from '@/lib/api';

import type {
    JoinCommunityInvitationResponse,
} from '@/features/community/community.types';

export default function InvitePage() {
    const { code } = useParams<{ code: string }>();
    const location = useLocation();
    const navigate = useNavigate();

    const autoJoinStarted = useRef(false);

    const [isJoining, setIsJoining] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] =
        useState<JoinCommunityInvitationResponse | null>(null);

    const handleJoin = useCallback(async () => {
        if (!code || isJoining) return;

        setIsJoining(true);
        setError(null);

        try {
            const response =
                await communityService.joinCommunityInvitation(code);

            setResult(response);

            if (response.status === 'joined') {
                navigate(`/community/${response.communityId}`, {
                    replace: true,
                });
            }
        } catch (err) {
            const errorMessage = getApiErrorMessage(err);

            if (errorMessage.includes('Refresh token is required')) {
                navigate('/login', {
                    replace: true,
                    state: {
                        from: {
                            pathname: location.pathname,
                            search: location.search,
                            hash: location.hash,
                        },
                        autoJoinInvitation: true,
                    },
                });

                return;
            }

            setError(errorMessage);
        } finally {
            setIsJoining(false);
        }
    }, [code, isJoining, navigate, location.pathname, location.search]);
    useEffect(() => {
        const state = location.state as {
            autoJoinInvitation?: boolean;
        } | null;

        if (!state?.autoJoinInvitation || autoJoinStarted.current) {
            return;
        }

        autoJoinStarted.current = true;

        navigate(location.pathname, {
            replace: true,
            state: null,
        });

        void handleJoin();
    }, [location.state, location.pathname, navigate, handleJoin]);

    return (
        <div className="flex min-h-dvh items-center justify-center bg-[#18191c] p-4 text-[#dbdee1]">
            <div className="w-full max-w-md overflow-hidden rounded-lg bg-[#2b2d31] shadow-xl">
                <div className="h-2 bg-[#5865f2]" />

                <div className="space-y-5 p-6">
                    <div className="space-y-2 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5865f2] text-2xl font-bold text-white">
                            D
                        </div>

                        <p className="pt-2 text-xs font-bold uppercase tracking-wide text-[#b5bac1]">
                            Anda diundang
                        </p>

                        <h1 className="text-2xl font-bold text-white">
                            Undangan Komunitas
                        </h1>

                        <p className="text-sm text-[#b5bac1]">
                            Anda diundang untuk bergabung ke sebuah komunitas
                            di Disclike.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wide text-[#b5bac1]">
                            Invitation Code
                        </p>

                        <p className="break-all rounded bg-[#101113] px-3 py-2.5 font-mono text-sm text-[#dbdee1]">
                            {code}
                        </p>
                    </div>

                    {error && (
                        <div
                            role="alert"
                            className="rounded-lg border border-[#f23f43]/40 bg-[#f23f43]/10 p-3 text-sm text-[#f23f43]"
                        >
                            {error}
                        </div>
                    )}

                    {result ? (
                        <div className="space-y-3 rounded-lg border border-[#3ba55d]/40 bg-[#3ba55d]/10 p-4">
                            <h2 className="font-semibold text-white">
                                {result.status === 'pending'
                                    ? 'Permintaan Bergabung Terkirim'
                                    : 'Berhasil Bergabung'}
                            </h2>

                            <p className="text-sm text-[#b5bac1]">
                                {result.message}
                            </p>

                            {result.status === 'pending' && (
                                <p className="text-sm text-[#dbdee1]">
                                    Permintaan Anda sedang menunggu persetujuan
                                    administrator komunitas.
                                </p>
                            )}

                            {result.status === 'joined' && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate(`/community/${result.communityId}`)
                                    }
                                    className="w-full rounded bg-[#248046] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1a6334]"
                                >
                                    Buka Komunitas
                                </button>
                            )}

                            {result.status === 'pending' && (
                                <Link
                                    to="/"
                                    className="block rounded bg-[#4e5058] px-4 py-2.5 text-center text-sm font-medium text-white transition hover:bg-[#6d6f78]"
                                >
                                    Kembali ke Dashboard
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="flex gap-3">
                            <Link
                                to="/"
                                className="flex-1 rounded bg-[#4e5058] px-4 py-2.5 text-center text-sm font-medium text-white transition hover:bg-[#6d6f78]"
                            >
                                Batal
                            </Link>

                            <button
                                type="button"
                                onClick={handleJoin}
                                disabled={!code || isJoining}
                                className="flex-1 rounded bg-[#248046] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1a6334] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isJoining ? 'Memproses...' : 'Join Community'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}