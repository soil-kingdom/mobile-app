import { useState } from 'react';
import { useThemeColors } from "@/theme";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { Header } from "../shared/Header";
import { HistoryFilters } from "./components/HistoryFilters";
import { SensorInfoCard } from "./components/SensorInfoCard";
import { HistoryChart } from "./components/HistoryChart";
import { StatisticsCards } from "./components/StatisticsCards";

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

interface DataPoint {
  date: string;
  value?: number;
  n?: number;
  p?: number;
  k?: number;
}

interface HistoryScreenProps {
  sensors: Sensor[];
}

export default function HistoryScreen({ sensors }: HistoryScreenProps) {
  const colors = useThemeColors();
  const [selectedSensorId, setSelectedSensorId] = useState(sensors[0]?.id || '');
  const [period, setPeriod] = useState('7');
  const [metric, setMetric] = useState<'humidity' | 'ph' | 'npk'>('humidity');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const selectedSensor = sensors.find((s) => s.id === selectedSensorId);

  // Calculate days based on period or custom dates
  const calculateDays = () => {
    if (period === 'custom' && startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    }
    return parseInt(period) || 7;
  };

  // Get start date for data generation
  const getStartDate = () => {
    if (period === 'custom' && startDate) {
      return new Date(startDate);
    }
    const date = new Date();
    date.setDate(date.getDate() - (parseInt(period) || 7));
    return date;
  };

  // Generate mock historical data
  const generateData = (): DataPoint[] => {
    const days = calculateDays();
    const data: DataPoint[] = [];

    for (let i = days; i >= 0; i--) {
      const date = new Date(getStartDate());
      date.setDate(date.getDate() + i);

      if (metric === 'humidity') {
        data.push({
          date: date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
          value: selectedSensor ? selectedSensor.humidity + (Math.random() - 0.5) * 20 : 0,
        });
      } else if (metric === 'ph') {
        data.push({
          date: date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
          value: selectedSensor ? selectedSensor.ph + (Math.random() - 0.5) * 0.5 : 0,
        });
      } else {
        data.push({
          date: date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
          n: selectedSensor ? selectedSensor.npk.n + (Math.random() - 0.5) * 10 : 0,
          p: selectedSensor ? selectedSensor.npk.p + (Math.random() - 0.5) * 8 : 0,
          k: selectedSensor ? selectedSensor.npk.k + (Math.random() - 0.5) * 8 : 0,
        });
      }
    }

    return data;
  };

  const data = generateData();

  const getMetricLabel = () => {
    switch (metric) {
      case 'humidity':
        return 'Humidité (%)';
      case 'ph':
        return 'pH';
      case 'npk':
        return 'NPK';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.headerWrapper}>
        <Header
          title="Historique"
          subtitle="Évolution de vos données"
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Filters */}
        <HistoryFilters
          sensors={sensors}
          selectedSensorId={selectedSensorId}
          onSensorChange={setSelectedSensorId}
          period={period}
          onPeriodChange={setPeriod}
          metric={metric}
          onMetricChange={setMetric}
          showCustomDates={period === 'custom'}
          startDate={startDate}
          onStartDateChange={setStartDate}
          endDate={endDate}
          onEndDateChange={setEndDate}
        />

        {/* Sensor Info */}
        {selectedSensor && (
          <SensorInfoCard sensor={selectedSensor} />
        )}

        {/* Chart */}
        <HistoryChart
          data={data}
          metric={metric}
          metricLabel={getMetricLabel()}
        />

        {/* Statistics */}
        <StatisticsCards data={data} metric={metric} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerWrapper: {
    width: '100%',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 16,
    paddingBottom: 24,
  },
});
