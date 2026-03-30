import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { User as UserIcon, Lock } from 'lucide-react-native';
import { useThemeColors } from '../../theme';
import { useAuthForm } from './hooks/useAuthForm';
import { AuthScreenLayout } from './components/AuthScreenLayout';
import { AuthInput } from './components/AuthInput';
import { AuthButton } from './components/AuthButton';
import { useAuth } from '@/modules/auth/core/AuthContext';

export default function Login() {
   const colors = useThemeColors();
   const router = useRouter();
   const { values, errors, setField, validate } = useAuthForm('login');
   const [isLoading, setIsLoading] = useState(false);
   const [submitError, setSubmitError] = useState<string | null>(null);
   const { signIn } = useAuth();

   const handleSubmit = async () => {
      if (!validate()) return;
      setIsLoading(true);
      setSubmitError(null);
      try {
         await signIn({ username: values.username, password: values.password });
         router.replace('/(tabs)');
      } catch {
         setSubmitError(
            'Impossible de se connecter. Vérifiez vos identifiants.'
         );
      } finally {
         setIsLoading(false);
      }
   };

   return (
      <AuthScreenLayout
         title="Bon retour !"
         subtitle="Connectez-vous pour accéder à votre jardin"
      >
         <AuthInput
            icon={UserIcon}
            label="Username"
            placeholder="votre_identifiant"
            value={values.username}
            onChangeText={t => setField('username', t)}
            error={errors.username}
            keyboardType="default"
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

         <AuthButton
            label="Se connecter"
            onPress={handleSubmit}
            loading={isLoading}
         />

         {submitError ? (
            <Text style={[styles.submitError, { color: colors.status.error }]}>
               {submitError}
            </Text>
         ) : null}

         <Pressable onPress={() => router.replace('/(auth)/forgot-password')}>
            <Text style={[styles.link, { color: colors.textMuted }]}>
               Mot de passe oublié ?
            </Text>
         </Pressable>

         <View style={styles.switchRow}>
            <Text style={{ color: colors.textMuted, fontSize: 14 }}>
               Pas encore de compte ?{' '}
            </Text>
            <Pressable onPress={() => router.replace('/(auth)/signup')}>
               <Text
                  style={[
                     styles.switchLink,
                     { color: colors.brand.primaryDark }
                  ]}
               >
                  Créer un compte
               </Text>
            </Pressable>
         </View>
      </AuthScreenLayout>
   );
}

const styles = StyleSheet.create({
   link: {
      textAlign: 'center',
      fontSize: 14
   },
   submitError: {
      textAlign: 'center',
      fontSize: 13
   },
   switchRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center'
   },
   switchLink: {
      fontSize: 14,
      fontWeight: '600'
   }
});
