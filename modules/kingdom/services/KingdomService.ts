import { getNodes, getNodeData } from '../../hubs/core/nodeApi';
import type { KingdomSensorBean } from '../beans/KingdomSensor';

export async function getKingdomSensors(): Promise<KingdomSensorBean[]> {
   const nodes = await getNodes();

   const endDate = Math.floor(Date.now() / 1000);
   const startDate = endDate - 24 * 60 * 60;

   return Promise.all(
      nodes.map(async node => {
         let humidity: number | undefined;
         let ph: number | undefined;

         try {
            const data = await getNodeData(node.uuid, startDate, endDate);
            if (data.length > 0) {
               const latest = data[data.length - 1];
               humidity = latest.humidity;
               ph = latest.ph;
            }
         } catch {
            // per-node data fetch failure is non-fatal
         }

         return {
            id: node.uuid,
            name: node.name,
            position: {
               latitude: node.latitude ?? 0,
               longitude: node.longitude ?? 0
            },
            plantType: node.plantations[0]?.name,
            humidity,
            ph,
            status: node.status,
            lastSeen: node.last_seen ?? undefined
         } satisfies KingdomSensorBean;
      })
   );
}
