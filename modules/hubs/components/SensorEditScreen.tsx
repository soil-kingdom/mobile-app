import {
   AlertCircle,
   Check,
   ChevronLeft,
   Loader2,
   MapPin,
   Sprout,
   Tag
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import {
   ActivityIndicator,
   Pressable,
   ScrollView,
   StyleSheet,
   Text,
   TextInput,
   View
} from 'react-native';

import { KingdomMap } from '@/modules/kingdom/components/Map';
import { MapSearchBar } from '@/modules/shared/MapSearchBar';
import { useThemeColors } from '@/theme';
import {
   getPlantations,
   linkPlantation,
   unlinkPlantation,
   updateNode,
   type PlantationDto
} from '../core/nodeApi';
import type { HubDetailSensor } from '../HubDetailScreen';

interface SensorEditScreenProps {
   sensor: HubDetailSensor;
   onBack: () => void;
   onSaved: (updated: HubDetailSensor) => void;
}

export function SensorEditScreen({
   sensor,
   onBack,
   onSaved
}: SensorEditScreenProps) {
   const colors = useThemeColors();

   const [sensorName, setSensorName] = useState(sensor.name);
   const [plantations, setPlantations] = useState<PlantationDto[]>([]);
   const [selectedPlantationId, setSelectedPlantationId] = useState<
      string | null
   >(sensor.plantationId ?? null);
   const [latitude, setLatitude] = useState(sensor.position.latitude);
   const [longitude, setLongitude] = useState(sensor.position.longitude);
   // Separate state for the map marker so typing in text inputs doesn't reload the map
   const [mapMarkerPos, setMapMarkerPos] = useState({
      latitude: sensor.position.latitude,
      longitude: sensor.position.longitude
   });
   const [submitting, setSubmitting] = useState(false);
   const [error, setError] = useState<string | null>(null);

   useEffect(() => {
      getPlantations()
         .then(setPlantations)
         .catch(() => {});
   }, []);

   const canSave = sensorName.trim().length > 0 && !submitting;

   const [mapCenter, setMapCenter] = useState({
      latitude: sensor.position.latitude || 48.8566,
      longitude: sensor.position.longitude || 2.3522
   });

   const mapSensors = useMemo(
      () => [
         {
            id: sensor.id,
            name: sensor.name,
            position: mapMarkerPos,
            plantType: sensor.plantType
         }
      ],
      [sensor.id, sensor.name, sensor.plantType, mapMarkerPos]
   );

   const handleMapPoint = (pos: { latitude: number; longitude: number }) => {
      setMapMarkerPos(pos);
      setLatitude(parseFloat(pos.latitude.toFixed(6)));
      setLongitude(parseFloat(pos.longitude.toFixed(6)));
   };

   const handleSave = async () => {
      if (!canSave) return;
      setSubmitting(true);
      setError(null);
      try {
         await updateNode(sensor.id, {
            name: sensorName.trim(),
            latitude,
            longitude
         });

         // Handle plantation change
         if (selectedPlantationId !== sensor.plantationId) {
            if (sensor.plantationId) {
               try {
                  await unlinkPlantation(sensor.id, sensor.plantationId);
               } catch {
                  /* ignore */
               }
            }
            if (selectedPlantationId) {
               await linkPlantation(sensor.id, selectedPlantationId);
            }
         }

         const newPlantation = plantations.find(
            p => p.uuid === selectedPlantationId
         );
         onSaved({
            ...sensor,
            name: sensorName.trim(),
            plantType: newPlantation?.name ?? '',
            plantationId: selectedPlantationId ?? undefined,
            position: { latitude, longitude }
         });
      } catch (e) {
         setError(e instanceof Error ? e.message : 'Echec de la mise à jour.');
         setSubmitting(false);
      }
   };

   return (
      <ScrollView
         contentContainerStyle={styles.scrollContent}
         showsVerticalScrollIndicator={false}
         keyboardShouldPersistTaps="handled"
      >
         {/* Header */}
         <View style={styles.header}>
            <Pressable
               onPress={onBack}
               disabled={submitting}
               style={styles.backButton}
            >
               <ChevronLeft size={18} color="white" />
               <Text style={styles.backText}>Retour</Text>
            </Pressable>
            <View style={styles.headerTitleRow}>
               <View style={styles.headerIcon}>
                  <Sprout size={24} color="white" />
               </View>
               <Text style={styles.headerTitle}>Modifier le capteur</Text>
            </View>
            <Text style={styles.headerSubtitle}>
               Modifiez les informations du capteur
            </Text>
         </View>

         <View
            style={[
               styles.card,
               {
                  backgroundColor: colors.background,
                  borderColor: colors.border
               }
            ]}
         >
            {/* Sensor name */}
            <View style={styles.field}>
               <View style={styles.labelRow}>
                  <Tag size={14} color="#10b981" />
                  <Text style={[styles.label, { color: colors.textPrimary }]}>
                     Nom du capteur *
                  </Text>
               </View>
               <TextInput
                  value={sensorName}
                  onChangeText={setSensorName}
                  placeholder="Ex: Capteur Tomates Sud"
                  placeholderTextColor={colors.textMuted}
                  editable={!submitting}
                  style={[
                     styles.input,
                     {
                        borderColor: colors.border,
                        color: colors.textPrimary,
                        backgroundColor: colors.background
                     }
                  ]}
               />
            </View>

            <View style={styles.divider} />

            {/* Plant type */}
            <View style={styles.field}>
               <View style={styles.labelRow}>
                  <Sprout size={14} color="#10b981" />
                  <Text style={[styles.label, { color: colors.textPrimary }]}>
                     Type de plantation
                  </Text>
               </View>
               {plantations.length === 0 ? (
                  <ActivityIndicator
                     size="small"
                     color="#10b981"
                     style={{ alignSelf: 'flex-start' }}
                  />
               ) : (
                  <View style={styles.chipsWrapper}>
                     {plantations.map(p => (
                        <Pressable
                           key={p.uuid}
                           onPress={() =>
                              setSelectedPlantationId(
                                 selectedPlantationId === p.uuid ? null : p.uuid
                              )
                           }
                           style={[
                              styles.chip,
                              selectedPlantationId === p.uuid &&
                                 styles.chipActive
                           ]}
                        >
                           <Text
                              style={[
                                 styles.chipText,
                                 { color: colors.textPrimary },
                                 selectedPlantationId === p.uuid &&
                                    styles.chipTextActive
                              ]}
                           >
                              {p.name}
                           </Text>
                        </Pressable>
                     ))}
                  </View>
               )}
            </View>

            <View style={styles.divider} />

            {/* Position */}
            <View style={styles.field}>
               <View style={styles.labelRow}>
                  <MapPin size={14} color="#10b981" />
                  <Text style={[styles.label, { color: colors.textPrimary }]}>
                     Position du capteur
                  </Text>
               </View>

               <Text style={[styles.mapHint, { color: '#1e40af' }]}>
                  Appuyez sur la carte pour repositionner le capteur
               </Text>
            </View>
         </View>

         {/* Search bar */}
         <MapSearchBar onSearch={setMapCenter} disabled={submitting} />

         {/* Leaflet map — outside the card to span full width */}
         <KingdomMap
            sensors={mapSensors}
            center={mapCenter}
            isAddMode
            onAddPoint={handleMapPoint}
            mapHeight={280}
            containerStyle={{ marginHorizontal: 16, marginTop: 0 }}
         />

         {/* Lat / Lng text inputs */}
         <View
            style={[
               styles.card,
               {
                  backgroundColor: colors.background,
                  borderColor: colors.border
               }
            ]}
         >
            <View style={styles.coordsRow}>
               <View style={styles.coordField}>
                  <Text
                     style={[styles.coordLabel, { color: colors.textMuted }]}
                  >
                     Latitude
                  </Text>
                  <TextInput
                     value={String(latitude.toFixed(6))}
                     onChangeText={v => setLatitude(parseFloat(v) || latitude)}
                     keyboardType="numeric"
                     editable={!submitting}
                     style={[
                        styles.input,
                        styles.monoInput,
                        {
                           borderColor: colors.border,
                           color: colors.textPrimary,
                           backgroundColor: colors.background
                        }
                     ]}
                  />
               </View>
               <View style={styles.coordField}>
                  <Text
                     style={[styles.coordLabel, { color: colors.textMuted }]}
                  >
                     Longitude
                  </Text>
                  <TextInput
                     value={String(longitude.toFixed(6))}
                     onChangeText={v =>
                        setLongitude(parseFloat(v) || longitude)
                     }
                     keyboardType="numeric"
                     editable={!submitting}
                     style={[
                        styles.input,
                        styles.monoInput,
                        {
                           borderColor: colors.border,
                           color: colors.textPrimary,
                           backgroundColor: colors.background
                        }
                     ]}
                  />
               </View>
            </View>
         </View>

         {/* Error */}
         {error && (
            <View
               style={[
                  styles.errorAlert,
                  { backgroundColor: colors.background, borderColor: '#ef4444' }
               ]}
            >
               <AlertCircle size={16} color="#dc2626" />
               <Text style={[styles.errorText, { color: '#991b1b' }]}>
                  {error}
               </Text>
            </View>
         )}

         {/* Buttons */}
         <View style={styles.buttonGroup}>
            <Pressable
               onPress={onBack}
               disabled={submitting}
               style={[
                  styles.button,
                  styles.cancelButton,
                  { borderColor: colors.border, opacity: submitting ? 0.5 : 1 }
               ]}
            >
               <Text style={[styles.buttonText, { color: colors.textPrimary }]}>
                  Annuler
               </Text>
            </Pressable>
            <Pressable
               onPress={handleSave}
               disabled={!canSave}
               style={[
                  styles.button,
                  styles.saveButton,
                  !canSave && styles.saveButtonDisabled
               ]}
            >
               {submitting ? (
                  <Loader2 size={16} color="white" />
               ) : (
                  <Check size={16} color="white" />
               )}
               <Text style={styles.saveButtonText}>
                  {submitting ? 'Enregistrement...' : 'Enregistrer'}
               </Text>
            </Pressable>
         </View>
      </ScrollView>
   );
}

const styles = StyleSheet.create({
   scrollContent: { gap: 16, paddingBottom: 32 },

   // Header
   header: {
      backgroundColor: '#059669',
      paddingTop: 52,
      paddingHorizontal: 20,
      paddingBottom: 24,
      overflow: 'hidden'
   },
   backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginBottom: 20,
      alignSelf: 'flex-start',
      zIndex: 1
   },
   backText: { color: 'white', fontSize: 15 },
   headerTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 6,
      zIndex: 1
   },
   headerIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: 'rgba(255,255,255,0.2)',
      alignItems: 'center',
      justifyContent: 'center'
   },
   headerTitle: { fontSize: 20, fontWeight: '700', color: 'white' },
   headerSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 14, zIndex: 1 },

   // Card
   card: {
      borderRadius: 16,
      borderWidth: 1,
      padding: 16,
      marginHorizontal: 16,
      gap: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.07,
      shadowRadius: 8,
      elevation: 2
   },
   field: { gap: 8 },
   labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
   label: { fontSize: 14, fontWeight: '600' },
   input: {
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 14
   },
   divider: { height: 1, backgroundColor: '#e5e7eb' },

   // Plant type chips
   chipsWrapper: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
   chip: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: '#d1fae5',
      backgroundColor: '#f0fdf4'
   },
   chipActive: { backgroundColor: '#059669', borderColor: '#059669' },
   chipText: { fontSize: 13 },
   chipTextActive: { color: 'white', fontWeight: '600' },

   // Map hint
   mapHint: { fontSize: 13 },

   // Lat/Lng
   coordsRow: { flexDirection: 'row', gap: 12 },
   coordField: { flex: 1, gap: 4 },
   coordLabel: { fontSize: 12, fontWeight: '500' },
   monoInput: { fontVariant: ['tabular-nums'] },

   // Error
   errorAlert: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      borderRadius: 12,
      borderWidth: 1,
      paddingVertical: 12,
      paddingHorizontal: 12,
      marginHorizontal: 16
   },
   errorText: { flex: 1, fontSize: 13, lineHeight: 18 },

   // Buttons
   buttonGroup: { flexDirection: 'row', gap: 12, paddingHorizontal: 16 },
   button: {
      flex: 1,
      paddingVertical: 13,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 8
   },
   cancelButton: { borderWidth: 1 },
   saveButton: { backgroundColor: '#059669' },
   saveButtonDisabled: { opacity: 0.5 },
   buttonText: { fontSize: 14, fontWeight: '600' },
   saveButtonText: { color: 'white', fontSize: 14, fontWeight: '600' }
});
