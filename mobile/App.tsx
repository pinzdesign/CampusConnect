
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  AppState,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';

import LoginScreen from './src/screens/LoginScreen';
import AppLayout from './src/components/AppLayout';

import type { LoginResponse } from './src/types';
import { colors } from './src/theme/colors';

import {
  loadSession,
  saveSession,
  clearSession,
  getTokenExpiration,
} from './src/utils/session';

export default function App() {
  const [session, setSession] =
    useState<LoginResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    loadSession()
      .then(setSession)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!session) return;

    const expiresAt = getTokenExpiration(
      session.access_token,
    );

    function expireSession() {
      setSession(null);

      void clearSession().catch(() => {
        console.warn('Could not clear expired session');
      });
    }

    function checkExpiration() {
      if (Date.now() >= expiresAt) {
        expireSession();
      }
    }

    const remainingTime = expiresAt - Date.now();

    if (remainingTime <= 0) {
      expireSession();
      return;
    }

    const timeout = setTimeout(
      expireSession,
      remainingTime,
    );

    const subscription = AppState.addEventListener(
      'change',
      (state) => {
        if (state === 'active') {
          checkExpiration();
        }
      },
    );

    return () => {
      clearTimeout(timeout);
      subscription.remove();
    };
  }, [session]);

  async function handleLogin(response: LoginResponse) {
    await saveSession(response);
    setSessionError('');
    setSession(response);
  }

  async function handleLogout() {
    try {
      await clearSession();
      setSession(null);
      setSessionError('');
    } catch {
      setSessionError(
        'Could not clear your session. Please try again.',
      );
    }
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />

      {loading ? (
        <View style={styles.loading}>
          <Text style={styles.title}>
            CampusConnect
          </Text>

          <ActivityIndicator
            size="large"
            color={colors.accent}
          />
        </View>
      ) : !session ? (
        <LoginScreen onLogin={handleLogin} />
      ) : (
        <AppLayout
          session={session}
          onLogout={handleLogout}
          sessionError={sessionError}
        />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  title: {
    color: colors.onBrand,
    fontSize: 32,
    fontWeight: '700',
  },
});
