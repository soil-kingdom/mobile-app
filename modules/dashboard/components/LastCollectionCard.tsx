import { Radio } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeColors } from '@/theme';

export interface CollectionEntry {
   timestamp: number;
   nodeUuid: string;
   nodeName: string;
   hubName: string;
   humidity: number;
   ph: number;
   temp: number;
   azote: number;
   phosphore: number;
   potassium: number;
}

function formatRelativeTime(unixSeconds: number): string {
   const diffMs = Date.now() - unixSeconds * 1000;
   const diffMin = Math.floor(diffMs / 60_000);
   if (diffMin < 1) return "à l'instant";
   if (diffMin < 60) return `il y a ${diffMin} min`;
   const diffH = Math.floor(diffMin / 60);
   if (diffH < 24) return `il y a ${diffH}h`;
   const diffD = Math.floor(diffH / 24);
   return `il y a ${diffD} jour${diffD > 1 ? 's' : ''}`;
}

interface Props {
   entry: CollectionEntry;
}

export function LastCollectionCard({ entry }: Props) {
   const colors = useThemeColors();
   const initial = entry.nodeName.trim().charAt(0).toUpperCase() || '?';

   return (
      <View
         style={[
            styles.card,
            { backgroundColor: colors.background, borderColor: colors.border }
         ]}
      >
         {/* Header */}
         <View style={styles.headerRow}>
            <LinearGradient
               colors={['#10b981', '#0f766e']}
               start={{ x: 0, y: 0 }}
               end={{ x: 1, y: 1 }}
               style={styles.initialBadge}
            >
               <Text style={styles.initialText}>{initial}</Text>
            </LinearGradient>

            <View style={styles.headerText}>
               <Text
                  style={[styles.nodeName, { color: colors.textPrimary }]}
                  numberOfLines={1}
               >
                  {entry.nodeName}
               </Text>
               <View style={styles.hubRow}>
                  <Radio size={11} color={colors.textSecondary} />
                  <Text
                     style={[styles.hubName, { color: colors.textSecondary }]}
                     numberOfLines={1}
                  >
                     {entry.hubName}
                  </Text>
               </View>
            </View>

            <Text style={[styles.time, { color: colors.textMuted }]}>
               {formatRelativeTime(entry.timestamp)}
            </Text>
         </View>

         {/* Data row — même style que HubDetailScreen */}
         <View style={styles.dataRow}>
            <View style={styles.dataItem}>
               <Text style={[styles.dataLabel, { color: colors.textMuted }]}>
                  Humidité
               </Text>
               <Text
                  style={[styles.dataValue, { color: colors.textPrimary }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
               >
                  {entry.humidity}%
               </Text>
            </View>
            <View
               style={[styles.dataSep, { backgroundColor: colors.border }]}
            />
            <View style={styles.dataItem}>
               <Text style={[styles.dataLabel, { color: colors.textMuted }]}>
                  pH
               </Text>
               <Text
                  style={[styles.dataValue, { color: colors.textPrimary }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
               >
                  {entry.ph}
               </Text>
            </View>
            <View
               style={[styles.dataSep, { backgroundColor: colors.border }]}
            />
            <View style={styles.dataItem}>
               <Text style={[styles.dataLabel, { color: colors.textMuted }]}>
                  N-P-K
               </Text>
               <Text
                  style={[styles.dataValue, { color: colors.textPrimary }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
               >
                  {entry.azote}-{entry.phosphore}-{entry.potassium}
               </Text>
            </View>
         </View>
      </View>
   );
}

const styles = StyleSheet.create({
   card: {
      borderRadius: 16,
      borderWidth: 1,
      padding: 16,
      gap: 14,
      shadowColor: '#0f172a',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.07,
      shadowRadius: 10,
      elevation: 3
   },
   headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12
   },
   initialBadge: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0
   },
   initialText: {
      color: '#ffffff',
      fontSize: 18,
      fontWeight: '700'
   },
   headerText: {
      flex: 1,
      gap: 3,
      minWidth: 0
   },
   nodeName: {
      fontSize: 15,
      fontWeight: '600'
   },
   hubRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4
   },
   hubName: {
      fontSize: 12
   },
   time: {
      fontSize: 12,
      flexShrink: 0
   },
   dataRow: {
      flexDirection: 'row',
      backgroundColor: '#f0fdf4',
      borderRadius: 12,
      paddingVertical: 12,
      paddingHorizontal: 8
   },
   dataItem: {
      flex: 1,
      alignItems: 'center',
      gap: 3,
      minWidth: 0
   },
   dataSep: {
      width: 1,
      marginVertical: 4
   },
   dataLabel: {
      fontSize: 11,
      textAlign: 'center'
   },
   dataValue: {
      fontSize: 14,
      fontWeight: '700',
      textAlign: 'center',
      width: '100%'
   }
});
