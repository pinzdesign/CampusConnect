import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Post, User } from '../types';
import { apiRequest } from '../api/client';

interface FeedProps {
  user: User;
  token: string;
}

export default function Feed({ user, token }: FeedProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<Post[]>('/posts', {}, token)
      .then(setPosts)
      .catch((error: Error) => setError(error.message))
      .finally(() => setLoading(false));
  }, [token]);

  function resetForm() {
    setTitle('');
    setContent('');
    setEditingId(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError('');

    try {
      const post = await apiRequest<Post>(
        editingId === null ? '/posts' : `/posts/${editingId}`,
        {
          method: editingId === null ? 'POST' : 'PATCH',
          body: JSON.stringify({ title, content }),
        },
        token,
      );

      if (editingId === null) {
        setPosts((previous) => [post, ...previous]);
      } else {
        setPosts((previous) =>
          previous.map((item) =>
            item.id === post.id ? post : item,
          ),
        );
      }

      resetForm();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : 'Operation failed',
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditing(post: Post) {
    setEditingId(post.id);
    setTitle(post.title);
    setContent(post.content);
    setError('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function deletePost(id: number) {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    setSaving(true);
    setError('');

    try {
      await apiRequest(
        `/posts/${id}`,
        { method: 'DELETE' },
        token,
      );

      setPosts((previous) =>
        previous.filter((post) => post.id !== id),
      );

      if (editingId === id) {
        resetForm();
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : 'Deletion failed',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="feed">
      <section className="panel">
        <h2>
          {editingId === null ? 'Create a post' : 'Edit post'}
        </h2>

        <form className="post-form" onSubmit={handleSubmit}>
          <label htmlFor="post-title">Title</label>

          <input
            id="post-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What would you like to discuss?"
            maxLength={200}
            required
          />

          <label htmlFor="post-content">Content</label>

          <textarea
            id="post-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write something..."
            rows={4}
            maxLength={5000}
            required
          />

          <div className="button-group">
            <button type="submit" disabled={saving}>
              {saving
                ? 'Saving...'
                : editingId === null
                  ? 'Create post'
                  : 'Save changes'}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {error && <p className="error" role="alert">{error}</p>}
      </section>

      <div className="feed-heading">
        <h2>Community feed</h2>
        <span>{posts.length} posts loaded</span>
      </div>

      {loading && <p>Loading posts...</p>}

      {!loading && !error && posts.length === 0 && (
        <p>No posts in your community yet.</p>
      )}

      {posts.map((post) => (
        <article className="panel post-card" key={post.id}>
          <div className="post-meta">
            <strong>
              {post.user_id === user.id
                ? user.name
                : `Student #${post.user_id}`}
            </strong>

            <span>
              {new Date(post.created_at).toLocaleString()}
            </span>
          </div>

          <h3>{post.title}</h3>
          <p className="post-content">{post.content}</p>

          {post.user_id === user.id && (
            <div className="button-group">
              <button
                className="secondary-button"
                onClick={() => startEditing(post)}
                disabled={saving}
              >
                Edit
              </button>

              <button
                className="danger-button"
                onClick={() => deletePost(post.id)}
                disabled={saving}
              >
                Delete
              </button>
            </div>
          )}
        </article>
      ))}
    </section>
  );
}