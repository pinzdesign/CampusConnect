import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Link,
  useParams,
  useLocation,
} from 'react-router-dom';

import type { Post, Comment, User } from '../types';
import { apiRequest } from '../api/client';

interface PostDetailProps {
  user: User;
  token: string;
}

export default function PostDetail({
  user,
  token,
}: PostDetailProps) {
  const { id } = useParams();
  const location = useLocation();

  const backTo =
    typeof location.state?.from === 'string' &&
    (
      location.state.from === '/' ||
      location.state.from.startsWith('/?')
    )
      ? location.state.from
      : '/';

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);

  const [content, setContent] = useState('');
  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [liking, setLiking] = useState(false);

  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');

  const [refreshKey, setRefreshKey] = useState(0);

  // RETRIEVE POST AND COMMENTS

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setLoadError('');

    Promise.all([
      apiRequest<Post>(
        `/posts/${id}`,
        { signal: controller.signal },
        token,
      ),

      apiRequest<Comment[]>(
        `/posts/${id}/comments`,
        { signal: controller.signal },
        token,
      ),
    ])
      .then(([postData, commentData]) => {
        if (!controller.signal.aborted) {
          setPost(postData);
          setComments(commentData);
        }
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) {
          setLoadError(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id, token, refreshKey]);

  // RESET COMMENT FORM

  function resetForm() {
    setContent('');
    setEditingId(null);
  }

  // CREATE OR UPDATE COMMENT

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setSaving(true);
    setError('');

    try {
      await apiRequest(
        editingId === null
          ? `/posts/${id}/comments`
          : `/comments/${editingId}`,
        {
          method:
            editingId === null ? 'POST' : 'PATCH',
          body: JSON.stringify({ content }),
        },
        token,
      );

      resetForm();

      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Comment operation failed',
      );
    } finally {
      setSaving(false);
    }
  }

  // START EDITING COMMENT

  function startEditing(comment: Comment) {
    setEditingId(comment.id);
    setContent(comment.content);
    setError('');

    document
      .getElementById('comment-content')
      ?.focus();
  }

  // DELETE COMMENT

  async function deleteComment(commentId: number) {
    if (
      !window.confirm(
        'Are you sure you want to delete this comment?',
      )
    ) {
      return;
    }

    setSaving(true);
    setError('');

    try {
      await apiRequest(
        `/comments/${commentId}`,
        { method: 'DELETE' },
        token,
      );

      if (editingId === commentId) {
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

  // LIKE OR UNLIKE POST

  async function toggleLike() {
    if (!post || liking) {
      return;
    }

    setLiking(true);
    setError('');

    try {
      await apiRequest(
        `/posts/${post.id}/like`,
        {
          method:
            post.liked_by_me ? 'DELETE' : 'PUT',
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
      setLiking(false);
    }
  }

  return (
    <section className="post-detail">

      <Link
        to={backTo}
        replace
        className="back-link"
      >
        ← Back to feed
      </Link>

      {loading && <p>Loading post...</p>}

      {loadError && (
        <p className="error" role="alert">
          {loadError}
        </p>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {!loading && !loadError && post && (
        <>
          {/* INDIVIDUAL POST */}

          <article className="panel post-card">
            <div className="post-meta">
              <strong>
                {post.user_id === user.id
                  ? user.name
                  : `Student #${post.user_id}`}
              </strong>

              <span>
                {new Date(
                  post.created_at,
                ).toLocaleString()}
              </span>
            </div>

            <h2>{post.title}</h2>

            <p className="post-content">
              {post.content}
            </p>

            <div className="post-stats">
              <button
                type="button"
                className={`like-button ${
                  post.liked_by_me ? 'liked' : ''
                }`}
                onClick={toggleLike}
                disabled={liking || saving}
                aria-pressed={post.liked_by_me}
              >
                {post.liked_by_me ? '♥' : '♡'}{' '}
                {post.liked_by_me
                  ? 'Liked'
                  : 'Like'}
              </button>

              <span>
                {post.likes_count}{' '}
                {post.likes_count === 1
                  ? 'like'
                  : 'likes'}
              </span>

              <span>
                {comments.length}{' '}
                {comments.length === 1
                  ? 'comment'
                  : 'comments'}
              </span>
            </div>
          </article>

          {/* COMMENTS */}

          <section className="panel comments-section">
            <h2>Comments ({comments.length})</h2>

            {comments.length === 0 && (
              <p>
                No comments yet. Be the first
                to join the discussion!
              </p>
            )}

            <div className="comments-list">
              {comments.map((comment) => (
                <article
                  className="comment-card"
                  key={comment.id}
                >
                  <div className="comment-meta">
                    <strong>
                      {comment.user_id === user.id
                        ? user.name
                        : comment.users.name}
                    </strong>

                    <span>
                      {new Date(
                        comment.created_at,
                      ).toLocaleString()}
                    </span>
                  </div>

                  <p className="comment-content">
                    {comment.content}
                  </p>

                  {comment.user_id === user.id && (
                    <div className="button-group">
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() =>
                          startEditing(comment)
                        }
                        disabled={saving || liking}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="danger-button"
                        onClick={() =>
                          deleteComment(comment.id)
                        }
                        disabled={saving || liking}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>

            {/* COMMENT FORM */}

            <form
              className="comment-form"
              onSubmit={handleSubmit}
            >
              <label htmlFor="comment-content">
                {editingId === null
                  ? 'Write a comment'
                  : 'Edit comment'}
              </label>

              <textarea
                id="comment-content"
                value={content}
                onChange={(e) =>
                  setContent(e.target.value)
                }
                placeholder="Join the discussion..."
                rows={3}
                maxLength={2000}
                required
              />

              <div className="button-group">
                <button
                  type="submit"
                  disabled={
                    saving ||
                    liking ||
                    !content.trim()
                  }
                >
                  {saving
                    ? 'Saving...'
                    : editingId === null
                      ? 'Post comment'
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
          </section>
        </>
      )}
    </section>
  );
}