import { Navigate, Outlet, useLocation } from 'react-router';

import { useAuthStore } from './auth.store';


export default function ProtectedRoute() {
    const status = useAuthStore((state) => state.status);
    const location = useLocation();

    if (status === 'idle' || status === 'loading') {
        return null;
    }

    if (status !== 'authenticated') {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    return <Outlet />;
}
