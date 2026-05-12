import { ReactNode } from 'react';
import {
   Modal,
   Pressable,
   StyleSheet,
   Text,
   View,
   ScrollView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { type LucideIcon } from 'lucide-react-native';
import { useThemeColors } from '../../../theme';

interface ProfileDialogProps {
   visible: boolean;
   title: string;
   icon: LucideIcon;
   onClose: () => void;
   children: ReactNode;
   size?: 'default' | 'large';
}

export function ProfileDialog({
   visible,
   title,
   icon: Icon,
   onClose,
   children,
   size = 'default'
}: ProfileDialogProps) {
   const colors = useThemeColors();

   return (
      <Modal
         visible={visible}
         transparent
         animationType="fade"
         onRequestClose={onClose}
      >
         <View style={styles.overlay}>
            <Pressable style={styles.backdrop} onPress={onClose} />
            <View
               style={[
                  styles.dialog,
                  size === 'large' ? styles.dialogLarge : styles.dialogDefault,
                  {
                     backgroundColor: colors.background,
                     borderColor: colors.border
                  }
               ]}
            >
               <View style={styles.header}>
                  <View style={styles.titleRow}>
                     <LinearGradient
                        colors={[
                           colors.brand.primaryDark,
                           colors.brand.accentDark
                        ]}
                        style={styles.iconBadge}
                     >
                        <Icon size={16} color="#ffffff" strokeWidth={2} />
                     </LinearGradient>
                     <Text
                        style={[styles.title, { color: colors.textPrimary }]}
                     >
                        {title}
                     </Text>
                  </View>
               </View>

               <ScrollView
                  style={styles.content}
                  contentContainerStyle={styles.contentContainer}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
               >
                  {children}
               </ScrollView>
            </View>
         </View>
      </Modal>
   );
}

const styles = StyleSheet.create({
   overlay: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20
   },
   backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0, 0, 0, 0.45)'
   },
   dialog: {
      width: '100%',
      borderRadius: 24,
      borderWidth: 1,
      overflow: 'hidden'
   },
   dialogDefault: {
      maxWidth: 420,
      maxHeight: '80%'
   },
   dialogLarge: {
      maxWidth: 720,
      maxHeight: '88%'
   },
   header: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 8
   },
   titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10
   },
   iconBadge: {
      width: 32,
      height: 32,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center'
   },
   title: {
      fontSize: 18,
      fontWeight: '700',
      flexShrink: 1
   },
   content: {
      flexGrow: 0
   },
   contentContainer: {
      paddingHorizontal: 20,
      paddingBottom: 20,
      gap: 16
   }
});
