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
   coverageRadius?: number;
   status?: string;
   lastSeen?: string;
}
