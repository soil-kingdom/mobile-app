import { useCallback, useEffect, useMemo, useState } from 'react';
import { useThemeColors } from '@/theme';
import {
   ActivityIndicator,
   RefreshControl,
   ScrollView,
   StyleSheet,
   Text,
   View
} from 'react-native';
import { getApiErrorMessage } from '../../api/getApiErrorMessage';
import { fetchNodeDataInRange, type NodeDataRow } from '../../api/nodeData';
import { Header } from '../shared/Header';
import { HistoryFilters } from './components/HistoryFilters';
import { SensorInfoCard } from './components/SensorInfoCard';
import { HistoryChart } from './components/HistoryChart';
import { HistoryChartSkeleton } from './components/HistoryChartSkeleton';
import { StatisticsCards } from './components/StatisticsCards';
import type { HistoryMetric, HistorySensor } from './historyTypes';
import {
   computeTrendPercent,
   displayPh,
   periodToDays,
   rowsToChartData,
   toIsoDateString
} from './historyFormat';

const ZONE_PALETTE = [
   '#ef4444',
   '#10b981',
   '#f97316',
   '#2563eb',
   '#a855f7',
   '#0f766e',
   '#d97706'
];

function getDateRangeBoundary(
   period: string,
   startDate: string,
   endDate: string
): { from: Date; to: Date } {
   const now = new Date();

   if (period === 'custom' && startDate && endDate) {
      const from = new Date(`${startDate}T00:00:00`);
      const to = new Date(`${endDate}T23:59:59`);
      return { from, to };
   }

   const days = parseInt(period, 10) || 7;
   const from = new Date(now);
   from.setDate(from.getDate() - days);
   from.setHours(0, 0, 0, 0);
   return { from, to: now };
}

function getUnixRange(
   period: string,
   startDate: string,
   endDate: string
): { start: number; end: number } {
   const { from, to } = getDateRangeBoundary(period, startDate, endDate);
   let start = Math.floor(from.getTime() / 1000);
   let end = Math.floor(to.getTime() / 1000);
   if (start > end) {
      [start, end] = [end, start];
   }
   return { start, end };
}

function buildSensorsFromRows(rowsInRange: NodeDataRow[]): HistorySensor[] {
   const byNode = new Map<string, NodeDataRow[]>();
   for (const row of rowsInRange) {
      const list = byNode.get(row.node_uuid) ?? [];
      list.push(row);
      byNode.set(row.node_uuid, list);
   }

   return Array.from(byNode.entries()).map(([nodeUuid, mine], index) => {
      mine.sort((a, b) => a.timestamp - b.timestamp);
      const latest = mine[mine.length - 1];
      const short = nodeUuid.replace(/-/g, '').slice(0, 6);

      return {
         id: nodeUuid,
         name: `Capteur …${short}`,
         zoneName: '—',
         plantType: '—',
         zoneColor: ZONE_PALETTE[index % ZONE_PALETTE.length],
         humidity: latest?.humidity ?? 0,
         ph: latest ? displayPh(latest.ph) : 0,
         temp: latest?.temp ?? 0,
         npk: {
            n: latest?.azote ?? 0,
            p: latest?.phosphore ?? 0,
            k: latest?.potassium ?? 0
         },
         lastTimestamp: latest?.timestamp ?? null,
         measureCount: mine.length
      };
   });
}

