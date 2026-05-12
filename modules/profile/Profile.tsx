import { useMemo, useState } from 'react';
import {
   Alert,
   Pressable,
   ScrollView,
   StyleSheet,
   Switch,
   Text,
   View
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
   Bell,
   Check,
   FileText,
   Globe,
   Lock,
   LogOut,
   Mail,
   Moon,
   Sun,
   User,
   X
} from 'lucide-react-native';
import { Header } from '../shared/Header';
import { ProfileDialog } from './components/ProfileDialog';
import { ProfileField } from './components/ProfileField';
import { ProfileSettingRow } from './components/ProfileSettingRow';
import { useThemeColors, useThemeMode, useIsDark } from '../../theme';
import { useAuth } from '@/modules/auth/core/AuthContext';

type Language = 'fr' | 'en';

const LANGUAGE_OPTIONS: { value: Language; label: string }[] = [
   { value: 'fr', label: 'Francais' },
   { value: 'en', label: 'English' }
];

const CGU_SECTIONS = [
   {
      title: '1. Introduction',
      body: "Bienvenue sur SoilKingdom. En utilisant notre application de jardinage connecte, vous acceptez d'etre lie par les presentes Conditions Generales d'Utilisation (CGU). Veuillez les lire attentivement avant d'utiliser nos services."
   },
   {
      title: '2. Services proposes',
      body: "SoilKingdom propose une application mobile permettant de surveiller et gerer votre jardin via des capteurs IoT connectes par technologie LoRaWAN. L'application fournit des donnees sur la composition du sol (NPK), l'humidite, le pH, et propose des recommandations personnalisees pour l'entretien de vos plantes."
   },
   {
      title: '3. Compte utilisateur',
      body: 'Pour acceder a nos services, vous devez creer un compte. Vous etes responsable de maintenir la confidentialite de vos identifiants de connexion et de toutes les activites effectuees sous votre compte. Vous acceptez de nous informer immediatement de toute utilisation non autorisee de votre compte.'
   },
   {
      title: '4. Donnees et vie privee',
      body: 'Nous collectons et traitons vos donnees personnelles conformement a notre politique de confidentialite. Les donnees collectees par les capteurs (NPK, humidite, pH, position GPS) sont utilisees uniquement pour vous fournir des recommandations de jardinage et ameliorer nos services.'
   },
   {
      title: '5. Capteurs et equipements',
      body: 'Les capteurs IoT et hubs LoRaWAN sont fournis separement. SoilKingdom ne garantit pas le fonctionnement continu des capteurs et ne peut etre tenu responsable des defaillances materielles. Vous etes responsable de la securite de votre reseau WiFi.'
   },
   {
      title: '6. Exactitude des recommandations',
      body: "Les recommandations fournies par SoilKingdom sont basees sur les donnees collectees par vos capteurs et des algorithmes d'analyse. Elles doivent etre considerees comme des suggestions et non comme des garanties de resultat."
   },
   {
      title: '7. Propriete intellectuelle',
      body: "Tous les contenus de l'application SoilKingdom (textes, graphiques, logos, icones, images, code) sont la propriete de SoilKingdom ou de ses concedants de licence. Toute reproduction, distribution ou utilisation non autorisee est strictement interdite."
   },
   {
      title: '8. Resiliation',
      body: 'Vous pouvez resilier votre compte a tout moment en nous contactant. Nous nous reservons le droit de suspendre ou resilier votre acces a nos services en cas de violation de ces CGU.'
   },
   {
      title: '9. Limitation de responsabilite',
      body: "SoilKingdom ne peut etre tenu responsable des dommages directs, indirects, accessoires ou consecutifs resultant de l'utilisation ou de l'impossibilite d'utiliser nos services, y compris la perte de recoltes ou de plantes."
   },
   {
      title: '10. Modifications des CGU',
      body: "Nous nous reservons le droit de modifier ces CGU a tout moment. Les modifications entrent en vigueur des leur publication dans l'application."
   },
   {
      title: '11. Contact',
      body: 'Pour toute question concernant ces CGU, veuillez nous contacter a : contact@soilkingdom.com'
   }
] as const;

