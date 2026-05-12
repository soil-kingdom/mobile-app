import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeColors } from '../../theme';

interface HeaderProps {
   title: string;
   subtitle: string;
   back?: ReactNode;
   action?: ReactNode;
}

export function Header({ title, subtitle, back, action }: HeaderProps) {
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
         {back ? (
            <View style={styles.backRow}>
               <View style={styles.backContainer}>{back}</View>
            </View>
         ) : null}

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
      paddingTop: 60,
      paddingBottom: 24,
      paddingHorizontal: 24,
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
   backRow: {
      zIndex: 1,
      marginBottom: 12
   },
   backContainer: {
      flexShrink: 0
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
      fontSize: 32,
      fontWeight: '700',
      marginBottom: 8
   },
   subtitle: {
      fontSize: 16,
      fontWeight: '500'
   },
   actionContainer: {
      flexShrink: 0
   }
});
