
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { apiRequest } from '../api/client';
import { colors } from '../theme/colors';
import type { Conversation, Message } from '../types';

interface Props {
  token: string;
  userId: number;
  conversation: Conversation;
  onBack: () => void;
}

export default function ChatScreen({
  token,
  userId,
  conversation,
  onBack,
}: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const listRef = useRef<FlatList<Message>>(null);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError('');

    apiRequest<Message[]>(
      `/conversations/${conversation.id}/messages`,
      { signal: controller.signal },
      token,
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setMessages(data);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not load messages.',
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [conversation.id, token, refreshKey]);

  async function handleSend() {
    const trimmedContent = content.trim();

    if (!trimmedContent || sending || loading) {
      return;
    }

    setSending(true);
    setError('');

    try {
      const message = await apiRequest<Message>(
        `/conversations/${conversation.id}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({
            content: trimmedContent,
          }),
        },
        token,
      );

      setMessages((previous) => [...previous, message]);
      setContent('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not send message.',
      );
    } finally {
      setSending(false);
    }
  }

  function renderMessage({ item }: { item: Message }) {
    const isOwnMessage = item.sender_id === userId;

    return (
      <View
        style={[
          styles.messageRow,
          isOwnMessage
            ? styles.ownMessageRow
            : styles.receivedMessageRow,
        ]}
      >
        <View
          style={[
            styles.messageBubble,
            isOwnMessage
              ? styles.ownMessage
              : styles.receivedMessage,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isOwnMessage && styles.ownMessageText,
            ]}
          >
            {item.content}
          </Text>

          <Text
            style={[
              styles.messageTime,
              isOwnMessage && styles.ownMessageTime,
            ]}
          >
            {new Date(item.created_at).toLocaleTimeString(
              [],
              {
                hour: '2-digit',
                minute: '2-digit',
              },
            )}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
          disabled={sending}
          accessibilityRole="button"
        >
          <Text style={styles.backButton}>‹ Back</Text>
        </Pressable>

        <Text style={styles.title}>
          {conversation.other_user?.name ?? 'Unknown user'}
        </Text>

        <Pressable
          disabled={sending || loading}
          onPress={() => setRefreshKey((previous) => previous + 1)}
        >
          <Text style={styles.refreshButton}>Refresh</Text>
        </Pressable>
      </View>

      {error !== '' && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={styles.loader}
        />
      ) : (
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() =>
            listRef.current?.scrollToEnd({
              animated: false,
            })
          }
          ListEmptyComponent={
            !error ? (
              <Text style={styles.emptyText}>
                No messages yet. Start the conversation!
              </Text>
            ) : undefined
          }
        />
      )}

      <View style={styles.composer}>
        <TextInput
          style={styles.input}
          value={content}
          onChangeText={setContent}
          placeholder="Write a message..."
          placeholderTextColor={colors.placeholder}
          maxLength={2000}
          multiline
          editable={!sending && !loading}
        />

        <Pressable
          style={[
            styles.sendButton,
            (!content.trim() || sending || loading) &&
              styles.disabledButton,
          ]}
          onPress={handleSend}
          disabled={!content.trim() || sending || loading}
          accessibilityRole="button"
        >
          {sending ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={styles.sendButtonText}>Send</Text>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  refreshButton: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  messageList: {
    padding: 16,
    gap: 10,
  },
  messageRow: {
    flexDirection: 'row',
  },
  ownMessageRow: {
    justifyContent: 'flex-end',
  },
  receivedMessageRow: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  ownMessage: {
    backgroundColor: colors.messageOwn,
  },
  receivedMessage: {
    backgroundColor: colors.messageReceived,
  },
  messageText: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 21,
  },
  ownMessageText: {
    color: colors.onPrimary,
  },
  messageTime: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 6,
    textAlign: 'right',
  },
  ownMessageTime: {
    color: colors.onPrimary,
    opacity: 0.75,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 12,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.surfaceAlt,
    color: colors.text,
    fontSize: 15,
  },
  sendButton: {
    minHeight: 44,
    minWidth: 64,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    color: colors.onPrimary,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.5,
  },
  loader: {
    flex: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.muted,
    marginTop: 32,
  },
  errorBox: {
    margin: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.dangerSoft,
  },
  errorText: {
    color: colors.danger,
  },
});
