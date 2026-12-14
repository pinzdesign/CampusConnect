import { useState } from 'react';
import type { FormEvent } from 'react';
import type { User } from '../types';
import { apiRequest } from '../api/client';

interface ProfileProps {
  user: User;
  token: string;
  onUpdate: (user: User) => void;
}

export default function Profile({
  user,
  token,
  onUpdate,
}: ProfileProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updatedUser = await apiRequest<User>(
        '/users/me',
        {
          method: 'PATCH',
          body: JSON.stringify({ name, email }),
        },
        token,
      );

      onUpdate(updatedUser);
      setEditing(false);
      setSuccess('Profile updated successfully.');
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Profile update failed',
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditing() {
    setName(user.name);
    setEmail(user.email);
    setError('');
    setSuccess('');
    setEditing(true);
  }

  return (
    <section className="panel profile-summary">
      <div className="profile-header">

        <div className="profile-info">
          <h2>Welcome, {user.name}!</h2>

          <p>{user.email}</p>

          <span className="community-tag">
            Community #{user.institution_education_id}
          </span>
        </div>

        {!editing && (
          <div className="profile-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={startEditing}
            >
              Edit profile
            </button>
          </div>
        )}
      </div>

      {editing && (
        <form
          className="post-form profile-form"
          onSubmit={handleSubmit}
        >
          <label htmlFor="profile-name">Name</label>

          <input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            maxLength={100}
            required
          />

          <label htmlFor="profile-email">Email</label>

          <input
            id="profile-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={255}
            required
          />

          <div className="button-group">
            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save profile'}
            </button>

            <button
              type="button"
              className="secondary-button"
              disabled={saving}
              onClick={() => {
                setEditing(false);
                setError('');
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="success" role="status">
          {success}
        </p>
      )}
    </section>
  );
}