import { io } from 'socket.io-client';

const email =
  process.argv[2] || 'oliver@example.com';

const API_URL = 'http://localhost:3000';

const response = await fetch(
  `${API_URL}/auth/login`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      password: 'CampusDemo123!',
    }),
  },
);

if (!response.ok) {
  throw new Error(
    `Login failed: ${response.status}`,
  );
}

const session = await response.json();

const socket = io(API_URL, {
  auth: {
    token: session.access_token,
  },
  transports: ['websocket'],
});

socket.on('connect', () => {
  console.log(
    `Connected as ${session.user.name}`,
  );

  console.log('Socket ID:', socket.id);
  console.log('Waiting for messages...');
});

socket.on('message:new', (message) => {
  console.log('\nNEW MESSAGE RECEIVED');
  console.log(message);
});

socket.on('connect_error', (error) => {
  console.error(
    'Connection error:',
    error.message,
  );
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});