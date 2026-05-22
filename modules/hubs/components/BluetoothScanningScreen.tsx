import { useRef, useEffect } from 'react';
import { useThemeColors } from '@/theme';
import {
   View,
   Text,
   Pressable,
   ScrollView,
   StyleSheet,
   Animated
} from 'react-native';
import { Bluetooth, Loader2, AlertCircle } from 'lucide-react-native';

interface BluetoothDevice {
   id: string;
   name: string;
   rssi: number;
}

interface BluetoothScanningScreenProps {
   isScanning: boolean;
   devices: BluetoothDevice[];
   error: string | null;
   onStartScan: () => void;
   onSelectDevice: (device: BluetoothDevice) => void;
   deviceLabel?: string;
}

export function BluetoothScanningScreen({
   isScanning,
   devices,
   error,
   onStartScan,
   onSelectDevice,
   deviceLabel = 'hub'
}: BluetoothScanningScreenProps) {
   const colors = useThemeColors();
   const spinValue = useRef(new Animated.Value(0)).current;
   const buttonSpinValue = useRef(new Animated.Value(0)).current;

   useEffect(() => {
      if (isScanning) {
         Animated.loop(
            Animated.timing(spinValue, {
               toValue: 1,
               duration: 1000,
               useNativeDriver: true
            })
         ).start();

         Animated.loop(
            Animated.timing(buttonSpinValue, {
               toValue: 1,
               duration: 1000,
               useNativeDriver: true
            })
         ).start();
      } else {
         spinValue.setValue(0);
         buttonSpinValue.setValue(0);
      }
   }, [isScanning, spinValue, buttonSpinValue]);

   const getSignalColor = (rssi: number) => {
      if (rssi > -50) return '#10b981'; // green
      if (rssi > -70) return '#eab308'; // yellow
      return '#f97316'; // orange
   };

   const getSignalText = (rssi: number) => {
      if (rssi > -50) return 'Signal fort';
      if (rssi > -70) return 'Signal moyen';
      return 'Signal faible';
   };

   return (
      <ScrollView
         contentContainerStyle={styles.scrollContent}
         showsVerticalScrollIndicator={false}
      >
         {/* Info Alert */}
         <View
            style={[
               styles.alert,
               { backgroundColor: colors.background, borderColor: '#3b82f6' }
            ]}
         >
            <Bluetooth size={18} color="#3b82f6" />
            <Text style={[styles.alertText, { color: '#1e40af' }]}>
               Assurez-vous que votre {deviceLabel} est allumé et que le
               Bluetooth est activé sur votre appareil.
            </Text>
         </View>

         {/* Scan Button */}
         <Pressable
            onPress={onStartScan}
            disabled={isScanning}
            style={[
               styles.scanButton,
               { opacity: isScanning ? 0.7 : 1, backgroundColor: '#10b981' }
            ]}
         >
            {isScanning ? (
               <>
                  <Animated.View
                     style={[
                        {
                           transform: [
                              {
                                 rotate: buttonSpinValue.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: ['0deg', '360deg']
                                 })
                              }
                           ]
                        }
                     ]}
                  >
                     <Loader2 size={18} color="white" />
                  </Animated.View>
                  <Text style={styles.scanButtonText}>Scan en cours...</Text>
               </>
            ) : (
               <>
                  <Bluetooth size={18} color="white" />
                  <Text style={styles.scanButtonText}>Relancer le scan</Text>
               </>
            )}
         </Pressable>

         {/* Error */}
         {error && (
            <View
               style={[
                  styles.alert,
                  { backgroundColor: colors.background, borderColor: '#ef4444' }
               ]}
            >
               <AlertCircle size={18} color="#dc2626" />
               <Text style={[styles.alertText, { color: '#991b1b' }]}>
                  {error}
               </Text>
            </View>
         )}

         {/* Scanning Animation */}
         {isScanning && devices.length === 0 && (
            <View
               style={[
                  styles.emptyCard,
                  {
                     backgroundColor: colors.background,
                     borderColor: colors.border
                  }
               ]}
            >
               <Animated.View
                  style={[
                     styles.scanningAnimation,
                     {
                        transform: [
                           {
                              rotate: spinValue.interpolate({
                                 inputRange: [0, 1],
                                 outputRange: ['0deg', '360deg']
                              })
                           }
                        ]
                     }
                  ]}
               >
                  <Bluetooth size={32} color="#10b981" />
               </Animated.View>
               <Text
                  style={[styles.emptyText, { color: colors.textSecondary }]}
               >
                  Recherche de {deviceLabel}s Bluetooth...
               </Text>
            </View>
         )}

         {/* Device List */}
         {devices.length > 0 && (
            <View style={styles.deviceListContainer}>
               <Text
                  style={[
                     styles.deviceListTitle,
                     { color: colors.textPrimary }
                  ]}
               >
                  Appareils trouvés ({devices.length})
               </Text>
               <View style={styles.devicesList}>
                  {devices.map(device => (
                     <Pressable
                        key={device.id}
                        onPress={() => onSelectDevice(device)}
                        style={[
                           styles.deviceCard,
                           {
                              backgroundColor: colors.background,
                              borderColor: colors.border
                           }
                        ]}
                     >
                        <View style={styles.deviceIconContainer}>
                           <View style={styles.deviceIcon}>
                              <Bluetooth size={20} color="white" />
                           </View>
                        </View>

                        <View style={styles.deviceInfo}>
                           <Text
                              style={[
                                 styles.deviceName,
                                 { color: colors.textPrimary }
                              ]}
                           >
                              {device.name}
                           </Text>
                           <View style={styles.signalRow}>
                              <View
                                 style={[
                                    styles.signalDot,
                                    {
                                       backgroundColor: getSignalColor(
                                          device.rssi
                                       )
                                    }
                                 ]}
                              />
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
                              style={[
                                 styles.deviceId,
                                 { color: colors.textMuted }
                              ]}
                           >
                              ID: {device.id}
                           </Text>
                        </View>

                        <Pressable
                           style={[
                              styles.connectButton,
                              { backgroundColor: '#10b981' }
                           ]}
                           onPress={() => onSelectDevice(device)}
                        >
                           <Text style={styles.connectButtonText}>
                              Connecter
                           </Text>
                        </Pressable>
                     </Pressable>
                  ))}
               </View>
            </View>
         )}

         {/* No devices found */}
         {!isScanning && devices.length === 0 && !error && (
            <View
               style={[
                  styles.emptyCard,
                  {
                     backgroundColor: colors.background,
                     borderColor: colors.border
                  }
               ]}
            >
               <Bluetooth size={48} color={colors.textMuted} />
               <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                  Aucun {deviceLabel} trouvé
               </Text>
               <Text
                  style={[
                     styles.emptySubtitle,
                     { color: colors.textSecondary }
                  ]}
               >
                  Vérifiez que votre {deviceLabel} est allumé et à proximité
               </Text>
            </View>
         )}
      </ScrollView>
   );
}

