import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Lock } from 'lucide-react-native';
import { COLORS, FONT } from '@/lib/theme';

export function LoginScreen({
  onUnlock,
  hasPassword,
}: {
  onUnlock: (password: string) => Promise<string | null>;
  hasPassword: boolean;
}) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!password.trim()) return;
    setBusy(true);
    const err = await onUnlock(password);
    setBusy(false);
    if (err) setError(err);
  };

  return (
    <LinearGradient colors={['#dfe9e3', '#eef1f5', '#e3ecf2']} style={styles.fill}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.center}>
        <BlurView intensity={60} tint="light" style={styles.card}>
          <View style={styles.iconWrap}>
            <Lock size={26} color={COLORS.primary} strokeWidth={2} />
          </View>
          <Text style={styles.title}>مدیریت هزینه‌های شالیزار</Text>
          <Text style={styles.subtitle}>
            {hasPassword ? 'برای ورود، رمز عبور را وارد کنید' : 'یک رمز عبور جدید انتخاب کنید'}
          </Text>
          <TextInput
            style={styles.input}
            placeholder="رمز عبور"
            placeholderTextColor="#9ca3af"
            secureTextEntry
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              setError(null);
            }}
            onSubmitEditing={submit}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <TouchableOpacity style={styles.button} onPress={submit} disabled={busy}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{hasPassword ? 'ورود' : 'ثبت رمز'}</Text>}
          </TouchableOpacity>
        </BlurView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 28,
    overflow: 'hidden',
    padding: 28,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 30,
    elevation: 6,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(26,122,74,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontFamily: FONT.bold,
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 30,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: FONT.regular,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
    lineHeight: 21,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 16,
    fontFamily: FONT.regular,
    color: COLORS.text,
    marginBottom: 12,
    textAlign: 'right',
  },
  error: {
    color: COLORS.error,
    fontSize: 13,
    fontFamily: FONT.regular,
    textAlign: 'right',
    marginBottom: 8,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: { color: '#fff', fontSize: 16, fontFamily: FONT.bold },
});
