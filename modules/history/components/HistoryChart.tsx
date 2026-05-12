import { useThemeColors } from "@/theme";
import { View, Text, StyleSheet, ScrollView } from "react-native";

interface DataPoint {
  date: string;
  value?: number;
  n?: number;
  p?: number;
  k?: number;
}

interface HistoryChartProps {
  data: DataPoint[];
  metric: 'humidity' | 'ph' | 'npk';
  metricLabel: string;
}

export function HistoryChart({ data, metric, metricLabel }: HistoryChartProps) {
  const colors = useThemeColors();

  if (data.length === 0) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: colors.background, borderColor: colors.border }
        ]}
      >
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {metricLabel}
        </Text>
        <View style={styles.emptyPlaceholder}>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Aucunes données disponibles
          </Text>
        </View>
      </View>
    );
  }

  // Get min/max for scaling
  const getMetricValues = () => {
    if (metric === 'npk') {
      const allValues = data.flatMap(d => [d.n || 0, d.p || 0, d.k || 0]);
      return {
        min: Math.min(...allValues),
        max: Math.max(...allValues),
      };
    } else {
      const allValues = data.map(d => d.value || 0);
      return {
        min: Math.min(...allValues),
        max: Math.max(...allValues),
      };
    }
  };

  const { min, max } = getMetricValues();
  const range = max - min || 1;

  // Normalize to 0-1, then scale to 0-180 (fits in container height of 200)
  const normalizeValue = (value: number) => {
    const normalized = (value - min) / range;
    return normalized * 180;
  };

  const getColor = (metricType: 'n' | 'p' | 'k' | 'value') => {
    switch (metricType) {
      case 'n':
        return '#10b981'; // green
      case 'p':
        return '#f59e0b'; // amber
      case 'k':
        return '#f97316'; // orange
      case 'value':
        return metric === 'humidity' ? '#3b82f6' : '#a855f7'; // blue or purple
      default:
        return '#10b981';
    }
  };

  const getColorName = (metricType: 'n' | 'p' | 'k') => {
    switch (metricType) {
      case 'n':
        return 'Azote (N)';
      case 'p':
        return 'Phosphore (P)';
      case 'k':
        return 'Potassium (K)';
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, borderColor: colors.border }
      ]}
    >
      <Text style={[styles.title, { color: colors.textPrimary }]}>
        {metricLabel}
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chartContainer}
      >
        <View style={styles.chart}>
          {metric === 'npk' ? (
            // NPK - Multiple lines
            <View style={styles.npkChart}>
              {data.map((point, index) => (
                <View key={index} style={styles.barGroup}>
                  <View style={styles.barsContainer}>
                    {/* N Bar */}
                    <View style={styles.barWrapper}>
                      <View style={styles.barMaxLabel}>
                        <Text style={[styles.barValue, { color: getColor('n') }]}>
                          {point.n?.toFixed(0)}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.bar,
                          {
                            height: Math.max(20, normalizeValue(point.n || 0)),
                            backgroundColor: getColor('n'),
                          }
                        ]}
                      />
                    </View>

                    {/* P Bar */}
                    <View style={styles.barWrapper}>
                      <View style={styles.barMaxLabel}>
                        <Text style={[styles.barValue, { color: getColor('p') }]}>
                          {point.p?.toFixed(0)}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.bar,
                          {
                            height: Math.max(20, normalizeValue(point.p || 0)),
                            backgroundColor: getColor('p'),
                          }
                        ]}
                      />
                    </View>

                    {/* K Bar */}
                    <View style={styles.barWrapper}>
                      <View style={styles.barMaxLabel}>
                        <Text style={[styles.barValue, { color: getColor('k') }]}>
                          {point.k?.toFixed(0)}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.bar,
                          {
                            height: Math.max(20, normalizeValue(point.k || 0)),
                            backgroundColor: getColor('k'),
                          }
                        ]}
                      />
                    </View>
                  </View>

                  <Text style={[styles.dateLabel, { color: colors.textMuted }]}>
                    {point.date}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            // Single metric - Line representation
            <View style={styles.lineChart}>
              {data.map((point, index) => (
                <View key={index} style={styles.pointContainer}>
                  <View style={styles.pointWrapper}>
                    <View
                      style={[
                        styles.point,
                        {
                          height: Math.max(16, normalizeValue(point.value || 0)),
                          backgroundColor: getColor('value'),
                        }
                      ]}
                    />
                    <Text style={[styles.pointValue, { color: colors.textPrimary }]}>
                      {point.value?.toFixed(1)}
                    </Text>
                  </View>

                  <Text style={[styles.dateLabel, { color: colors.textMuted }]}>
                    {point.date}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Legend */}
      <View style={styles.legend}>
        {metric === 'npk' ? (
          <>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: getColor('n') }]}
              />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                {getColorName('n')}
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: getColor('p') }]}
              />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                {getColorName('p')}
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: getColor('k') }]}
              />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                {getColorName('k')}
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.legendItem}>
            <View
              style={[styles.legendDot, { backgroundColor: getColor('value') }]}
            />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>
              {metricLabel}
            </Text>
          </View>
        )}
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
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
  chartContainer: {
    minHeight: 240,
    marginHorizontal: -12,
    paddingHorizontal: 12,
  },
  chart: {
    gap: 12,
  },
  emptyPlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    fontWeight: '500',
  },
  npkChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    paddingVertical: 16,
  },
  barGroup: {
    alignItems: 'center',
    gap: 8,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    height: 200,
  },
  barWrapper: {
    alignItems: 'center',
    gap: 4,
  },
  barMaxLabel: {
    height: 16,
    justifyContent: 'center',
  },
  barValue: {
    fontSize: 10,
    fontWeight: '600',
  },
  bar: {
    width: 16,
    borderRadius: 2,
  },
  lineChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingVertical: 16,
  },
  pointContainer: {
    alignItems: 'center',
    gap: 6,
  },
  pointWrapper: {
    alignItems: 'center',
    gap: 4,
    height: 200,
    justifyContent: 'flex-end',
  },
  point: {
    width: 20,
    borderRadius: 10,
  },
  pointValue: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  dateLabel: {
    fontSize: 10,
    fontWeight: '500',
  },
  legend: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '500',
  },
});
