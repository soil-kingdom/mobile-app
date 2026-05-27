import { Plus } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
   ActivityIndicator,
   Pressable,
   ScrollView,
   StyleSheet,
   Text,
   View
} from 'react-native';

import { useThemeColors } from '@/theme';

import { Header } from '../shared/Header';
import { NodeBluetoothScanScreen } from './NodeBluetoothScanScreen';
import { BluetoothScanScreen } from './BluetoothScanScreen';
import { HubTile, type Hub } from './components/HubTile';
import { WifiConfigDialog } from './components/WifiConfigDialog';
import { SensorEditScreen } from './components/SensorEditScreen';
import { HubDetailScreen, type HubDetailSensor } from './HubDetailScreen';
import { getHubs } from './core/hubApi';
import { getNodes } from './core/nodeApi';

function nodeDtoToSensor(node: {
   uuid: string;
   hub_uuid: string;
   name: string;
   plantations?: { uuid: string; name: string }[];
   latitude: number | null;
   longitude: number | null;
}): HubDetailSensor {
   return {
      id: node.uuid,
      hubId: node.hub_uuid,
      name: node.name,
      plantType: node.plantations?.[0]?.name ?? '',
      plantationId: node.plantations?.[0]?.uuid,
      position: {
         latitude: node.latitude ?? 0,
         longitude: node.longitude ?? 0
      },
      humidity: 0,
      ph: 0,
      npk: { n: 0, p: 0, k: 0 }
   };
}

