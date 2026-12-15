import { I18nManager } from 'react-native';
import 'react-native-url-polyfill/auto';

// Force RTL layout once at startup (must run before components render)
if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

export const COLORS = {
  primary: '#1a7a4a',
  primaryLight: '#2fa36b',
  text: '#1c1c1e',
  textSecondary: '#6b7280',
  glassBg: 'rgba(255,255,255,0.65)',
  glassBorder: 'rgba(255,255,255,0.55)',
  glassDark: 'rgba(255,255,255,0.18)',
  success: '#34c759',
  warning: '#ff9500',
  error: '#ff3b30',
  blue: '#007aff',
  bg: '#eef1f5',
};

export const FONT = {
  regular: 'Vazirmatn_400Regular',
  medium: 'Vazirmatn_500Medium',
  bold: 'Vazirmatn_700Bold',
};
