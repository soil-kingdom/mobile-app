import { AlertCircle, Bluetooth, PowerCircle, Wifi } from 'lucide-react-native';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useThemeColors } from '@/theme';

interface Hub {
   id: string;
   name: string;
   status: 'online' | 'offline' | 'error';
   wifiConnected: boolean;
   wifiSSID?: string;
   lastUpdate: Date;
}

interface WifiConfigDialogProps {
   visible: boolean;
   hub: Hub | null;
   onClose: () => void;
   onStartReconfigure: (hub: Hub) => void;
}

// Changing a hub's WiFi reuses the exact same BLE flow as a first enrollment:
// the user must press the physical button on the hub to re-open its BLE
// service. This dialog walks the user through that step and then redirects
// to the BluetoothScanScreen.
export function WifiConfigDialog({
   visible,
   hub,
   onClose,
   onStartReconfigure
}: WifiConfigDialogProps) {
   const colors = useThemeColors();

   const handleStart = () => {
      if (!hub) return;
      onStartReconfigure(hub);
   };

   return (
      <Modal
         visible={visible}
         transparent
         animationType="fade"
         onRequestClose={onClose}
      >
         <View style={styles.overlay}>
            <View
               style={[
                  styles.dialog,
                  {
                     backgroundColor: colors.background,
                     borderColor: colors.border
                  }
               ]}
            >
               <View style={styles.header}>
                  <Text style={[styles.title, { color: colors.textPrimary }]}>
                     Changer le WiFi
                  </Text>
                  <Text
                     style={[styles.subtitle, { color: colors.textSecondary }]}
                  >
                     {hub?.name ?? ''}
                  </Text>
               </View>

               <View style={styles.content}>
                  <View
                     style={[
                        styles.alert,
                        {
                           backgroundColor: colors.background,
                           borderColor: '#f59e0b'
                        }
                     ]}
                  >
                     <AlertCircle size={18} color="#f59e0b" />
                     <Text style={[styles.alertText, { color: '#92400e' }]}>
                        Pour reconfigurer le WiFi, le hub doit repasser en mode
                        appairage Bluetooth.
                     </Text>
                  </View>

                  <View style={styles.steps}>
                     <View style={styles.step}>
                        <View
                           style={[
                              styles.stepIcon,
                              { backgroundColor: '#10b981' }
                           ]}
                        >
                           <PowerCircle size={18} color="white" />
                        </View>
                        <View style={styles.stepText}>
                           <Text
                              style={[
                                 styles.stepTitle,
                                 { color: colors.textPrimary }
                              ]}
                           >
                              1. Appuie sur le bouton du hub
                           </Text>
                           <Text
                              style={[
                                 styles.stepSubtitle,
                                 { color: colors.textSecondary }
                              ]}
                           >
                              Cela réactive le Bluetooth pendant 2 minutes.
                           </Text>
                        </View>
                     </View>

                     <View style={styles.step}>
                        <View
                           style={[
                              styles.stepIcon,
                              { backgroundColor: '#3b82f6' }
                           ]}
                        >
                           <Bluetooth size={18} color="white" />
                        </View>
                        <View style={styles.stepText}>
                           <Text
                              style={[
                                 styles.stepTitle,
                                 { color: colors.textPrimary }
                              ]}
                           >
                              2. Lance le scan Bluetooth
                           </Text>
                           <Text
                              style={[
                                 styles.stepSubtitle,
                                 { color: colors.textSecondary }
                              ]}
                           >
                              L’app retrouvera ton hub à proximité.
                           </Text>
                        </View>
                     </View>

                     <View style={styles.step}>
                        <View
                           style={[
                              styles.stepIcon,
                              { backgroundColor: '#8b5cf6' }
                           ]}
                        >
                           <Wifi size={18} color="white" />
                        </View>
                        <View style={styles.stepText}>
                           <Text
                              style={[
                                 styles.stepTitle,
                                 { color: colors.textPrimary }
                              ]}
                           >
                              3. Renseigne le nouveau réseau
                           </Text>
                           <Text
                              style={[
                                 styles.stepSubtitle,
                                 { color: colors.textSecondary }
                              ]}
                           >
                              Le hub se reconnecte automatiquement.
                           </Text>
                        </View>
                     </View>
                  </View>
               </View>

               <View style={styles.footer}>
                  <Pressable
                     onPress={onClose}
                     style={[
                        styles.button,
                        {
                           backgroundColor: colors.background,
                           borderColor: colors.border
                        }
                     ]}
                  >
                     <Text
                        style={[
                           styles.buttonText,
                           { color: colors.textPrimary }
                        ]}
                     >
                        Annuler
                     </Text>
                  </Pressable>
                  <Pressable
                     onPress={handleStart}
                     style={[styles.button, styles.confirmButton]}
                  >
                     <Bluetooth size={16} color="white" />
                     <Text style={styles.confirmButtonText}>Scanner</Text>
                  </Pressable>
               </View>
            </View>
         </View>
      </Modal>
   );
}

const styles = StyleSheet.create({
   overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      alignItems: 'center',
      justifyContent: 'center'
   },
   dialog: {
      borderRadius: 16,
      borderWidth: 1,
      width: '85%',
      maxWidth: 420
   },
   header: {
      paddingVertical: 16,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(0, 0, 0, 0.1)'
   },
   title: {
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 4
   },
   subtitle: {
      fontSize: 13
   },
   content: {
      paddingVertical: 16,
      paddingHorizontal: 16,
      gap: 16
   },
   alert: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      borderRadius: 12,
      borderWidth: 1,
      paddingVertical: 10,
      paddingHorizontal: 12
   },
   alertText: {
      fontSize: 12,
      flex: 1,
      lineHeight: 16
   },
   steps: {
      gap: 12
   },
   step: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12
   },
   stepIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center'
   },
   stepText: {
      flex: 1
   },
   stepTitle: {
      fontSize: 13,
      fontWeight: '600',
      marginBottom: 2
   },
   stepSubtitle: {
      fontSize: 12,
      lineHeight: 16
   },
   footer: {
      flexDirection: 'row',
      gap: 8,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderTopWidth: 1,
      borderTopColor: 'rgba(0, 0, 0, 0.1)'
   },
   button: {
      flex: 1,
      borderRadius: 10,
      paddingVertical: 10,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 6
   },
   buttonText: {
      fontSize: 13,
      fontWeight: '600'
   },
   confirmButton: {
      backgroundColor: '#10b981',
      borderWidth: 0
   },
   confirmButtonText: {
      color: 'white',
      fontSize: 13,
      fontWeight: '600'
   }
});
