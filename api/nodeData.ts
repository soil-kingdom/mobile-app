import { client } from './httpClient';

/**
 * Node measurement row — matches backend `NodeDataDto` (`node_uuid`, unix `timestamp` in seconds).
 */
export interface NodeDataRow {
   node_uuid: string;
   timestamp: number;
   azote: number;
   phosphore: number;
   potassium: number;
   temp: number;
   ph: number;
   humidity: number;
}

/** Mesures de tous les nœuds de l’utilisateur sur la plage demandée (`GET /node/data`). */
export async function fetchNodeDataInRange(
   startDate: number,
   endDate: number
): Promise<NodeDataRow[]> {
   const { data } = await client.get<NodeDataRow[]>('/node/data', {
      params: { startDate, endDate }
   });
   return data;
}
