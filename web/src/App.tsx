import { useEffect, useState } from 'react';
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
import Brand from './components/Brand';

import {
  loadSession,
  saveSession,
  clearSession,
  getTokenExpiration,
} from './utils/session';

import type { LoginResponse, User } from './types';
import './App.css';

export default function App() {
  const [session, setSession] =
    useState<LoginResponse | null>(loadSession);

  const navigate = useNavigate();

  // AUTOMATIC SESSION EXPIRATION

  useEffect(() => {
    if (!session) {
      return;
    }

    const expiresAt = getTokenExpiration(
      session.access_token,
    );

    const remainingTime = expiresAt - Date.now();

    function expireSession() {
      clearSession();
      setSession(null);
      navigate('/', { replace: true });
    }

    if (remainingTime <= 0) {
      expireSession();
      return;
    }

    const timeout = window.setTimeout(
      expireSession,
      remainingTime,
    );

    function checkExpiration() {
      if (Date.now() >= expiresAt) {
        expireSession();
      }
    }

    window.addEventListener(
      'focus',
      checkExpiration,
    );

    document.addEventListener(
      'visibilitychange',
      checkExpiration,
    );

    return () => {
      window.clearTimeout(timeout);

      window.removeEventListener(
        'focus',
        checkExpiration,
      );

      document.removeEventListener(
        'visibilitychange',
        checkExpiration,
      );
    };
  }, [session, navigate]);

  // UPDATE USER PROFILE

  function handleUserUpdate(updatedUser: User) {
    if (!session) {
      return;
    }

    const updatedSession: LoginResponse = {
      ...session,
      user: updatedUser,
    };

    saveSession(updatedSession);
    setSession(updatedSession);
  }

  // LOGOUT

  function handleLogout() {
    clearSession();
    setSession(null);
    navigate('/', { replace: true });
  }

  // LOGIN

  function handleLogin(response: LoginResponse) {
    saveSession(response);
    setSession(response);
  }

  // UNAUTHENTICATED VIEW

  if (!session) {
    return <Login onLogin={handleLogin} />;
  }

  // AUTHENTICATED VIEW

  return (
    <main className="app-container">
      <header className="app-header">
        <Brand />

        <div className="header-user">
          <span className="header-user-name">
            {session.user.name}
          </span>

          <button onClick={handleLogout}>
            Log out
          </button>
        </div>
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