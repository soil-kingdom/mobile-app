import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useThemeColors } from '../../theme';
import { TabItem } from './TabItem';

export function TabBar({ state, navigation }: BottomTabBarProps) {
   const colors = useThemeColors();
   const insets = useSafeAreaInsets();

   return (
      <View
         style={[
            styles.container,
            {
               backgroundColor: colors.background,
               borderTopColor: colors.borderLight,
               paddingBottom: Math.max(insets.bottom, 4)
            }
         ]}
      >
         <View style={styles.row}>
            {state.routes.map((route, index) => {
               const isActive = state.index === index;

               return (
                  <TabItem
                     key={route.key}
                     routeName={route.name}
                     isActive={isActive}
                     onPress={() => {
                        const event = navigation.emit({
                           type: 'tabPress',
                           target: route.key,
                           canPreventDefault: true
                        });

                        if (!event.defaultPrevented && !isActive) {
                           navigation.navigate(route.name, route.params);
                        }
                     }}
                  />
               );
            })}
         </View>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      borderTopWidth: StyleSheet.hairlineWidth
   },
   row: {
      flexDirection: 'row',
      paddingHorizontal: 4,
      paddingTop: 8,
      paddingBottom: 4
   }
});
