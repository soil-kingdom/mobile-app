import { ChevronLeft } from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
   PermissionsAndroid,
   Platform,
   Pressable,
   StyleSheet,
   View
} from 'react-native';
import { BleManager, State } from 'react-native-ble-plx';

import { useThemeColors } from '@/theme';
import { Header } from '../shared/Header';
import { BluetoothConnectingScreen } from './components/BluetoothConnectingScreen';
import { BluetoothScanningScreen } from './components/BluetoothScanningScreen';
import { NodeConfigScreen } from './components/NodeConfigScreen';
import { openNodeSession, type NodeBleSession } from './core/nodeBleClient';
import {
   NODE_BLE_LOCAL_NAME_PREFIX,
   NODE_BLE_SERVICE_UUID
} from './core/nodeBleConstants';
import type { HubDetailSensor } from './HubDetailScreen';

interface BluetoothDevice {
   id: string;
   name: string;
   rssi: number;
   boardId?: string;
}

type ScreenState = 'scanning' | 'connecting' | 'configuring';

interface NodeBluetoothScanScreenProps {
   hubId: string;
   onBack: () => void;
   onNodeAdded: (node: HubDetailSensor) => void;
   existingNodeIds?: string[];
}

async function requestBluetoothPermissionsAndroid(): Promise<
   { ok: true } | { ok: false; reason: string }
> {
   if (Platform.OS !== 'android') return { ok: true };

   const permissions = [
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
   ].filter(Boolean) as unknown as string[];

   const results = await PermissionsAndroid.requestMultiple(permissions as any);

   const denied = Object.entries(results)
      .filter(([, value]) => value !== PermissionsAndroid.RESULTS.GRANTED)
      .map(([key]) => key);

   if (denied.length > 0) {
      return {
         ok: false,
         reason: `Permissions Bluetooth refusees: ${denied.join(', ')}`
      };
   }
   return { ok: true };
}

