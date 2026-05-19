import { Sparkles } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { AdviceBean } from '../beans/Advice';

interface AdviceTileProps {
   advice: AdviceBean;
}

export function AdviceTile({ advice }: AdviceTileProps) {
   return (
      <LinearGradient
         colors={['#ecfdf5', '#d1fae5']}
         start={{ x: 0, y: 0 }}
         end={{ x: 1, y: 0 }}
         style={styles.card}
      >
         <View style={styles.contentRow}>
            <View style={styles.iconWrapper}>
               <LinearGradient
                  colors={['#10b981', '#0f766e']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.iconContainer}
               >
                  <Sparkles size={20} color="#ffffff" />
               </LinearGradient>
            </View>

            <View style={styles.mainContent}>
               <Text style={styles.title}>{advice.title}</Text>
               <View style={styles.list}>
                  {advice.items.map(item => (
                     <View key={item} style={styles.listItem}>
                        <View style={styles.bullet} />
                        <Text style={styles.itemText}>{item}</Text>
                     </View>
                  ))}
               </View>
            </View>
         </View>
      </LinearGradient>
   );
}

const styles = StyleSheet.create({
   card: {
      position: 'relative',
      overflow: 'hidden',
      padding: 20,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#c7f9df',
      shadowColor: '#0f172a',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 14,
      elevation: 4
   },
   contentRow: {
      zIndex: 1,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12
   },
   iconWrapper: {
      shadowColor: '#10b981',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 10,
      elevation: 5,
      borderRadius: 16
   },
   iconContainer: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center'
   },
   mainContent: {
      flex: 1
   },
   title: {
      color: '#064e3b',
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 12
   },
   list: {
      gap: 10
   },
   listItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10
   },
   bullet: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#10b981',
      marginTop: 8,
      flexShrink: 0
   },
   itemText: {
      flex: 1,
      color: '#44403c',
      fontSize: 14,
      lineHeight: 20
   }
});
