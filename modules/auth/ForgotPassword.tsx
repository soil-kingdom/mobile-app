import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Mail, CircleCheck } from 'lucide-react-native';
import { useThemeColors } from '../../theme';
import { useAuthForm } from './hooks/useAuthForm';
import { AuthScreenLayout } from './components/AuthScreenLayout';
import { AuthInput } from './components/AuthInput';
import { AuthButton } from './components/AuthButton';

export default function ForgotPassword() {
   const colors = useThemeColors();
   const router = useRouter();
   const { values, errors, setField, validate } = useAuthForm('forgot');
   const [sent, setSent] = useState(false);
   const [isLoading, setIsLoading] = useState(false);

   const handleSubmit = async () => {
      if (!validate()) return;
      setIsLoading(true);
      try {
         setSent(true);
      } finally {
         setIsLoading(false);
      }
   };

   if (sent) {
      return (
         <AuthScreenLayout
            title="Réinitialiser"
            subtitle="Récupérez l'accès à votre compte"
         >
            <View style={styles.sentContainer}>
               <CircleCheck
                  size={48}
                  color={colors.status.success}
                  strokeWidth={1.5}
               />
               <Text style={[styles.sentTitle, { color: colors.textPrimary }]}>
                  Email envoyé
               </Text>
               <Text style={[styles.sentDesc, { color: colors.textMuted }]}>
                  Un lien de réinitialisation a été envoyé à {values.email} si
                  cette adresse est enregistrée.
               </Text>
               <AuthButton
                  label="Retour à la connexion"
                  onPress={() => router.replace('/(auth)/login' as any)}
               />
            </View>
         </AuthScreenLayout>
      );
   }

   return (
      <AuthScreenLayout
         title="Réinitialiser"
         subtitle="Récupérez l'accès à votre compte"
      >
         <Text
            style={[
               styles.infoText,
               {
                  color: colors.accents.link,
                  backgroundColor: colors.surface
               }
            ]}
         >
            Un lien de réinitialisation sera envoyé à votre adresse email si
            elle est enregistrée.
         </Text>

         <AuthInput
            icon={Mail}
            label="Email"
            placeholder="vous@exemple.com"
            value={values.email}
            onChangeText={t => setField('email', t)}
            error={errors.email}
            keyboardType="email-address"
         />

         <AuthButton
            label="Envoyer le lien"
            onPress={handleSubmit}
            loading={isLoading}
         />

         <Pressable onPress={() => router.replace('/(auth)/login')}>
            <Text style={[styles.link, { color: colors.brand.primaryDark }]}>
               Retour à la connexion
            </Text>
         </Pressable>
      </AuthScreenLayout>
   );
}

const styles = StyleSheet.create({
   infoText: {
      fontSize: 14,
      lineHeight: 20,
      padding: 14,
      borderRadius: 12,
      overflow: 'hidden'
   },
   link: {
      textAlign: 'center',
      fontSize: 14,
      fontWeight: '600'
   },
   sentContainer: {
      alignItems: 'center',
      gap: 16,
      paddingVertical: 12
   },
   sentTitle: {
      fontSize: 20,
      fontWeight: 'bold'
   },
   sentDesc: {
      fontSize: 14,
      textAlign: 'center',
      lineHeight: 20
   }
});