const styles = StyleSheet.create({
   scrollContent: {
      paddingBottom: 24,
      paddingHorizontal: 16,
      paddingTop: 16
   },
   alert: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      borderRadius: 12,
      borderWidth: 1,
      paddingVertical: 12,
      paddingHorizontal: 12,
      marginBottom: 16
   },
   alertText: {
      flex: 1,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18
   },
   scanButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 12,
      marginBottom: 16
   },
   scanButtonText: {
      color: 'white',
      fontSize: 14,
      fontWeight: '600'
   },
   emptyCard: {
      borderRadius: 16,
      borderWidth: 1,
      paddingVertical: 32,
      paddingHorizontal: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24
   },
   scanningAnimation: {
      width: 64,
      height: 64,
      marginBottom: 16,
      alignItems: 'center',
      justifyContent: 'center'
   },
   emptyText: {
      fontSize: 14,
      fontWeight: '500',
      textAlign: 'center'
   },
   emptyTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 4
   },
   emptySubtitle: {
      fontSize: 13,
      textAlign: 'center'
   },
   deviceListContainer: {
      marginBottom: 12
   },
   deviceListTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12
   },
   devicesList: {
      gap: 8
   },
   deviceCard: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 12,
      borderWidth: 1,
      paddingVertical: 12,
      paddingHorizontal: 12,
      gap: 12
   },
   deviceIconContainer: {
      alignItems: 'center',
      justifyContent: 'center'
   },
   deviceIcon: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: '#10b981',
      alignItems: 'center',
      justifyContent: 'center'
   },
   deviceInfo: {
      flex: 1
   },
   deviceName: {
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 4
   },
   signalRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 4
   },
   signalDot: {
      width: 8,
      height: 8,
      borderRadius: 4
   },
   signalText: {
      fontSize: 12,
      fontWeight: '500'
   },
   deviceId: {
      fontSize: 11
   },
   connectButton: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 8
   },
   connectButtonText: {
      color: 'white',
      fontSize: 12,
      fontWeight: '600'
   }
});
