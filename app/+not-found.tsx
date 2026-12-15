import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'صفحه پیدا نشد' }} />
      <View style={styles.container}>
        <Text style={styles.text}>این صفحه وجود ندارد.</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>بازگشت به خانه</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#eef1f5',
  },
  text: {
    fontSize: 18,
    fontWeight: '600',
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
  linkText: {
    color: '#1a7a4a',
    fontWeight: '600',
  },
});
