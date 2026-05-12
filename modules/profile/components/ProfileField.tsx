import { useState } from 'react';
import {
   Pressable,
   StyleSheet,
   Text,
   TextInput,
   type TextInputProps,
   View
} from 'react-native';
import { Eye, EyeOff, type LucideIcon } from 'lucide-react-native';
import { useThemeColors } from '../../../theme';

interface ProfileFieldProps extends Omit<TextInputProps, 'style'> {
   label: string;
   icon?: LucideIcon;
   helperText?: string;
   error?: string;
   secureToggle?: boolean;
}

export function ProfileField({
   label,
   icon: Icon,
   helperText,
   error,
   secureToggle = false,
   editable = true,
   secureTextEntry,
   ...inputProps
}: ProfileFieldProps) {
   const colors = useThemeColors();
   const [hidden, setHidden] = useState(Boolean(secureTextEntry));

   return (
      <View style={styles.container}>
         <Text style={[styles.label, { color: colors.textSecondary }]}>
            {label}
         </Text>

         <View
            style={[
               styles.inputRow,
               {
                  backgroundColor: editable
                     ? colors.surface
                     : colors.surfaceHover,
                  borderColor: error ? colors.status.error : colors.border
               }
            ]}
         >
            {Icon ? (
               <Icon size={18} color={colors.textSubtle} strokeWidth={1.8} />
            ) : null}

            <TextInput
               {...inputProps}
               editable={editable}
               secureTextEntry={secureToggle ? hidden : secureTextEntry}
               placeholderTextColor={colors.textSubtle}
               autoCorrect={false}
               style={[styles.input, { color: colors.textPrimary }]}
            />

            {secureToggle ? (
               <Pressable
                  onPress={() => setHidden(value => !value)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={
                     hidden
                        ? 'Afficher le mot de passe'
                        : 'Masquer le mot de passe'
                  }
               >
                  {hidden ? (
                     <Eye
                        size={18}
                        color={colors.textSubtle}
                        strokeWidth={1.8}
                     />
                  ) : (
                     <EyeOff
                        size={18}
                        color={colors.textSubtle}
                        strokeWidth={1.8}
                     />
                  )}
               </Pressable>
            ) : null}
         </View>

         {error ? (
            <Text style={[styles.feedback, { color: colors.status.error }]}>
               {error}
            </Text>
         ) : helperText ? (
            <Text style={[styles.feedback, { color: colors.textMuted }]}>
               {helperText}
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
      fontWeight: '600'
   },
   inputRow: {
      minHeight: 48,
      borderWidth: 1,
      borderRadius: 14,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10
   },
   input: {
      flex: 1,
      minHeight: 48,
      fontSize: 15
   },
   feedback: {
      fontSize: 12,
      lineHeight: 18
   }
});
