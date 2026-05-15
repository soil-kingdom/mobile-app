export type HistoryMetric = 'humidity' | 'ph' | 'npk';

export interface HistorySensor {
   id: string;
   name: string;
   zoneName: string;
   plantType: string;
   zoneColor: string;
   humidity: number;
   ph: number;
   temp: number;
   npk: { n: number; p: number; k: number };
   lastTimestamp: number | null;
   measureCount: number;
}

export interface HistoryDataPoint {
   timestamp: number;
   label: string;
   value?: number;
   n?: number;
   p?: number;
   k?: number;
}
