import { View, Text, Image, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { CircleCheck } from 'lucide-react-native';
import { useThemeColors } from '../../theme';
import { AuthButton } from './components/AuthButton';

const FEATURES = [
   {
      title: 'Capteurs connectés',
      description: 'Mesures NPK, pH et humidité'
   },
   {
      title: 'Conseils personnalisés',
      description: 'Arrosage et fertilisation optimaux'
   },
   {
      title: 'Suivi en temps réel',
      description: 'Graphiques et historiques détaillés'
   }
];

export default function Welcome() {
   const colors = useThemeColors();
   const router = useRouter();

   return (
      <LinearGradient
         colors={['#ecfdf5', '#f0fdfa', '#d1fae5']}
         style={{ flex: 1 }}
      >
         <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
         >
            <View style={styles.hero}>
               <Image
                  source={require('../../assets/soil-kingdom-logo.png')}
                  style={styles.logo}
                  resizeMode="contain"
               />

               <Text
                  style={[styles.title, { color: colors.brand.primaryDark }]}
               >
                  SoilKingdom
               </Text>
               <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                  Cultivez votre jardin avec intelligence
               </Text>
               <Text style={[styles.description, { color: colors.textMuted }]}>
                  Suivez l&apos;état de votre sol en temps réel et recevez des
                  conseils personnalisés pour des récoltes exceptionnelles.
               </Text>
            </View>

            <View style={styles.features}>
               {FEATURES.map(f => (
                  <View
                     key={f.title}
                     style={[
                        styles.featureCard,
                        { backgroundColor: colors.surface }
                     ]}
                  >
                     <LinearGradient
                        colors={[colors.brand.primary, colors.brand.accentDark]}
                        style={styles.featureIcon}
                     >
                        <CircleCheck
                           size={22}
                           color="#ffffff"
                           strokeWidth={2}
                        />
                     </LinearGradient>
                     <View style={styles.featureText}>
                        <Text
                           style={[
                              styles.featureTitle,
                              { color: colors.textPrimary }
                           ]}
                        >
                           {f.title}
                        </Text>
                        <Text
                           style={[
                              styles.featureDesc,
                              { color: colors.textMuted }
                           ]}
                        >
                           {f.description}
                        </Text>
                     </View>
                  </View>
               ))}
            </View>

            <View style={styles.buttons}>
               <AuthButton
                  label="Se connecter"
                  onPress={() => router.push('/(auth)/login')}
               />
               <AuthButton
                  label="Créer un compte gratuit"
                  variant="outline"
                  onPress={() => router.push('/(auth)/signup')}
               />
            </View>

            <Text style={[styles.footer, { color: colors.textSubtle }]}>
               © 2026 SoilKingdom · Jardinage connecté
            </Text>
         </ScrollView>
      </LinearGradient>
   );
}

const styles = StyleSheet.create({
   scroll: {
      flexGrow: 1,
      paddingHorizontal: 24,
      paddingTop: 80,
      paddingBottom: 32
   },
   hero: {
      alignItems: 'center',
      marginBottom: 32
   },
   logo: {
      width: 180,
      height: 180,
      marginBottom: 14
   },
   title: {
      fontSize: 32,
      fontWeight: 'bold',
      marginBottom: 8
   },
   subtitle: {
      fontSize: 17,
      marginBottom: 8,
      textAlign: 'center'
   },
   description: {
      fontSize: 15,
      textAlign: 'center',
      lineHeight: 22,
      paddingHorizontal: 8
   },
   features: {
      gap: 12,
      marginBottom: 32
   },
   featureCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 14,
      borderRadius: 16,
      gap: 14
   },
   featureIcon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center'
   },
   featureText: {
      flex: 1
   },
   featureTitle: {
      fontSize: 15,
      fontWeight: '600',
      marginBottom: 2
   },
   featureDesc: {
      fontSize: 13
   },
   buttons: {
      gap: 12,
      marginBottom: 24
   },
   footer: {
      textAlign: 'center',
      fontSize: 13
   }
});
