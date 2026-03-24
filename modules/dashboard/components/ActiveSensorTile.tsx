import { Droplets } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface ActiveSensorTileProps {
   sensorName: string;
   plantName: string;
   onPress?: () => void;
}

const MOCK_HUMIDITY = 62;
const MOCK_PH = 6.6;

export function ActiveSensorTile({
   sensorName,
   plantName,
   onPress
}: ActiveSensorTileProps) {
   const firstLetter = sensorName.trim().charAt(0).toUpperCase() || '?';

   return (
      <Pressable
         onPress={onPress}
         style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      >
         <View style={styles.content}>
            <View style={styles.headerRow}>
               <LinearGradient
                  colors={['#10b981', '#0f766e']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.initialBadge}
               >
                  <Text style={styles.initialText}>{firstLetter}</Text>
               </LinearGradient>

               <View style={styles.headerTextWrapper}>
                  <Text numberOfLines={1} style={styles.sensorName}>
                     {sensorName}
                  </Text>
                  <Text numberOfLines={1} style={styles.plantName}>
                     {plantName}
                  </Text>
               </View>
            </View>

            <View style={styles.metricsRow}>
               <Droplets size={14} color="#3b82f6" />
               <Text style={styles.metricText}>{MOCK_HUMIDITY}%</Text>
               <Text style={styles.separator}>•</Text>
               <Text style={styles.metricText}>pH {MOCK_PH}</Text>
            </View>
         </View>
      </Pressable>
   );
}

const styles = StyleSheet.create({
   card: {
      position: 'relative',
      overflow: 'hidden',
      padding: 16,
      borderRadius: 16,
      backgroundColor: 'rgba(255, 255, 255, 0.85)',
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
      elevation: 5
   },
   cardPressed: {
      opacity: 0.95,
      transform: [{ scale: 0.99 }]
   },
   content: {
      zIndex: 1
   },
   headerRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      marginBottom: 12
   },
   initialBadge: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center'
   },
   initialText: {
      color: '#ffffff',
      fontSize: 18,
      fontWeight: '700'
   },
   headerTextWrapper: {
      flex: 1,
      minWidth: 0
   },
   sensorName: {
      fontSize: 16,
      fontWeight: '600',
      color: '#1c1917'
   },
   plantName: {
      marginTop: 2,
      fontSize: 13,
      color: '#78716c'
   },
   metricsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8
   },
   metricText: {
      fontSize: 13,
      color: '#57534e'
   },
   separator: {
      fontSize: 13,
      color: '#a8a29e'
   }
});
