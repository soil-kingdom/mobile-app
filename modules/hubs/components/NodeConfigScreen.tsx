import {
   AlertCircle,
   Check,
   ChevronLeft,
   Loader2,
   Locate,
   MapPin,
   Sprout,
   Tag
} from 'lucide-react-native';
import * as Location from 'expo-location';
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
   registerNode,
   type PlantationDto
} from '../core/nodeApi';
import type { HubDetailSensor } from '../HubDetailScreen';

interface NodeConfigScreenProps {
   hubId: string;
   boardId: string;
   deviceName: string;
   onBack: () => void;
   onSave: (node: HubDetailSensor, pubKey: string) => Promise<void>;
}

const DEFAULT_CENTER = { latitude: 48.8566, longitude: 2.3522 };

export function NodeConfigScreen({
   hubId,
   boardId,
   deviceName,
   onBack,
   onSave
}: NodeConfigScreenProps) {
   const colors = useThemeColors();
   const [nodeName, setNodeName] = useState('');
   const [plantations, setPlantations] = useState<PlantationDto[]>([]);
   const [selectedPlantationId, setSelectedPlantationId] = useState<
      string | null
   >(null);
   const [latitude, setLatitude] = useState('');
   const [longitude, setLongitude] = useState('');
   // Separate state for the map marker so typing in text inputs doesn't reload the map
   const [mapMarkerPos, setMapMarkerPos] = useState<{
      latitude: number;
      longitude: number;
   } | null>(null);
   const [mapCenter, setMapCenter] = useState(DEFAULT_CENTER);
   const [submitting, setSubmitting] = useState(false);
   const [submitError, setSubmitError] = useState<string | null>(null);
   const [locating, setLocating] = useState(false);

   const handleUseLocation = async () => {
      setLocating(true);
      try {
         const { status } = await Location.requestForegroundPermissionsAsync();
         if (status !== 'granted') return;
         const pos = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Highest
         });
         setLatitude(String(pos.coords.latitude.toFixed(6)));
         setLongitude(String(pos.coords.longitude.toFixed(6)));
      } finally {
         setLocating(false);
      }
   };

   useEffect(() => {
      getPlantations()
         .then(setPlantations)
         .catch(() => {});
   }, []);

   const canSubmit = !!nodeName.trim() && !submitting;

   const mapSensors = useMemo(
      () =>
         mapMarkerPos
            ? [{ id: 'new', name: 'Capteur', position: mapMarkerPos }]
            : [],
      [mapMarkerPos]
   );

   const handleMapPoint = (pos: { latitude: number; longitude: number }) => {
      setMapMarkerPos(pos);
      setLatitude(pos.latitude.toFixed(6));
      setLongitude(pos.longitude.toFixed(6));
   };

   const handleSave = async () => {
      if (!canSubmit) return;
      setSubmitting(true);
      setSubmitError(null);
      try {
         const pubKey = await registerNode(boardId, nodeName.trim(), hubId);

         const lat = parseFloat(latitude);
         const lng = parseFloat(longitude);
         const hasCoords =
            !isNaN(lat) && !isNaN(lng) && (lat !== 0 || lng !== 0);

         // Persist optional fields (coordinates) — non-blocking
         if (hasCoords) {
            try {
               const { updateNode } = await import('../core/nodeApi');
               await updateNode(boardId, { latitude: lat, longitude: lng });
            } catch {
               /* can be edited later */
            }
         }

         // Link plantation if selected — non-blocking
         if (selectedPlantationId) {
            try {
               await linkPlantation(boardId, selectedPlantationId);
            } catch {
               /* can be edited later */
            }
         }

         const selectedPlantation = plantations.find(
            p => p.uuid === selectedPlantationId
         );
         const node: HubDetailSensor = {
            id: boardId,
            hubId,
            name: nodeName.trim(),
            plantType: selectedPlantation?.name ?? '',
            plantationId: selectedPlantationId ?? undefined,
            position: {
               latitude: hasCoords ? lat : 0,
               longitude: hasCoords ? lng : 0
            },
            humidity: 0,
            ph: 7.0,
            npk: { n: 0, p: 0, k: 0 }
         };
         await onSave(node, pubKey);
      } catch (e) {
         const message =
            e instanceof Error
               ? e.message
               : "Echec de l'enregistrement du node.";
         setSubmitError(message);
         setSubmitting(false);
      }
   };

   return (
      <ScrollView
         contentContainerStyle={styles.scrollContent}
         showsVerticalScrollIndicator={false}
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
               <Text style={styles.headerTitle}>Configurer le capteur</Text>
            </View>
            <Text style={styles.headerSubtitle}>
               Configurez votre nouveau capteur
            </Text>
         </View>

         {/* UUID info */}
         <View
            style={[
               styles.infoAlert,
               { backgroundColor: colors.background, borderColor: '#10b981' }
            ]}
         >
            <Check size={16} color="#10b981" />
            <View style={{ flex: 1 }}>
               <Text style={[styles.infoAlertTitle, { color: '#047857' }]}>
                  Capteur identifié. Renseigner les informations concernant
                  votre capteur.
               </Text>
            </View>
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
            {/* Nom du capteur - OBLIGATOIRE */}
            <View style={styles.field}>
               <View style={styles.labelRow}>
                  <Tag size={14} color="#10b981" />
                  <Text style={[styles.label, { color: colors.textPrimary }]}>
                     Nom du capteur *
                  </Text>
               </View>
               <TextInput
                  value={nodeName}
                  onChangeText={setNodeName}
                  placeholder="Ex: Capteur Tomates Marseille"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="words"
                  autoCorrect={false}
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

            {/* Type de plantation - facultatif */}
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
                  <View style={styles.selectWrapper}>
                     {plantations.map(p => (
                        <Pressable
                           key={p.uuid}
                           onPress={() =>
                              setSelectedPlantationId(
                                 selectedPlantationId === p.uuid ? null : p.uuid
                              )
                           }
                           style={[
                              styles.selectOption,
                              selectedPlantationId === p.uuid &&
                                 styles.selectOptionActive
                           ]}
                        >
                           <Text
                              style={[
                                 styles.selectOptionText,
                                 { color: colors.textPrimary },
                                 selectedPlantationId === p.uuid &&
                                    styles.selectOptionTextActive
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

            {/* Position - facultatif */}
            <View style={styles.field}>
               <View style={styles.labelRow}>
                  <MapPin size={14} color="#10b981" />
                  <Text style={[styles.label, { color: colors.textPrimary }]}>
                     Position du capteur
                  </Text>
               </View>
               <Text style={[styles.mapHint, { color: colors.textSecondary }]}>
                  Appuyez sur la carte pour placer le capteur (optionnel)
               </Text>
               <Pressable
                  onPress={handleUseLocation}
                  disabled={locating || submitting}
                  style={[
                     styles.locateButton,
                     (locating || submitting) && { opacity: 0.5 }
                  ]}
               >
                  {locating ? (
                     <Loader2 size={14} color="#059669" />
                  ) : (
                     <Locate size={14} color="#059669" />
                  )}
                  <Text style={styles.locateButtonText}>
                     {locating ? 'Localisation...' : 'Ma position actuelle'}
                  </Text>
               </Pressable>
            </View>
         </View>

         {/* Search bar */}
         <MapSearchBar onSearch={setMapCenter} disabled={submitting} />

         {/* Leaflet map */}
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
                     value={latitude}
                     onChangeText={setLatitude}
                     placeholder="48.856600"
                     placeholderTextColor={colors.textMuted}
                     keyboardType="numeric"
                     editable={!submitting}
                     style={[
                        styles.input,
                        styles.coordInput,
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
                     value={longitude}
                     onChangeText={setLongitude}
                     placeholder="2.352200"
                     placeholderTextColor={colors.textMuted}
                     keyboardType="numeric"
                     editable={!submitting}
                     style={[
                        styles.input,
                        styles.coordInput,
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

         {/* Errors */}
         {submitError && (
            <View
               style={[
                  styles.errorAlert,
                  { backgroundColor: colors.background, borderColor: '#ef4444' }
               ]}
            >
               <AlertCircle size={16} color="#dc2626" />
               <Text style={[styles.errorText, { color: '#991b1b' }]}>
                  {submitError}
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
               disabled={!canSubmit}
               style={[
                  styles.button,
                  styles.confirmButton,
                  !canSubmit && styles.confirmButtonDisabled
               ]}
            >
               {submitting ? (
                  <Loader2 size={16} color="white" />
               ) : (
                  <Check size={16} color="white" />
               )}
               <Text style={styles.confirmButtonText}>
                  {submitting ? 'Enregistrement...' : 'Ajouter le capteur'}
               </Text>
            </Pressable>
         </View>
      </ScrollView>
   );
}

const styles = StyleSheet.create({
   scrollContent: {
      gap: 16,
      paddingBottom: 32
   },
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
      alignSelf: 'flex-start'
   },
   backText: { color: 'white', fontSize: 15 },
   headerTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 6
   },
   headerIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: 'rgba(255,255,255,0.2)',
      alignItems: 'center',
      justifyContent: 'center'
   },
   headerTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: 'white'
   },
   headerSubtitle: {
      color: 'rgba(255,255,255,0.8)',
      fontSize: 14
   },
   infoAlert: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      borderRadius: 12,
      borderWidth: 1,
      paddingVertical: 12,
      paddingHorizontal: 12,
      marginHorizontal: 16
   },
   infoAlertTitle: {
      fontSize: 13,
      fontWeight: '600'
   },
   card: {
      borderRadius: 16,
      borderWidth: 1,
      paddingVertical: 16,
      paddingHorizontal: 16,
      marginHorizontal: 16,
      gap: 16
   },
   field: { gap: 8 },
   labelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6
   },
   label: {
      fontSize: 14,
      fontWeight: '600'
   },
   input: {
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 14
   },
   divider: {
      height: 1,
      backgroundColor: '#e5e7eb'
   },
   selectWrapper: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8
   },
   selectOption: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: '#d1fae5',
      backgroundColor: '#f0fdf4'
   },
   selectOptionActive: {
      backgroundColor: '#059669',
      borderColor: '#059669'
   },
   selectOptionText: {
      fontSize: 13
   },
   selectOptionTextActive: {
      color: 'white',
      fontWeight: '600'
   },
   mapHint: { fontSize: 13 },
   locateButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      alignSelf: 'flex-start',
      paddingVertical: 7,
      paddingHorizontal: 12,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#6ee7b7',
      backgroundColor: '#f0fdf4'
   },
   locateButtonText: {
      fontSize: 13,
      fontWeight: '600',
      color: '#059669'
   },
   coordsRow: {
      flexDirection: 'row',
      gap: 12
   },
   coordField: { flex: 1, gap: 4 },
   coordLabel: {
      fontSize: 12,
      fontWeight: '500'
   },
   coordInput: {
      fontVariant: ['tabular-nums']
   },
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
   errorText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 18
   },
   buttonGroup: {
      flexDirection: 'row',
      gap: 12,
      paddingHorizontal: 16
   },
   button: {
      flex: 1,
      paddingVertical: 13,
      paddingHorizontal: 16,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 8
   },
   cancelButton: { borderWidth: 1 },
   confirmButton: { backgroundColor: '#059669' },
   confirmButtonDisabled: { opacity: 0.6 },
   buttonText: { fontSize: 14, fontWeight: '600' },
   confirmButtonText: { color: 'white', fontSize: 14, fontWeight: '600' }
});
