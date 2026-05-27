import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Header } from '../shared/Header';
import { useThemeColors } from '../../theme';
import { SensorTile } from './components/SensorTile';
import { AdviceTile } from './components/AdviceTile';
import { ActiveSensorTile } from './components/ActiveSensorTile';
import { getDashboard } from './services/DashboardService';
import type { DashboardBean } from './beans/Dashboard';

export default function Dashboard() {
   const colors = useThemeColors();
   const router = useRouter();
   const [dashboard, setDashboard] = useState<DashboardBean | null>(null);

   useEffect(() => {
      void getDashboard()
         .then(setDashboard)
         .catch(() => {
            // network failure — keep dashboard null
         });
   }, []);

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
            <Header
               title={dashboard?.gardenName ?? 'Mon Jardin'}
               subtitle={`${dashboard?.activeSensorsCount ?? 0} capteurs actifs`}
            />
         </View>

         <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
         >
            <View style={styles.tilesRow}>
               {dashboard?.metrics[0] ? (
                  <View style={styles.tileItem}>
                     <SensorTile metric={dashboard.metrics[0]} />
                  </View>
               ) : null}

               {dashboard?.metrics[1] ? (
                  <View style={styles.tileItem}>
                     <SensorTile metric={dashboard.metrics[1]} />
                  </View>
               ) : null}

               {dashboard?.metrics[2] ? (
                  <View style={styles.tileItem}>
                     <SensorTile metric={dashboard.metrics[2]} />
                  </View>
               ) : null}
            </View>

            <View style={styles.adviceWrapper}>
               {dashboard?.advice ? (
                  <AdviceTile advice={dashboard.advice} />
               ) : null}
            </View>

            <View style={styles.activeSensorsWrapper}>
               <Text style={styles.activeSensorsTitle}>Capteurs actifs</Text>
               <View style={styles.activeSensorsGrid}>
                  {(dashboard?.activeSensors ?? []).map(sensor => (
                     <View key={sensor.id} style={styles.activeSensorItem}>
                        <ActiveSensorTile sensor={sensor} />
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
   }
});
