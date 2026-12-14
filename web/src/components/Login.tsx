import { useState } from 'react';
import type { FormEvent } from 'react';

import type { LoginResponse } from '../types';
import { apiRequest } from '../api/client';

import Brand from './Brand';
import Register from './Register';

interface LoginProps {
  onLogin: (response: LoginResponse) => void;
}

export default function Login({
  onLogin,
}: LoginProps) {
  // AUTHENTICATION MODE

  const [mode, setMode] =
    useState<'login' | 'register'>('login');

  // LOGIN FORM STATE

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // SWITCH AUTHENTICATION MODE

  function showRegistration() {
    setError('');
    setSuccess('');
    setPassword('');
    setMode('register');
  }

  function showLogin(message?: string) {
    setError('');
    setPassword('');
    setSuccess(message ?? '');
    setMode('login');
  }

  // SIGN IN

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (loading) {
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await apiRequest<LoginResponse>(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({
            email,
            password,
          }),
        },
      );

      onLogin(response);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Login failed',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className={`login-page ${
        mode === 'register' ? 'register-page' : ''
      }`}
    >
      {/* SHARED BRANDING SECTION */}

      <section className="login-brand">
        <Brand />

        <div className="login-intro">
          <span className="login-eyebrow">
            {mode === 'login'
              ? 'Built for students'
              : 'Find your community'}
          </span>

          {mode === 'login' ? (
            <h2>
              Learning is better
              <br />
              <strong>together.</strong>
            </h2>
          ) : (
            <h2>
              Your next connection
              <br />
              <strong>starts here.</strong>
            </h2>
          )}

          <p>
            Connect with classmates, share knowledge
            and stay in touch with your educational
            community.
          </p>

          <div className="login-features">
            <span>Community feed</span>
            <span>Private messaging</span>
            <span>Study together</span>
          </div>
        </div>

        <footer className="login-brand-footer">
          CampusConnect · Made for student communities
        </footer>
      </section>

      {/* AUTHENTICATION SECTION */}

      <section className="login-form-area">
        {mode === 'register' ? (
          <Register
            onLogin={onLogin}
            onSwitchToLogin={showLogin}
          />
        ) : (
          <div className="login-card">
            <h2>Welcome back</h2>

            <p>
              Sign in to your campus community.
            </p>

            {success && (
              <p
                className="success auth-success"
                role="status"
              >
                {success}
              </p>
            )}

            <form onSubmit={handleSubmit}>
              <label htmlFor="email">
                Email address
              </label>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                autoComplete="email"
                disabled={loading}
                required
              />

              <label htmlFor="password">
                Password
              </label>

              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                autoComplete="current-password"
                disabled={loading}
                required
              />

              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
              >
                {loading
                  ? 'Signing in...'
                  : 'Sign in'}
              </button>
            </form>

            <div className="auth-switch">
              <span>New to CampusConnect?</span>

              <button
                type="button"
                className="text-button"
                disabled={loading}
                onClick={showRegistration}
              >
                Create an account
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}