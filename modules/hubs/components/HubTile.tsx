import { useThemeColors } from '@/theme';
import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import {
   Radio,
   Activity,
   Wifi,
   WifiOff,
   Settings,
   Trash2,
   ChevronRight
} from 'lucide-react-native';

export interface Hub {
   id: string;
   name: string;
   status: 'online' | 'offline' | 'error';
   wifiConnected: boolean;
   wifiSSID?: string;
   lastUpdate: Date;
}

interface HubTileProps {
   hub: Hub;
   connectedSensors: any[];
   onPress: () => void;
   onConfigWifi: (hub: Hub) => void;
   onDelete: (hubId: string) => void;
}

export function HubTile({
   hub,
   connectedSensors,
   onPress,
   onConfigWifi,
   onDelete
}: HubTileProps) {
   const colors = useThemeColors();

   const handleDelete = () => {
      Alert.alert(
         'Confirmer la suppression',
         `Êtes-vous sûr de vouloir supprimer ${hub.name} ?`,
         [
            { text: 'Annuler', style: 'cancel' },
            {
               text: 'Supprimer',
               onPress: () => onDelete(hub.id),
               style: 'destructive'
            }
         ]
      );
   };

   const sensorCount = connectedSensors.length;

   return (
      <View
         style={[
            styles.card,
            { backgroundColor: colors.background, borderColor: colors.border }
         ]}
      >
         {/* Header — pressable */}
         <Pressable onPress={onPress} style={styles.headerRow}>
            <View style={styles.iconAndName}>
               <View style={styles.iconWrapper}>
                  <Radio size={24} color="white" />
               </View>
               <View>
                  <Text style={[styles.hubName, { color: colors.textPrimary }]}>
                     {hub.name}
                  </Text>
               </View>
            </View>
            <ChevronRight size={20} color={colors.textMuted} />
         </Pressable>

         {/* Sensors count */}
         <View style={styles.infoBox}>
            <Activity size={16} color="#10b981" />
            <Text style={[styles.infoText, { color: colors.textPrimary }]}>
               {sensorCount} capteur{sensorCount > 1 ? 's' : ''} associé
               {sensorCount > 1 ? 's' : ''}
            </Text>
         </View>

         {/* WiFi */}
         <View style={styles.infoBox}>
            {hub.wifiConnected ? (
               <>
                  <Wifi size={16} color="#10b981" />
                  <Text
                     style={[styles.infoText, { color: colors.textPrimary }]}
                  >
                     WiFi: {hub.wifiSSID || 'Connecté'}
                  </Text>
               </>
            ) : (
               <>
                  <WifiOff size={16} color="#ef4444" />
                  <Text
                     style={[styles.infoText, { color: colors.textPrimary }]}
                  >
                     WiFi non configuré
                  </Text>
               </>
            )}
         </View>

         {/* Actions */}
         <View style={styles.actionsRow}>
            <Pressable onPress={onPress} style={styles.manageSensorsButton}>
               <Activity size={16} color="white" />
               <Text style={styles.manageSensorsText}>Gérer les capteurs</Text>
            </Pressable>

            <Pressable
               onPress={() => onConfigWifi(hub)}
               style={[styles.iconButton, { borderColor: '#059669' }]}
            >
               <Settings size={18} color="#059669" />
            </Pressable>

            <Pressable
               onPress={handleDelete}
               style={[styles.iconButton, { borderColor: '#ef4444' }]}
            >
               <Trash2 size={18} color="#ef4444" />
            </Pressable>
         </View>
      </View>
   );
}

const styles = StyleSheet.create({
   card: {
      borderRadius: 16,
      borderWidth: 1,
      padding: 16,
      marginBottom: 12
   },
   headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14
   },
   iconAndName: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      flex: 1
   },
   iconWrapper: {
      width: 56,
      height: 56,
      borderRadius: 16,
      backgroundColor: '#10b981',
      alignItems: 'center',
      justifyContent: 'center'
   },
   hubName: {
      fontSize: 17,
      fontWeight: '700',
      marginBottom: 4
   },
   statusText: {
      fontSize: 13
   },
   infoBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 10,
      marginBottom: 8,
      backgroundColor: '#f0fdf4'
   },
   infoText: {
      fontSize: 14,
      flex: 1
   },
   actionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingTop: 10,
      gap: 8
   },
   manageSensorsButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 14,
      borderRadius: 12,
      backgroundColor: '#10b981'
   },
   manageSensorsText: {
      color: 'white',
      fontSize: 15,
      fontWeight: '600'
   },
   iconButton: {
      width: 48,
      height: 48,
      borderRadius: 24,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'white'
   }
});
