import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface SensorTileProps {
   iconBgColor: string;
   icon: ReactNode;
   title: string;
   value: string | number;
   footer?: ReactNode;
}

export function SensorTile({
   iconBgColor,
   icon,
   title,
   value,
   footer
}: SensorTileProps) {
   const gradientColors = createGradientColors(iconBgColor);
   const shadowColor = gradientColors[0];

   return (
      <View style={styles.card}>
         <View style={[styles.iconShadow, { shadowColor, elevation: 5 }]}>
            <LinearGradient
               colors={gradientColors}
               start={{ x: 0, y: 0 }}
               end={{ x: 1, y: 1 }}
               style={styles.iconContainer}
            >
               {icon}
            </LinearGradient>
         </View>

         <Text style={styles.title}>{title}</Text>
         <Text style={styles.value}>{value}</Text>

         {footer ? <View style={styles.footer}>{footer}</View> : null}
      </View>
   );
}

function createGradientColors(color: string): [string, string] {
   const darker = darkenHexColor(color, 0.2);
   return [color, darker];
}

function darkenHexColor(color: string, amount: number): string {
   const normalized = color.replace('#', '');
   if (normalized.length !== 6) {
      return color;
   }

   const r = Math.max(
      0,
      Math.round(parseInt(normalized.slice(0, 2), 16) * (1 - amount))
   );
   const g = Math.max(
      0,
      Math.round(parseInt(normalized.slice(2, 4), 16) * (1 - amount))
   );
   const b = Math.max(
      0,
      Math.round(parseInt(normalized.slice(4, 6), 16) * (1 - amount))
   );

   return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function toHex(value: number): string {
   return value.toString(16).padStart(2, '0');
}

const styles = StyleSheet.create({
   card: {
      paddingVertical: 22,
      paddingHorizontal: 14,
      minHeight: 190,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.85)',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 18,
      elevation: 6
   },
   iconShadow: {
      marginBottom: 18,
      borderRadius: 16,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.2,
      shadowRadius: 10
   },
   iconContainer: {
      width: 48,
      height: 48,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center'
   },
   title: {
      fontSize: 14,
      fontWeight: '500',
      color: '#78716c',
      marginBottom: 12,
      textAlign: 'center'
   },
   value: {
      fontSize: 20,
      fontWeight: '400',
      color: '#1c1917',
      textAlign: 'center'
   },
   footer: {
      marginTop: 14
   }
});
