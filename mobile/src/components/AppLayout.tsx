
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import FeedScreen from '../screens/FeedScreen';
import { colors } from '../theme/colors';
import type { LoginResponse } from '../types';

interface Props {
  session: LoginResponse;
  onLogout: () => Promise<void>;
  sessionError: string;
}

type Tab = 'feed' | 'messages' | 'profile';

const tabs: { value: Tab; label: string }[] = [
  { value: 'feed', label: 'Feed' },
  { value: 'messages', label: 'Messages' },
  { value: 'profile', label: 'Profile' },
];

export default function AppLayout({
  session,
  onLogout,
  sessionError,
}: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('feed');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.brand}>
          CampusConnect
        </Text>

        <Text style={styles.subtitle}>
          Welcome, {session.user.name}
        </Text>
      </View>

      <View style={styles.content}>
        {activeTab === 'feed' && (
          <FeedScreen token={session.access_token} />
        )}

        {activeTab === 'messages' && (
          <View style={styles.placeholder}>
            <Text style={styles.heading}>
              Messages
            </Text>

            <Text style={styles.detail}>
              Messaging is coming soon.
            </Text>
          </View>
        )}

        {activeTab === 'profile' && (
          <View style={styles.profile}>
            <Text style={styles.heading}>
              My profile
            </Text>

            <View style={styles.card}>
              <Text style={styles.name}>
                {session.user.name}
              </Text>

              <Text style={styles.detail}>
                {session.user.email}
              </Text>

              <Text style={styles.detail}>
                Community #
                {session.user.institution_education_id}
              </Text>

              {sessionError !== '' && (
                <Text style={styles.error}>
                  {sessionError}
                </Text>
              )}

              <Pressable
                style={styles.logoutButton}
                onPress={onLogout}
              >
                <Text style={styles.logoutText}>
                  Log out
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>

      <View style={styles.navigation}>
        {tabs.map((tab) => (
          <Pressable
            key={tab.value}
            style={[
              styles.tab,
              activeTab === tab.value &&
                styles.tabActive,
            ]}
            onPress={() => setActiveTab(tab.value)}
            accessibilityRole="tab"
            accessibilityState={{
              selected: activeTab === tab.value,
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab.value &&
                  styles.tabTextActive,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.brand,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.brand,
  },
  brand: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.onBrand,
  },
  subtitle: {
    color: colors.onBrandMuted,
    fontSize: 13,
    marginTop: 4,
  },
  content: {
    flex: 1,
    backgroundColor: colors.background,
  },
  navigation: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 18,
    borderTopWidth: 3,
    borderTopColor: 'transparent',
  },
  tabActive: {
    borderTopColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  tabText: {
    fontSize: 14,
    color: colors.muted,
    fontWeight: '600',
  },
  tabTextActive: {
    color: colors.primary,
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  profile: {
    padding: 16,
    gap: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 20,
    gap: 12,
  },
  name: {
    fontSize: 21,
    fontWeight: '700',
    color: colors.text,
  },
  detail: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  logoutButton: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  logoutText: {
    color: colors.onPrimary,
    fontWeight: '600',
    fontSize: 15,
  },
  error: {
    color: colors.danger,
  },
});