function validatePassword(password: string): string[] {
   const errors: string[] = [];

   if (password.length < 8) errors.push('Au moins 8 caracteres');
   if (!/[A-Z]/.test(password)) errors.push('Une majuscule');
   if (!/[a-z]/.test(password)) errors.push('Une minuscule');
   if (!/[0-9]/.test(password)) errors.push('Un chiffre');

   return errors;
}

export default function Profile() {
   const colors = useThemeColors();
   const isDark = useIsDark();
   const { setMode } = useThemeMode();
   const { signOut } = useAuth();

   const [showLanguageDialog, setShowLanguageDialog] = useState(false);
   const [showEditProfile, setShowEditProfile] = useState(false);
   const [showChangePassword, setShowChangePassword] = useState(false);
   const [showCGU, setShowCGU] = useState(false);

   const [selectedLanguage, setSelectedLanguage] = useState<Language>('fr');
   const [wateringAlerts, setWateringAlerts] = useState(true);
   const [dailyTips, setDailyTips] = useState(true);
   const [fertilizationAlerts, setFertilizationAlerts] = useState(false);

   const [name, setName] = useState('Jean Dupont');
   const [email] = useState('jean.dupont@exemple.com');
   const [phone, setPhone] = useState('+33 6 12 34 56 78');

   const [currentPassword, setCurrentPassword] = useState('');
   const [newPassword, setNewPassword] = useState('');
   const [confirmPassword, setConfirmPassword] = useState('');

   const passwordErrors = useMemo(
      () => validatePassword(newPassword),
      [newPassword]
   );

   const selectedLanguageLabel =
      LANGUAGE_OPTIONS.find(option => option.value === selectedLanguage)
         ?.label ?? 'Francais';

   const resetPasswordForm = () => {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
   };

   const handleSaveProfile = () => {
      setShowEditProfile(false);
      Alert.alert(
         'Profil mis a jour',
         'Vos informations ont ete enregistrees.'
      );
   };

   const handleChangePassword = () => {
      if (newPassword !== confirmPassword) {
         Alert.alert('Erreur', 'Les mots de passe ne correspondent pas.');
         return;
      }

      if (passwordErrors.length > 0) {
         Alert.alert(
            'Erreur',
            'Le mot de passe ne respecte pas tous les criteres.'
         );
         return;
      }

      setShowChangePassword(false);
      resetPasswordForm();
      Alert.alert(
         'Mot de passe modifie',
         'Votre mot de passe a ete mis a jour.'
      );
   };

   const handleLogout = async () => {
      await signOut();
   };

   return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
         <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
         >
            <Header
               title="Profil"
               subtitle="Gerez votre compte et vos preferences"
            />

            <View style={styles.content}>
               <View
                  style={[
                     styles.profileCard,
                     {
                        backgroundColor: colors.background,
                        borderColor: colors.border
                     }
                  ]}
               >
                  <View style={styles.profileHeaderRow}>
                     <LinearGradient
                        colors={[
                           colors.brand.primaryDark,
                           colors.brand.accentDark
                        ]}
                        style={styles.avatar}
                     >
                        <User size={30} color="#ffffff" strokeWidth={2.2} />
                     </LinearGradient>

                     <View style={styles.profileTextBlock}>
                        <Text
                           style={[
                              styles.profileName,
                              { color: colors.textPrimary }
                           ]}
                        >
                           {name}
                        </Text>
                        <Text
                           style={[
                              styles.profileEmail,
                              { color: colors.textMuted }
                           ]}
                        >
                           {email}
                        </Text>
                     </View>
                  </View>

                  <View style={styles.profileActionsRow}>
                     <ProfileOutlineButton
                        label="Modifier profil"
                        icon={<User size={16} color={colors.textPrimary} />}
                        onPress={() => setShowEditProfile(true)}
                        borderColor={colors.border}
                        textColor={colors.textPrimary}
                        backgroundColor={colors.surface}
                     />
                     <ProfileOutlineButton
                        label="Mot de passe"
                        icon={<Lock size={16} color={colors.textPrimary} />}
                        onPress={() => setShowChangePassword(true)}
                        borderColor={colors.border}
                        textColor={colors.textPrimary}
                        backgroundColor={colors.surface}
                     />
                  </View>
               </View>

               <ProfileSection title="Notifications">
                  <View
                     style={[
                        styles.card,
                        {
                           backgroundColor: colors.background,
                           borderColor: colors.border
                        }
                     ]}
                  >
                     <View style={styles.cardGap}>
                        <ProfileSettingRow
                           icon={Bell}
                           title="Alertes d'arrosage"
                           subtitle="Recevoir des notifications pour l'arrosage"
                           iconBackground="rgba(59, 130, 246, 0.12)"
                           iconColor="#2563eb"
                           trailing={
                              <Switch
                                 value={wateringAlerts}
                                 onValueChange={setWateringAlerts}
                                 trackColor={{
                                    false: colors.border,
                                    true: colors.brand.primary
                                 }}
                              />
                           }
                        />
                        <Divider />
                        <ProfileSettingRow
                           icon={Bell}
                           title="Conseils quotidiens"
                           subtitle="Conseils de jardinage personnalises"
                           iconBackground="rgba(16, 185, 129, 0.12)"
                           iconColor={colors.brand.primaryDark}
                           trailing={
                              <Switch
                                 value={dailyTips}
                                 onValueChange={setDailyTips}
                                 trackColor={{
                                    false: colors.border,
                                    true: colors.brand.primary
                                 }}
                              />
                           }
                        />
                        <Divider />
                        <ProfileSettingRow
                           icon={Bell}
                           title="Alertes fertilisation"
                           subtitle="Notifications pour la fertilisation"
                           iconBackground="rgba(245, 158, 11, 0.12)"
                           iconColor="#d97706"
                           trailing={
                              <Switch
                                 value={fertilizationAlerts}
                                 onValueChange={setFertilizationAlerts}
                                 trackColor={{
                                    false: colors.border,
                                    true: colors.brand.primary
                                 }}
                              />
                           }
                        />
                     </View>
                  </View>
               </ProfileSection>

               <ProfileSection title="Parametres">
                  <View
                     style={[
                        styles.card,
                        {
                           backgroundColor: colors.background,
                           borderColor: colors.border
                        }
                     ]}
                  >
                     <View style={styles.cardGap}>
                        <ProfileSettingRow
                           icon={Globe}
                           title="Langue"
                           subtitle={selectedLanguageLabel}
                           iconBackground="rgba(124, 58, 237, 0.12)"
                           iconColor={colors.accents.language}
                           onPress={() => setShowLanguageDialog(true)}
                           showChevron
                        />
                        <Divider />
                        <ProfileSettingRow
                           icon={isDark ? Moon : Sun}
                           title="Theme"
                           subtitle={isDark ? 'Sombre' : 'Clair'}
                           iconBackground={
                              isDark
                                 ? 'rgba(79, 70, 229, 0.14)'
                                 : 'rgba(245, 158, 11, 0.14)'
                           }
                           iconColor={isDark ? '#818cf8' : '#d97706'}
                           trailing={
                              <Switch
                                 value={isDark}
                                 onValueChange={value =>
                                    setMode(value ? 'dark' : 'light')
                                 }
                                 trackColor={{
                                    false: colors.border,
                                    true: colors.brand.primary
                                 }}
                              />
                           }
                        />
                        <Divider />
                        <ProfileSettingRow
                           icon={FileText}
                           title="CGU"
                           subtitle="Conditions Generales d'Utilisation"
                           iconBackground="rgba(59, 130, 246, 0.12)"
                           iconColor="#2563eb"
                           onPress={() => setShowCGU(true)}
                           showChevron
                        />
                     </View>
                  </View>
               </ProfileSection>

               <Pressable
                  onPress={() => void handleLogout()}
                  style={[
                     styles.logoutButton,
                     {
                        borderColor: '#fecaca',
                        backgroundColor: isDark
                           ? 'rgba(127, 29, 29, 0.15)'
                           : '#fef2f2'
                     }
                  ]}
               >
                  <LogOut size={18} color="#dc2626" strokeWidth={2} />
                  <Text style={styles.logoutText}>Se deconnecter</Text>
               </Pressable>
            </View>
         </ScrollView>

         <ProfileDialog
            visible={showEditProfile}
            title="Modifier le profil"
            icon={User}
            onClose={() => setShowEditProfile(false)}
         >
            <ProfileField
               label="Nom complet"
               icon={User}
               value={name}
               onChangeText={setName}
               placeholder="Jean Dupont"
               autoCapitalize="words"
            />
            <ProfileField
               label="Email"
               icon={Mail}
               value={email}
               editable={false}
               helperText="L'email ne peut pas etre modifie"
               keyboardType="email-address"
            />
            <ProfileField
               label="Telephone"
               value={phone}
               onChangeText={setPhone}
               placeholder="+33 6 12 34 56 78"
               keyboardType="phone-pad"
            />
            <View style={styles.dialogActions}>
               <ProfileOutlineButton
                  label="Annuler"
                  onPress={() => setShowEditProfile(false)}
                  borderColor={colors.border}
                  textColor={colors.textPrimary}
                  backgroundColor={colors.surface}
               />
               <ProfilePrimaryButton
                  label="Enregistrer"
                  onPress={handleSaveProfile}
               />
            </View>
         </ProfileDialog>

         <ProfileDialog
            visible={showChangePassword}
            title="Changer le mot de passe"
            icon={Lock}
            onClose={() => {
               setShowChangePassword(false);
               resetPasswordForm();
            }}
         >
            <ProfileField
               label="Mot de passe actuel"
               icon={Lock}
               value={currentPassword}
               onChangeText={setCurrentPassword}
               placeholder="••••••••"
               secureTextEntry
               secureToggle
            />
            <ProfileField
               label="Nouveau mot de passe"
               icon={Lock}
               value={newPassword}
               onChangeText={setNewPassword}
               placeholder="••••••••"
               secureTextEntry
               secureToggle
            />

            {newPassword ? (
               <View style={styles.requirementsBlock}>
                  <Text
                     style={[
                        styles.requirementsTitle,
                        { color: colors.textSecondary }
                     ]}
                  >
                     Criteres du mot de passe
                  </Text>
                  <RequirementItem
                     label="Au moins 8 caracteres"
                     valid={newPassword.length >= 8}
                  />
                  <RequirementItem
                     label="Une lettre majuscule"
                     valid={/[A-Z]/.test(newPassword)}
                  />
                  <RequirementItem
                     label="Une lettre minuscule"
                     valid={/[a-z]/.test(newPassword)}
                  />
                  <RequirementItem
                     label="Un chiffre"
                     valid={/[0-9]/.test(newPassword)}
                  />
               </View>
            ) : null}

            <ProfileField
               label="Confirmer le mot de passe"
               icon={Lock}
               value={confirmPassword}
               onChangeText={setConfirmPassword}
               placeholder="••••••••"
               secureTextEntry
               secureToggle
               error={
                  confirmPassword && newPassword !== confirmPassword
                     ? 'Les mots de passe ne correspondent pas'
                     : undefined
               }
            />

            <View style={styles.dialogActions}>
               <ProfileOutlineButton
                  label="Annuler"
                  onPress={() => {
                     setShowChangePassword(false);
                     resetPasswordForm();
                  }}
                  borderColor={colors.border}
                  textColor={colors.textPrimary}
                  backgroundColor={colors.surface}
               />
               <ProfilePrimaryButton
                  label="Modifier"
                  onPress={handleChangePassword}
                  disabled={
                     !currentPassword ||
                     !newPassword ||
                     !confirmPassword ||
                     passwordErrors.length > 0 ||
                     newPassword !== confirmPassword
                  }
               />
            </View>
         </ProfileDialog>

         <ProfileDialog
            visible={showLanguageDialog}
            title="Changer la langue"
            icon={Globe}
            onClose={() => setShowLanguageDialog(false)}
         >
            <View style={styles.languageList}>
               {LANGUAGE_OPTIONS.map(option => {
                  const selected = option.value === selectedLanguage;

                  return (
                     <Pressable
                        key={option.value}
                        onPress={() => setSelectedLanguage(option.value)}
                        style={[
                           styles.languageOption,
                           {
                              backgroundColor: selected
                                 ? 'rgba(16, 185, 129, 0.08)'
                                 : colors.surface,
                              borderColor: selected
                                 ? colors.brand.primary
                                 : colors.border
                           }
                        ]}
                     >
                        <View style={styles.languageOptionText}>
                           <Globe
                              size={18}
                              color={
                                 selected
                                    ? colors.brand.primaryDark
                                    : colors.textSubtle
                              }
                              strokeWidth={1.9}
                           />
                           <Text
                              style={[
                                 styles.languageLabel,
                                 {
                                    color: selected
                                       ? colors.textPrimary
                                       : colors.textSecondary
                                 }
                              ]}
                           >
                              {option.label}
                           </Text>
                        </View>
                        {selected ? (
                           <Check
                              size={18}
                              color={colors.brand.primaryDark}
                              strokeWidth={2}
                           />
                        ) : null}
                     </Pressable>
                  );
               })}
            </View>

            <View style={styles.dialogActions}>
               <ProfileOutlineButton
                  label="Annuler"
                  onPress={() => setShowLanguageDialog(false)}
                  borderColor={colors.border}
                  textColor={colors.textPrimary}
                  backgroundColor={colors.surface}
               />
               <ProfilePrimaryButton
                  label="Enregistrer"
                  onPress={() => {
                     setShowLanguageDialog(false);
                     Alert.alert(
                        'Langue mise a jour',
                        `Langue selectionnee : ${selectedLanguageLabel}.`
                     );
                  }}
               />
            </View>
         </ProfileDialog>

         <ProfileDialog
            visible={showCGU}
            title="Conditions Generales d'Utilisation"
            icon={FileText}
            onClose={() => setShowCGU(false)}
            size="large"
         >
            <View style={styles.cguList}>
               {CGU_SECTIONS.map(section => (
                  <View key={section.title} style={styles.cguSection}>
                     <Text
                        style={[styles.cguTitle, { color: colors.textPrimary }]}
                     >
                        {section.title}
                     </Text>
                     <Text
                        style={[styles.cguBody, { color: colors.textMuted }]}
                     >
                        {section.body}
                     </Text>
                  </View>
               ))}
               <Text style={[styles.cguDate, { color: colors.textSubtle }]}>
                  Derniere mise a jour : 25 mars 2026
               </Text>
            </View>
            <View style={styles.dialogActions}>
               <ProfileOutlineButton
                  label="Fermer"
                  onPress={() => setShowCGU(false)}
                  borderColor={colors.border}
                  textColor={colors.textPrimary}
                  backgroundColor={colors.surface}
               />
            </View>
         </ProfileDialog>
      </View>
   );
}

