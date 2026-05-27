import { Stack } from 'expo-router';
import { ThemeProvider } from '../theme';
import { AuthProvider } from '@/modules/auth/core/AuthContext';
import { NoInternetDialog } from '@/modules/shared/NoInternetDialog';

export default function RootLayout() {
   return (
      <ThemeProvider defaultMode="light">
         <AuthProvider>
            <Stack screenOptions={{ headerShown: false }}>
               <Stack.Screen name="index" />
               <Stack.Screen name="(auth)" />
               <Stack.Screen name="(tabs)" />
            </Stack>
            <NoInternetDialog />
         </AuthProvider>
      </ThemeProvider>
   );
}
