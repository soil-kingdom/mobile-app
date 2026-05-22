import { useRef, useEffect } from 'react';
import { useThemeColors } from '@/theme';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Radio } from 'lucide-react-native';

interface BluetoothDevice {
   id: string;
   name: string;
   rssi: number;
}

interface BluetoothConnectingScreenProps {
   device: BluetoothDevice;
   deviceLabel?: string;
}

export function BluetoothConnectingScreen({
   device,
   deviceLabel = 'hub'
}: BluetoothConnectingScreenProps) {
   const colors = useThemeColors();
   const spinValue = useRef(new Animated.Value(0)).current;

   useEffect(() => {
      Animated.loop(
         Animated.timing(spinValue, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true
         })
      ).start();
   }, [spinValue]);

   return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
         <View style={styles.content}>
            <Animated.View
               style={[
                  styles.spinnerContainer,
                  {
                     transform: [
                        {
                           rotate: spinValue.interpolate({
                              inputRange: [0, 1],
                              outputRange: ['0deg', '360deg']
                           })
                        }
                     ]
                  }
               ]}
            >
               <View style={styles.outerRing} />
               <View style={styles.innerCircle}>
                  <Radio size={32} color="#10b981" />
               </View>
            </Animated.View>

            <Text style={[styles.title, { color: colors.textPrimary }]}>
               Connexion au {deviceLabel} {device.name}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
               Établissement de la connexion Bluetooth...
            </Text>
         </View>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 16
   },
   content: {
      alignItems: 'center',
      gap: 24
   },
   spinnerContainer: {
      width: 80,
      height: 80,
      justifyContent: 'center',
      alignItems: 'center'
   },
   outerRing: {
      position: 'absolute',
      width: 80,
      height: 80,
      borderRadius: 40,
      borderWidth: 4,
      borderColor: '#10b981',
      borderTopColor: 'transparent'
   },
   innerCircle: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: '#10b98120',
      justifyContent: 'center',
      alignItems: 'center'
   },
   title: {
      fontSize: 18,
      fontWeight: '600',
      textAlign: 'center'
   },
   subtitle: {
      fontSize: 14,
      textAlign: 'center',
      lineHeight: 20
   }
});
