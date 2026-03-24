import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeColors } from '../../theme';

interface HeaderProps {
   title: string;
   subtitle: string;
   action?: ReactNode;
}

export function Header({ title, subtitle, action }: HeaderProps) {
   const colors = useThemeColors();

   return (
      <LinearGradient
         colors={[
            colors.brand.primary,
            colors.brand.primaryDark,
            colors.brand.accentDark
         ]}
         start={{ x: 0, y: 0 }}
         end={{ x: 1, y: 1 }}
         style={styles.container}
      >
         <View style={styles.contentRow}>
            <View style={styles.textBlock}>
               <Text style={[styles.title, { color: colors.background }]}>
                  {title}
               </Text>
               <Text
                  style={[
                     styles.subtitle,
                     { color: colors.status.successLight }
                  ]}
               >
                  {subtitle}
               </Text>
            </View>

            {action ? (
               <View style={styles.actionContainer}>{action}</View>
            ) : null}
         </View>
      </LinearGradient>
   );
}

const styles = StyleSheet.create({
   container: {
      padding: 24,
      overflow: 'hidden'
   },
   decorTop: {
      position: 'absolute',
      top: -64,
      right: -64,
      width: 192,
      height: 192,
      borderRadius: 999,
      opacity: 0.95
   },
   decorBottom: {
      position: 'absolute',
      bottom: -32,
      left: -32,
      width: 128,
      height: 128,
      borderRadius: 999,
      opacity: 0.9
   },
   contentRow: {
      zIndex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12
   },
   textBlock: {
      flex: 1,
      minWidth: 0
   },
   title: {
      fontSize: 28,
      fontWeight: '700',
      marginBottom: 4
   },
   subtitle: {
      fontSize: 14,
      fontWeight: '500'
   },
   actionContainer: {
      flexShrink: 0
   }
});
