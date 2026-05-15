import { useMemo, useState } from 'react';
import { useThemeColors } from '@/theme';
import {
   LayoutChangeEvent,
   Pressable,
   ScrollView,
   StyleSheet,
   Text,
   View
} from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import type { HistoryDataPoint, HistoryMetric } from '../historyTypes';
import { getMetricDomain } from '../historyFormat';

const CHART_HEIGHT = 200;
const PADDING = { top: 16, right: 12, bottom: 28, left: 36 };
const POINT_GAP = 56;

interface HistoryChartProps {
   data: HistoryDataPoint[];
   metric: HistoryMetric;
   metricLabel: string;
}

function buildPath(
   values: number[],
   domain: { min: number; max: number },
   width: number
): string {
   if (values.length === 0) return '';
   const range = domain.max - domain.min || 1;
   const innerW = width - PADDING.left - PADDING.right;
   const innerH = CHART_HEIGHT - PADDING.top - PADDING.bottom;
   const step = values.length > 1 ? innerW / (values.length - 1) : 0;

   return values
      .map((v, i) => {
         const x = PADDING.left + i * step;
         const y = PADDING.top + innerH - ((v - domain.min) / range) * innerH;
         return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
}

export function HistoryChart({ data, metric, metricLabel }: HistoryChartProps) {
   const colors = useThemeColors();
   const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
   const [viewportWidth, setViewportWidth] = useState(320);

   const chartWidth = Math.max(
      viewportWidth,
      PADDING.left + PADDING.right + Math.max(0, data.length - 1) * POINT_GAP
   );

   const domain = useMemo(() => getMetricDomain(metric, data), [metric, data]);

   const series = useMemo(() => {
      if (metric !== 'npk') {
         return [
            {
               key: 'value',
               color:
                  metric === 'humidity'
                     ? colors.sensors.humidity
                     : colors.brand.accent,
               values: data.map(d => d.value ?? 0),
               label: metricLabel
            }
         ];
      }
      return [
         {
            key: 'n',
            color: colors.sensors.nitrogen,
            values: data.map(d => d.n ?? 0),
            label: 'Azote (N)'
         },
         {
            key: 'p',
            color: colors.sensors.phosphorus,
            values: data.map(d => d.p ?? 0),
            label: 'Phosphore (P)'
         },
         {
            key: 'k',
            color: colors.sensors.potassium,
            values: data.map(d => d.k ?? 0),
            label: 'Potassium (K)'
         }
      ];
   }, [metric, data, metricLabel, colors]);

   const onLayout = (e: LayoutChangeEvent) => {
      setViewportWidth(e.nativeEvent.layout.width);
   };

   if (data.length === 0) {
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
            <Text style={[styles.title, { color: colors.textPrimary }]}>
               {metricLabel}
            </Text>
            <View style={styles.emptyPlaceholder}>
               <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                  Aucune donnée pour cette période
               </Text>
            </View>
         </View>
      );
   }

   const activeIndex =
      selectedIndex != null && selectedIndex < data.length
         ? selectedIndex
         : data.length - 1;
   const activePoint = data[activeIndex];
   const range = domain.max - domain.min || 1;
   const innerH = CHART_HEIGHT - PADDING.top - PADDING.bottom;
   const innerW = chartWidth - PADDING.left - PADDING.right;
   const step = data.length > 1 ? innerW / (data.length - 1) : 0;

   const yTicks = [domain.min, domain.min + range / 2, domain.max];

   return (
      <View
         style={[
            styles.container,
            { backgroundColor: colors.background, borderColor: colors.border }
         ]}
         onLayout={onLayout}
      >
         <View style={styles.headerRow}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
               {metricLabel}
            </Text>
            {activePoint ? (
               <Text style={[styles.tooltip, { color: colors.textSecondary }]}>
                  {activePoint.label}
                  {metric === 'npk'
                     ? ` · N${activePoint.n} P${activePoint.p} K${activePoint.k}`
                     : ` · ${(activePoint.value ?? 0).toFixed(1)}${
                          metric === 'humidity' ? '%' : ''
                       }`}
               </Text>
            ) : null}
         </View>

         <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chartScroll}
         >
            <View style={{ width: chartWidth, height: CHART_HEIGHT }}>
               <Svg width={chartWidth} height={CHART_HEIGHT}>
                  {yTicks.map(tick => {
                     const y =
                        PADDING.top +
                        innerH -
                        ((tick - domain.min) / range) * innerH;
                     return (
                        <Line
                           key={tick}
                           x1={PADDING.left}
                           y1={y}
                           x2={chartWidth - PADDING.right}
                           y2={y}
                           stroke={colors.border}
                           strokeWidth={1}
                           strokeDasharray="4 4"
                        />
                     );
                  })}

                  {series.map(s => (
                     <Path
                        key={s.key}
                        d={buildPath(s.values, domain, chartWidth)}
                        fill="none"
                        stroke={s.color}
                        strokeWidth={2.5}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                     />
                  ))}

                  {series.map(s => {
                     const v = s.values[activeIndex] ?? 0;
                     const x = PADDING.left + activeIndex * step;
                     const y =
                        PADDING.top +
                        innerH -
                        ((v - domain.min) / range) * innerH;
                     return (
                        <Circle
                           key={`dot-${s.key}`}
                           cx={x}
                           cy={y}
                           r={5}
                           fill={s.color}
                           stroke={colors.background}
                           strokeWidth={2}
                        />
                     );
                  })}

                  {yTicks.map(tick => {
                     const y =
                        PADDING.top +
                        innerH -
                        ((tick - domain.min) / range) * innerH;
                     return (
                        <SvgText
                           key={`ylabel-${tick}`}
                           x={PADDING.left - 6}
                           y={y + 4}
                           fontSize={10}
                           fill={colors.textMuted}
                           textAnchor="end"
                        >
                           {tick.toFixed(metric === 'ph' ? 1 : 0)}
                        </SvgText>
                     );
                  })}

                  {data.map((point, i) => {
                     if (
                        i !== 0 &&
                        i !== data.length - 1 &&
                        data.length > 6 &&
                        i % Math.ceil(data.length / 5) !== 0
                     ) {
                        return null;
                     }
                     const x = PADDING.left + i * step;
                     return (
                        <SvgText
                           key={point.timestamp}
                           x={x}
                           y={CHART_HEIGHT - 6}
                           fontSize={9}
                           fill={colors.textMuted}
                           textAnchor="middle"
                        >
                           {point.label.length > 12
                              ? point.label.slice(0, 11) + '…'
                              : point.label}
                        </SvgText>
                     );
                  })}
               </Svg>

               <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                  {data.map((point, i) => {
                     const x = PADDING.left + i * step - POINT_GAP / 2;
                     return (
                        <Pressable
                           key={point.timestamp}
                           style={[
                              styles.touchZone,
                              {
                                 left: Math.max(0, x),
                                 width: POINT_GAP,
                                 height: CHART_HEIGHT
                              }
                           ]}
                           onPress={() => setSelectedIndex(i)}
                        />
                     );
                  })}
               </View>
            </View>
         </ScrollView>

         <View style={styles.legend}>
            {series.map(s => (
               <View key={s.key} style={styles.legendItem}>
                  <View
                     style={[styles.legendDot, { backgroundColor: s.color }]}
                  />
                  <Text
                     style={[
                        styles.legendText,
                        { color: colors.textSecondary }
                     ]}
                  >
                     {s.label}
                  </Text>
               </View>
            ))}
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
      gap: 8
   },
   headerRow: {
      gap: 4
   },
   title: {
      fontSize: 14,
      fontWeight: '600'
   },
   tooltip: {
      fontSize: 12,
      fontWeight: '500'
   },
   chartScroll: {
      marginHorizontal: -12
   },
   emptyPlaceholder: {
      height: 200,
      justifyContent: 'center',
      alignItems: 'center'
   },
   emptyText: {
      fontSize: 13,
      fontWeight: '500'
   },
   legend: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12
   },
   legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6
   },
   legendDot: {
      width: 8,
      height: 8,
      borderRadius: 4
   },
   legendText: {
      fontSize: 11,
      fontWeight: '500'
   },
   touchZone: {
      position: 'absolute',
      top: 0
   }
});
