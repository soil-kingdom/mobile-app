import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Mail, Lock, User as UserIcon } from 'lucide-react-native';
import { useThemeColors } from '../../theme';
import { useAuthForm } from './hooks/useAuthForm';
import { AuthScreenLayout } from './components/AuthScreenLayout';
import { AuthInput } from './components/AuthInput';
import { AuthButton } from './components/AuthButton';
import { useAuth } from '@/modules/auth/core/AuthContext';

export default function Signup() {
   const colors = useThemeColors();
   const router = useRouter();
   const { values, errors, setField, validate } = useAuthForm('signup');
   const [isLoading, setIsLoading] = useState(false);
   const [submitError, setSubmitError] = useState<string | null>(null);
   const { signUp } = useAuth();

   const handleSubmit = async () => {
      if (!validate()) return;
      setIsLoading(true);
      setSubmitError(null);
      try {
         await signUp({
            username: values.username,
            email: values.email,
            password: values.password
         });
         router.replace('/(auth)/login');
      } catch {
         setSubmitError(
            'Impossible de créer le compte. Vérifiez vos informations.'
         );
      } finally {
         setIsLoading(false);
      }
   };

   return (
      <AuthScreenLayout
         title="Créer un compte"
         subtitle="Rejoignez la communauté SoilKingdom"
      >
         <AuthInput
            icon={UserIcon}
            label="Nom complet"
            placeholder="Jean Dupont"
            value={values.username}
            onChangeText={t => setField('username', t)}
            error={errors.username}
         />

         <AuthInput
            icon={Mail}
            label="Email"
            placeholder="vous@exemple.com"
            value={values.email}
            onChangeText={t => setField('email', t)}
            error={errors.email}
            keyboardType="email-address"
         />

         <AuthInput
            icon={Lock}
            label="Mot de passe"
            placeholder="••••••••"
            value={values.password}
            onChangeText={t => setField('password', t)}
            error={errors.password}
            isPassword
         />

         <AuthInput
            icon={Lock}
            label="Confirmer le mot de passe"
            placeholder="••••••••"
            value={values.confirmPassword}
            onChangeText={t => setField('confirmPassword', t)}
            error={errors.confirmPassword}
            isPassword
         />

         <AuthButton
            label="Créer mon compte"
            onPress={handleSubmit}
            loading={isLoading}
         />

         {submitError ? (
            <Text style={[styles.submitError, { color: colors.status.error }]}>
               {submitError}
            </Text>
         ) : null}

         <View style={styles.switchRow}>
            <Text style={{ color: colors.textMuted, fontSize: 14 }}>
               Déjà un compte ?{' '}
            </Text>
            <Pressable onPress={() => router.replace('/(auth)/login')}>
               <Text
                  style={[
                     styles.switchLink,
                     { color: colors.brand.primaryDark }
                  ]}
               >
                  Se connecter
               </Text>
            </Pressable>
         </View>

         <Text style={[styles.legalText, { color: colors.textSubtle }]}>
            En créant un compte, vous acceptez nos conditions d&apos;utilisation
            et notre politique de confidentialité.
         </Text>
      </AuthScreenLayout>
   );
}

const styles = StyleSheet.create({
   switchRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center'
   },
   switchLink: {
      fontSize: 14,
      fontWeight: '600'
   },
   submitError: {
      textAlign: 'center',
      fontSize: 13
   },
   legalText: {
      textAlign: 'center',
      fontSize: 12,
      lineHeight: 18
   }
});
