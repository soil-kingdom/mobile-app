import { useState } from 'react';
import { useThemeColors } from '@/theme';
import DateTimePicker, {
   type DateTimePickerEvent
} from '@react-native-community/datetimepicker';
import {
   View,
   Text,
   StyleSheet,
   Pressable,
   ScrollView,
   Platform,
   Modal
} from 'react-native';
import type { HistoryMetric } from '../historyTypes';
import { parseIsoDate, toIsoDateString } from '../historyFormat';

interface HistoryFiltersProps {
   sensors: { id: string; name: string }[];
   selectedSensorId: string;
   onSensorChange: (id: string) => void;
   period: string;
   onPeriodChange: (value: string) => void;
   metric: HistoryMetric;
   onMetricChange: (value: HistoryMetric) => void;
   showCustomDates: boolean;
   startDate: string;
   onStartDateChange: (date: string) => void;
   endDate: string;
   onEndDateChange: (date: string) => void;
}

type DateField = 'start' | 'end';

export function HistoryFilters({
   sensors,
   selectedSensorId,
   onSensorChange,
   period,
   onPeriodChange,
   metric,
   onMetricChange,
   showCustomDates,
   startDate,
   onStartDateChange,
   endDate,
   onEndDateChange
}: HistoryFiltersProps) {
   const colors = useThemeColors();
   const [pickerField, setPickerField] = useState<DateField | null>(null);
   const [iosDraft, setIosDraft] = useState(new Date());

   const periodOptions = [
      { label: '7 j', value: '7' },
      { label: '30 j', value: '30' },
      { label: '3 mois', value: '90' },
      { label: '6 mois', value: '180' },
      { label: 'Perso.', value: 'custom' }
   ];

   const metricOptions: { label: string; value: HistoryMetric }[] = [
      { label: 'Humidité', value: 'humidity' },
      { label: 'pH', value: 'ph' },
      { label: 'NPK', value: 'npk' }
   ];

   const openPicker = (field: DateField) => {
      const iso = field === 'start' ? startDate : endDate;
      const initial = parseIsoDate(iso) ?? new Date();
      setIosDraft(initial);
      setPickerField(field);
   };

   const applyDate = (field: DateField, date: Date) => {
      const iso = toIsoDateString(date);
      if (field === 'start') onStartDateChange(iso);
      else onEndDateChange(iso);
   };

   const onPickerChange = (event: DateTimePickerEvent, date?: Date) => {
      if (event.type === 'dismissed') {
         setPickerField(null);
         return;
      }
      if (!date || !pickerField) return;

      if (Platform.OS === 'android') {
         applyDate(pickerField, date);
         setPickerField(null);
      } else {
         setIosDraft(date);
      }
   };

   const formatDisplayDate = (iso: string) => {
      const d = parseIsoDate(iso);
      if (!d) return 'Choisir';
      return d.toLocaleDateString('fr-FR', {
         day: 'numeric',
         month: 'short',
         year: 'numeric'
      });
   };

   const pillStyle = (active: boolean) => [
      styles.pill,
      {
         borderColor: colors.border,
         backgroundColor: active ? colors.brand.primary : colors.surface
      }
   ];

   const pillTextStyle = (active: boolean) => [
      styles.pillText,
      { color: active ? '#ffffff' : colors.textPrimary }
   ];

   return (
      <View
         style={[
            styles.container,
            {
               backgroundColor: colors.background,
               borderColor: colors.border
            }
         ]}
      >
         <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>
               Capteur
            </Text>
            <ScrollView
               horizontal
               showsHorizontalScrollIndicator={false}
               contentContainerStyle={styles.pillRow}
            >
               {sensors.map(option => (
                  <Pressable
                     key={option.id}
                     onPress={() => onSensorChange(option.id)}
                     style={pillStyle(selectedSensorId === option.id)}
                  >
                     <Text
                        style={pillTextStyle(selectedSensorId === option.id)}
                     >
                        {option.name}
                     </Text>
                  </Pressable>
               ))}
            </ScrollView>
         </View>

         <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>
               Période
            </Text>
            <ScrollView
               horizontal
               showsHorizontalScrollIndicator={false}
               contentContainerStyle={styles.pillRow}
            >
               {periodOptions.map(option => (
                  <Pressable
                     key={option.value}
                     onPress={() => onPeriodChange(option.value)}
                     style={pillStyle(period === option.value)}
                  >
                     <Text style={pillTextStyle(period === option.value)}>
                        {option.label}
                     </Text>
                  </Pressable>
               ))}
            </ScrollView>
         </View>

         {showCustomDates ? (
            <View style={styles.dateRangeContainer}>
               <Pressable
                  style={[
                     styles.dateButton,
                     {
                        borderColor: colors.border,
                        backgroundColor: colors.surface
                     }
                  ]}
                  onPress={() => openPicker('start')}
               >
                  <Text style={[styles.dateLabel, { color: colors.textMuted }]}>
                     Du
                  </Text>
                  <Text
                     style={[styles.dateValue, { color: colors.textPrimary }]}
                  >
                     {formatDisplayDate(startDate)}
                  </Text>
               </Pressable>

               <Pressable
                  style={[
                     styles.dateButton,
                     {
                        borderColor: colors.border,
                        backgroundColor: colors.surface
                     }
                  ]}
                  onPress={() => openPicker('end')}
               >
                  <Text style={[styles.dateLabel, { color: colors.textMuted }]}>
                     Au
                  </Text>
                  <Text
                     style={[styles.dateValue, { color: colors.textPrimary }]}
                  >
                     {formatDisplayDate(endDate)}
                  </Text>
               </Pressable>
            </View>
         ) : null}

         <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>
               Métrique
            </Text>
            <ScrollView
               horizontal
               showsHorizontalScrollIndicator={false}
               contentContainerStyle={styles.pillRow}
            >
               {metricOptions.map(option => (
                  <Pressable
                     key={option.value}
                     onPress={() => onMetricChange(option.value)}
                     style={pillStyle(metric === option.value)}
                  >
                     <Text style={pillTextStyle(metric === option.value)}>
                        {option.label}
                     </Text>
                  </Pressable>
               ))}
            </ScrollView>
         </View>

         {pickerField && Platform.OS === 'android' ? (
            <DateTimePicker
               value={iosDraft}
               mode="date"
               display="default"
               maximumDate={new Date()}
               onChange={onPickerChange}
            />
         ) : null}

         {pickerField && Platform.OS === 'ios' ? (
            <Modal transparent animationType="slide">
               <View style={styles.modalBackdrop}>
                  <View
                     style={[
                        styles.modalSheet,
                        { backgroundColor: colors.background }
                     ]}
                  >
                     <View style={styles.modalActions}>
                        <Pressable onPress={() => setPickerField(null)}>
                           <Text style={{ color: colors.textMuted }}>
                              Annuler
                           </Text>
                        </Pressable>
                        <Pressable
                           onPress={() => {
                              if (pickerField) applyDate(pickerField, iosDraft);
                              setPickerField(null);
                           }}
                        >
                           <Text
                              style={{
                                 color: colors.brand.primaryDark,
                                 fontWeight: '700'
                              }}
                           >
                              OK
                           </Text>
                        </Pressable>
                     </View>
                     <DateTimePicker
                        value={iosDraft}
                        mode="date"
                        display="spinner"
                        maximumDate={new Date()}
                        onChange={onPickerChange}
                     />
                  </View>
               </View>
            </Modal>
         ) : null}
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      borderRadius: 12,
      borderWidth: 1,
      paddingVertical: 14,
      paddingHorizontal: 12,
      gap: 14
   },
   section: {
      gap: 8
   },
   label: {
      fontSize: 12,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.5
   },
   pillRow: {
      gap: 8,
      paddingRight: 4
   },
   pill: {
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 20,
      borderWidth: 1
   },
   pillText: {
      fontSize: 13,
      fontWeight: '600'
   },
   dateRangeContainer: {
      flexDirection: 'row',
      gap: 10
   },
   dateButton: {
      flex: 1,
      borderWidth: 1,
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 12,
      gap: 4
   },
   dateLabel: {
      fontSize: 11,
      fontWeight: '500',
      textTransform: 'uppercase'
   },
   dateValue: {
      fontSize: 13,
      fontWeight: '600'
   },
   modalBackdrop: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: 'rgba(0,0,0,0.35)'
   },
   modalSheet: {
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      paddingBottom: 24
   },
   modalActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 12
   }
});
