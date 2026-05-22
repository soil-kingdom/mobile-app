import { client } from '../../../api/httpClient';
import type { KingdomSensorBean } from '../beans/KingdomSensor';

const KINGDOM_MOCK_SENSORS: KingdomSensorBean[] = [
   {
      id: 's1',
      name: 'Tomate',
      plantType: 'Solanacée',
      position: { latitude: 48.8569, longitude: 2.3524 },
      humidity: 64,
      ph: 6.4
   },
   {
      id: 's2',
      name: 'Basilic',
      plantType: 'Herbacée',
      position: { latitude: 48.8564, longitude: 2.3519 },
      humidity: 58,
      ph: 6.8
   }
];

export async function getKingdomSensors(): Promise<KingdomSensorBean[]> {
   return Promise.resolve(KINGDOM_MOCK_SENSORS);
}

// Simulate API call with fallback to mock data

export async function getKingdomSensorsFromServer(): Promise<
   KingdomSensorBean[]
> {
   const response = await client.get<KingdomSensorBean[]>('/kingdom');
   return response.data;
}

export async function getKingdomSensorsFromServerWithFallback(): Promise<
   KingdomSensorBean[]
> {
   try {
      return await getKingdomSensorsFromServer();
   } catch {
      return KINGDOM_MOCK_SENSORS;
   }
}
