import {
   AlertCircle,
   Check,
   Eye,
   EyeOff,
   Loader2,
   Radio,
   Tag,
   Wifi
} from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
   Animated,
   Pressable,
   ScrollView,
   StyleSheet,
   Text,
   TextInput,
   View
} from 'react-native';

import { useThemeColors } from '@/theme';

interface BluetoothDevice {
   id: string;
   name: string;
   rssi: number;
   boardId?: string;
}

interface BluetoothConfirmingScreenProps {
   device: BluetoothDevice;
   onSubmitCredentials: (
      hubName: string,
      ssid: string,
      password: string
   ) => Promise<void>;
   onCancel: () => void;
}

export function BluetoothConfirmingScreen({
   device,
   onSubmitCredentials,
   onCancel
}: BluetoothConfirmingScreenProps) {
   const colors = useThemeColors();
   const [hubName, setHubName] = useState('');
   const [wifiSSID, setWifiSSID] = useState('');
   const [wifiPassword, setWifiPassword] = useState('');
   const [showPassword, setShowPassword] = useState(false);
   const [submitting, setSubmitting] = useState(false);
   const [submitError, setSubmitError] = useState<string | null>(null);

   const spinValue = useRef(new Animated.Value(0)).current;

   useEffect(() => {
      if (!submitting) {
         spinValue.setValue(0);
         return;
      }
      const animation = Animated.loop(
         Animated.timing(spinValue, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true
         })
      );
      animation.start();
      return () => animation.stop();
   }, [submitting, spinValue]);

   const canSubmit =
      !!hubName.trim() &&
      !!wifiSSID.trim() &&
      !!wifiPassword.trim() &&
      !submitting;

   const handleConfirm = async () => {
      if (!canSubmit) return;
      setSubmitting(true);
      setSubmitError(null);
      try {
         await onSubmitCredentials(
            hubName.trim(),
            wifiSSID.trim(),
            wifiPassword
         );
      } catch (e) {
         const message =
            e instanceof Error ? e.message : 'Echec de la configuration WiFi.';
         setSubmitError(message);
         setSubmitting(false);
      }
   };

   return (
      <ScrollView
         contentContainerStyle={styles.scrollContent}
         showsVerticalScrollIndicator={false}
      >
         <View
            style={[
               styles.alert,
               { backgroundColor: colors.background, borderColor: '#10b981' }
            ]}
         >
            <Check size={18} color="#10b981" />
            <Text style={[styles.alertText, { color: '#047857' }]}>
               Hub identifié. Envoier maintenant les identifiants WiFi pour
               terminer l&apos;enregistrement.
            </Text>
         </View>

         <View
            style={[
               styles.infoCard,
               {
                  backgroundColor: colors.background,
                  borderColor: colors.border
               }
            ]}
         >
            <View style={styles.deviceHeader}>
               <View style={styles.deviceIcon}>
                  <Radio size={24} color="white" />
               </View>
               <View style={styles.deviceHeaderText}>
                  <Text
                     style={[styles.deviceName, { color: colors.textPrimary }]}
                  >
                     {device.name}
                  </Text>
               </View>
            </View>

            <View
               style={[
                  styles.wifiCard,
                  {
                     borderColor: colors.border,
                     backgroundColor: colors.background
                  }
               ]}
            >
               <View style={styles.wifiHeader}>
                  <View
                     style={[styles.wifiIcon, { backgroundColor: '#6366f1' }]}
                  >
                     <Tag size={18} color="white" />
                  </View>
                  <View style={{ flex: 1 }}>
                     <Text
                        style={[
                           styles.wifiTitle,
                           { color: colors.textPrimary }
                        ]}
                     >
                        Nom du hub (obligatoire)
                     </Text>
                     <Text
                        style={[
                           styles.wifiSubtitle,
                           { color: colors.textSecondary }
                        ]}
                     >
                        Donne un nom à ce hub pour le retrouver facilement.
                     </Text>
                  </View>
               </View>

               <View style={styles.field}>
                  <Text
                     style={[styles.fieldLabel, { color: colors.textMuted }]}
                  >
                     Nom *
                  </Text>
                  <TextInput
                     value={hubName}
                     onChangeText={setHubName}
                     placeholder="Ex: Hub salon"
                     placeholderTextColor={colors.textMuted}
                     autoCapitalize="words"
                     autoCorrect={false}
                     editable={!submitting}
                     style={[
                        styles.input,
                        {
                           borderColor: colors.border,
                           color: colors.textPrimary,
                           backgroundColor: colors.background
                        }
                     ]}
                  />
               </View>
            </View>

            <View
               style={[
                  styles.wifiCard,
                  {
                     borderColor: colors.border,
                     backgroundColor: colors.background
                  }
               ]}
            >
               <View style={styles.wifiHeader}>
                  <View style={styles.wifiIcon}>
                     <Wifi size={18} color="white" />
                  </View>
                  <View style={{ flex: 1 }}>
                     <Text
                        style={[
                           styles.wifiTitle,
                           { color: colors.textPrimary }
                        ]}
                     >
                        Configuration WiFi (obligatoire)
                     </Text>
                     <Text
                        style={[
                           styles.wifiSubtitle,
                           { color: colors.textSecondary }
                        ]}
                     >
                        Renseigne le réseau WiFi auquel le hub doit se
                        connecter.
                     </Text>
                  </View>
               </View>

               <View style={styles.wifiFields}>
                  <View style={styles.field}>
                     <Text
                        style={[styles.fieldLabel, { color: colors.textMuted }]}
                     >
                        SSID *
                     </Text>
                     <TextInput
                        value={wifiSSID}
                        onChangeText={setWifiSSID}
                        placeholder="Ex: MonWiFi"
                        placeholderTextColor={colors.textMuted}
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!submitting}
                        style={[
                           styles.input,
                           {
                              borderColor: colors.border,
                              color: colors.textPrimary,
                              backgroundColor: colors.background
                           }
                        ]}
                     />
                  </View>

                  <View style={styles.field}>
                     <Text
                        style={[styles.fieldLabel, { color: colors.textMuted }]}
                     >
                        Mot de passe *
                     </Text>
                     <View style={styles.passwordRow}>
                        <TextInput
                           value={wifiPassword}
                           onChangeText={setWifiPassword}
                           placeholder="••••••••"
                           placeholderTextColor={colors.textMuted}
                           secureTextEntry={!showPassword}
                           autoCapitalize="none"
                           autoCorrect={false}
                           editable={!submitting}
                           style={[
                              styles.input,
                              styles.passwordInput,
                              {
                                 borderColor: colors.border,
                                 color: colors.textPrimary,
                                 backgroundColor: colors.background
                              }
                           ]}
                        />
                        <Pressable
                           onPress={() => setShowPassword(v => !v)}
                           style={[
                              styles.eyeButton,
                              {
                                 borderColor: colors.border,
                                 backgroundColor: colors.background
                              }
                           ]}
                        >
                           {showPassword ? (
                              <EyeOff size={18} color={colors.textSecondary} />
                           ) : (
                              <Eye size={18} color={colors.textSecondary} />
                           )}
                        </Pressable>
                     </View>
                  </View>

                  {!submitting &&
                     (!hubName.trim() ||
                        !wifiSSID.trim() ||
                        !wifiPassword.trim()) && (
                        <View
                           style={[
                              styles.hint,
                              {
                                 borderColor: colors.border,
                                 backgroundColor: colors.background
                              }
                           ]}
                        >
                           <AlertCircle
                              size={16}
                              color={colors.textSecondary}
                           />
                           <Text
                              style={[
                                 styles.hintText,
                                 { color: colors.textSecondary }
                              ]}
                           >
                              Nom du hub, SSID et mot de passe requis pour
                              continuer.
                           </Text>
                        </View>
                     )}

                  {submitting && (
                     <View
                        style={[
                           styles.hint,
                           {
                              borderColor: '#3b82f6',
                              backgroundColor: colors.background
                           }
                        ]}
                     >
                        <Animated.View
                           style={{
                              transform: [
                                 {
                                    rotate: spinValue.interpolate({
                                       inputRange: [0, 1],
                                       outputRange: ['0deg', '360deg']
                                    })
                                 }
                              ]
                           }}
                        >
                           <Loader2 size={16} color="#3b82f6" />
                        </Animated.View>
                        <Text style={[styles.hintText, { color: '#1e40af' }]}>
                           Identifiants envoyés. Le hub coupe le Bluetooth pour
                           tester la connexion WiFi, c&apos;est normal...
                        </Text>
                     </View>
                  )}

                  {submitError && (
                     <View
                        style={[
                           styles.hint,
                           {
                              borderColor: '#ef4444',
                              backgroundColor: colors.background
                           }
                        ]}
                     >
                        <AlertCircle size={16} color="#dc2626" />
                        <Text style={[styles.hintText, { color: '#991b1b' }]}>
                           {submitError}
                        </Text>
                     </View>
                  )}
               </View>
            </View>
         </View>

         <View style={styles.buttonGroup}>
            <Pressable
               onPress={onCancel}
               disabled={submitting}
               style={[
                  styles.button,
                  styles.cancelButton,
                  { borderColor: colors.border, opacity: submitting ? 0.5 : 1 }
               ]}
            >
               <Text style={[styles.buttonText, { color: colors.textPrimary }]}>
                  Annuler
               </Text>
            </Pressable>

            <Pressable
               onPress={handleConfirm}
               disabled={!canSubmit}
               style={[
                  styles.button,
                  styles.confirmButton,
                  !canSubmit && styles.confirmButtonDisabled
               ]}
            >
               <Check size={16} color="white" />
               <Text style={styles.confirmButtonText}>
                  {submitting ? 'Configuration...' : 'Ajouter le hub'}
               </Text>
            </Pressable>
         </View>
      </ScrollView>
   );
}

