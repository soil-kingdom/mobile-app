import { useThemeColors } from "@/theme";
import { View, Text, StyleSheet } from "react-native";

interface DataPoint {
  value?: number;
  n?: number;
  p?: number;
  k?: number;
}

interface StatisticsCardsProps {
  data: DataPoint[];
  metric: 'humidity' | 'ph' | 'npk';
}

export function StatisticsCards({ data, metric }: StatisticsCardsProps) {
  const colors = useThemeColors();

  if (data.length === 0) {
    return null;
  }

  const calculateStats = () => {
    if (metric === 'npk') {
      const nValues = data.map(d => d.n || 0);
      const pValues = data.map(d => d.p || 0);
      const kValues = data.map(d => d.k || 0);

      return {
        nAvg: (nValues.reduce((a, b) => a + b, 0) / nValues.length).toFixed(0),
        pAvg: (pValues.reduce((a, b) => a + b, 0) / pValues.length).toFixed(0),
        kAvg: (kValues.reduce((a, b) => a + b, 0) / kValues.length).toFixed(0),
      };
    } else {
      const values = data.map(d => d.value || 0);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const avg = (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);

      const unit = metric === 'humidity' ? '%' : '';
      const minFormatted = min.toFixed(1) + unit;
      const maxFormatted = max.toFixed(1) + unit;

      return { avg, min: minFormatted, max: maxFormatted };
    }
  };

  const stats = calculateStats();

  return (
    <View style={styles.container}>
      {metric === 'npk' ? (
        <>
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.background, borderColor: colors.border }
            ]}
          >
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              N moyen
            </Text>
            <Text style={[styles.statValue, { color: colors.textPrimary }]}>
              {'nAvg' in stats ? stats.nAvg : '0'}
            </Text>
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.background, borderColor: colors.border }
            ]}
          >
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              P moyen
            </Text>
            <Text style={[styles.statValue, { color: colors.textPrimary }]}>
              {'pAvg' in stats ? stats.pAvg : '0'}
            </Text>
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.background, borderColor: colors.border }
            ]}
          >
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              K moyen
            </Text>
            <Text style={[styles.statValue, { color: colors.textPrimary }]}>
              {'kAvg' in stats ? stats.kAvg : '0'}
            </Text>
          </View>
        </>
      ) : (
        <>
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.background, borderColor: colors.border }
            ]}
          >
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Moyenne
            </Text>
            <Text style={[styles.statValue, { color: colors.textPrimary }]}>
              {'avg' in stats ? stats.avg : '0'}
            </Text>
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.background, borderColor: colors.border }
            ]}
          >
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Minimum
            </Text>
            <Text style={[styles.statValue, { color: colors.textPrimary }]}>
              {'min' in stats ? stats.min : '0'}
            </Text>
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.background, borderColor: colors.border }
            ]}
          >
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Maximum
            </Text>
            <Text style={[styles.statValue, { color: colors.textPrimary }]}>
              {'max' in stats ? stats.max : '0'}
            </Text>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 6,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
  },
});