function ProfileSection({
   title,
   children
}: {
   title: string;
   children: React.ReactNode;
}) {
   const colors = useThemeColors();

   return (
      <View style={styles.section}>
         <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {title}
         </Text>
         {children}
      </View>
   );
}

function Divider() {
   const colors = useThemeColors();
   return <View style={[styles.divider, { backgroundColor: colors.border }]} />;
}

function ProfileOutlineButton({
   label,
   onPress,
   borderColor,
   textColor,
   backgroundColor,
   icon,
   disabled = false
}: {
   label: string;
   onPress: () => void;
   borderColor: string;
   textColor: string;
   backgroundColor: string;
   icon?: React.ReactNode;
   disabled?: boolean;
}) {
   return (
      <Pressable
         onPress={onPress}
         disabled={disabled}
         style={({ pressed }) => [
            styles.outlineButton,
            {
               borderColor,
               backgroundColor,
               opacity: disabled ? 0.6 : pressed ? 0.85 : 1
            }
         ]}
      >
         {icon ? icon : null}
         <Text style={[styles.outlineButtonText, { color: textColor }]}>
            {label}
         </Text>
      </Pressable>
   );
}

function ProfilePrimaryButton({
   label,
   onPress,
   disabled = false
}: {
   label: string;
   onPress: () => void;
   disabled?: boolean;
}) {
   const colors = useThemeColors();

   return (
      <Pressable
         onPress={onPress}
         disabled={disabled}
         style={({ pressed }) => [
            styles.primaryButton,
            {
               backgroundColor: colors.brand.primaryDark,
               opacity: disabled ? 0.5 : pressed ? 0.85 : 1
            }
         ]}
      >
         <Text style={styles.primaryButtonText}>{label}</Text>
      </Pressable>
   );
}

