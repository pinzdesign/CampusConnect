import { io } from 'socket.io-client';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:3000';

export function createSocket(token: string) {
  return io(API_URL, {
    auth: {
      token,
    },
    transports: ['websocket'],
    autoConnect: false,
  });
}