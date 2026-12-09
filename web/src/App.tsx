import { useState } from 'react';
import Login from './components/Login';
import Feed from './components/Feed';
import Profile from './components/Profile';
import type { LoginResponse, User } from './types';
import './App.css';

export default function App() {
  const [session, setSession] =
    useState<LoginResponse | null>(null);

  function handleUserUpdate(user: User) {
    setSession((previous) =>
      previous ? { ...previous, user } : null,
    );
  }

  if (!session) {
    return <Login onLogin={setSession} />;
  }

  return (
    <main className="app-container">
      <header className="app-header">
        <h1>CampusConnect</h1>

        <button onClick={() => setSession(null)}>
          Log out
        </button>
      </header>

      <Profile
        user={session.user}
        token={session.access_token}
        onUpdate={handleUserUpdate}
      />

      <Feed
        user={session.user}
        token={session.access_token}
      />
    </main>
  );
}