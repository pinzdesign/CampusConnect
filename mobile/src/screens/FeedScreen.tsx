
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { apiRequest } from '../api/client';
import { colors } from '../theme/colors';
import type { Post } from '../types';

interface Props {
  token: string;
}

type SortOption = 'date' | 'name' | 'popularity';

const sortOptions: {
  value: SortOption;
  label: string;
}[] = [
  { value: 'date', label: 'Latest' },
  { value: 'name', label: 'Name' },
  { value: 'popularity', label: 'Popular' },
];

export default function FeedScreen({ token }: Props) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('date');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);

    return () => clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError('');

    const params = new URLSearchParams();

    params.set('sort', sort);

    if (debouncedSearch) {
      params.set('search', debouncedSearch);
    }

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
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not load posts.',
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
  }, [token, debouncedSearch, sort, refreshKey]);

  function handleRefresh() {
    setRefreshing(true);
    setRefreshKey((previous) => previous + 1);
  }

  function renderPost({ item }: { item: Post }) {
    return (
      <View style={styles.post}>
        <View style={styles.postMeta}>
          <Text style={styles.author}>
            {item.users?.name ?? 'Unknown author'}
          </Text>

          <Text style={styles.date}>
            {new Date(item.created_at).toLocaleDateString()}
          </Text>
        </View>

        <Text style={styles.postTitle}>
          {item.title}
        </Text>

        <Text style={styles.postContent}>
          {item.content}
        </Text>

        <View style={styles.postStats}>
          <Text style={styles.stat}>
            {item.likes_count} likes
          </Text>

          <Text style={styles.stat}>
            {item.comments_count} comments
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.controls}>
        <Text style={styles.heading}>
          Community feed
        </Text>

        <TextInput
          style={styles.search}
          placeholder="Search posts..."
          placeholderTextColor={colors.placeholder}
          value={search}
          onChangeText={setSearch}
          maxLength={200}
          returnKeyType="search"
        />

        <View style={styles.sortRow}>
          {sortOptions.map((option) => (
            <Pressable
              key={option.value}
              style={[
                styles.sortButton,
                sort === option.value &&
                  styles.sortButtonActive,
              ]}
              onPress={() => setSort(option.value)}
            >
              <Text
                style={[
                  styles.sortText,
                  sort === option.value &&
                    styles.sortTextActive,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {error !== '' && (
        <View style={styles.errorBox}>
          <Text style={styles.error}>
            {error}
          </Text>

          <Pressable onPress={handleRefresh}>
            <Text style={styles.retry}>
              Try again
            </Text>
          </Pressable>
        </View>
      )}

      {loading && !refreshing && (
        <ActivityIndicator
          style={styles.loader}
          color={colors.primary}
        />
      )}

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderPost}
        contentContainerStyle={styles.list}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          !loading && !error ? (
            <Text style={styles.empty}>
              No posts found.
            </Text>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  controls: {
    padding: 16,
    gap: 12,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  search: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 16,
  },
  sortRow: {
    flexDirection: 'row',
    gap: 8,
  },
  sortButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sortButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sortText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  sortTextActive: {
    color: colors.onPrimary,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    flexGrow: 1,
  },
  post: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: 16,
    marginBottom: 12,
  },
  postMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  author: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  date: {
    fontSize: 12,
    color: colors.muted,
  },
  postTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  postContent: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  postStats: {
    flexDirection: 'row',
    gap: 20,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    marginTop: 16,
    paddingTop: 12,
  },
  stat: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '500',
  },
  loader: {
    marginVertical: 12,
  },
  empty: {
    color: colors.muted,
    textAlign: 'center',
    marginTop: 32,
  },
  errorBox: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: colors.dangerSoft,
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  error: {
    color: colors.danger,
  },
  retry: {
    color: colors.primary,
    fontWeight: '600',
  },
});
