import { Tabs } from 'expo-router';
import { TabBar } from '../../components/TabBar';

export default function TabLayout() {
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