function RequirementItem({ label, valid }: { label: string; valid: boolean }) {
   const colors = useThemeColors();

   return (
      <View style={styles.requirementRow}>
         {valid ? (
            <Check size={16} color={colors.status.success} strokeWidth={2.2} />
         ) : (
            <X size={16} color={colors.textSubtle} strokeWidth={2.2} />
         )}
         <Text
            style={[
               styles.requirementText,
               { color: valid ? colors.status.success : colors.textMuted }
            ]}
         >
            {label}
         </Text>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1
   },
   scrollContent: {
      paddingBottom: 120
   },
   content: {
      paddingHorizontal: 20,
      gap: 20
   },
   profileCard: {
      borderRadius: 24,
      borderWidth: 1,
      padding: 20,
      marginTop: 10,
      gap: 16,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 14,
      elevation: 4
   },
   profileHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14
   },
   avatar: {
      width: 64,
      height: 64,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center'
   },
   profileTextBlock: {
      flex: 1,
      gap: 2
   },
   profileName: {
      fontSize: 20,
      fontWeight: '700'
   },
   profileEmail: {
      fontSize: 14
   },
   profileActionsRow: {
      flexDirection: 'row',
      gap: 12
   },
   section: {
      gap: 12
   },
   sectionTitle: {
      fontSize: 18,
      fontWeight: '700'
   },
   card: {
      borderWidth: 1,
      borderRadius: 24,
      padding: 16
   },
   cardGap: {
      gap: 14
   },
   divider: {
      height: StyleSheet.hairlineWidth
   },
   logoutButton: {
      height: 50,
      borderRadius: 16,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 10
   },
   logoutText: {
      color: '#dc2626',
      fontSize: 15,
      fontWeight: '700'
   },
   dialogActions: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 4
   },
   outlineButton: {
      minHeight: 46,
      flex: 1,
      borderWidth: 1.5,
      borderRadius: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingHorizontal: 14
   },
   outlineButtonText: {
      fontSize: 14,
      fontWeight: '600'
   },
   primaryButton: {
      minHeight: 46,
      flex: 1,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16
   },
   primaryButtonText: {
      color: '#ffffff',
      fontSize: 14,
      fontWeight: '700'
   },
   requirementsBlock: {
      gap: 8
   },
   requirementsTitle: {
      fontSize: 13,
      fontWeight: '600'
   },
   requirementRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8
   },
   requirementText: {
      fontSize: 13
   },
   languageList: {
      gap: 10
   },
   languageOption: {
      minHeight: 54,
      borderRadius: 16,
      borderWidth: 1.5,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10
   },
   languageOptionText: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1
   },
   languageLabel: {
      fontSize: 15,
      fontWeight: '600'
   },
   cguList: {
      gap: 16
   },
   cguSection: {
      gap: 6
   },
   cguTitle: {
      fontSize: 15,
      fontWeight: '700'
   },
   cguBody: {
      fontSize: 14,
      lineHeight: 21
   },
   cguDate: {
      fontSize: 12,
      fontStyle: 'italic'
   }
});
