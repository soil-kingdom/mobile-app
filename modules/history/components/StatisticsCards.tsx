import { useThemeColors } from '@/theme';
import { View, Text, StyleSheet } from 'react-native';
import type { HistoryDataPoint, HistoryMetric } from '../historyTypes';

interface StatisticsCardsProps {
   data: HistoryDataPoint[];
   metric: HistoryMetric;
}

function avg(values: number[]): string {
   if (values.length === 0) return '—';
   return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
}

export function StatisticsCards({ data, metric }: StatisticsCardsProps) {
   const colors = useThemeColors();

   if (data.length === 0) {
      return null;
   }

   const unit = metric === 'humidity' ? '%' : '';

   if (metric === 'npk') {
      const nValues = data.map(d => d.n ?? 0);
      const pValues = data.map(d => d.p ?? 0);
      const kValues = data.map(d => d.k ?? 0);

      const cards = [
         {
            label: 'N moy.',
            value: avg(nValues),
            sub: `${Math.min(...nValues)}–${Math.max(...nValues)}`
         },
         {
            label: 'P moy.',
            value: avg(pValues),
            sub: `${Math.min(...pValues)}–${Math.max(...pValues)}`
         },
         {
            label: 'K moy.',
            value: avg(kValues),
            sub: `${Math.min(...kValues)}–${Math.max(...kValues)}`
         }
      ];

      return (
         <View style={styles.wrapper}>
            <Text style={[styles.context, { color: colors.textMuted }]}>
               {data.length} mesure{data.length > 1 ? 's' : ''} sur le graphique
            </Text>
            <View style={styles.container}>
               {cards.map(card => (
                  <View
                     key={card.label}
                     style={[
                        styles.statCard,
                        {
                           backgroundColor: colors.background,
                           borderColor: colors.border
                        }
                     ]}
                  >
                     <Text
                        style={[styles.statLabel, { color: colors.textMuted }]}
                     >
                        {card.label}
                     </Text>
                     <Text
                        style={[
                           styles.statValue,
                           { color: colors.textPrimary }
                        ]}
                     >
                        {card.value}
                     </Text>
                     <Text
                        style={[styles.statSub, { color: colors.textSubtle }]}
                     >
                        min–max {card.sub}
                     </Text>
                  </View>
               ))}
            </View>
         </View>
      );
   }

   const values = data.map(d => d.value ?? 0);
   const min = Math.min(...values);
   const max = Math.max(...values);

   const cards = [
      { label: 'Moyenne', value: `${avg(values)}${unit}` },
      { label: 'Minimum', value: `${min.toFixed(1)}${unit}` },
      { label: 'Maximum', value: `${max.toFixed(1)}${unit}` }
   ];

   return (
      <View style={styles.wrapper}>
         <Text style={[styles.context, { color: colors.textMuted }]}>
            {data.length} mesure{data.length > 1 ? 's' : ''} sur le graphique
         </Text>
         <View style={styles.container}>
            {cards.map(card => (
               <View
                  key={card.label}
                  style={[
                     styles.statCard,
                     {
                        backgroundColor: colors.background,
                        borderColor: colors.border
                     }
                  ]}
               >
                  <Text style={[styles.statLabel, { color: colors.textMuted }]}>
                     {card.label}
                  </Text>
                  <Text
                     style={[styles.statValue, { color: colors.textPrimary }]}
                  >
                     {card.value}
                  </Text>
               </View>
            ))}
         </View>
      </View>
   );
}

const styles = StyleSheet.create({
   wrapper: {
      gap: 8
   },
   context: {
      fontSize: 12,
      fontWeight: '500',
      textAlign: 'center'
   },
   container: {
      flexDirection: 'row',
      gap: 12
   },
   statCard: {
      flex: 1,
      borderRadius: 12,
      borderWidth: 1,
      paddingVertical: 12,
      paddingHorizontal: 8,
      alignItems: 'center',
      gap: 4
   },
   statLabel: {
      fontSize: 11,
      fontWeight: '500',
      textTransform: 'uppercase',
      letterSpacing: 0.3
   },
   statValue: {
      fontSize: 15,
      fontWeight: '700'
   },
   statSub: {
      fontSize: 10,
      fontWeight: '500'
   }
});
