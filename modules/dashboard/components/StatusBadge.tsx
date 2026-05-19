import { StyleSheet, Text, View } from 'react-native';

type StatusVariant = 'low' | 'high' | 'optimal';

interface StatusBadgeProps {
   label: string;
   variant: StatusVariant;
}

export function StatusBadge({ label, variant }: StatusBadgeProps) {
   return (
      <View
         style={[
            styles.badge,
            variant === 'low' && styles.badgeLow,
            variant === 'high' && styles.badgeHigh,
            variant === 'optimal' && styles.badgeOptimal
         ]}
      >
         <Text
            style={[
               styles.badgeText,
               variant === 'low' && styles.badgeTextLow,
               variant === 'high' && styles.badgeTextHigh,
               variant === 'optimal' && styles.badgeTextOptimal
            ]}
         >
            {label}
         </Text>
      </View>
   );
}

const styles = StyleSheet.create({
   badge: {
      paddingVertical: 6,
      paddingHorizontal: 10,
      borderRadius: 999,
      alignSelf: 'center'
   },
   badgeLow: {
      backgroundColor: '#fef3c7'
   },
   badgeHigh: {
      backgroundColor: '#fee2e2'
   },
   badgeOptimal: {
      backgroundColor: '#dcfce7'
   },
   badgeText: {
      fontSize: 12,
      fontWeight: '700'
   },
   badgeTextLow: {
      color: '#b45309'
   },
   badgeTextHigh: {
      color: '#b91c1c'
   },
   badgeTextOptimal: {
      color: '#166534'
   }
});