export default function HistoryScreen() {
   const colors = useThemeColors();
   const [rawRows, setRawRows] = useState<NodeDataRow[]>([]);
   const [initialLoading, setInitialLoading] = useState(true);
   const [dataLoading, setDataLoading] = useState(false);
   const [refreshing, setRefreshing] = useState(false);
   const [error, setError] = useState<string | null>(null);

   const [selectedSensorId, setSelectedSensorId] = useState('');
   const [period, setPeriod] = useState('7');
   const [metric, setMetric] = useState<HistoryMetric>('humidity');
   const [startDate, setStartDate] = useState(() => {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      return toIsoDateString(d);
   });
   const [endDate, setEndDate] = useState(() => toIsoDateString(new Date()));

   const periodDays = periodToDays(period);

   const loadData = useCallback(async () => {
      setError(null);
      const { start, end } = getUnixRange(period, startDate, endDate);
      const rows = await fetchNodeDataInRange(start, end);
      setRawRows(rows);
   }, [period, startDate, endDate]);

   useEffect(() => {
      let cancelled = false;

      (async () => {
         if (rawRows.length === 0) {
            setInitialLoading(true);
         } else {
            setDataLoading(true);
         }
         setError(null);
         try {
            await loadData();
         } catch (e) {
            if (!cancelled) {
               setError(getApiErrorMessage(e));
            }
         } finally {
            if (!cancelled) {
               setInitialLoading(false);
               setDataLoading(false);
            }
         }
      })();

      return () => {
         cancelled = true;
      };
   }, [loadData]);

   const onRefresh = useCallback(async () => {
      setRefreshing(true);
      setError(null);
      try {
         await loadData();
      } catch (e) {
         setError(getApiErrorMessage(e));
      } finally {
         setRefreshing(false);
      }
   }, [loadData]);

   const sensors = useMemo(() => buildSensorsFromRows(rawRows), [rawRows]);

   useEffect(() => {
      if (sensors.length === 0) return;
      const stillValid = sensors.some(s => s.id === selectedSensorId);
      if (!stillValid) {
         setSelectedSensorId(sensors[0].id);
      }
   }, [sensors, selectedSensorId]);

   const selectedSensor = sensors.find(s => s.id === selectedSensorId);

   const chartRows = useMemo(() => {
      if (!selectedSensorId) return [];
      return rawRows
         .filter(r => r.node_uuid === selectedSensorId)
         .sort((a, b) => a.timestamp - b.timestamp);
   }, [rawRows, selectedSensorId]);

   const data = useMemo(
      () => rowsToChartData(chartRows, metric, periodDays),
      [chartRows, metric, periodDays]
   );

   const humidityTrend = useMemo(() => {
      const values = chartRows.map(r => r.humidity);
      return computeTrendPercent(values);
   }, [chartRows]);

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

   if (initialLoading) {
      return (
         <View
            style={[styles.container, { backgroundColor: colors.background }]}
         >
            <View style={styles.headerWrapper}>
               <Header title="Historique" subtitle="Évolution de vos données" />
            </View>
            <View style={styles.centered}>
               <ActivityIndicator size="large" color={colors.brand.primary} />
               <Text style={[styles.muted, { color: colors.textMuted }]}>
                  Chargement…
               </Text>
            </View>
         </View>
      );
   }

   if (error && sensors.length === 0) {
      return (
         <View
            style={[styles.container, { backgroundColor: colors.background }]}
         >
            <View style={styles.headerWrapper}>
               <Header title="Historique" subtitle="Évolution de vos données" />
            </View>
            <View style={styles.centered}>
               <Text style={[styles.errorText, { color: colors.textPrimary }]}>
                  {error}
               </Text>
               <Text
                  onPress={() => void onRefresh()}
                  style={[styles.retry, { color: colors.brand.primaryDark }]}
               >
                  Réessayer
               </Text>
            </View>
         </View>
      );
   }

   return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
         <View style={styles.headerWrapper}>
            <Header title="Historique" subtitle="Évolution de vos données" />
         </View>

         <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
               <RefreshControl
                  refreshing={refreshing}
                  onRefresh={() => void onRefresh()}
                  tintColor={colors.brand.primary}
               />
            }
         >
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

            {error ? (
               <View
                  style={[
                     styles.inlineError,
                     {
                        backgroundColor: colors.surface,
                        borderColor: colors.border
                     }
                  ]}
               >
                  <Text
                     style={[
                        styles.inlineErrorText,
                        { color: colors.textPrimary }
                     ]}
                  >
                     {error}
                  </Text>
                  <Text
                     onPress={() => void onRefresh()}
                     style={[styles.retry, { color: colors.brand.primaryDark }]}
                  >
                     Réessayer
                  </Text>
               </View>
            ) : null}

            {sensors.length === 0 ? (
               <View style={styles.emptyBanner}>
                  <Text
                     style={[
                        styles.emptyBannerText,
                        { color: colors.textSecondary }
                     ]}
                  >
                     Aucune mesure dans la période sélectionnée. Changez les
                     filtres ou patientez jusqu’aux prochaines collectes.
                  </Text>
               </View>
            ) : (
               <>
                  <SensorInfoCard
                     sensor={selectedSensor}
                     humidityTrend={humidityTrend}
                  />

                  {dataLoading ? (
                     <HistoryChartSkeleton />
                  ) : (
                     <HistoryChart
                        data={data}
                        metric={metric}
                        metricLabel={getMetricLabel()}
                     />
                  )}

                  {!dataLoading ? (
                     <StatisticsCards data={data} metric={metric} />
                  ) : null}
               </>
            )}
         </ScrollView>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1
   },
   headerWrapper: {
      width: '100%'
   },
   scrollContent: {
      paddingHorizontal: 16,
      paddingVertical: 16,
      gap: 16,
      paddingBottom: 24
   },
   centered: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 24
   },
   muted: {
      fontSize: 14,
      fontWeight: '500'
   },
   errorText: {
      fontSize: 15,
      fontWeight: '600',
      textAlign: 'center'
   },
   inlineError: {
      borderWidth: 1,
      borderRadius: 10,
      padding: 12,
      gap: 8
   },
   inlineErrorText: {
      fontSize: 14,
      fontWeight: '500'
   },
   retry: {
      fontSize: 15,
      fontWeight: '700'
   },
   emptyBanner: {
      paddingVertical: 8
   },
   emptyBannerText: {
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center'
   }
});
