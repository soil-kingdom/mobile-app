import { client } from '../../../api/httpClient';
import type { DashboardBean } from '../beans/Dashboard';

const DASHBOARD_MOCK: DashboardBean = {
   gardenName: 'Mon Jardin',
   activeSensorsCount: 3,
   metrics: [
      {
         id: 'humidity',
         title: 'Humidite',
         rawValue: 62,
         value: '62%',
         iconKey: 'humidity',
         iconBgColor: '#3b82f6',
         idealRange: [50, 70],
         unit: '%'
      },
      {
         id: 'nitrogen',
         title: 'Azote',
         rawValue: 38,
         value: '38 ppm',
         iconKey: 'nitrogen',
         iconBgColor: '#22c55e',
         idealRange: [30, 60],
         unit: 'ppm'
      },
      {
         id: 'ph',
         title: 'pH',
         rawValue: 6.6,
         value: '6.6',
         iconKey: 'ph',
         iconBgColor: '#14b8a6',
         idealRange: [6.0, 7.0]
      }
   ],
   advice: {
      title: 'Conseils du jour',
      items: [
         "Arrosez vos tomates tot le matin pour eviter l'evaporation",
         "Votre pelouse pourrait beneficier d'un apport en azote",
         'Le pH de vos roses est optimal pour la floraison'
      ]
   },
   activeSensors: [
      {
         id: 'sensor-1',
         name: 'Capteur Nord',
         plantType: 'Tomates',
         humidity: 62,
         ph: 6.6
      },
      {
         id: 'sensor-2',
         name: 'Capteur Serre',
         plantType: 'Basilic',
         humidity: 62,
         ph: 6.6
      },
      {
         id: 'sensor-3',
         name: 'Capteur Est',
         plantType: 'Roses',
         humidity: 62,
         ph: 6.6
      }
   ]
};

export async function getDashboard(): Promise<DashboardBean> {
   return Promise.resolve(DASHBOARD_MOCK);
}

// Simulate API call with fallback to mock data
type DashboardResponseDto = DashboardBean;

export async function getDashboardFromServer(): Promise<DashboardBean> {
   const response = await client.get<DashboardResponseDto>('/dashboard');
   return response.data;
}

export async function getDashboardFromServerWithFallback(): Promise<DashboardBean> {
   try {
      return await getDashboardFromServer();
   } catch {
      return DASHBOARD_MOCK;
   }
}
