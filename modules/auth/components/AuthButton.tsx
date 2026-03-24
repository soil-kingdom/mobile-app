import { Pressable, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeColors } from '../../../theme';

interface AuthButtonProps {
   label: string;
   onPress: () => void;
   loading?: boolean;
   variant?: 'primary' | 'outline';
}

export function AuthButton({
   label,
   onPress,
   loading = false,
   variant = 'primary'
}: AuthButtonProps) {
   const colors = useThemeColors();

   if (variant === 'outline') {
      return (
         <Pressable
            onPress={onPress}
            disabled={loading}
            style={[
               styles.button,
               {
                  borderWidth: 2,
                  borderColor: colors.brand.primaryDark,
                  backgroundColor: 'transparent'
               }
            ]}
         >
            <Text style={[styles.label, { color: colors.brand.primaryDark }]}>
               {label}
            </Text>
         </Pressable>
      );
   }

   return (
      <Pressable onPress={onPress} disabled={loading}>
         <LinearGradient
            colors={[colors.brand.primaryDark, colors.brand.accentDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.button, styles.shadow]}
         >
            {loading ? (
               <ActivityIndicator color="#ffffff" />
            ) : (
               <Text style={[styles.label, { color: '#ffffff' }]}>{label}</Text>
            )}
         </LinearGradient>
      </Pressable>
   );
}

const styles = StyleSheet.create({
   button: {
      height: 52,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center'
   },
   shadow: {
      shadowColor: '#059669',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6
   },
   label: {
      fontSize: 16,
      fontWeight: '600'
   }
});
