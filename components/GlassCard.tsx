import React from 'react';
import { BlurView } from 'expo-blur';
import { View, ViewStyle, TextStyle, StyleSheet, Platform } from 'react-native';
import { COLORS } from '@/lib/theme';

export function GlassCard({
  children,
  style,
  intensity = 40,
}: {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  intensity?: number;
}) {
  return (
    <View style={[styles.cardShadow, style]}>
      <BlurView intensity={intensity} tint="light" style={styles.blur}>
        {children}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  cardShadow: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 3,
  } as ViewStyle,
  blur: {
    backgroundColor: COLORS.glassBg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: 20,
  } as ViewStyle,
});

export const textStyles = StyleSheet.create({
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 24,
  } as TextStyle,
  body: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 23,
  } as TextStyle,
  caption: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  } as TextStyle,
});
