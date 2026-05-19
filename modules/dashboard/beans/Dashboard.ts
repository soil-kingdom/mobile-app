import type { ActiveSensorBean } from './ActiveSensor';
import type { AdviceBean } from './Advice';
import type { SensorMetricBean } from './SensorMetric';

export interface DashboardBean {
   gardenName: string;
   activeSensorsCount: number;
   metrics: SensorMetricBean[];
   advice: AdviceBean;
   activeSensors: ActiveSensorBean[];
}
