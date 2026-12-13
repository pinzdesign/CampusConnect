import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Post, User } from '../types';
import { apiRequest } from '../api/client';
import { Link, useSearchParams } from 'react-router-dom';

type SortOption = 'date' | 'name' | 'popularity';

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
  const [refreshKey, setRefreshKey] = useState(0);
  const [feedError, setFeedError] = useState('');
  const [likingId, setLikingId] = useState<number | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') ?? '';
  const requestedSort = searchParams.get('sort');
  const sort: SortOption =
    requestedSort === 'name' ||
    requestedSort === 'popularity'
      ? requestedSort
      : 'date';

  const [debouncedSearch, setDebouncedSearch] =
    useState(search.trim());

  function setSearch(value: string) {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);

        if (value) {
          params.set('search', value);
        } else {
          params.delete('search');
        }

        return params;
      },
      { replace: true },
    );
  }

  function setSort(value: SortOption) {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);

        params.set('sort', value);

        return params;
      },
      { replace: true },
    );
  }

  // DEBOUNCE SEARCH INPUT

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);

    return () => clearTimeout(timeout);
  }, [search]);

  // RETRIEVE FILTERED AND SORTED POSTS

  useEffect(() => {
    const controller = new AbortController();

    const params = new URLSearchParams();

    if (debouncedSearch) {
      params.set('search', debouncedSearch);
    }

    params.set('sort', sort);

    setLoading(true);
    setFeedError('');

    apiRequest<Post[]>(
      `/posts?${params.toString()}`,
      { signal: controller.signal },
      token,
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setPosts(data);
        }
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) {
          setFeedError(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [token, debouncedSearch, sort, refreshKey]);

  function resetForm() {
    setTitle('');
    setContent('');
    setEditingId(null);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setSaving(true);
    setError('');

    try {
      await apiRequest(
        editingId === null
          ? '/posts'
          : `/posts/${editingId}`,
        {
          method: editingId === null ? 'POST' : 'PATCH',
          body: JSON.stringify({ title, content }),
        },
        token,
      );

      resetForm();

      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Operation failed',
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
    if (
      !window.confirm(
        'Are you sure you want to delete this post?',
      )
    ) {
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

      if (editingId === id) {
        resetForm();
      }

      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Deletion failed',
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleLike(post: Post) {
    if (likingId !== null) {
      return;
    }

    setLikingId(post.id);
    setError('');

    try {
      await apiRequest(
        `/posts/${post.id}/like`,
        {
          method: post.liked_by_me ? 'DELETE' : 'PUT',
        },
        token,
      );

      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Like operation failed',
      );
    } finally {
      setLikingId(null);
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

      <div className="panel feed-filters">
        <div className="filter-field search-field">
          <label htmlFor="post-search">Search</label>

          <input
            id="post-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search posts..."
            maxLength={200}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="post-sort">Sort by</label>

          <select
            id="post-sort"
            value={sort}
            onChange={(e) =>
              setSort(e.target.value as SortOption)
            }
          >
            <option value="date">Date</option>
            <option value="name">Name (A–Z)</option>
            <option value="popularity">Popularity</option>
          </select>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={() => {
            setSearchParams({}, { replace: true });
            setDebouncedSearch('');
          }}
        >
          Reset filters
        </button>
      </div>

      {loading && <p>Loading posts...</p>}

      {feedError && (
        <p className="error" role="alert">
          {feedError}
        </p>
      )}

      {!loading && !feedError && posts.length === 0 && (
        <p>
          {debouncedSearch
            ? 'No posts match your search.'
            : 'No posts in your community yet.'}
        </p>
      )}

      {!loading && !feedError && posts.map((post) => (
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

          <h3>
            <Link
              to={`/posts/${post.id}`}
              state={{
                from: `/?${searchParams.toString()}`,
              }}
              className="post-title-link"
            >
              {post.title}
            </Link>
          </h3>
          <p className="post-content">{post.content}</p>

          <div className="post-stats">
            <button
              type="button"
              className={`like-button ${
                post.liked_by_me ? 'liked' : ''
              }`}
              onClick={() => toggleLike(post)}
              disabled={likingId !== null || saving}
              aria-pressed={post.liked_by_me}
            >
              {post.liked_by_me ? '♥' : '♡'}{' '}
              {post.liked_by_me ? 'Liked' : 'Like'}
            </button>

            <span>
              {post.likes_count}{' '}
              {post.likes_count === 1 ? 'like' : 'likes'}
            </span>

            <Link
              to={`/posts/${post.id}`}
              state={{
                from: `/?${searchParams.toString()}`,
              }}
              className="comment-link"
            >
              {post.comments_count}{' '}
              {post.comments_count === 1
                ? 'comment'
                : 'comments'}
            </Link>

          </div>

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