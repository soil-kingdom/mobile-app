import { useState } from 'react';
import {
   View,
   TextInput,
   Text,
   Pressable,
   StyleSheet,
   type TextInputProps
} from 'react-native';
import { Eye, EyeOff, type LucideIcon } from 'lucide-react-native';
import { useThemeColors } from '../../../theme';

interface AuthInputProps extends Omit<TextInputProps, 'style'> {
   icon: LucideIcon;
   label: string;
   error?: string;
   isPassword?: boolean;
}

export function AuthInput({
   icon: Icon,
   label,
   error,
   isPassword = false,
   ...inputProps
}: AuthInputProps) {
   const colors = useThemeColors();
   const [hidden, setHidden] = useState(isPassword);

   return (
      <View style={styles.container}>
         <Text style={[styles.label, { color: colors.textSecondary }]}>
            {label}
         </Text>
         <View
            style={[
               styles.inputRow,
               {
                  backgroundColor: colors.surface,
                  borderColor: error ? colors.status.error : colors.border
               }
            ]}
         >
            <Icon size={20} color={colors.textSubtle} strokeWidth={1.8} />
            <TextInput
               style={[styles.input, { color: colors.textPrimary }]}
               placeholderTextColor={colors.textSubtle}
               secureTextEntry={hidden}
               autoCapitalize="none"
               autoCorrect={false}
               {...inputProps}
            />
            {isPassword && (
               <Pressable
                  onPress={() => setHidden(h => !h)}
                  hitSlop={8}
                  accessibilityLabel={
                     hidden
                        ? 'Afficher le mot de passe'
                        : 'Masquer le mot de passe'
                  }
               >
                  {hidden ? (
                     <Eye
                        size={20}
                        color={colors.textSubtle}
                        strokeWidth={1.8}
                     />
                  ) : (
                     <EyeOff
                        size={20}
                        color={colors.textSubtle}
                        strokeWidth={1.8}
                     />
                  )}
               </Pressable>
            )}
         </View>
         {error ? (
            <Text style={[styles.error, { color: colors.status.error }]}>
               {error}
            </Text>
         ) : null}
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      gap: 6
   },
   label: {
      fontSize: 14,
      fontWeight: '500'
   },
   inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 14,
      height: 48,
      gap: 10
   },
   input: {
      flex: 1,
      fontSize: 16,
      height: '100%'
   },
   error: {
      fontSize: 13
   }
});
