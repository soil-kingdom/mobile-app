import {
   AlertCircle,
   Check,
   ChevronLeft,
   Loader2,
   Map,
   MapPin,
   Navigation,
   Sprout,
   Tag
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
   ActivityIndicator,
   GestureResponderEvent,
   Pressable,
   ScrollView,
   StyleSheet,
   Text,
   TextInput,
   View
} from 'react-native';

import { useThemeColors } from '@/theme';
import {
   getPlantations,
   linkPlantation,
   unlinkPlantation,
   updateNode,
   type PlantationDto
} from '../core/nodeApi';
import type { HubDetailSensor } from '../HubDetailScreen';

// lat/lng range visible in the interactive map (~100m)
const MAP_LAT_RANGE = 0.001;
const MAP_LNG_RANGE = 0.001;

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
   const [submitting, setSubmitting] = useState(false);
   const [error, setError] = useState<string | null>(null);

   useEffect(() => {
      getPlantations()
         .then(setPlantations)
         .catch(() => {});
   }, []);

   // map area dimensions measured on layout
   const [mapSize, setMapSize] = useState({ width: 1, height: 1 });

   const canSave = sensorName.trim().length > 0 && !submitting;

   // Convert touch coordinates inside the map view to lat/lng
   const handleMapPress = (e: GestureResponderEvent) => {
      const { locationX, locationY } = e.nativeEvent;
      const baseLat = sensor.position.latitude || 48.8566;
      const baseLng = sensor.position.longitude || 2.3522;
      const newLat =
         baseLat + (0.5 - locationY / mapSize.height) * MAP_LAT_RANGE;
      const newLng =
         baseLng + (locationX / mapSize.width - 0.5) * MAP_LNG_RANGE;
      setLatitude(parseFloat(newLat.toFixed(6)));
      setLongitude(parseFloat(newLng.toFixed(6)));
   };

   // Marker position as % inside the map (clamped 0–100)
   const markerLeft = Math.min(
      100,
      Math.max(
         0,
         50 +
            ((longitude - (sensor.position.longitude || 2.3522)) /
               MAP_LNG_RANGE) *
               100
      )
   );
   const markerTop = Math.min(
      100,
      Math.max(
         0,
         50 -
            ((latitude - (sensor.position.latitude || 48.8566)) /
               MAP_LAT_RANGE) *
               100
      )
   );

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
            <View style={styles.headerBubble1} />
            <View style={styles.headerBubble2} />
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
                     Position du capteur *
                  </Text>
               </View>

               <View
                  style={[
                     styles.mapHint,
                     {
                        borderColor: '#3b82f6',
                        backgroundColor: colors.background
                     }
                  ]}
               >
                  <Text style={styles.mapHintText}>
                     Appuyez sur la zone ci-dessous pour placer le capteur
                  </Text>
               </View>

               {/* Interactive map */}
               <Pressable
                  onPress={handleMapPress}
                  onLayout={e =>
                     setMapSize({
                        width: e.nativeEvent.layout.width,
                        height: e.nativeEvent.layout.height
                     })
                  }
                  style={styles.mapArea}
               >
                  {/* Grid lines */}
                  {[...Array(10)].map((_, i) => (
                     <View
                        key={`h${i}`}
                        style={[styles.gridLineH, { top: `${i * 10}%` as any }]}
                     />
                  ))}
                  {[...Array(10)].map((_, i) => (
                     <View
                        key={`v${i}`}
                        style={[
                           styles.gridLineV,
                           { left: `${i * 10}%` as any }
                        ]}
                     />
                  ))}

                  {/* Center icon */}
                  <View style={styles.mapCenterIcon} pointerEvents="none">
                     <Map size={48} color="#10b98130" />
                  </View>

                  {/* Compass */}
                  <View style={styles.compassBadge} pointerEvents="none">
                     <Navigation size={18} color="#10b981" />
                  </View>

                  {/* Marker */}
                  <View
                     style={[
                        styles.marker,
                        {
                           left: `${markerLeft}%` as any,
                           top: `${markerTop}%` as any
                        }
                     ]}
                     pointerEvents="none"
                  >
                     <View style={styles.markerDot}>
                        <MapPin size={14} color="white" />
                     </View>
                     <Text style={styles.markerLabel}>Capteur</Text>
                  </View>
               </Pressable>

               {/* Lat / Lng inputs */}
               <View style={styles.coordsRow}>
                  <View style={styles.coordField}>
                     <Text
                        style={[styles.coordLabel, { color: colors.textMuted }]}
                     >
                        Latitude
                     </Text>
                     <TextInput
                        value={String(latitude.toFixed(6))}
                        onChangeText={v =>
                           setLatitude(parseFloat(v) || latitude)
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
   headerBubble1: {
      position: 'absolute',
      top: -60,
      right: -60,
      width: 180,
      height: 180,
      borderRadius: 90,
      backgroundColor: 'rgba(255,255,255,0.1)'
   },
   headerBubble2: {
      position: 'absolute',
      bottom: -30,
      left: -30,
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: 'rgba(20,184,166,0.15)'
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
      // glassmorphism-like shadow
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
   mapHint: {
      borderWidth: 1,
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 12,
      marginBottom: 4
   },
   mapHintText: { fontSize: 13, color: '#1e40af' },

   // Interactive map
   mapArea: {
      height: 260,
      borderRadius: 12,
      overflow: 'hidden',
      borderWidth: 2,
      borderColor: '#6ee7b7',
      backgroundColor: '#ecfdf5',
      marginBottom: 12
   },
   gridLineH: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 1,
      backgroundColor: '#10b98120'
   },
   gridLineV: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 1,
      backgroundColor: '#10b98120'
   },
   mapCenterIcon: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      marginTop: -24,
      marginLeft: -24
   },
   compassBadge: {
      position: 'absolute',
      top: 10,
      right: 10,
      backgroundColor: 'rgba(255,255,255,0.9)',
      borderRadius: 8,
      padding: 6
   },
   marker: {
      position: 'absolute',
      alignItems: 'center',
      marginLeft: -16,
      marginTop: -42
   },
   markerDot: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: '#059669',
      borderWidth: 3,
      borderColor: 'white',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 3,
      elevation: 4
   },
   markerLabel: {
      marginTop: 2,
      backgroundColor: 'white',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 6,
      fontSize: 10,
      fontWeight: '600',
      color: '#374151',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.15,
      shadowRadius: 2,
      elevation: 2
   },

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
