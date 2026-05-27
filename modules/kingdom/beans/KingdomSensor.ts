export interface KingdomSensorBean {
   id: string;
   name: string;
   position: {
      latitude: number;
      longitude: number;
   };
   plantType?: string;
   humidity?: number;
   ph?: number;
   status?: string;
   lastSeen?: string;
}
