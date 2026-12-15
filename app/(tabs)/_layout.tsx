import { Tabs } from 'expo-router';
import { Platform, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LayoutDashboard, Users, CalendarRange, ShieldCheck } from 'lucide-react-native';
import { COLORS, FONT } from '@/lib/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarBackground: () => (
          <BlurView intensity={80} tint="light" style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.75)' }} />
        ),
        tabBarLabelStyle: { fontFamily: FONT.medium, fontSize: 11 },
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: 'rgba(255,255,255,0.6)',
          height: Platform.OS === 'ios' ? 88 : 64,
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'خانه',
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="owners"
        options={{
          title: 'اشخاص',
          tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="periods"
        options={{
          title: 'دوره‌ها',
          tabBarIcon: ({ color, size }) => <CalendarRange size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="security"
        options={{
          title: 'امنیت',
          tabBarIcon: ({ color, size }) => <ShieldCheck size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
