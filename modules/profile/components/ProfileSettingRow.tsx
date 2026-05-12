import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { useThemeColors } from '../../../theme';

interface ProfileSettingRowProps {
   icon: LucideIcon;
   title: string;
   subtitle: string;
   iconBackground: string;
   iconColor: string;
   trailing?: ReactNode;
   onPress?: () => void;
   showChevron?: boolean;
}

export function ProfileSettingRow({
   icon: Icon,
   title,
   subtitle,
   iconBackground,
   iconColor,
   trailing,
   onPress,
   showChevron = false
}: ProfileSettingRowProps) {
   const colors = useThemeColors();
   const content = (
      <View style={styles.row}>
         <View style={[styles.iconBadge, { backgroundColor: iconBackground }]}>
            <Icon size={20} color={iconColor} strokeWidth={1.9} />
         </View>

         <View style={styles.textBlock}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
               {title}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
               {subtitle}
            </Text>
         </View>

         {trailing ? trailing : null}
         {showChevron ? (
            <ChevronRight
               size={20}
               color={colors.textSubtle}
               strokeWidth={1.9}
            />
         ) : null}
      </View>
   );

   if (onPress) {
      return (
         <Pressable
            onPress={onPress}
            style={({ pressed }) => [
               styles.pressable,
               pressed && { backgroundColor: colors.surfaceHover }
            ]}
         >
            {content}
         </Pressable>
      );
   }

   return <View style={styles.staticContainer}>{content}</View>;
}

const styles = StyleSheet.create({
   pressable: {
      borderRadius: 16,
      paddingHorizontal: 4,
      paddingVertical: 2
   },
   staticContainer: {
      paddingHorizontal: 4,
      paddingVertical: 2
   },
   row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12
   },
   iconBadge: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center'
   },
   textBlock: {
      flex: 1,
      gap: 2
   },
   title: {
      fontSize: 15,
      fontWeight: '600'
   },
   subtitle: {
      fontSize: 13,
      lineHeight: 18
   }
});
