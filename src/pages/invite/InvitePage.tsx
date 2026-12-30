import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';

import authBackground from '@/assets/pictures/bg/background1.jpg';
import { communityService } from '@/features/community/community.service';
import type { JoinCommunityInvitationResponse } from '@/features/community/community.types';
import { getApiErrorMessage } from '@/lib/api';

const primaryClass =
    'flex-1 rounded-xl bg-[#5865f2] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-50';
const secondaryClass =
    'flex-1 rounded-xl border border-[#26262c] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#232329]';

export default function InvitePage() {
    const { code } = useParams<{ code: string }>();
    const location = useLocation();
    const navigate = useNavigate();

    const autoJoinStarted = useRef(false);

    const [isJoining, setIsJoining] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<JoinCommunityInvitationResponse | null>(null);

    const handleJoin = useCallback(async () => {
        if (!code || isJoining) return;

        setIsJoining(true);
        setError(null);

        try {
            const response = await communityService.joinCommunityInvitation(code);

            setResult(response);

            if (response.status === 'joined') {
                navigate(`/community/${response.communityId}`, { replace: true });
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
    }, [code, isJoining, navigate, location.pathname, location.search, location.hash]);

    useEffect(() => {
        const state = location.state as { autoJoinInvitation?: boolean } | null;

        if (!state?.autoJoinInvitation || autoJoinStarted.current) return;

        autoJoinStarted.current = true;

        navigate(location.pathname, { replace: true, state: null });

        void handleJoin();
    }, [location.state, location.pathname, navigate, handleJoin]);

    const isPendingApproval = result?.status === 'pending';

    return (
        <div className="relative isolate flex min-h-dvh items-center justify-center bg-[#111114] p-4 text-[#dbdee1]">
            <img src={authBackground} alt="" className="fixed inset-0 -z-10 size-full object-cover brightness-50" />

            <main className="w-full max-w-md rounded-3xl border border-[#26262c] bg-[#18181c] p-6 text-center shadow-2xl sm:p-8">
                <div className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-[#2b2b31] text-white">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21a7 7 0 0 1 14 0M19 8v6M16 11h6" />
                    </svg>
                </div>

                <p className="mt-5 text-sm text-[#949ba4]">Anda diundang</p>
                <h1 className="mt-1 text-2xl font-bold text-white">
                    {result
                        ? isPendingApproval
                            ? 'Permintaan terkirim'
                            : 'Berhasil bergabung'
                        : 'Bergabung ke komunitas'}
                </h1>
                <p className="mt-2 text-sm text-[#b5bac1]">
                    {result ? result.message : 'Seseorang mengajak Anda ke sebuah komunitas di Disclike.'}
                </p>
                {isPendingApproval && (
                    <p className="mt-2 text-sm text-[#f0b232]">Menunggu persetujuan administrator komunitas.</p>
                )}

                <div className="mt-6 rounded-xl border border-[#26262c] bg-[#0a0a0c] px-4 py-3 text-left">
                    <p className="text-xs text-[#949ba4]">Kode undangan</p>
                    <p className="mt-1 break-all font-mono text-sm font-semibold text-white">{code}</p>
                </div>

                {error && (
                    <p role="alert" className="mt-4 text-sm text-[#ff7a7d]">
                        {error}
                    </p>
                )}

                <div className="mt-6 flex gap-3">
                    {!result && (
                        <>
                            <Link to="/" className={secondaryClass}>
                                Batal
                            </Link>
                            <button type="button" onClick={() => void handleJoin()} disabled={!code || isJoining} className={primaryClass}>
                                {isJoining ? 'Memproses...' : 'Terima undangan'}
                            </button>
                        </>
                    )}
                    {result?.status === 'joined' && (
                        <button type="button" onClick={() => navigate(`/community/${result.communityId}`)} className={primaryClass}>
                            Buka komunitas
                        </button>
                    )}
                    {isPendingApproval && (
                        <Link to="/" className={secondaryClass}>
                            Kembali ke Dashboard
                        </Link>
                    )}
                </div>
            </main>
        </div>
    );
}