import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
   useAnimatedStyle,
   useSharedValue,
   withSpring,
   withTiming,
   withSequence
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import {
   Home,
   Map,
   Radio,
   BarChart3,
   User,
   type LucideIcon
} from 'lucide-react-native';
import { useThemeColors } from '../../theme';

const SPRING_CONFIG = { stiffness: 400, damping: 20 };
const WIGGLE_DEG = 5;

export const TAB_CONFIG: Record<string, { icon: LucideIcon; label: string }> = {
   index: { icon: Home, label: 'Accueil' },
   carte: { icon: Map, label: 'Carte' },
   hubs: { icon: Radio, label: 'Hubs' },
   stats: { icon: BarChart3, label: 'Stats' },
   profil: { icon: User, label: 'Profil' }
};

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

interface TabItemProps {
   routeName: string;
   isActive: boolean;
   onPress: () => void;
}

export function TabItem({ routeName, isActive, onPress }: TabItemProps) {
   const colors = useThemeColors();
   const pressed = useSharedValue(false);
   const rotation = useSharedValue(0);
   const iconPulse = useSharedValue(1);

   useEffect(() => {
      if (isActive) {
         rotation.value = withSequence(
            withTiming(-WIGGLE_DEG, { duration: 100 }),
            withTiming(WIGGLE_DEG, { duration: 100 }),
            withTiming(0, { duration: 100 })
         );
         iconPulse.value = withSequence(
            withTiming(1.15, { duration: 150 }),
            withTiming(1, { duration: 150 })
         );
      } else {
         rotation.value = withTiming(0, { duration: 150 });
         iconPulse.value = withTiming(1, { duration: 150 });
      }
   }, [isActive, rotation, iconPulse]);

   const iconContainerStyle = useAnimatedStyle(() => ({
      transform: [
         { translateY: withSpring(isActive ? -2 : 0, SPRING_CONFIG) },
         {
            scale: pressed.value
               ? withSpring(0.9, SPRING_CONFIG)
               : withSpring(isActive ? 1 : 0.92, SPRING_CONFIG)
         },
         { rotateZ: `${rotation.value}deg` }
      ]
   }));

   const iconPulseStyle = useAnimatedStyle(() => ({
      transform: [{ scale: iconPulse.value }]
   }));

   const config = TAB_CONFIG[routeName];
   if (!config) return null;

   const Icon = config.icon;

   const handlePress = () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      pressed.value = true;
      setTimeout(() => {
         pressed.value = false;
      }, 100);
      onPress();
   };

   return (
      <Pressable
         onPress={handlePress}
         style={styles.tab}
         accessibilityRole="tab"
         accessibilityState={{ selected: isActive }}
         accessibilityLabel={config.label}
      >
         <Animated.View style={iconContainerStyle}>
            {isActive ? (
               <AnimatedLinearGradient
                  colors={[colors.brand.primary, colors.brand.accent]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[
                     styles.iconBgActive,
                     { shadowColor: colors.brand.primary }
                  ]}
               >
                  <Animated.View style={iconPulseStyle}>
                     <Icon
                        size={20}
                        color={colors.background}
                        strokeWidth={2}
                     />
                  </Animated.View>
               </AnimatedLinearGradient>
            ) : (
               <View style={styles.iconBgInactive}>
                  <Icon size={20} color={colors.textMuted} strokeWidth={1.8} />
               </View>
            )}
         </Animated.View>

         <Text
            style={[
               styles.label,
               {
                  color: isActive ? colors.brand.primaryDark : colors.textMuted
               }
            ]}
         >
            {config.label}
         </Text>
      </Pressable>
   );
}

const styles = StyleSheet.create({
   tab: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      paddingVertical: 4
   },
   iconBgActive: {
      padding: 12,
      borderRadius: 16,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 6
   },
   iconBgInactive: {
      padding: 12,
      borderRadius: 16
   },
   label: {
      fontSize: 12,
      fontWeight: '500'
   }
});
