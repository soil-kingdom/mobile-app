import {
   View,
   Text,
   Pressable,
   StyleSheet,
   ScrollView,
   Image
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeColors } from '../../../theme';

interface AuthScreenLayoutProps {
   title: string;
   subtitle: string;
   children: React.ReactNode;
}

export function AuthScreenLayout({
   title,
   subtitle,
   children
}: AuthScreenLayoutProps) {
   const colors = useThemeColors();
   const insets = useSafeAreaInsets();
   const router = useRouter();

   return (
      <ScrollView
         style={[styles.container, { backgroundColor: colors.background }]}
         contentContainerStyle={styles.scrollContent}
         keyboardShouldPersistTaps="handled"
         bounces={false}
      >
         <LinearGradient
            colors={[
               colors.brand.primary,
               colors.brand.primaryDark,
               colors.brand.accentDark
            ]}
            style={[styles.header, { paddingTop: insets.top + 16 }]}
         >
            <Pressable
               onPress={() => router.back()}
               style={styles.backButton}
               hitSlop={12}
            >
               <ArrowLeft size={22} color="#ffffff" strokeWidth={2} />
               <Text style={styles.backText}>Retour</Text>
            </Pressable>

            <View style={styles.headerContent}>
               <View style={styles.headerLogo}>
                  <Image
                     source={require('../../../assets/soil-kingdom-logo.png')}
                     style={styles.logoImage}
                     resizeMode="contain"
                  />
               </View>
               <View style={styles.headerTextContainer}>
                  <Text style={styles.headerTitle}>{title}</Text>
                  <Text style={styles.headerSubtitle}>{subtitle}</Text>
               </View>
            </View>
         </LinearGradient>

         <View style={styles.cardWrapper}>
            <View
               style={[
                  styles.card,
                  {
                     backgroundColor: colors.background,
                     borderColor: colors.border
                  }
               ]}
            >
               {children}
            </View>
         </View>
      </ScrollView>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1
   },
   scrollContent: {
      flexGrow: 1
   },
   header: {
      paddingHorizontal: 24,
      paddingBottom: 48
   },
   backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 24
   },
   backText: {
      color: '#ffffff',
      fontSize: 16
   },
   headerContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14
   },
   headerTextContainer: {
      flex: 1
   },
   headerLogo: {
      width: 70,
      height: 70,
      borderRadius: 16,
      backgroundColor: 'rgba(255,255,255,0.2)',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      padding: 6
   },
   logoImage: {
      width: '100%',
      height: '100%'
   },
   headerTitle: {
      color: '#ffffff',
      fontSize: 22,
      fontWeight: 'bold',
      marginBottom: 2
   },
   headerSubtitle: {
      color: 'rgba(255,255,255,0.8)',
      fontSize: 14
   },
   cardWrapper: {
      marginTop: -28,
      paddingHorizontal: 24,
      paddingBottom: 32
   },
   card: {
      borderRadius: 20,
      borderWidth: 1,
      padding: 24,
      gap: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 3
   }
});
