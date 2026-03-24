import { Stack } from 'expo-router';
import { ThemeProvider } from '../theme';
import { AuthProvider } from '@/modules/auth/core/AuthContext';

export default function RootLayout() {
   return (
      <ThemeProvider defaultMode="light">
         <AuthProvider>
            <Stack screenOptions={{ headerShown: false }}>
               <Stack.Screen name="index" />
               <Stack.Screen name="(auth)" />
               <Stack.Screen name="(tabs)" />
            </Stack>
         </AuthProvider>
      </ThemeProvider>
   );
}
