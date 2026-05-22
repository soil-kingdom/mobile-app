import { useState } from 'react';
import { useThemeColors } from '@/theme';
import {
   View,
   Text,
   Pressable,
   StyleSheet,
   Modal,
   ActivityIndicator
} from 'react-native';
import {
   Radio,
   SignalHigh,
   SignalMedium,
   SignalLow
} from 'lucide-react-native';

interface BluetoothDevice {
   id: string;
   name: string;
   rssi: number;
}

interface BluetoothDeviceCardProps {
   device: BluetoothDevice;
   onConnect: (device: BluetoothDevice) => void;
}

export function BluetoothDeviceCard({
   device,
   onConnect
}: BluetoothDeviceCardProps) {
   const colors = useThemeColors();
   const [isConnecting, setIsConnecting] = useState(false);

   const getSignalIcon = (rssi: number) => {
      if (rssi > -50) return <SignalHigh size={20} color="#10b981" />;
      if (rssi > -70) return <SignalMedium size={20} color="#f59e0b" />;
      return <SignalLow size={20} color="#f97316" />;
   };

   const getSignalText = (rssi: number): string => {
      if (rssi > -50) return 'Signal fort';
      if (rssi > -70) return 'Signal moyen';
      return 'Signal faible';
   };

   const handleConnect = () => {
      setIsConnecting(true);

      // Simulation de connexion pendant 2 secondes
      setTimeout(() => {
         setIsConnecting(false);
         onConnect(device);
      }, 2000);
   };

   return (
      <>
         <Pressable
            onPress={() => {}}
            style={[
               styles.card,
               {
                  backgroundColor: colors.background,
                  borderColor: colors.border
               }
            ]}
         >
            <View style={styles.container}>
               <View style={styles.leftContent}>
                  <View
                     style={[
                        styles.iconWrapper,
                        { backgroundColor: '#10b981' }
                     ]}
                  >
                     <Radio size={24} color="white" />
                  </View>

                  <View style={styles.textContent}>
                     <Text
                        style={[
                           styles.deviceName,
                           { color: colors.textPrimary }
                        ]}
                     >
                        {device.name}
                     </Text>
                     <View style={styles.signalContainer}>
                        {getSignalIcon(device.rssi)}
                        <Text
                           style={[
                              styles.signalText,
                              { color: colors.textSecondary }
                           ]}
                        >
                           {getSignalText(device.rssi)}
                        </Text>
                     </View>
                     <Text
                        style={[styles.deviceId, { color: colors.textMuted }]}
                     >
                        ID: {device.id}
                     </Text>
                  </View>
               </View>

               <Pressable
                  onPress={handleConnect}
                  disabled={isConnecting}
                  style={[
                     styles.connectButton,
                     {
                        backgroundColor: '#10b981',
                        opacity: isConnecting ? 0.7 : 1
                     }
                  ]}
               >
                  <Text style={styles.connectButtonText}>
                     {isConnecting ? 'Connexion...' : 'Connecter'}
                  </Text>
               </Pressable>
            </View>
         </Pressable>

         <Modal visible={isConnecting} transparent animationType="fade">
            <View style={styles.loadingOverlay}>
               <View
                  style={[
                     styles.loadingDialog,
                     { backgroundColor: colors.background }
                  ]}
               >
                  <ActivityIndicator size="large" color="#10b981" />
                  <Text
                     style={[
                        styles.loadingText,
                        { color: colors.textPrimary, marginTop: 16 }
                     ]}
                  >
                     Connexion à {device.name}...
                  </Text>
                  <Text
                     style={[
                        styles.loadingSubtext,
                        { color: colors.textSecondary, marginTop: 8 }
                     ]}
                  >
                     Veuillez patienter
                  </Text>
               </View>
            </View>
         </Modal>
      </>
   );
}

const styles = StyleSheet.create({
   card: {
      borderRadius: 16,
      borderWidth: 1,
      padding: 16,
      marginBottom: 12
   },
   container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between'
   },
   leftContent: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      flex: 1
   },
   iconWrapper: {
      width: 48,
      height: 48,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#10b981',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 4
   },
   textContent: {
      flex: 1
   },
   deviceName: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 4
   },
   signalContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 4
   },
   signalText: {
      fontSize: 13
   },
   deviceId: {
      fontSize: 11
   },
   connectButton: {
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center'
   },
   connectButtonText: {
      color: 'white',
      fontSize: 13,
      fontWeight: '600'
   },
   loadingOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      alignItems: 'center',
      justifyContent: 'center'
   },
   loadingDialog: {
      borderRadius: 16,
      paddingVertical: 32,
      paddingHorizontal: 24,
      alignItems: 'center',
      width: '80%',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 5
   },
   loadingText: {
      fontSize: 16,
      fontWeight: '600',
      textAlign: 'center'
   },
   loadingSubtext: {
      fontSize: 13,
      textAlign: 'center'
   }
});
