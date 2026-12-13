import { useState } from 'react';
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
} from 'react-router-dom';

import Login from './components/Login';
import Feed from './components/Feed';
import Profile from './components/Profile';
import PostDetail from './components/PostDetail';
import Conversations from './components/Conversations';

import type { LoginResponse, User } from './types';
import './App.css';

export default function App() {
  const [session, setSession] =
    useState<LoginResponse | null>(null);

  const navigate = useNavigate();

  function handleUserUpdate(user: User) {
    setSession((previous) =>
      previous ? { ...previous, user } : null,
    );
  }

  function handleLogout() {
    setSession(null);
    navigate('/', { replace: true });
  }

  if (!session) {
    return <Login onLogin={setSession} />;
  }

  return (
    <main className="app-container">
      <header className="app-header">
        <h1>CampusConnect</h1>

        <button onClick={handleLogout}>
          Log out
        </button>
      </header>

      <div className="app-layout">
        <div className="main-column">
          <Routes>
            <Route
              path="/"
              element={
                <>
                  <Profile
                    user={session.user}
                    token={session.access_token}
                    onUpdate={handleUserUpdate}
                  />

                  <Feed
                    user={session.user}
                    token={session.access_token}
                  />
                </>
              }
            />

            <Route
              path="/posts/:id"
              element={
                <PostDetail
                  user={session.user}
                  token={session.access_token}
                />
              }
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </div>

        <Conversations
          user={session.user}
          token={session.access_token}
        />
      </div>
    </main>
  );
}