export default function HubsScreen() {
   const colors = useThemeColors();
   const [hubs, setHubs] = useState<Hub[]>([]);
   const [hubSensors, setHubSensors] = useState<HubDetailSensor[]>([]);
   const [loading, setLoading] = useState(true);
   const [showBluetoothScan, setShowBluetoothScan] = useState(false);
   const [showNodeBluetoothScan, setShowNodeBluetoothScan] = useState(false);
   const [nodeBluetoothHubId, setNodeBluetoothHubId] = useState<string | null>(
      null
   );
   const [showWifiDialog, setShowWifiDialog] = useState(false);
   const [selectedHubForWifi, setSelectedHubForWifi] = useState<Hub | null>(
      null
   );
   const [selectedHub, setSelectedHub] = useState<Hub | null>(null);
   const [editingSensor, setEditingSensor] = useState<HubDetailSensor | null>(
      null
   );

   const fetchAll = useCallback(async () => {
      try {
         const [hubDtos, nodeDtos] = await Promise.all([getHubs(), getNodes()]);

         setHubs(
            hubDtos.map(dto => ({
               id: dto.uuid,
               name: dto.name,
               status: 'online' as const,
               wifiConnected: true,
               lastUpdate: new Date()
            }))
         );

         setHubSensors(nodeDtos.map(nodeDtoToSensor));
      } catch {
         // keep existing data on error
      } finally {
         setLoading(false);
      }
   }, []);

   useEffect(() => {
      void fetchAll();
   }, [fetchAll]);

   const handleConfigWifi = (hub: Hub) => {
      setSelectedHubForWifi(hub);
      setShowWifiDialog(true);
   };

   const handleDeleteHub = (hubId: string) => {
      setHubs(prev => prev.filter(h => h.id !== hubId));
   };

   const handleAddHub = () => {
      setSelectedHubForWifi(null);
      setShowBluetoothScan(true);
   };

   const handleEnrolledHub = (incoming: Hub) => {
      setHubs(current => {
         const existingIndex = current.findIndex(h => h.id === incoming.id);
         if (existingIndex >= 0) {
            const next = [...current];
            next[existingIndex] = { ...current[existingIndex], ...incoming };
            return next;
         }
         return [...current, incoming];
      });
      setShowBluetoothScan(false);
      setSelectedHubForWifi(null);
      void fetchAll();
   };

   const handleStartReconfigure = (hub: Hub) => {
      setSelectedHubForWifi(hub);
      setShowWifiDialog(false);
      setShowBluetoothScan(true);
   };

   const handleDeleteSensor = (sensorId: string) => {
      setHubSensors(prev => prev.filter(s => s.id !== sensorId));
   };

   if (editingSensor) {
      return (
         <SensorEditScreen
            sensor={editingSensor}
            onBack={() => setEditingSensor(null)}
            onSaved={updated => {
               setHubSensors(prev =>
                  prev.map(s => (s.id === updated.id ? updated : s))
               );
               setEditingSensor(null);
            }}
         />
      );
   }

   if (showBluetoothScan) {
      return (
         <BluetoothScanScreen
            onBack={() => setShowBluetoothScan(false)}
            onSelectDevice={handleEnrolledHub}
            existingHubIds={hubs.map(h => h.id)}
         />
      );
   }

   if (showNodeBluetoothScan && nodeBluetoothHubId) {
      return (
         <NodeBluetoothScanScreen
            hubId={nodeBluetoothHubId}
            onBack={() => {
               setShowNodeBluetoothScan(false);
               setNodeBluetoothHubId(null);
            }}
            onNodeAdded={node => {
               setHubSensors(prev => [...prev, node]);
               setShowNodeBluetoothScan(false);
               setNodeBluetoothHubId(null);
            }}
            existingNodeIds={hubSensors.map(s => s.id)}
         />
      );
   }

   if (selectedHub) {
      return (
         <HubDetailScreen
            hub={selectedHub}
            sensors={hubSensors}
            onBack={() => {
               setSelectedHub(null);
               void fetchAll();
            }}
            onNavigateToSensorBluetooth={hubId => {
               setNodeBluetoothHubId(hubId);
               setShowNodeBluetoothScan(true);
            }}
            onNavigateToSensorConfig={(_hubId, sensorId) => {
               const sensor = hubSensors.find(s => s.id === sensorId);
               if (sensor) setEditingSensor(sensor);
            }}
            onDeleteSensor={handleDeleteSensor}
         />
      );
   }

   const addHubButton = (
      <Pressable
         onPress={handleAddHub}
         style={[styles.addButton, { backgroundColor: colors.background }]}
      >
         <Plus size={24} color={colors.brand.primary} />
      </Pressable>
   );

   return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
         <View style={styles.headerWrapper}>
            <Header
               title="Mes Hubs"
               subtitle="Gérez vos passerelles LoRaWAN"
               action={addHubButton}
            />
         </View>

         {loading ? (
            <View style={styles.centered}>
               <ActivityIndicator size="large" color={colors.brand.primary} />
            </View>
         ) : hubs.length === 0 ? (
            <View style={styles.centered}>
               <Text
                  style={[styles.emptyText, { color: colors.textSecondary }]}
               >
                  Aucun hub enregistré. Appuyez sur + pour en ajouter un.
               </Text>
            </View>
         ) : (
            <ScrollView
               contentContainerStyle={styles.scrollContent}
               showsVerticalScrollIndicator={false}
            >
               <View style={styles.hubsList}>
                  {hubs.map(hub => (
                     <HubTile
                        key={hub.id}
                        hub={hub}
                        connectedSensors={hubSensors.filter(
                           s => s.hubId === hub.id
                        )}
                        onPress={() => setSelectedHub(hub)}
                        onConfigWifi={handleConfigWifi}
                        onDelete={handleDeleteHub}
                     />
                  ))}
               </View>
            </ScrollView>
         )}

         <WifiConfigDialog
            visible={showWifiDialog}
            hub={selectedHubForWifi}
            onClose={() => {
               setShowWifiDialog(false);
               setSelectedHubForWifi(null);
            }}
            onStartReconfigure={handleStartReconfigure}
         />
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1,
      padding: 0
   },
   scrollContent: {
      paddingBottom: 24
   },
   headerWrapper: {
      width: '100%'
   },
   hubsList: {
      paddingHorizontal: 16,
      paddingTop: 12
   },
   addButton: {
      width: 48,
      height: 48,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 3,
      elevation: 3
   },
   centered: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 32
   },
   emptyText: {
      fontSize: 15,
      textAlign: 'center',
      lineHeight: 22
   }
});
