import { Text, View, StyleSheet } from 'react-native';
import { useThemeColors } from '../../theme';

export default function AccueilScreen() {
   const colors = useThemeColors();

   return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
         <Text style={[styles.title, { color: colors.textPrimary }]}>
            Accueil
         </Text>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center'
   },
   title: {
      fontSize: 32,
      fontWeight: 'bold',
      marginBottom: 16
   }
});
