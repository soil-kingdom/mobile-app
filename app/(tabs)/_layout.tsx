import { Tabs } from 'expo-router';
import { HomeIcon } from '../../components/icons/HomeIcon';
import { RoyaumeIcon } from '../../components/icons/RoyaumeIcon';
import { ParametersIcon } from '../../components/icons/ParametersIcon';

export default function TabLayout() {
   return (
      <Tabs
         screenOptions={{
            headerShown: false,
            tabBarStyle: {
               backgroundColor: '#447251',
               borderTopWidth: 0.5,
               elevation: 0,
               shadowOpacity: 0,
               height: 70,
               paddingBottom: 10,
               paddingTop: 10
            },
            tabBarActiveTintColor: '#ffffff',
            tabBarInactiveTintColor: '#b8cbbf',
            tabBarLabelStyle: {
               fontSize: 12,
               fontWeight: '500'
            }
         }}
      >
         <Tabs.Screen
            name="index"
            options={{
               title: 'Accueil',
               tabBarIcon: ({ focused, color }) => (
                  <HomeIcon size={28} color={color} filled={focused} />
               )
            }}
         />
         <Tabs.Screen
            name="royaume"
            options={{
               title: 'Mon royaume',
               tabBarIcon: ({ focused, color }) => (
                  <RoyaumeIcon size={28} color={color} filled={focused} />
               )
            }}
         />
         <Tabs.Screen
            name="parametres"
            options={{
               title: 'Paramètres',
               tabBarIcon: ({ focused, color }) => (
                  <ParametersIcon size={28} color={color} filled={focused} />
               )
            }}
         />
      </Tabs>
   );
}
