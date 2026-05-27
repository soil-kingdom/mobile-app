import { useEffect, useState } from 'react';
import { useThemeColors } from '@/theme';
import {
   StyleSheet,
   View,
   Pressable,
   Text,
   TextInput,
   ScrollView
} from 'react-native';
import { Search, Locate } from 'lucide-react-native';
import { Header } from '../shared/Header';
import { ActiveSensorTile } from '../dashboard/components/ActiveSensorTile';
import { getKingdomSensors } from './services/KingdomService';
import type { KingdomSensorBean } from './beans/KingdomSensor';
import * as Location from 'expo-location';

import KingdomMap from './components/Map';

const DEFAULT_LOCATION = {
   latitude: 48.8566,
   longitude: 2.3522
};

export default function KingdomScreen() {
   const colors = useThemeColors();
   const [searchQuery, setSearchQuery] = useState('');
   const [isSearching, setIsSearching] = useState(false);
   const [isLocating, setIsLocating] = useState(false);
   const [sensors, setSensors] = useState<KingdomSensorBean[]>([]);
   const [selectedSensorId, setSelectedSensorId] = useState<string | null>(
      null
   );
   const [mapCenter, setMapCenter] = useState(DEFAULT_LOCATION);

   useEffect(() => {
      void getKingdomSensors()
         .then(data => {
            setSensors(data);
            if (data.length > 0) {
               setMapCenter(data[0].position);
            } else {
               void Location.requestForegroundPermissionsAsync().then(
                  ({ status }) => {
                     if (status !== 'granted') return;
                     void Location.getCurrentPositionAsync({
                        accuracy: Location.Accuracy.Balanced
                     }).then(pos =>
                        setMapCenter({
                           latitude: pos.coords.latitude,
                           longitude: pos.coords.longitude
                        })
                     );
                  }
               );
            }
         })
         .catch(() => {
            // network failure — leave sensors empty
         });
   }, []);

   const handleSearch = () => {
      if (!searchQuery || searchQuery.trim().length === 0) return;
      setIsSearching(true);

      const query = encodeURIComponent(searchQuery.trim());
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${query}`;

      void fetch(url, {
         headers: {
            'Accept-Language': 'fr',
            'User-Agent': 'soil-kingdom-mobile-app'
         }
      })
         .then(res => res.json())
         .then((data: any) => {
            if (Array.isArray(data) && data.length > 0) {
               const first = data[0];
               const lat = parseFloat(first.lat);
               const lon = parseFloat(first.lon);
               if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
                  setMapCenter({ latitude: lat, longitude: lon });
               }
            }
         })
         .catch(() => {
            // ignore network errors for now
         })
         .finally(() => setIsSearching(false));
   };

   const handleGeolocate = async () => {
      setIsLocating(true);
      try {
         const { status } = await Location.requestForegroundPermissionsAsync();
         if (status !== 'granted') {
            setMapCenter(DEFAULT_LOCATION);
            setIsLocating(false);
            return;
         }
         const getPosPromise = Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Highest
         });

         const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('timeout')), 8000)
         );

         const pos = (await Promise.race([
            getPosPromise,
            timeoutPromise
         ])) as Location.LocationObject;
         setMapCenter({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude
         });
      } catch (err) {
         setMapCenter(DEFAULT_LOCATION);
      } finally {
         setIsLocating(false);
      }
   };

   const handleSelectSensor = (id: string) => {
      setSelectedSensorId(id);
      const selected = sensors.find(sensor => sensor.id === id);
      if (selected) {
         setMapCenter(selected.position);
      }
   };

   return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
         <View style={styles.headerWrapper}>
            <Header
               title="Mon Royaume"
               subtitle="Carte interactive de votre jardin"
            />
         </View>

         <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
         >
            <View style={styles.searchForm}>
               <View style={styles.searchInputWrapper}>
                  <Search
                     size={18}
                     color={colors.textSecondary}
                     style={styles.searchIcon}
                  />
                  <TextInput
                     value={searchQuery}
                     onChangeText={setSearchQuery}
                     placeholder="Rechercher une adresse..."
                     placeholderTextColor={colors.textMuted}
                     style={[styles.searchInput, { color: colors.textPrimary }]}
                     editable={!isSearching}
                     returnKeyType="search"
                     onSubmitEditing={handleSearch}
                  />
               </View>

               <Pressable
                  onPress={handleSearch}
                  style={[
                     styles.searchSubmitButton,
                     { backgroundColor: colors.brand.primary },
                     isSearching && styles.disabledButton
                  ]}
                  disabled={isSearching}
               >
                  <Text style={styles.searchSubmitText}>
                     {isSearching ? '...' : 'OK'}
                  </Text>
               </Pressable>

               <Pressable
                  onPress={handleGeolocate}
                  style={[
                     styles.geolocateButton,
                     { borderColor: colors.border },
                     isLocating && styles.disabledButton
                  ]}
                  disabled={isLocating}
               >
                  <Locate size={20} color={colors.brand.primary} />
               </Pressable>
            </View>

            <KingdomMap
               sensors={sensors}
               center={mapCenter}
               selectedSensorId={selectedSensorId}
               onSelectSensor={handleSelectSensor}
            />

            <View style={styles.activeSensorsSection}>
               <Text
                  style={[styles.sectionTitle, { color: colors.textPrimary }]}
               >
                  Capteurs actifs
               </Text>

               {sensors.length === 0 ? (
                  <View
                     style={[
                        styles.emptyCard,
                        {
                           backgroundColor: colors.background,
                           borderColor: colors.border
                        }
                     ]}
                  >
                     <Text
                        style={[
                           styles.emptyText,
                           { color: colors.textSecondary }
                        ]}
                     >
                        Aucun capteur connecté
                     </Text>
                  </View>
               ) : (
                  <View style={styles.sensorsList}>
                     {sensors.map(sensor => (
                        <View key={sensor.id} style={styles.sensorGridItem}>
                           <ActiveSensorTile
                              sensor={{
                                 ...sensor,
                                 plantType: sensor.plantType || 'Plante',
                                 humidity: sensor.humidity ?? 0,
                                 ph: sensor.ph ?? 0
                              }}
                              onPress={() => handleSelectSensor(sensor.id)}
                           />
                        </View>
                     ))}
                  </View>
               )}
            </View>
         </ScrollView>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1,
      padding: 0
   },
   scrollContent: {
      paddingBottom: 24
   },
   headerWrapper: {
      width: '100%'
   },
   searchForm: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 16,
      paddingTop: 14
   },
   statsGrid: {
      flexDirection: 'row',
      gap: 10,
      paddingHorizontal: 16,
      paddingTop: 12
   },
   statsItem: {
      flex: 1
   },
   searchInputWrapper: {
      flex: 1,
      position: 'relative',
      justifyContent: 'center'
   },
   searchIcon: {
      position: 'absolute',
      left: 12,
      zIndex: 1
   },
   searchInput: {
      height: 48,
      paddingLeft: 40,
      paddingRight: 12,
      backgroundColor: '#ffffff',
      borderWidth: 1,
      borderColor: '#d6d3d1',
      borderRadius: 12,
      fontSize: 15
   },
   searchSubmitButton: {
      height: 48,
      paddingHorizontal: 20,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
      elevation: 4
   },
   searchSubmitText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700'
   },
   geolocateButton: {
      height: 48,
      width: 48,
      borderRadius: 12,
      borderWidth: 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#ffffff'
   },
   disabledButton: {
      opacity: 0.7
   },
   selectionHint: {
      paddingHorizontal: 20,
      paddingTop: 12,
      fontSize: 13,
      fontWeight: '500'
   },
   activeSensorsSection: {
      paddingHorizontal: 16,
      paddingTop: 20,
      paddingBottom: 12
   },
   sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 12
   },
   emptyCard: {
      paddingVertical: 32,
      paddingHorizontal: 16,
      borderRadius: 16,
      borderWidth: 2,
      borderStyle: 'dashed',
      alignItems: 'center',
      justifyContent: 'center'
   },
   emptyText: {
      fontSize: 14,
      fontWeight: '500',
      textAlign: 'center'
   },
   sensorsList: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: 12
   },
   sensorGridItem: {
      width: '48%'
   }
});
