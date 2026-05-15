import { useThemeColors } from '@/theme';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react-native';
import { View, Text, StyleSheet } from 'react-native';
import type { HistorySensor } from '../historyTypes';
import { formatRelativeTime } from '../historyFormat';

interface SensorInfoCardProps {
   sensor: HistorySensor | undefined;
   humidityTrend: number | null;
}

function TrendBadge({ label, trend }: { label: string; trend: number | null }) {
   const colors = useThemeColors();
   if (trend == null) return null;

   const Icon = trend > 1 ? TrendingUp : trend < -1 ? TrendingDown : Minus;
   const color =
      trend > 1
         ? colors.status.success
         : trend < -1
           ? colors.status.warning
           : colors.textMuted;

   return (
      <View style={styles.trendRow}>
         <Icon size={14} color={color} />
         <Text style={[styles.trendText, { color }]}>
            {label} {trend > 0 ? '+' : ''}
            {trend.toFixed(0)}% sur la période
         </Text>
      </View>
   );
}

export function SensorInfoCard({ sensor, humidityTrend }: SensorInfoCardProps) {
   const colors = useThemeColors();

   if (!sensor) {
      return null;
   }

   const zoneLine =
      sensor.zoneName !== '—' || sensor.plantType !== '—'
         ? `${sensor.zoneName} · ${sensor.plantType}`
         : `${sensor.measureCount} mesure${sensor.measureCount > 1 ? 's' : ''} sur la période`;

   return (
      <View
         style={[
            styles.container,
            {
               backgroundColor: colors.background,
               borderColor: colors.border
            }
         ]}
      >
         <View style={styles.header}>
            <View
               style={[styles.colorDot, { backgroundColor: sensor.zoneColor }]}
            />
            <View style={styles.textContainer}>
               <Text style={[styles.sensorName, { color: colors.textPrimary }]}>
                  {sensor.name}
               </Text>
               <Text
                  style={[
                     styles.sensorDetails,
                     { color: colors.textSecondary }
                  ]}
               >
                  {zoneLine}
               </Text>
               {sensor.lastTimestamp != null ? (
                  <Text style={[styles.lastSeen, { color: colors.textMuted }]}>
                     Dernière mesure {formatRelativeTime(sensor.lastTimestamp)}
                  </Text>
               ) : null}
            </View>
         </View>

         <TrendBadge label="Humidité" trend={humidityTrend} />

         <View style={styles.statsContainer}>
            <View style={styles.statItem}>
               <Text style={[styles.statLabel, { color: colors.textMuted }]}>
                  Humidité
               </Text>
               <Text style={[styles.statValue, { color: colors.textPrimary }]}>
                  {sensor.humidity.toFixed(1)}%
               </Text>
            </View>

            <View style={styles.statItem}>
               <Text style={[styles.statLabel, { color: colors.textMuted }]}>
                  pH
               </Text>
               <Text style={[styles.statValue, { color: colors.textPrimary }]}>
                  {sensor.ph.toFixed(1)}
               </Text>
            </View>

            <View style={styles.statItem}>
               <Text style={[styles.statLabel, { color: colors.textMuted }]}>
                  Temp.
               </Text>
               <Text style={[styles.statValue, { color: colors.textPrimary }]}>
                  {sensor.temp.toFixed(0)}°
               </Text>
            </View>

            <View style={styles.statItem}>
               <Text style={[styles.statLabel, { color: colors.textMuted }]}>
                  N/P/K
               </Text>
               <Text style={[styles.statValue, { color: colors.textPrimary }]}>
                  {sensor.npk.n}/{sensor.npk.p}/{sensor.npk.k}
               </Text>
            </View>
         </View>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      borderRadius: 12,
      borderWidth: 1,
      paddingVertical: 14,
      paddingHorizontal: 12,
      gap: 10
   },
   header: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10
   },
   colorDot: {
      width: 12,
      height: 12,
      borderRadius: 6,
      marginTop: 4
   },
   textContainer: {
      flex: 1,
      gap: 2
   },
   sensorName: {
      fontSize: 15,
      fontWeight: '600'
   },
   sensorDetails: {
      fontSize: 12
   },
   lastSeen: {
      fontSize: 11,
      fontWeight: '500',
      marginTop: 2
   },
   trendRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6
   },
   trendText: {
      fontSize: 12,
      fontWeight: '500'
   },
   statsContainer: {
      flexDirection: 'row',
      gap: 6
   },
   statItem: {
      flex: 1,
      alignItems: 'center',
      gap: 4
   },
   statLabel: {
      fontSize: 10,
      fontWeight: '500',
      textTransform: 'uppercase',
      letterSpacing: 0.3
   },
   statValue: {
      fontSize: 13,
      fontWeight: '600'
   }
});
