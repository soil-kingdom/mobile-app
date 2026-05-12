import { Redirect, Tabs } from 'expo-router';
import { TabBar } from '../../modules/shared/TabBar';
import { useAuth } from '@/modules/auth/core/AuthContext';

export default function TabLayout() {
   const { status } = useAuth();

   if (status === 'loading') return null;
   if (status === 'signed_out') return <Redirect href="/(auth)/welcome" />;

   return (
      <Tabs
         tabBar={props => <TabBar {...props} />}
         screenOptions={{ headerShown: false }}
      >
         <Tabs.Screen name="index" />
         <Tabs.Screen name="carte" />
         <Tabs.Screen name="hubs" />
         <Tabs.Screen name="stats" />
         <Tabs.Screen name="profil" />
      </Tabs>
   );
}
