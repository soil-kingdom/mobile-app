import { Text, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function ParametresScreen() {
   return (
      <LinearGradient
         colors={['#97B49F', '#8AAF92', '#447251']}
         locations={[0, 0.41, 0.87]}
         style={styles.gradient}
      >
         <View style={styles.container}>
            <Text style={styles.title}>Paramètres</Text>
         </View>
      </LinearGradient>
   );
}

const styles = StyleSheet.create({
   gradient: {
      flex: 1
   },
   container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center'
   },
   title: {
      color: 'white',
      fontSize: 32,
      fontWeight: 'bold',
      marginBottom: 16
   },
   text: {
      color: 'white',
      fontSize: 18
   }
});
