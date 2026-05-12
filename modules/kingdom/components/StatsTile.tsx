import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface StatsTileProps {
   value: string | number;
   title: string;
   color: string;
}

export function StatsTile({ value, title, color }: StatsTileProps) {
   const gradientColors = createSoftGradient(color);

   return (
      <LinearGradient
         colors={gradientColors}
         start={{ x: 0, y: 0 }}
         end={{ x: 1, y: 1 }}
         style={styles.card}
      >
         <View style={styles.content}>
            <Text style={[styles.value, { color }]}>{value}</Text>
            <Text style={styles.title}>{title}</Text>
         </View>
      </LinearGradient>
   );
}

function createSoftGradient(baseColor: string): [string, string, string] {
   return [
      mixHexWithWhite(baseColor, 0.88),
      mixHexWithWhite(baseColor, 0.78),
      mixHexWithWhite(baseColor, 0.7)
   ];
}

function mixHexWithWhite(color: string, ratio: number): string {
   const normalized = color.replace('#', '');
   if (normalized.length !== 6) {
      return color;
   }

   const r = parseInt(normalized.slice(0, 2), 16);
   const g = parseInt(normalized.slice(2, 4), 16);
   const b = parseInt(normalized.slice(4, 6), 16);

   const mixedR = Math.round(r + (255 - r) * ratio);
   const mixedG = Math.round(g + (255 - g) * ratio);
   const mixedB = Math.round(b + (255 - b) * ratio);

   return `#${toHex(mixedR)}${toHex(mixedG)}${toHex(mixedB)}`;
}

function toHex(value: number): string {
   return value.toString(16).padStart(2, '0');
}

const styles = StyleSheet.create({
   card: {
      height: 110,
      padding: 14,
      borderRadius: 16,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 18,
      elevation: 6
   },
   content: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center'
   },
   value: {
      fontSize: 26,
      fontWeight: '700',
      textAlign: 'center'
   },
   title: {
      marginTop: 4,
      fontSize: 14,
      fontWeight: '500',
      color: '#57534e',
      textAlign: 'center'
   }
});
