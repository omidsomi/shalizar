import { Stack } from 'expo-router';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { LoginScreen } from './LoginScreen';
import { useApp } from '@/lib/app-context';

export function AuthGate() {
  const app = useApp();

  if (!app.authReady) {
    return (
      <LinearGradient colors={['#dfe9e3', '#eef1f5']} style={styles.fill}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#1a7a4a" />
        </View>
      </LinearGradient>
    );
  }

  if (!app.authed) {
    return <LoginScreen onUnlock={app.login} hasPassword={app.hasPassword} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
