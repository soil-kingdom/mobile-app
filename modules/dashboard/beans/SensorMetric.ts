export type SensorMetricVariant = 'humidity' | 'nitrogen' | 'ph';

export interface SensorMetricBean {
   id: string;
   title: string;
   rawValue: number;
   value: string;
   iconKey: SensorMetricVariant;
   iconBgColor: string;
   idealRange: [number, number];
   unit?: string;
}
