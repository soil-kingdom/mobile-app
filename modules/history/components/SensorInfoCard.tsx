import { useThemeColors } from "@/theme";
import { View, Text, StyleSheet } from "react-native";

interface Sensor {
  id: string;
  name: string;
  zoneName: string;
  plantType: string;
  zoneColor: string;
  humidity: number;
  ph: number;
  npk: { n: number; p: number; k: number };
}

interface SensorInfoCardProps {
  sensor: Sensor | undefined;
}

export function SensorInfoCard({ sensor }: SensorInfoCardProps) {
  const colors = useThemeColors();

  if (!sensor) {
    return null;
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, borderColor: colors.border }
      ]}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.colorDot,
            { backgroundColor: sensor.zoneColor }
          ]}
        />
        <View style={styles.textContainer}>
          <Text style={[styles.sensorName, { color: colors.textPrimary }]}>
            {sensor.name}
          </Text>
          <Text style={[styles.sensorDetails, { color: colors.textSecondary }]}>
            {sensor.zoneName} • {sensor.plantType}
          </Text>
        </View>
      </View>

      {/* Current Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            Humidité
          </Text>
          <Text style={[styles.statValue, { color: colors.textPrimary }]}>
            {sensor.humidity.toFixed(1)}%
          </Text>
        </View>

        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            pH
          </Text>
          <Text style={[styles.statValue, { color: colors.textPrimary }]}>
            {sensor.ph.toFixed(1)}
          </Text>
        </View>

        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            N/P/K
          </Text>
          <Text style={[styles.statValue, { color: colors.textPrimary }]}>
            {sensor.npk.n}/{sensor.npk.p}/{sensor.npk.k}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  textContainer: {
    flex: 1,
  },
  sensorName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  sensorDetails: {
    fontSize: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  statValue: {
    fontSize: 13,
    fontWeight: '600',
  },
});
