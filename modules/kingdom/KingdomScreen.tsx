import { useState } from 'react';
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
import { StatsTile } from './components/StatsTile';
import { ActiveSensorTile } from '../dashboard/components/ActiveSensorTile';

import KingdomMap, { type KingdomSensor } from './components/Map';

const INITIAL_SENSORS: KingdomSensor[] = [
   {
      id: 's1',
      name: 'Tomate',
      plantType: 'Solanacée',
      position: { latitude: 48.8569, longitude: 2.3524 },
      humidity: 64,
      ph: 6.4
   },
   {
      id: 's2',
      name: 'Basilic',
      plantType: 'Herbacée',
      position: { latitude: 48.8564, longitude: 2.3519 },
      humidity: 58,
      ph: 6.8
   }
];

export default function KingdomScreen() {
   const colors = useThemeColors();
   const [searchQuery, setSearchQuery] = useState('');
   const [isSearching, setIsSearching] = useState(false);
   const [sensors, setSensors] = useState<KingdomSensor[]>(INITIAL_SENSORS);
   const [selectedSensorId, setSelectedSensorId] = useState<string | null>(
      null
   );

   const averageHumidity =
      sensors.length > 0
         ? Math.round(
              sensors.reduce((sum, sensor) => sum + (sensor.humidity ?? 0), 0) /
                 sensors.length
           )
         : 0;

   const averagePh =
      sensors.length > 0
         ? (
              sensors.reduce((sum, sensor) => sum + (sensor.ph ?? 0), 0) /
              sensors.length
           ).toFixed(1)
         : '0';

   const handleSearch = () => {
      setIsSearching(true);
      // Placeholder search simulation until API/geocoder integration.
      setTimeout(() => setIsSearching(false), 600);
   };

   const handleGeolocate = () => {};

   const handleSelectSensor = (id: string) => {
      setSelectedSensorId(id);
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
                     { borderColor: colors.border }
                  ]}
               >
                  <Locate size={20} color={colors.brand.primary} />
               </Pressable>
            </View>

            <KingdomMap sensors={sensors} onSelectSensor={handleSelectSensor} />

            {selectedSensorId ? (
               <Text
                  style={[
                     styles.selectionHint,
                     { color: colors.textSecondary }
                  ]}
               >
                  Capteur sélectionné: {selectedSensorId}
               </Text>
            ) : null}

            <View style={styles.statsGrid}>
               <View style={styles.statsItem}>
                  <StatsTile
                     value={sensors.length}
                     title="Capteurs"
                     color="#059669"
                  />
               </View>
               <View style={styles.statsItem}>
                  <StatsTile
                     value={`${averageHumidity}%`}
                     title="Humidite moy."
                     color="#2563eb"
                  />
               </View>
               <View style={styles.statsItem}>
                  <StatsTile
                     value={averagePh}
                     title="pH moyen"
                     color="#0f766e"
                  />
               </View>
            </View>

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
                              sensorName={sensor.name}
                              plantName={sensor.plantType || 'Plante'}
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
