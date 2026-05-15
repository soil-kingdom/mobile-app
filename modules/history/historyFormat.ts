import type { NodeDataRow } from '../../api/nodeData';
import type { HistoryDataPoint, HistoryMetric } from './historyTypes';

/** Backend pH souvent ×10 au-dessus de 14 (ex. 68 → 6.8). */
export function displayPh(ph: number): number {
   return ph > 14 ? ph / 10 : ph;
}

export function formatRelativeTime(unixSeconds: number): string {
   const diffMs = Date.now() - unixSeconds * 1000;
   const minutes = Math.floor(diffMs / 60_000);
   if (minutes < 1) return "à l'instant";
   if (minutes < 60) return `il y a ${minutes} min`;
   const hours = Math.floor(minutes / 60);
   if (hours < 24) return `il y a ${hours} h`;
   const days = Math.floor(hours / 24);
   if (days < 7) return `il y a ${days} j`;
   return new Date(unixSeconds * 1000).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short'
   });
}

export function formatChartLabel(
   unixSeconds: number,
   periodDays: number
): string {
   const date = new Date(unixSeconds * 1000);
   if (periodDays <= 2) {
      return date.toLocaleString('fr-FR', {
         day: 'numeric',
         month: 'short',
         hour: '2-digit',
         minute: '2-digit'
      });
   }
   if (periodDays <= 14) {
      return date.toLocaleString('fr-FR', {
         weekday: 'short',
         day: 'numeric',
         hour: '2-digit'
      });
   }
   return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short'
   });
}

function bucketKey(unixSeconds: number, bucketSeconds: number): number {
   return Math.floor(unixSeconds / bucketSeconds) * bucketSeconds;
}

/** Réduit le nombre de points affichés sur le graphique. */
export function aggregateNodeDataRows(
   rows: NodeDataRow[],
   periodDays: number
): NodeDataRow[] {
   if (rows.length <= 48) {
      return [...rows].sort((a, b) => a.timestamp - b.timestamp);
   }

   const bucketSeconds =
      periodDays <= 7 ? 3_600 : periodDays <= 30 ? 86_400 : 604_800;

   const buckets = new Map<number, NodeDataRow[]>();
   for (const row of rows) {
      const key = bucketKey(row.timestamp, bucketSeconds);
      const list = buckets.get(key) ?? [];
      list.push(row);
      buckets.set(key, list);
   }

   return Array.from(buckets.entries())
      .sort(([a], [b]) => a - b)
      .map(([, group]) => {
         const n = group.length;
         const sum = group.reduce(
            (acc, r) => ({
               azote: acc.azote + r.azote,
               phosphore: acc.phosphore + r.phosphore,
               potassium: acc.potassium + r.potassium,
               temp: acc.temp + r.temp,
               ph: acc.ph + r.ph,
               humidity: acc.humidity + r.humidity
            }),
            {
               azote: 0,
               phosphore: 0,
               potassium: 0,
               temp: 0,
               ph: 0,
               humidity: 0
            }
         );
         const last = group[group.length - 1];
         return {
            node_uuid: last.node_uuid,
            timestamp: last.timestamp,
            azote: Math.round(sum.azote / n),
            phosphore: Math.round(sum.phosphore / n),
            potassium: Math.round(sum.potassium / n),
            temp: Math.round(sum.temp / n),
            ph: Math.round(sum.ph / n),
            humidity: Math.round(sum.humidity / n)
         };
      });
}

export function rowsToChartData(
   rows: NodeDataRow[],
   metric: HistoryMetric,
   periodDays: number
): HistoryDataPoint[] {
   const aggregated = aggregateNodeDataRows(rows, periodDays);

   return aggregated.map(row => {
      const base = {
         timestamp: row.timestamp,
         label: formatChartLabel(row.timestamp, periodDays)
      };

      if (metric === 'humidity') {
         return { ...base, value: row.humidity };
      }
      if (metric === 'ph') {
         return { ...base, value: displayPh(row.ph) };
      }
      return {
         ...base,
         n: row.azote,
         p: row.phosphore,
         k: row.potassium
      };
   });
}

export type MetricDomain = { min: number; max: number };

export function getMetricDomain(
   metric: HistoryMetric,
   points: HistoryDataPoint[]
): MetricDomain {
   if (metric === 'humidity') return { min: 0, max: 100 };
   if (metric === 'ph') return { min: 0, max: 14 };

   const values = points.flatMap(p => [p.n ?? 0, p.p ?? 0, p.k ?? 0]);
   if (values.length === 0) return { min: 0, max: 100 };
   const min = Math.min(...values);
   const max = Math.max(...values);
   const pad = Math.max(1, (max - min) * 0.1);
   return { min: Math.max(0, min - pad), max: max + pad };
}

export function computeTrendPercent(values: number[]): number | null {
   if (values.length < 2) return null;
   const mid = Math.floor(values.length / 2);
   const first = values.slice(0, mid);
   const second = values.slice(mid);
   const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
   const a = avg(first);
   const b = avg(second);
   if (a === 0) return b === 0 ? 0 : 100;
   return ((b - a) / a) * 100;
}

export function periodToDays(period: string): number {
   if (period === 'custom') return 30;
   return parseInt(period, 10) || 7;
}

export function toIsoDateString(date: Date): string {
   const y = date.getFullYear();
   const m = String(date.getMonth() + 1).padStart(2, '0');
   const d = String(date.getDate()).padStart(2, '0');
   return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date | null {
   if (!iso) return null;
   const parsed = new Date(`${iso}T12:00:00`);
   return Number.isNaN(parsed.getTime()) ? null : parsed;
}
