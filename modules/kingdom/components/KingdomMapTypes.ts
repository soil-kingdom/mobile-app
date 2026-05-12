export interface LatLng {
   latitude: number;
   longitude: number;
}

export interface KingdomSensor {
   id: string;
   name: string;
   position: LatLng;
   plantType?: string;
   humidity?: number;
   ph?: number;
}

export interface KingdomMapProps {
   sensors: KingdomSensor[];
   center?: LatLng;
   zoomDelta?: number;
   isAddMode?: boolean;
   onSelectSensor?: (id: string) => void;
   onAddPoint?: (position: LatLng) => void;
}