export function NodeBluetoothScanScreen({
   hubId,
   onBack,
   onNodeAdded,
   existingNodeIds = []
}: NodeBluetoothScanScreenProps) {
   const colors = useThemeColors();
   const [screenState, setScreenState] = useState<ScreenState>('scanning');
   const [isScanning, setIsScanning] = useState(false);
   const [devices, setDevices] = useState<BluetoothDevice[]>([]);
   const [selectedDevice, setSelectedDevice] = useState<BluetoothDevice | null>(
      null
   );
   const [session, setSession] = useState<NodeBleSession | null>(null);
   const [error, setError] = useState<string | null>(null);

   const bleManager = useMemo(() => new BleManager(), []);
   const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

   const stopScan = useCallback(() => {
      if (scanTimeoutRef.current) {
         clearTimeout(scanTimeoutRef.current);
         scanTimeoutRef.current = null;
      }
      try {
         bleManager.stopDeviceScan();
      } catch {
         // no-op
      } finally {
         setIsScanning(false);
      }
   }, [bleManager]);

   const startScan = useCallback(async () => {
      stopScan();
      setIsScanning(true);
      setDevices([]);
      setError(null);
      setScreenState('scanning');

      const perm = await requestBluetoothPermissionsAndroid();
      if (!perm.ok) {
         setError(perm.reason);
         setIsScanning(false);
         return;
      }

      const currentState = await bleManager.state();
      if (currentState !== State.PoweredOn) {
         setError(
            'Bluetooth desactive. Active le Bluetooth puis relance le scan.'
         );
         setIsScanning(false);
         return;
      }

      const seen = new Map<string, BluetoothDevice>();

      // Filter by service UUID (reliable) — local name can be absent from the
      // 31-byte advertisement packet when it's already full with the UUID + flags.
      bleManager.startDeviceScan(
         [NODE_BLE_SERVICE_UUID],
         { allowDuplicates: false },
         (scanError, device) => {
            if (scanError) {
               setError(scanError.message);
               stopScan();
               return;
            }
            if (!device) return;

            const advertisedName =
               device.localName ?? device.name ?? NODE_BLE_LOCAL_NAME_PREFIX;
            if (!advertisedName.startsWith(NODE_BLE_LOCAL_NAME_PREFIX)) return;

            const rssi = typeof device.rssi === 'number' ? device.rssi : -999;
            const uiDevice: BluetoothDevice = {
               id: device.id,
               name: advertisedName,
               rssi
            };
            const prev = seen.get(uiDevice.id);
            if (!prev || uiDevice.rssi > prev.rssi) {
               seen.set(uiDevice.id, uiDevice);
               setDevices(
                  Array.from(seen.values()).sort((a, b) => b.rssi - a.rssi)
               );
            }
         }
      );

      scanTimeoutRef.current = setTimeout(() => stopScan(), 10_000);
   }, [bleManager, stopScan]);

   useEffect(() => {
      startScan();
      return () => {
         stopScan();
         if (session) void session.disconnect();
         bleManager.destroy();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, []);

   const showErrorOnScanScreen = (message: string) => {
      setError(message);
      setSelectedDevice(null);
      setIsScanning(false);
      setScreenState('scanning');
   };

   const handleSelectDevice = (device: BluetoothDevice) => {
      setSelectedDevice(device);
      setScreenState('connecting');
      setError(null);
      stopScan();

      void (async () => {
         try {
            const connected = await bleManager.connectToDevice(device.id, {
               timeout: 12_000
            });
            const newSession = await openNodeSession(bleManager, connected);

            if (existingNodeIds.includes(newSession.boardId)) {
               await newSession.disconnect();
               showErrorOnScanScreen(
                  'Ce capteur est déjà enregistré. Vous ne pouvez pas le rajouter à nouveau.'
               );
               return;
            }

            setSession(newSession);
            setSelectedDevice({ ...device, boardId: newSession.boardId });
            setScreenState('configuring');
         } catch (e) {
            console.warn('[node] connect / openNodeSession failed', e);
            const message =
               e instanceof Error
                  ? `Connexion BLE: ${e.message}`
                  : 'Impossible de se connecter au capteur.';
            showErrorOnScanScreen(message);
         }
      })();
   };

   const cleanupSession = useCallback(async () => {
      if (!session) return;
      await session.disconnect();
      setSession(null);
   }, [session]);

   const handleBack = useCallback(() => {
      if (screenState === 'configuring' || screenState === 'connecting') {
         void cleanupSession();
         setScreenState('scanning');
         setSelectedDevice(null);
         startScan();
      } else {
         onBack();
      }
   }, [screenState, cleanupSession, startScan, onBack]);

   const handleNodeSaved = async (
      node: HubDetailSensor,
      pubKey: string
   ): Promise<void> => {
      if (!session) throw new Error('Session BLE perdue.');

      await session.sendPublicKey(pubKey);

      await cleanupSession();
      onNodeAdded(node);
   };

   const backButton = (
      <Pressable onPress={handleBack} style={styles.backButton}>
         <ChevronLeft size={20} color="white" />
      </Pressable>
   );

   const headerTitle =
      screenState === 'scanning'
         ? 'Scan Bluetooth'
         : screenState === 'connecting'
           ? 'Connexion'
           : 'Configuration';

   const headerSubtitle =
      screenState === 'scanning'
         ? 'Recherche de capteurs a proximite'
         : screenState === 'connecting'
           ? 'Connexion au capteur en cours...'
           : 'Configurez votre capteur';

   return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
         {screenState !== 'configuring' && (
            <View style={styles.headerWrapper}>
               <Header
                  title={headerTitle}
                  subtitle={headerSubtitle}
                  back={backButton}
               />
            </View>
         )}

         {screenState === 'scanning' && (
            <BluetoothScanningScreen
               isScanning={isScanning}
               devices={devices}
               error={error}
               onStartScan={startScan}
               onSelectDevice={handleSelectDevice}
               deviceLabel="capteur"
            />
         )}

         {screenState === 'connecting' && selectedDevice && (
            <View style={styles.centerContent}>
               <BluetoothConnectingScreen
                  device={selectedDevice}
                  deviceLabel="capteur"
               />
            </View>
         )}

         {screenState === 'configuring' && selectedDevice && (
            <NodeConfigScreen
               hubId={hubId}
               boardId={selectedDevice.boardId ?? selectedDevice.id}
               deviceName={selectedDevice.name}
               onBack={handleBack}
               onSave={handleNodeSaved}
            />
         )}
      </View>
   );
}

const styles = StyleSheet.create({
   container: { flex: 1 },
   headerWrapper: { width: '100%' },
   centerContent: {
      flex: 1,
      justifyContent: 'center'
   },
   backButton: {
      paddingHorizontal: 8,
      paddingVertical: 6
   }
});
