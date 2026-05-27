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
import { BluetoothConfirmingScreen } from './components/BluetoothConfirmingScreen';
import { BluetoothConnectingScreen } from './components/BluetoothConnectingScreen';
import { BluetoothScanningScreen } from './components/BluetoothScanningScreen';
import { registerHub } from './core/hubApi';
import {
   HUB_BLE_LOCAL_NAME_PREFIX,
   HUB_BLE_STATUS
} from './core/hubBleConstants';
import { HubBleSession, openHubSession } from './core/hubBleClient';

interface BluetoothDevice {
   id: string;
   name: string;
   rssi: number;
   boardId?: string;
}

interface Hub {
   id: string;
   name: string;
   status: 'online' | 'offline' | 'error';
   wifiConnected: boolean;
   wifiSSID?: string;
   lastUpdate: Date;
}

type ScreenState = 'scanning' | 'connecting' | 'confirming';

interface BluetoothScanScreenProps {
   onBack: () => void;
   onSelectDevice: (hub: Hub) => void;
   existingHubIds?: string[];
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
         reason: `Permissions Bluetooth refusées: ${denied.join(', ')}`
      };
   }
   return { ok: true };
}

export function BluetoothScanScreen({
   onBack,
   onSelectDevice,
   existingHubIds = []
}: BluetoothScanScreenProps) {
   const colors = useThemeColors();
   const [screenState, setScreenState] = useState<ScreenState>('scanning');
   const [isScanning, setIsScanning] = useState(false);
   const [devices, setDevices] = useState<BluetoothDevice[]>([]);
   const [selectedDevice, setSelectedDevice] = useState<BluetoothDevice | null>(
      null
   );
   const [session, setSession] = useState<HubBleSession | null>(null);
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
            'Bluetooth désactivé. Active le Bluetooth puis relance le scan.'
         );
         setIsScanning(false);
         return;
      }

      const seen = new Map<string, BluetoothDevice>();

      bleManager.startDeviceScan(
         null,
         { allowDuplicates: false },
         (scanError, device) => {
            if (scanError) {
               setError(scanError.message);
               stopScan();
               return;
            }
            if (!device) return;

            const advertisedName = device.name ?? device.localName ?? '';
            if (!advertisedName.startsWith(HUB_BLE_LOCAL_NAME_PREFIX)) return;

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
         // Best-effort: drop any lingering BLE link before tearing the
         // manager down.
         if (session) void session.disconnect();
         bleManager.destroy();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, []);

   // Reset to the scanning screen without immediately re-starting a scan.
   // Calling startScan() here would wipe the error message we just set.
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
            const newSession = await openHubSession(bleManager, connected);

            if (existingHubIds.includes(newSession.boardId)) {
               await newSession.disconnect();
               showErrorOnScanScreen(
                  'Ce hub est déjà enregistré. Vous ne pouvez pas le rajouter à nouveau.'
               );
               return;
            }

            setSession(newSession);
            setSelectedDevice({ ...device, boardId: newSession.boardId });
            setScreenState('confirming');
         } catch (e) {
            console.warn('[hub] connect / openHubSession failed', e);
            const message =
               e instanceof Error
                  ? `Connexion BLE: ${e.message}`
                  : 'Impossible de se connecter au hub.';
            showErrorOnScanScreen(message);
         }
      })();
   };

   const cleanupSession = useCallback(async () => {
      if (!session) return;
      await session.disconnect();
      setSession(null);
   }, [session]);

   const handleSubmitCredentials = async (
      hubName: string,
      ssid: string,
      password: string
   ) => {
      if (!session || !selectedDevice) {
         throw new Error('Session Bluetooth perdue.');
      }

      // Register the hub on the backend before sending WiFi credentials.
      try {
         await registerHub(
            selectedDevice.boardId ?? selectedDevice.id,
            hubName
         );
      } catch (e) {
         console.warn('[hub] /hub/register failed', e);
         throw new Error(
            e instanceof Error
               ? `Enregistrement serveur: ${e.message}`
               : "Echec de l'enregistrement du hub cote serveur."
         );
      }

      const status = await session.sendCredentials(ssid, password);
      if (status !== HUB_BLE_STATUS.SUCCESS) {
         throw new Error(
            "Le hub n'a pas pu se connecter au WiFi. Verifie le SSID et le mot de passe."
         );
      }
      // Enrollment succeeded - the hub will close its BLE service. Build the
      // Hub record and bubble it up to HubsScreen.
      const newHub: Hub = {
         id: selectedDevice.boardId ?? selectedDevice.id,
         name: hubName,
         status: 'online',
         wifiConnected: true,
         wifiSSID: ssid,
         lastUpdate: new Date()
      };
      await cleanupSession();
      onSelectDevice(newHub);
   };

   const handleBack = () => {
      if (screenState === 'confirming' || screenState === 'connecting') {
         void cleanupSession();
         setScreenState('scanning');
         setSelectedDevice(null);
         startScan();
      } else {
         onBack();
      }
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
           : 'Confirmation';

   const headerSubtitle =
      screenState === 'scanning'
         ? 'Recherche de hubs à proximité'
         : screenState === 'connecting'
           ? 'Connexion au hub en cours...'
           : 'Vérifie les informations du hub';

   return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
         <View style={styles.headerWrapper}>
            <Header
               title={headerTitle}
               subtitle={headerSubtitle}
               back={backButton}
            />
         </View>

         {screenState === 'scanning' && (
            <BluetoothScanningScreen
               isScanning={isScanning}
               devices={devices}
               error={error}
               onStartScan={startScan}
               onSelectDevice={handleSelectDevice}
            />
         )}

         {screenState === 'connecting' && selectedDevice && (
            <View style={styles.centerContent}>
               <BluetoothConnectingScreen device={selectedDevice} />
            </View>
         )}

         {screenState === 'confirming' && selectedDevice && (
            <BluetoothConfirmingScreen
               device={selectedDevice}
               onSubmitCredentials={handleSubmitCredentials}
               onCancel={async () => {
                  await cleanupSession();
                  setScreenState('scanning');
                  setSelectedDevice(null);
                  startScan();
               }}
            />
         )}
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1
   },
   headerWrapper: {
      width: '100%'
   },
   centerContent: {
      flex: 1,
      justifyContent: 'center'
   },
   backButton: {
      paddingHorizontal: 8,
      paddingVertical: 6
   }
});
