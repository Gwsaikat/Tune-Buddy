import { io } from 'socket.io-client';

// Same-origin: Vite proxies /socket.io to the Node server in dev,
// and the Node server serves the built app in production.
export const socket = io({ autoConnect: false, transports: ['websocket', 'polling'] });
