import { Sparkles } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

export function AdviceTile() {
   return (
      <View style={styles.card}>
         <View style={styles.header}>
            <View style={styles.iconContainer}>
               <Sparkles size={20} color="#059669" />
            </View>
            <View style={styles.headerText}>
               <Text style={styles.title}>Recommandations intelligentes</Text>
               <View style={styles.badge}>
                  <Text style={styles.badgeText}>Bientôt disponible</Text>
               </View>
            </View>
         </View>

         <Text style={styles.description}>
            Des recommandations personnalisées basées sur les données de vos
            capteurs — arrosage, fertilisation, pH — générées automatiquement
            pour chaque type de plantation.
         </Text>
      </View>
   );
}

const styles = StyleSheet.create({
   card: {
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#d1fae5',
      borderStyle: 'dashed',
      backgroundColor: '#f0fdf4',
      padding: 18,
      gap: 12
   },
   header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12
   },
   iconContainer: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: '#d1fae5',
      alignItems: 'center',
      justifyContent: 'center'
   },
   headerText: {
      flex: 1,
      gap: 4
   },
   title: {
      fontSize: 15,
      fontWeight: '700',
      color: '#064e3b'
   },
   badge: {
      alignSelf: 'flex-start',
      backgroundColor: '#059669',
      borderRadius: 20,
      paddingHorizontal: 8,
      paddingVertical: 2
   },
   badgeText: {
      color: 'white',
      fontSize: 11,
      fontWeight: '600'
   },
   description: {
      fontSize: 13,
      color: '#6b7280',
      lineHeight: 19
   }
});
