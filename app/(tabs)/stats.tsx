import HistoryScreen from "../../modules/history/HistoryScreen";

const MOCK_SENSORS = [
  {
    id: 'sensor-1',
    name: 'Capteur Tomates',
    zoneName: 'Zone A',
    plantType: 'Tomates',
    zoneColor: '#ef4444',
    humidity: 65,
    ph: 6.5,
    npk: { n: 120, p: 80, k: 90 },
  },
  {
    id: 'sensor-2',
    name: 'Capteur Salades',
    zoneName: 'Zone B',
    plantType: 'Salades',
    zoneColor: '#10b981',
    humidity: 75,
    ph: 7.0,
    npk: { n: 100, p: 70, k: 80 },
  },
  {
    id: 'sensor-3',
    name: 'Capteur Carottes',
    zoneName: 'Zone C',
    plantType: 'Carottes',
    zoneColor: '#f97316',
    humidity: 55,
    ph: 6.8,
    npk: { n: 110, p: 75, k: 85 },
  },
];

export default function StatsScreen() {
  return <HistoryScreen sensors={MOCK_SENSORS} />;
}
