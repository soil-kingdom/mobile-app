import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Droplets, Leaf, TestTube } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Header } from '../shared/Header';
import { useThemeColors } from '../../theme';
import { SensorTile } from './components/SensorTile';
import { AdviceTile } from './components/AdviceTile';
import { ActiveSensorTile } from './components/ActiveSensorTile';

export default function Dashboard() {
   const colors = useThemeColors();
   const router = useRouter();
   const avgHumidity = 62;
   const avgNitrogen = 38;
   const activeSensors = [
      { id: 'sensor-1', name: 'Capteur Nord', plantType: 'Tomates' },
      { id: 'sensor-2', name: 'Capteur Serre', plantType: 'Basilic' },
      { id: 'sensor-3', name: 'Capteur Est', plantType: 'Roses' }
   ];

   const onNavigate = (screen: 'kingdom' | 'history') => {
      if (screen === 'kingdom') {
         router.navigate('/(tabs)/carte');
         return;
      }

      router.navigate('/(tabs)/stats');
   };

   return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
         <View style={styles.headerWrapper}>
            <Header title="Mon Jardin" subtitle="3 capteurs actifs" />
         </View>

         <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
         >
            <View style={styles.tilesRow}>
               <View style={styles.tileItem}>
                  <SensorTile
                     iconBgColor={colors.sensors.humidity}
                     icon={<Droplets size={22} color={colors.background} />}
                     title="Humidite"
                     value={`${avgHumidity}%`}
                     footer={getStatusBadge(avgHumidity, [50, 70])}
                  />
               </View>

               <View style={styles.tileItem}>
                  <SensorTile
                     iconBgColor={colors.sensors.nitrogen}
                     icon={<Leaf size={22} color={colors.background} />}
                     title="Azote"
                     value={`${avgNitrogen} ppm`}
                     footer={getStatusBadge(avgNitrogen, [30, 60])}
                  />
               </View>

               <View style={styles.tileItem}>
                  <SensorTile
                     iconBgColor={colors.sensors.potassium}
                     icon={<TestTube size={22} color={colors.background} />}
                     title="pH"
                     value="6.6"
                     footer={getStatusBadge(6.6, [6.0, 7.0])}
                  />
               </View>
            </View>

            <View style={styles.adviceWrapper}>
               <AdviceTile />
            </View>

            <View style={styles.activeSensorsWrapper}>
               <Text style={styles.activeSensorsTitle}>Capteurs actifs</Text>
               <View style={styles.activeSensorsGrid}>
                  {activeSensors.map(sensor => (
                     <View key={sensor.id} style={styles.activeSensorItem}>
                        <ActiveSensorTile
                           sensorName={sensor.name}
                           plantName={sensor.plantType}
                        />
                     </View>
                  ))}
               </View>
            </View>

            <View style={styles.actionsWrapper}>
               <Pressable
                  onPress={() => onNavigate('kingdom')}
                  style={styles.actionButtonItem}
               >
                  <LinearGradient
                     colors={['#059669', '#0d9488']}
                     start={{ x: 0, y: 0 }}
                     end={{ x: 1, y: 0 }}
                     style={styles.primaryActionButton}
                  >
                     <Text style={styles.primaryActionText}>
                        Voir mon royaume
                     </Text>
                  </LinearGradient>
               </Pressable>

               <Pressable
                  onPress={() => onNavigate('history')}
                  style={({ pressed }) => [
                     styles.actionButtonItem,
                     styles.secondaryActionButton,
                     pressed && styles.secondaryActionButtonPressed
                  ]}
               >
                  <Text style={styles.secondaryActionText}>Historique</Text>
               </Pressable>
            </View>
         </ScrollView>
      </View>
   );
}

function getStatusBadge(value: number, ideal: [number, number]) {
   if (value < ideal[0]) {
      return <StatusBadge label="Bas" variant="low" />;
   }

   if (value > ideal[1]) {
      return <StatusBadge label="Eleve" variant="high" />;
   }

   return <StatusBadge label="Optimal" variant="optimal" />;
}

function StatusBadge({
   label,
   variant
}: {
   label: string;
   variant: 'low' | 'high' | 'optimal';
}) {
   return (
      <View
         style={[
            styles.badge,
            variant === 'low' && styles.badgeLow,
            variant === 'high' && styles.badgeHigh,
            variant === 'optimal' && styles.badgeOptimal
         ]}
      >
         <Text
            style={[
               styles.badgeText,
               variant === 'low' && styles.badgeTextLow,
               variant === 'high' && styles.badgeTextHigh,
               variant === 'optimal' && styles.badgeTextOptimal
            ]}
         >
            {label}
         </Text>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1,
      padding: 0
   },
   headerWrapper: {
      width: '100%'
   },
   content: {
      flex: 1
   },
   contentContainer: {
      paddingHorizontal: 16,
      paddingTop: 20,
      paddingBottom: 24
   },
   tilesRow: {
      flexDirection: 'row',
      alignItems: 'stretch',
      justifyContent: 'space-between',
      gap: 12
   },
   tileItem: {
      flex: 1
   },
   adviceWrapper: {
      marginTop: 16
   },
   activeSensorsWrapper: {
      marginTop: 20
   },
   activeSensorsTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: '#1c1917',
      marginBottom: 12
   },
   activeSensorsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: 12
   },
   activeSensorItem: {
      width: '48%'
   },
   actionsWrapper: {
      marginTop: 14,
      paddingTop: 8,
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12
   },
   actionButtonItem: {
      flex: 1,
      height: 48,
      borderRadius: 12,
      overflow: 'hidden'
   },
   primaryActionButton: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#10b981',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 10,
      elevation: 5
   },
   primaryActionText: {
      fontSize: 14,
      fontWeight: '700',
      color: '#ffffff'
   },
   secondaryActionButton: {
      borderWidth: 2,
      borderColor: '#e7e5e4',
      backgroundColor: '#ffffff',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2
   },
   secondaryActionButtonPressed: {
      backgroundColor: '#fafaf9',
      borderColor: '#d6d3d1'
   },
   secondaryActionText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#44403c'
   },
   badge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1
   },
   badgeText: {
      fontSize: 12,
      fontWeight: '600'
   },
   badgeLow: {
      backgroundColor: '#fff7ed',
      borderColor: '#fed7aa'
   },
   badgeTextLow: {
      color: '#c2410c'
   },
   badgeHigh: {
      backgroundColor: '#fef2f2',
      borderColor: '#fecaca'
   },
   badgeTextHigh: {
      color: '#b91c1c'
   },
   badgeOptimal: {
      backgroundColor: '#ecfdf5',
      borderColor: '#a7f3d0'
   },
   badgeTextOptimal: {
      color: '#047857'
   }
});
