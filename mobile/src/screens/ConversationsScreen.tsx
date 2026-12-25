
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { apiRequest } from '../api/client';
import { colors } from '../theme/colors';
import type { Conversation } from '../types';
import ChatScreen from './ChatScreen';

interface Props {
  token: string;
  userId: number;
}

export default function ConversationsScreen({
  token,
  userId,
}: Props) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState('');
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError('');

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
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not load conversations.',
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      });

    return () => controller.abort();
  }, [token, refreshKey]);

  function handleRefresh() {
    setRefreshing(true);
    setRefreshKey((previous) => previous + 1);
  }

  function renderConversation({ item }: { item: Conversation }) {
  return (
      <Pressable
      style={styles.conversationCard}
      onPress={() => setActiveConversation(item)}
      accessibilityRole="button"
      >
      <View style={styles.conversationInfo}>
          <Text style={styles.conversationName}>
          {item.other_user?.name ?? 'Unknown user'}
          </Text>

          <Text style={styles.conversationDate}>
          Conversation started{' '}
          {new Date(item.created_at).toLocaleDateString()}
          </Text>
      </View>

      <Text style={styles.chevron}>›</Text>
      </Pressable>
  );
  }

  if (activeConversation) {
    return (
      <ChatScreen
        key={activeConversation.id}
        token={token}
        userId={userId}
        conversation={activeConversation}
        onBack={() => setActiveConversation(null)}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.title}>Messages</Text>

        <Text style={styles.subtitle}>
          Your private conversations
        </Text>
      </View>

      {error !== '' && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>

          <Pressable onPress={handleRefresh}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      )}

      {loading && !refreshing ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={styles.loader}
        />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderConversation}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            !error ? (
              <Text style={styles.emptyText}>
                You have no conversations yet.
              </Text>
            ) : undefined
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  heading: {
    padding: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 4,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  conversationCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  conversationInfo: {
    flex: 1,
  },
  conversationName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  conversationDate: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 6,
  },
  loader: {
    marginTop: 32,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.muted,
    marginTop: 32,
  },
  errorBox: {
    margin: 16,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.dangerSoft,
  },
  errorText: {
    color: colors.danger,
  },
  retryText: {
    color: colors.primary,
    fontWeight: '600',
    marginTop: 8,
  },
  chevron: {
    fontSize: 24,
    color: colors.muted,
    marginLeft: 12,
  },
});