const styles = StyleSheet.create({
   scrollContent: {
      paddingBottom: 24,
      paddingHorizontal: 16,
      paddingTop: 16,
      gap: 16
   },
   alert: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      borderRadius: 12,
      borderWidth: 1,
      paddingVertical: 12,
      paddingHorizontal: 12
   },
   alertText: {
      flex: 1,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18
   },
   infoCard: {
      borderRadius: 12,
      borderWidth: 1,
      paddingVertical: 16,
      paddingHorizontal: 16,
      gap: 12
   },
   deviceHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12
   },
   deviceIcon: {
      width: 56,
      height: 56,
      borderRadius: 12,
      backgroundColor: '#10b981',
      justifyContent: 'center',
      alignItems: 'center'
   },
   deviceHeaderText: {
      flex: 1
   },
   deviceName: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 2
   },
   wifiCard: {
      borderRadius: 12,
      borderWidth: 1,
      paddingVertical: 14,
      paddingHorizontal: 14,
      gap: 12
   },
   wifiHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10
   },
   wifiIcon: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: '#10b981',
      alignItems: 'center',
      justifyContent: 'center'
   },
   wifiTitle: {
      fontSize: 14,
      fontWeight: '700',
      marginBottom: 2
   },
   wifiSubtitle: {
      fontSize: 12,
      lineHeight: 16
   },
   wifiFields: {
      gap: 12
   },
   field: {
      gap: 6
   },
   fieldLabel: {
      fontSize: 11,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.4
   },
   input: {
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 14
   },
   passwordRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10
   },
   passwordInput: {
      flex: 1
   },
   eyeButton: {
      width: 44,
      height: 44,
      borderRadius: 10,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center'
   },
   hint: {
      borderRadius: 10,
      borderWidth: 1,
      paddingVertical: 10,
      paddingHorizontal: 10,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10
   },
   hintText: {
      flex: 1,
      fontSize: 12,
      lineHeight: 16
   },
   buttonGroup: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 8
   },
   button: {
      flex: 1,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 8
   },
   cancelButton: {
      borderWidth: 1
   },
   confirmButton: {
      backgroundColor: '#10b981'
   },
   confirmButtonDisabled: {
      opacity: 0.6
   },
   buttonText: {
      fontSize: 14,
      fontWeight: '600'
   },
   confirmButtonText: {
      color: 'white',
      fontSize: 14,
      fontWeight: '600'
   }
});
