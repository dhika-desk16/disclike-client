
import { io } from 'socket.io-client';

export function createSocket(accessToken: string) {


    const socketOrigin = new URL(
        import.meta.env.VITE_API_BASE_URL,
    ).origin;

    return io(`${socketOrigin}/events`, {
        autoConnect: false,
        withCredentials: true,
        auth: {
            token: accessToken,
        },
    });
}
