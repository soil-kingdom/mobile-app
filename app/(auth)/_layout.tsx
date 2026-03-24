import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/modules/auth/core/AuthContext';

export default function AuthLayout() {
   const { status } = useAuth();

   if (status === 'loading') return null;
   if (status === 'signed_in') return <Redirect href="/(tabs)" />;

   return (
      <Stack
         screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
      />
   );
}
