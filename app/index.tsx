import { Redirect } from 'expo-router';
import { useAuth } from '@/modules/auth/core/AuthContext';

export default function Index() {
   const { status } = useAuth();

   if (status === 'loading') return null;
   return (
      <Redirect href={status === 'signed_in' ? '/(tabs)' : '/(auth)/welcome'} />
   );
}
