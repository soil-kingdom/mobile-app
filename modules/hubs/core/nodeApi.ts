import { client } from '@/api/httpClient';

export interface PlantationDto {
   uuid: string;
   name: string;
}

export interface NodeDto {
   uuid: string;
   hub_uuid: string;
   name: string;
   plantations: PlantationDto[];
   latitude: number | null;
   longitude: number | null;
   status: string;
   last_seen: string | null;
}

export interface NodeDataDto {
   node_uuid: string;
   timestamp: number | null;
   azote: number;
   phosphore: number;
   potassium: number;
   temp: number;
   ph: number;
   humidity: number;
}

// POST /node/register — returns server public key (hex string)
export async function registerNode(
   uuid: string,
   name: string,
   hubUuid: string
): Promise<string> {
   const res = await client.post<string>('/node/register', {
      uuid,
      name,
      hub_uuid: hubUuid
   });
   return res.data;
}

// GET /node
export async function getNodes(): Promise<NodeDto[]> {
   const res = await client.get<NodeDto[]>('/node');
   return res.data;
}

// GET /node/{node_uuid}/data?startDate=&endDate=
export async function getNodeData(
   nodeUuid: string,
   startDate: number,
   endDate: number
): Promise<NodeDataDto[]> {
   const res = await client.get<NodeDataDto[]>(`/node/${nodeUuid}/data`, {
      params: { startDate, endDate }
   });
   return res.data;
}

// GET /node/data?startDate=&endDate=
export async function getAllNodeData(
   startDate: number,
   endDate: number
): Promise<NodeDataDto[]> {
   const res = await client.get<NodeDataDto[]>('/node/data', {
      params: { startDate, endDate }
   });
   return res.data;
}

// PUT /node/{node_uuid}
export async function updateNode(
   nodeUuid: string,
   data: { name?: string; latitude?: number; longitude?: number }
): Promise<void> {
   await client.put(`/node/${nodeUuid}`, data);
}

// GET /node/plantations
export async function getPlantations(): Promise<PlantationDto[]> {
   const res = await client.get<PlantationDto[]>('/node/plantations');
   return res.data;
}

// POST /node/{node_uuid}/plantation
export async function linkPlantation(
   nodeUuid: string,
   plantationUuid: string
): Promise<void> {
   await client.post(`/node/${nodeUuid}/plantation`, {
      plantation_uuid: plantationUuid
   });
}

// DELETE /node/{node_uuid}/plantation/{plantation_uuid}
export async function unlinkPlantation(
   nodeUuid: string,
   plantationUuid: string
): Promise<void> {
   await client.delete(`/node/${nodeUuid}/plantation/${plantationUuid}`);
}

// DELETE /node/{node_uuid}/data
export async function deleteNodeData(nodeUuid: string): Promise<void> {
   await client.delete(`/node/${nodeUuid}/data`);
}

// POST /node/{node_uuid}/coordinates
export async function setNodeCoordinates(
   nodeUuid: string,
   latitude: number,
   longitude: number
): Promise<void> {
   await client.post(`/node/${nodeUuid}/coordinates`, { latitude, longitude });
}
