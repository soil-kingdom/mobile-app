import { useThemeColors } from '@/theme';
import { StyleSheet, View } from 'react-native';

export function HistoryChartSkeleton() {
   const colors = useThemeColors();

   return (
      <View
         style={[
            styles.container,
            { backgroundColor: colors.background, borderColor: colors.border }
         ]}
      >
         <View
            style={[styles.titleBar, { backgroundColor: colors.surfaceHover }]}
         />
         <View style={styles.chartArea}>
            {[0.4, 0.65, 0.5, 0.8, 0.55, 0.7].map((h, i) => (
               <View
                  key={i}
                  style={[
                     styles.bar,
                     {
                        height: `${h * 100}%`,
                        backgroundColor: colors.surfaceHover
                     }
                  ]}
               />
            ))}
         </View>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      borderRadius: 12,
      borderWidth: 1,
      padding: 14,
      gap: 12
   },
   titleBar: {
      height: 14,
      width: '40%',
      borderRadius: 4
   },
   chartArea: {
      height: 200,
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 10,
      paddingTop: 8
   },
   bar: {
      flex: 1,
      borderRadius: 4,
      minHeight: 24
   }
});
