import { getNodes, getAllNodeData } from '../../hubs/core/nodeApi';
import type { DashboardBean } from '../beans/Dashboard';

function average(values: number[]): number {
   return values.length
      ? values.reduce((sum, v) => sum + v, 0) / values.length
      : 0;
}

export async function getDashboard(): Promise<DashboardBean> {
   const endDate = Math.floor(Date.now() / 1000);
   const startDate = endDate - 24 * 60 * 60;

   const [nodes, allData] = await Promise.all([
      getNodes(),
      getAllNodeData(startDate, endDate).catch(() => [])
   ]);

   const avgHumidity = Math.round(average(allData.map(d => d.humidity)));
   const avgAzote = Math.round(average(allData.map(d => d.azote)));
   const avgPh = parseFloat(average(allData.map(d => d.ph)).toFixed(1));

   // Most recent measurement per node
   const latestPerNode: Record<string, (typeof allData)[0]> = {};
   for (const row of allData) {
      const prev = latestPerNode[row.node_uuid];
      if (!prev || (row.timestamp ?? 0) > (prev.timestamp ?? 0)) {
         latestPerNode[row.node_uuid] = row;
      }
   }

   const activeSensors = nodes.map(node => {
      const latest = latestPerNode[node.uuid];
      return {
         id: node.uuid,
         name: node.name,
         plantType: node.plantations[0]?.name ?? '',
         humidity: latest?.humidity ?? 0,
         ph: latest?.ph ?? 0
      };
   });

   return {
      gardenName: 'Mon Jardin',
      activeSensorsCount: nodes.length,
      metrics: [
         {
            id: 'humidity',
            title: 'Humidité',
            rawValue: avgHumidity,
            value: `${avgHumidity}%`,
            iconKey: 'humidity',
            iconBgColor: '#3b82f6',
            idealRange: [50, 70],
            unit: '%'
         },
         {
            id: 'nitrogen',
            title: 'Azote',
            rawValue: avgAzote,
            value: `${avgAzote} ppm`,
            iconKey: 'nitrogen',
            iconBgColor: '#22c55e',
            idealRange: [30, 60],
            unit: 'ppm'
         },
         {
            id: 'ph',
            title: 'pH',
            rawValue: avgPh,
            value: `${avgPh}`,
            iconKey: 'ph',
            iconBgColor: '#14b8a6',
            idealRange: [6.0, 7.0]
         }
      ],
      advice: {
         title: 'Conseils du jour',
         items: [
            "Arrosez vos tomates tôt le matin pour éviter l'évaporation",
            "Votre pelouse pourrait bénéficier d'un apport en azote",
            'Le pH de vos roses est optimal pour la floraison'
         ]
      },
      activeSensors
   };
}
