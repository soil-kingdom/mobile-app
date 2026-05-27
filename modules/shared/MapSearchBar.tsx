import * as Location from 'expo-location';
import { Locate, Search } from 'lucide-react-native';
import { useState } from 'react';
import {
   ActivityIndicator,
   Pressable,
   StyleSheet,
   Text,
   TextInput,
   View
} from 'react-native';

import { useThemeColors } from '@/theme';

interface MapSearchBarProps {
   onSearch: (center: { latitude: number; longitude: number }) => void;
   disabled?: boolean;
}

export function MapSearchBar({
   onSearch,
   disabled = false
}: MapSearchBarProps) {
   const colors = useThemeColors();
   const [query, setQuery] = useState('');
   const [isSearching, setIsSearching] = useState(false);
   const [isLocating, setIsLocating] = useState(false);

   const handleSearch = () => {
      if (!query.trim() || isSearching) return;
      setIsSearching(true);
      const q = encodeURIComponent(query.trim());
      void fetch(
         `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${q}`,
         {
            headers: {
               'Accept-Language': 'fr',
               'User-Agent': 'soil-kingdom-mobile-app'
            }
         }
      )
         .then(res => res.json())
         .then((data: any) => {
            if (Array.isArray(data) && data.length > 0) {
               const lat = parseFloat(data[0].lat);
               const lon = parseFloat(data[0].lon);
               if (!isNaN(lat) && !isNaN(lon)) {
                  onSearch({ latitude: lat, longitude: lon });
               }
            }
         })
         .catch(() => {})
         .finally(() => setIsSearching(false));
   };

   const handleGeolocate = async () => {
      setIsLocating(true);
      try {
         const { status } = await Location.requestForegroundPermissionsAsync();
         if (status !== 'granted') return;
         const pos = (await Promise.race([
            Location.getCurrentPositionAsync({
               accuracy: Location.Accuracy.Highest
            }),
            new Promise<never>((_, reject) =>
               setTimeout(() => reject(new Error('timeout')), 8000)
            )
         ])) as Location.LocationObject;
         onSearch({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude
         });
      } catch {
         // ignore
      } finally {
         setIsLocating(false);
      }
   };

   const busy = disabled || isSearching || isLocating;

   return (
      <View style={styles.row}>
         <View
            style={[
               styles.inputWrapper,
               {
                  backgroundColor: colors.background,
                  borderColor: colors.border
               }
            ]}
         >
            <Search
               size={16}
               color={colors.textSecondary}
               style={styles.icon}
            />
            <TextInput
               value={query}
               onChangeText={setQuery}
               placeholder="Rechercher une adresse..."
               placeholderTextColor={colors.textMuted}
               style={[styles.input, { color: colors.textPrimary }]}
               editable={!busy}
               returnKeyType="search"
               onSubmitEditing={handleSearch}
            />
         </View>

         <Pressable
            onPress={handleSearch}
            disabled={busy || !query.trim()}
            style={[
               styles.searchBtn,
               (busy || !query.trim()) && styles.disabledBtn
            ]}
         >
            {isSearching ? (
               <ActivityIndicator size="small" color="white" />
            ) : (
               <Text style={styles.searchBtnText}>OK</Text>
            )}
         </Pressable>

         <Pressable
            onPress={handleGeolocate}
            disabled={busy}
            style={[
               styles.locateBtn,
               {
                  borderColor: colors.border,
                  backgroundColor: colors.background
               },
               busy && styles.disabledBtn
            ]}
         >
            {isLocating ? (
               <ActivityIndicator size="small" color="#059669" />
            ) : (
               <Locate size={18} color="#059669" />
            )}
         </Pressable>
      </View>
   );
}

const styles = StyleSheet.create({
   row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 16
   },
   inputWrapper: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderRadius: 12,
      paddingRight: 8
   },
   icon: {
      marginLeft: 10,
      marginRight: 6
   },
   input: {
      flex: 1,
      height: 44,
      fontSize: 14
   },
   searchBtn: {
      height: 44,
      paddingHorizontal: 16,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#059669'
   },
   searchBtnText: {
      color: 'white',
      fontSize: 14,
      fontWeight: '700'
   },
   locateBtn: {
      height: 44,
      width: 44,
      borderRadius: 12,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center'
   },
   disabledBtn: {
      opacity: 0.5
   }
});
