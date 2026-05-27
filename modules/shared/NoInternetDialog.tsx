import {
   BackHandler,
   Linking,
   Modal,
   Platform,
   Pressable,
   StyleSheet,
   Text,
   View
} from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { useNetworkStatus } from './hooks/useNetworkStatus';

export function NoInternetDialog() {
   const { isConnected } = useNetworkStatus();

   const handleQuit = () => {
      if (Platform.OS === 'android') {
         BackHandler.exitApp();
      }
   };

   const handleOpenSettings = () => {
      void Linking.openSettings();
   };

   return (
      <Modal
         visible={!isConnected}
         transparent
         animationType="fade"
         statusBarTranslucent
      >
         <View style={styles.overlay}>
            <View style={styles.card}>
               <View style={styles.iconWrapper}>
                  <WifiOff size={32} color="#ef4444" />
               </View>

               <Text style={styles.title}>Pas de connexion</Text>
               <Text style={styles.message}>
                  Vérifiez votre connexion internet pour continuer à utiliser
                  l&apos;application.
               </Text>

               <View style={styles.actions}>
                  <Pressable
                     onPress={handleOpenSettings}
                     style={styles.primaryButton}
                  >
                     <Text style={styles.primaryButtonText}>
                        Ouvrir les paramètres
                     </Text>
                  </Pressable>

                  {Platform.OS === 'android' && (
                     <Pressable
                        onPress={handleQuit}
                        style={styles.secondaryButton}
                     >
                        <Text style={styles.secondaryButtonText}>
                           Quitter l&apos;app
                        </Text>
                     </Pressable>
                  )}
               </View>
            </View>
         </View>
      </Modal>
   );
}

const styles = StyleSheet.create({
   overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.6)',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 32
   },
   card: {
      width: '100%',
      backgroundColor: '#ffffff',
      borderRadius: 24,
      padding: 28,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 12
   },
   iconWrapper: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: '#fef2f2',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 20
   },
   title: {
      fontSize: 20,
      fontWeight: '700',
      color: '#1c1917',
      marginBottom: 10,
      textAlign: 'center'
   },
   message: {
      fontSize: 14,
      color: '#78716c',
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: 28
   },
   actions: {
      width: '100%',
      gap: 10
   },
   primaryButton: {
      backgroundColor: '#059669',
      paddingVertical: 14,
      borderRadius: 14,
      alignItems: 'center'
   },
   primaryButtonText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700'
   },
   secondaryButton: {
      paddingVertical: 14,
      borderRadius: 14,
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: '#e7e5e4'
   },
   secondaryButtonText: {
      color: '#78716c',
      fontSize: 15,
      fontWeight: '600'
   }
});
