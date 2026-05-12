import { useThemeColors } from "@/theme";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { ChevronDown } from "lucide-react-native";

interface HistoryFiltersProps {
  sensors: Array<{ id: string; name: string }>;
  selectedSensorId: string;
  onSensorChange: (id: string) => void;
  period: string;
  onPeriodChange: (value: string) => void;
  metric: 'humidity' | 'ph' | 'npk';
  onMetricChange: (value: 'humidity' | 'ph' | 'npk') => void;
  showCustomDates: boolean;
  startDate: string;
  onStartDateChange: (date: string) => void;
  endDate: string;
  onEndDateChange: (date: string) => void;
}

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
  onEndDateChange,
}: HistoryFiltersProps) {
  const colors = useThemeColors();

  const periodOptions = [
    { label: '7 jours', value: '7' },
    { label: '30 jours', value: '30' },
    { label: '3 mois', value: '90' },
    { label: '6 mois', value: '180' },
    { label: 'Personnalisé', value: 'custom' },
  ];

  const metricOptions = [
    { label: 'Humidité', value: 'humidity' },
    { label: 'pH', value: 'ph' },
    { label: 'NPK', value: 'npk' },
  ];

  const sensorOptions = sensors.map(s => ({ label: s.name, value: s.id }));

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, borderColor: colors.border }
      ]}
    >
      {/* Sensor Selection */}
      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>
          Capteur
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.optionsContainer}
        >
          {sensorOptions.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => onSensorChange(option.value)}
              style={[
                styles.optionButton,
                selectedSensorId === option.value && {
                  backgroundColor: '#10b981',
                }
              ]}
            >
              <Text
                style={[
                  styles.optionText,
                  {
                    color: selectedSensorId === option.value ? 'white' : colors.textPrimary
                  }
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Period and Metric */}
      <View style={styles.gridContainer}>
        {/* Period */}
        <View style={styles.filterColumn}>
          <Text style={[styles.label, { color: colors.textPrimary }]}>
            Période
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.optionsContainer}
          >
            {periodOptions.map((option) => (
              <Pressable
                key={option.value}
                onPress={() => onPeriodChange(option.value)}
                style={[
                  styles.smallOptionButton,
                  period === option.value && {
                    backgroundColor: '#10b981',
                  }
                ]}
              >
                <Text
                  style={[
                    styles.smallOptionText,
                    {
                      color: period === option.value ? 'white' : colors.textPrimary
                    }
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Metric */}
        <View style={styles.filterColumn}>
          <Text style={[styles.label, { color: colors.textPrimary }]}>
            Métrique
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.optionsContainer}
          >
            {metricOptions.map((option) => (
              <Pressable
                key={option.value}
                onPress={() => onMetricChange(option.value as 'humidity' | 'ph' | 'npk')}
                style={[
                  styles.smallOptionButton,
                  metric === option.value && {
                    backgroundColor: '#10b981',
                  }
                ]}
              >
                <Text
                  style={[
                    styles.smallOptionText,
                    {
                      color: metric === option.value ? 'white' : colors.textPrimary
                    }
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Custom Date Range */}
      {showCustomDates && (
        <View style={styles.dateRangeContainer}>
          <View style={styles.dateInputWrapper}>
            <Text style={[styles.dateLabel, { color: colors.textMuted }]}>
              Du
            </Text>
            <Text
              style={[
                styles.dateValue,
                {
                  color: colors.textPrimary,
                  backgroundColor: colors.background,
                  borderColor: colors.border
                }
              ]}
            >
              {startDate || 'Sélectionner'}
            </Text>
          </View>

          <View style={styles.dateInputWrapper}>
            <Text style={[styles.dateLabel, { color: colors.textMuted }]}>
              Au
            </Text>
            <Text
              style={[
                styles.dateValue,
                {
                  color: colors.textPrimary,
                  backgroundColor: colors.background,
                  borderColor: colors.border
                }
              ]}
            >
              {endDate || 'Sélectionner'}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    gap: 16,
  },
  section: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  optionsContainer: {
    flexGrow: 0,
  },
  optionButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    fontSize: 13,
    fontWeight: '500',
  },
  smallOptionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginRight: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallOptionText: {
    fontSize: 12,
    fontWeight: '500',
  },
  gridContainer: {
    gap: 8,
  },
  filterColumn: {
    gap: 6,
  },
  dateRangeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  dateInputWrapper: {
    flex: 1,
    gap: 4,
  },
  dateLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dateValue: {
    fontSize: 12,
    fontWeight: '500',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderRadius: 6,
    textAlign: 'center',
  },
});
