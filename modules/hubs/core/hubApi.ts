import { client } from '@/api/httpClient';

export interface HubDto {
   uuid: string;
   name: string;
   nbNodes: number;
}

// POST /hub/register
export async function registerHub(uuid: string, name: string): Promise<void> {
   await client.post('/hub/register', { uuid, name });
}

// GET /hub
export async function getHubs(): Promise<HubDto[]> {
   const res = await client.get<HubDto[]>('/hub');
   return res.data;
}

// GET /hub/{hub_uuid}/nodes
export async function getHubNodes(hubUuid: string): Promise<string[]> {
   const res = await client.get<string[]>(`/hub/${hubUuid}/nodes`);
   return res.data;
}
