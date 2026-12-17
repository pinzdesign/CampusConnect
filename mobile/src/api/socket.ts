
import { io } from 'socket.io-client';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3000';

export function createSocket(token: string) {
  return io(API_URL, {
    auth: { token },
    transports: ['websocket'],
    autoConnect: false,
  });
}
