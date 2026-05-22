import {
   View,
   Text,
   ScrollView,
   Pressable,
   StyleSheet,
   Alert,
   ActivityIndicator
} from 'react-native';
import {
   ChevronLeft,
   MapPin,
   Edit2,
   Trash2,
   Radio,
   Activity,
   Wifi,
   Bluetooth
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useThemeColors } from '@/theme';
import type { Hub } from './components/HubTile';
import { getNodeData, type NodeDataDto } from './core/nodeApi';

export interface HubDetailSensor {
   id: string;
   hubId: string;
   name: string;
   plantType: string;
   plantationId?: string;
   position: { latitude: number; longitude: number };
   humidity: number;
   ph: number;
   npk: { n: number; p: number; k: number };
}

interface HubDetailScreenProps {
   hub: Hub;
   sensors: HubDetailSensor[];
   onBack: () => void;
   onNavigateToSensorBluetooth: (hubId: string) => void;
   onNavigateToSensorConfig: (hubId: string, sensorId?: string) => void;
   onDeleteSensor: (sensorId: string) => void;
}

export function HubDetailScreen({
   hub,
   sensors,
   onBack,
   onNavigateToSensorBluetooth,
   onNavigateToSensorConfig,
   onDeleteSensor
}: HubDetailScreenProps) {
   const colors = useThemeColors();
   const hubSensors = sensors.filter(s => s.hubId === hub.id);

   // Latest readings fetched from API, keyed by node UUID
   const [readings, setReadings] = useState<Record<string, NodeDataDto>>({});
   const [loadingData, setLoadingData] = useState(false);

   useEffect(() => {
      if (hubSensors.length === 0) return;
      let cancelled = false;

      const endDate = Math.floor(Date.now() / 1000);
      const startDate = endDate - 86400; // last 24h

      setLoadingData(true);
      Promise.all(
         hubSensors.map(async sensor => {
            try {
               const data = await getNodeData(sensor.id, startDate, endDate);
               if (data.length > 0) {
                  return { id: sensor.id, latest: data[data.length - 1] };
               }
            } catch {
               // ignore per-node errors
            }
            return null;
         })
      ).then(results => {
         if (cancelled) return;
         const map: Record<string, NodeDataDto> = {};
         for (const r of results) {
            if (r) map[r.id] = r.latest;
         }
         setReadings(map);
         setLoadingData(false);
      });

      return () => {
         cancelled = true;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [hub.id, sensors.length]);

   const getReading = (sensor: HubDetailSensor) => {
      const r = readings[sensor.id];
      if (!r) return sensor; // fall back to props values
      return {
         ...sensor,
         humidity: r.humidity,
         ph: r.ph,
         npk: { n: r.azote, p: r.phosphore, k: r.potassium }
      };
   };

   const handleDeleteSensor = (sensor: HubDetailSensor) => {
      Alert.alert(
         'Confirmer la suppression',
         `Êtes-vous sûr de vouloir supprimer ${sensor.name} ?`,
         [
            { text: 'Annuler', style: 'cancel' },
            {
               text: 'Supprimer',
               onPress: () => onDeleteSensor(sensor.id),
               style: 'destructive'
            }
         ]
      );
   };

   return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
         {/* Gradient header */}
         <View style={styles.header}>
            <Pressable onPress={onBack} style={styles.backButton}>
               <ChevronLeft size={20} color="white" />
               <Text style={styles.backText}>Retour</Text>
            </Pressable>

            <View style={styles.hubHeaderRow}>
               <View style={styles.hubIconWrapper}>
                  <Radio size={32} color="white" />
               </View>
               <View>
                  <Text style={styles.hubName}>{hub.name}</Text>
               </View>
            </View>

            <View style={styles.infoGrid}>
               <View style={styles.infoCard}>
                  <View style={styles.infoCardHeader}>
                     <Wifi size={14} color="white" />
                     <Text style={styles.infoCardLabel}>WiFi</Text>
                  </View>
                  <Text style={styles.infoCardValue} numberOfLines={1}>
                     {hub.wifiConnected
                        ? (hub.wifiSSID ?? 'Connecté')
                        : 'Non configuré'}
                  </Text>
               </View>
               <View style={styles.infoCard}>
                  <View style={styles.infoCardHeader}>
                     <Activity size={14} color="white" />
                     <Text style={styles.infoCardLabel}>Capteurs</Text>
                  </View>
                  <Text style={styles.infoCardValue}>
                     {hubSensors.length} capteur
                     {hubSensors.length > 1 ? 's' : ''} associé
                     {hubSensors.length > 1 ? 's' : ''}
                  </Text>
               </View>
            </View>
         </View>

         <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
         >
            {/* Sensors position list */}
            {hubSensors.length > 0 && (
               <View
                  style={[
                     styles.card,
                     {
                        backgroundColor: colors.background,
                        borderColor: colors.border
                     }
                  ]}
               >
                  <Text
                     style={[styles.cardTitle, { color: colors.textPrimary }]}
                  >
                     Carte des capteurs
                  </Text>
                  <View style={styles.sensorMapList}>
                     {hubSensors.map((sensor, index) => (
                        <View key={sensor.id} style={styles.sensorMapItem}>
                           <View style={styles.sensorIndexBadge}>
                              <Text style={styles.sensorIndexText}>
                                 {index + 1}
                              </Text>
                           </View>
                           <View style={styles.sensorMapInfo}>
                              <Text
                                 style={[
                                    styles.sensorMapName,
                                    { color: colors.textPrimary }
                                 ]}
                              >
                                 {sensor.name}
                              </Text>
                              {sensor.plantType ? (
                                 <Text
                                    style={[
                                       styles.sensorMapPlant,
                                       { color: colors.textSecondary }
                                    ]}
                                 >
                                    {sensor.plantType}
                                 </Text>
                              ) : null}
                              {(sensor.position.latitude !== 0 ||
                                 sensor.position.longitude !== 0) && (
                                 <Text
                                    style={[
                                       styles.sensorMapCoords,
                                       { color: colors.textMuted }
                                    ]}
                                 >
                                    {sensor.position.latitude.toFixed(6)},{' '}
                                    {sensor.position.longitude.toFixed(6)}
                                 </Text>
                              )}
                           </View>
                        </View>
                     ))}
                  </View>
               </View>
            )}

            {/* Add sensor via Bluetooth */}
            <Pressable
               onPress={() => onNavigateToSensorBluetooth(hub.id)}
               style={styles.addSensorButton}
            >
               <Bluetooth size={18} color="white" />
               <Text style={styles.addSensorText}>
                  Associer un capteur via Bluetooth
               </Text>
            </Pressable>

            {/* Sensors list */}
            {hubSensors.length === 0 ? (
               <View
                  style={[
                     styles.emptyCard,
                     {
                        backgroundColor: colors.background,
                        borderColor: colors.border
                     }
                  ]}
               >
                  <Activity size={48} color="#9ca3af" />
                  <Text
                     style={[
                        styles.emptyTitle,
                        { color: colors.textSecondary }
                     ]}
                  >
                     Aucun capteur associé
                  </Text>
                  <Text
                     style={[
                        styles.emptySubtitle,
                        { color: colors.textSecondary }
                     ]}
                  >
                     Associez votre premier capteur via Bluetooth
                  </Text>
               </View>
            ) : (
               <View>
                  <View style={styles.sectionHeader}>
                     <Text
                        style={[
                           styles.sectionTitle,
                           { color: colors.textPrimary }
                        ]}
                     >
                        Capteurs associés ({hubSensors.length})
                     </Text>
                     {loadingData && (
                        <ActivityIndicator size="small" color="#10b981" />
                     )}
                  </View>
                  {hubSensors.map(sensor => {
                     const enriched = getReading(sensor);
                     return (
                        <View
                           key={sensor.id}
                           style={[
                              styles.sensorCard,
                              {
                                 backgroundColor: colors.background,
                                 borderColor: colors.border
                              }
                           ]}
                        >
                           <View style={styles.sensorHeader}>
                              <View style={styles.sensorIconWrapper}>
                                 <Activity size={20} color="white" />
                              </View>
                              <View style={styles.sensorInfo}>
                                 <Text
                                    style={[
                                       styles.sensorName,
                                       { color: colors.textPrimary }
                                    ]}
                                 >
                                    {sensor.name}
                                 </Text>
                                 {sensor.plantType ? (
                                    <Text
                                       style={[
                                          styles.sensorPlant,
                                          { color: colors.textSecondary }
                                       ]}
                                    >
                                       {sensor.plantType}
                                    </Text>
                                 ) : null}
                                 {(sensor.position.latitude !== 0 ||
                                    sensor.position.longitude !== 0) && (
                                    <View style={styles.coordsRow}>
                                       <MapPin size={12} color="#6b7280" />
                                       <Text
                                          style={[
                                             styles.coordsText,
                                             { color: colors.textMuted }
                                          ]}
                                       >
                                          {sensor.position.latitude.toFixed(4)},{' '}
                                          {sensor.position.longitude.toFixed(4)}
                                       </Text>
                                    </View>
                                 )}
                              </View>
                           </View>

                           {/* Latest sensor readings */}
                           <View style={styles.dataRow}>
                              <View style={styles.dataItem}>
                                 <Text
                                    style={[
                                       styles.dataLabel,
                                       { color: colors.textMuted }
                                    ]}
                                 >
                                    Humidité
                                 </Text>
                                 <Text
                                    style={[
                                       styles.dataValue,
                                       { color: colors.textPrimary }
                                    ]}
                                 >
                                    {enriched.humidity}%
                                 </Text>
                              </View>
                              <View style={styles.dataItem}>
                                 <Text
                                    style={[
                                       styles.dataLabel,
                                       { color: colors.textMuted }
                                    ]}
                                 >
                                    pH
                                 </Text>
                                 <Text
                                    style={[
                                       styles.dataValue,
                                       { color: colors.textPrimary }
                                    ]}
                                 >
                                    {enriched.ph}
                                 </Text>
                              </View>
                              <View style={styles.dataItem}>
                                 <Text
                                    style={[
                                       styles.dataLabel,
                                       { color: colors.textMuted }
                                    ]}
                                 >
                                    N-P-K
                                 </Text>
                                 <Text
                                    style={[
                                       styles.dataValue,
                                       { color: colors.textPrimary }
                                    ]}
                                 >
                                    {enriched.npk.n}-{enriched.npk.p}-
                                    {enriched.npk.k}
                                 </Text>
                              </View>
                           </View>

                           <View style={styles.sensorActions}>
                              <Pressable
                                 onPress={() =>
                                    onNavigateToSensorConfig(hub.id, sensor.id)
                                 }
                                 style={styles.editButton}
                              >
                                 <Edit2 size={15} color="#059669" />
                                 <Text style={styles.editButtonText}>
                                    Modifier
                                 </Text>
                              </Pressable>
                              <Pressable
                                 onPress={() => handleDeleteSensor(sensor)}
                                 style={styles.deleteSensorButton}
                              >
                                 <Trash2 size={15} color="#ef4444" />
                              </Pressable>
                           </View>
                        </View>
                     );
                  })}
               </View>
            )}
         </ScrollView>
      </View>
   );
}

const styles = StyleSheet.create({
   container: { flex: 1 },
   header: {
      backgroundColor: '#059669',
      paddingTop: 52,
      paddingHorizontal: 20,
      paddingBottom: 24
   },
   backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginBottom: 20,
      alignSelf: 'flex-start'
   },
   backText: { color: 'white', fontSize: 15 },
   hubHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      marginBottom: 20
   },
   hubIconWrapper: {
      width: 64,
      height: 64,
      borderRadius: 16,
      backgroundColor: 'rgba(255,255,255,0.2)',
      alignItems: 'center',
      justifyContent: 'center'
   },
   hubName: {
      fontSize: 24,
      fontWeight: '700',
      color: 'white',
      marginBottom: 6
   },
   infoGrid: { flexDirection: 'row', gap: 12 },
   infoCard: {
      flex: 1,
      backgroundColor: 'rgba(255,255,255,0.15)',
      borderRadius: 12,
      padding: 12
   },
   infoCardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 4
   },
   infoCardLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
   infoCardValue: { color: 'white', fontSize: 13, fontWeight: '500' },
   content: { padding: 16, paddingBottom: 36, gap: 12 },
   card: {
      borderRadius: 16,
      borderWidth: 1,
      padding: 16
   },
   cardTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
   sensorMapList: { gap: 8 },
   sensorMapItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      padding: 12,
      backgroundColor: '#f9fafb',
      borderRadius: 10
   },
   sensorIndexBadge: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: '#10b981',
      alignItems: 'center',
      justifyContent: 'center'
   },
   sensorIndexText: { color: 'white', fontWeight: '700', fontSize: 14 },
   sensorMapInfo: { flex: 1 },
   sensorMapName: { fontSize: 14, fontWeight: '600' },
   sensorMapPlant: { fontSize: 13, marginTop: 2 },
   sensorMapCoords: { fontSize: 11, marginTop: 4 },
   addSensorButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 14,
      borderRadius: 12,
      backgroundColor: '#059669'
   },
   addSensorText: { color: 'white', fontSize: 15, fontWeight: '600' },
   emptyCard: {
      borderRadius: 16,
      borderWidth: 1,
      padding: 36,
      alignItems: 'center'
   },
   emptyTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginTop: 12,
      marginBottom: 6
   },
   emptySubtitle: { fontSize: 14, textAlign: 'center' },
   sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 12
   },
   sectionTitle: { fontSize: 17, fontWeight: '700' },
   sensorCard: {
      borderRadius: 16,
      borderWidth: 1,
      padding: 16,
      marginBottom: 10
   },
   sensorHeader: { flexDirection: 'row', gap: 12, marginBottom: 12 },
   sensorIconWrapper: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: '#10b981',
      alignItems: 'center',
      justifyContent: 'center'
   },
   sensorInfo: { flex: 1 },
   sensorName: { fontSize: 15, fontWeight: '600' },
   sensorPlant: { fontSize: 13, marginTop: 2 },
   coordsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 4
   },
   coordsText: { fontSize: 11 },
   dataRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 12,
      paddingVertical: 10,
      paddingHorizontal: 12,
      backgroundColor: '#f0fdf4',
      borderRadius: 10
   },
   dataItem: { flex: 1, alignItems: 'center' },
   dataLabel: { fontSize: 11, marginBottom: 2 },
   dataValue: { fontSize: 14, fontWeight: '600' },
   sensorActions: { flexDirection: 'row', gap: 8 },
   editButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 10,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: '#059669'
   },
   editButtonText: { color: '#059669', fontSize: 13, fontWeight: '600' },
   deleteSensorButton: {
      width: 42,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      borderWidth: 1,
      borderColor: '#ef4444',
      paddingVertical: 10
   },
   infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center'
   },
   infoRowLabel: { fontSize: 13 },
   infoRowValue: { fontSize: 13, fontWeight: '500' }
});
