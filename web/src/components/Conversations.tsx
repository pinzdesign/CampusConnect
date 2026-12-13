import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import type {
  User,
  CommunityUser,
  Conversation,
  Message,
} from '../types';

import { apiRequest } from '../api/client';
import { createSocket } from '../api/socket';

interface ConversationsProps {
  user: User;
  token: string;
}

// MERGE MESSAGES WITHOUT DUPLICATES

function mergeMessages(
  existing: Message[],
  incoming: Message[],
): Message[] {
  const messages = new Map<number, Message>();

  for (const message of [...existing, ...incoming]) {
    messages.set(message.id, message);
  }

  return Array.from(messages.values()).sort(
    (a, b) =>
      new Date(a.created_at).getTime() -
        new Date(b.created_at).getTime() ||
      a.id - b.id,
  );
}

export default function Conversations({
  user,
  token,
}: ConversationsProps) {
  const [conversations, setConversations] =
    useState<Conversation[]>([]);

  const [students, setStudents] =
    useState<CommunityUser[]>([]);

  const [activeId, setActiveId] =
    useState<number | null>(null);

  const [messagesByConversation, setMessages] =
    useState<Record<number, Message[]>>({});

  const [unread, setUnread] =
    useState<Record<number, number>>({});

  const [content, setContent] = useState('');
  const [studentSearch, setStudentSearch] =
    useState('');

  const [showStudents, setShowStudents] =
    useState(false);

  const [connected, setConnected] =
    useState(false);

  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] =
    useState(false);

  const [starting, setStarting] = useState(false);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState('');

  const [refreshKey, setRefreshKey] = useState(0);

  const activeIdRef = useRef<number | null>(null);

  const messageListRef =
    useRef<HTMLDivElement>(null);

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeId,
  );

  const messages =
    activeId === null
      ? []
      : messagesByConversation[activeId] ?? [];

  const filteredStudents = students.filter(
    (student) =>
      student.name
        .toLowerCase()
        .includes(studentSearch.toLowerCase()),
  );

  // RETRIEVE CONVERSATIONS

  useEffect(() => {
    const controller = new AbortController();

    apiRequest<Conversation[]>(
      '/conversations',
      { signal: controller.signal },
      token,
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setConversations(data);
        }
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) {
          setError(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [token, refreshKey]);

  // RETRIEVE STUDENTS

  useEffect(() => {
    const controller = new AbortController();

    apiRequest<CommunityUser[]>(
      '/users/community',
      { signal: controller.signal },
      token,
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setStudents(data);
        }
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) {
          setError(error.message);
        }
      });

    return () => controller.abort();
  }, [token]);

  // SOCKET.IO CONNECTION

  useEffect(() => {
    const socket = createSocket(token);

    function handleConnect() {
      setConnected(true);

      // Recover messages missed while disconnected.
      setRefreshKey((previous) => previous + 1);
    }

    function handleDisconnect() {
      setConnected(false);
    }

    function handleConnectionError() {
      setConnected(false);
    }

    function handleNewMessage(message: Message) {
      setMessages((previous) => ({
        ...previous,
        [message.conversation_id]: mergeMessages(
          previous[message.conversation_id] ?? [],
          [message],
        ),
      }));

      if (
        message.sender_id !== user.id &&
        message.conversation_id !== activeIdRef.current
      ) {
        setUnread((previous) => ({
          ...previous,
          [message.conversation_id]:
            (previous[message.conversation_id] ?? 0) + 1,
        }));
      }

      // Also discover newly created conversations.
      setRefreshKey((previous) => previous + 1);
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectionError);
    socket.on('message:new', handleNewMessage);

    socket.connect();

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off(
        'connect_error',
        handleConnectionError,
      );
      socket.off('message:new', handleNewMessage);

      socket.disconnect();
    };
  }, [token, user.id]);

  // RETRIEVE MESSAGE HISTORY

  useEffect(() => {
    if (activeId === null) {
      return;
    }

    const conversationId = activeId;
    const controller = new AbortController();

    setLoadingMessages(true);

    apiRequest<Message[]>(
      `/conversations/${conversationId}/messages`,
      { signal: controller.signal },
      token,
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setMessages((previous) => ({
            ...previous,
            [conversationId]: mergeMessages(
              previous[conversationId] ?? [],
              data,
            ),
          }));
        }
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) {
          setError(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingMessages(false);
        }
      });

    return () => controller.abort();
  }, [activeId, token, refreshKey]);

  // SCROLL TO LATEST MESSAGE

  useEffect(() => {
    const container = messageListRef.current;

    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [activeId, messages.length, loadingMessages]);

  // SELECT CONVERSATION

  function selectConversation(id: number) {
    activeIdRef.current = id;
    setActiveId(id);

    setUnread((previous) => ({
      ...previous,
      [id]: 0,
    }));

    setContent('');
    setError('');
  }

  // START CONVERSATION

  async function startConversation(studentId: number) {
    setStarting(true);
    setError('');

    try {
      const conversation =
        await apiRequest<Conversation>(
          '/conversations',
          {
            method: 'POST',
            body: JSON.stringify({
              user_id: studentId,
            }),
          },
          token,
        );

      setConversations((previous) => [
        conversation,
        ...previous.filter(
          (item) => item.id !== conversation.id,
        ),
      ]);

      selectConversation(conversation.id);

      setShowStudents(false);
      setStudentSearch('');
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Could not start conversation',
      );
    } finally {
      setStarting(false);
    }
  }

  // SEND MESSAGE

  async function sendMessage(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (
      activeId === null ||
      !content.trim() ||
      sending
    ) {
      return;
    }

    const conversationId = activeId;

    setSending(true);
    setError('');

    try {
      const message = await apiRequest<Message>(
        `/conversations/${conversationId}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({
            content: content.trim(),
          }),
        },
        token,
      );

      setMessages((previous) => ({
        ...previous,
        [conversationId]: mergeMessages(
          previous[conversationId] ?? [],
          [message],
        ),
      }));

      if (activeIdRef.current === conversationId) {
        setContent('');
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Could not send message',
      );
    } finally {
      setSending(false);
    }
  }

  // RENDER

  return (
    <aside className="panel conversations-panel">
      <div className="conversations-heading">
        <h2>Messages</h2>

        <button
          type="button"
          className="secondary-button"
          onClick={() =>
            setShowStudents((previous) => !previous)
          }
          disabled={sending || starting}
        >
          {showStudents ? 'Cancel' : '+ New'}
        </button>
      </div>

      {/* CONNECTION STATUS */}

      <div className="connection-status">
        <span
          className={`connection-dot ${
            connected ? 'connected' : ''
          }`}
        />

        {connected
          ? 'Live updates connected'
          : 'Live updates disconnected'}
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {/* STUDENT DISCOVERY */}

      {showStudents && (
        <section className="student-discovery">
          <h3>Start a conversation</h3>

          <input
            type="search"
            placeholder="Find a classmate..."
            value={studentSearch}
            onChange={(event) =>
              setStudentSearch(event.target.value)
            }
          />

          <div className="student-list">
            {filteredStudents.map((student) => (
              <button
                key={student.id}
                type="button"
                className="student-item"
                disabled={starting || sending}
                onClick={() =>
                  startConversation(student.id)
                }
              >
                {student.name}
              </button>
            ))}

            {filteredStudents.length === 0 && (
              <p>No students found.</p>
            )}
          </div>
        </section>
      )}

      {/* CONVERSATION LIST */}

      <div className="conversation-list">
        {loading && <p>Loading conversations...</p>}

        {!loading && conversations.length === 0 && (
          <p>No conversations yet.</p>
        )}

        {conversations.map((conversation) => (
          <button
            key={conversation.id}
            type="button"
            disabled={sending || starting}
            className={`conversation-item ${
              activeId === conversation.id
                ? 'active'
                : ''
            }`}
            onClick={() =>
              selectConversation(conversation.id)
            }
          >
            <span className="conversation-avatar">
              {(conversation.other_user?.name ?? '?')
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0])
                .join('')
                .toUpperCase()}
            </span>

            <span className="conversation-name">
              {conversation.other_user?.name ??
                'Unknown student'}
            </span>

            {(unread[conversation.id] ?? 0) > 0 && (
              <span className="unread-count">
                {unread[conversation.id]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ACTIVE CONVERSATION */}

      {activeConversation ? (
        <section className="chat-section">
          <div className="chat-heading">
            <h3>
              {activeConversation.other_user?.name ??
                'Conversation'}
            </h3>
          </div>

          <div
            className="message-list"
            ref={messageListRef}
            role="log"
            aria-label="Conversation messages"
          >
            {loadingMessages &&
              messages.length === 0 && (
                <p>Loading messages...</p>
              )}

            {!loadingMessages &&
              messages.length === 0 && (
                <p className="chat-placeholder">
                  Start your conversation!
                </p>
              )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`message-row ${
                  message.sender_id === user.id
                    ? 'own'
                    : 'received'
                }`}
              >
                <div className="message-bubble">
                  <p>{message.content}</p>

                  <time>
                    {new Date(
                      message.created_at,
                    ).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                </div>
              </div>
            ))}
          </div>

          {/* MESSAGE COMPOSER */}

          <form
            className="message-form"
            onSubmit={sendMessage}
          >
            <input
              type="text"
              placeholder="Write a message..."
              value={content}
              maxLength={2000}
              disabled={sending}
              onChange={(event) =>
                setContent(event.target.value)
              }
              aria-label="Message"
              required
            />

            <button
              type="submit"
              disabled={sending || !content.trim()}
            >
              {sending ? '...' : 'Send'}
            </button>
          </form>
        </section>
      ) : (
        <div className="chat-placeholder">
          Select a conversation or start a new one.
        </div>
      )}
    </aside>
  );
}