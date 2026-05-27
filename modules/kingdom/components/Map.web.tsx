import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useThemeColors } from '@/theme';
import type { KingdomSensorBean } from '../beans/KingdomSensor';

type LeafletModule = typeof import('leaflet');

interface LatLng {
   latitude: number;
   longitude: number;
}

export type { KingdomSensorBean as KingdomSensor } from '../beans/KingdomSensor';

interface KingdomMapProps {
   sensors: KingdomSensorBean[];
   center?: LatLng;
   selectedSensorId?: string | null;
   zoomDelta?: number;
   isAddMode?: boolean;
   containerStyle?: ViewStyle;
   mapHeight?: number;
   onSelectSensor?: (id: string) => void;
   onAddPoint?: (position: LatLng) => void;
}

const DEFAULT_CENTER: LatLng = {
   latitude: 48.8566,
   longitude: 2.3522
};

const DEFAULT_ZOOM = 16;

let leafletCssLoaded = false;

export function KingdomMap({
   sensors,
   center,
   selectedSensorId,
   zoomDelta,
   isAddMode = false,
   containerStyle,
   mapHeight,
   onSelectSensor,
   onAddPoint
}: KingdomMapProps) {
   const colors = useThemeColors();
   const mapContainerRef = useRef<HTMLDivElement | null>(null);
   const mapRef = useRef<any>(null);
   const markersRef = useRef<any[]>([]);
   const coverageCirclesRef = useRef<any[]>([]);
   const leafletRef = useRef<LeafletModule | null>(null);

   const targetCenter = useMemo(() => {
      return center ?? sensors[0]?.position ?? DEFAULT_CENTER;
   }, [center, sensors]);

   useEffect(() => {
      if (typeof window === 'undefined') {
         return;
      }

      let isMounted = true;

      const initMap = async () => {
         if (!mapContainerRef.current || mapRef.current) {
            return;
         }

         const leaflet = await import('leaflet');
         if (!isMounted || !mapContainerRef.current) {
            return;
         }

         leafletRef.current = leaflet;

         if (!leafletCssLoaded) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
            document.head.appendChild(link);
            leafletCssLoaded = true;
         }

         const map = leaflet.map(mapContainerRef.current, {
            center: [targetCenter.latitude, targetCenter.longitude],
            zoom: DEFAULT_ZOOM,
            zoomControl: true
         });

         leaflet
            .tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
               attribution: '&copy; OpenStreetMap contributors',
               maxZoom: 19
            })
            .addTo(map);

         map.on('click', (event: any) => {
            if (!isAddMode || !onAddPoint) {
               return;
            }

            onAddPoint({
               latitude: event.latlng.lat,
               longitude: event.latlng.lng
            });
         });

         mapRef.current = map;
      };

      void initMap();

      return () => {
         isMounted = false;
         if (mapRef.current) {
            mapRef.current.remove();
            mapRef.current = null;
         }
      };
   }, [isAddMode, onAddPoint, targetCenter.latitude, targetCenter.longitude]);

   useEffect(() => {
      if (!mapRef.current || !leafletRef.current) {
         return;
      }

      const zoom = zoomDelta
         ? Math.max(4, Math.round(16 - zoomDelta * 100))
         : DEFAULT_ZOOM;
      mapRef.current.setView(
         [targetCenter.latitude, targetCenter.longitude],
         zoom
      );
   }, [targetCenter, zoomDelta]);

   useEffect(() => {
      if (!mapRef.current || !leafletRef.current) {
         return;
      }

      const DEFAULT_COVERAGE_RADIUS = 20;
      const leaflet = leafletRef.current;

      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];
      coverageCirclesRef.current.forEach(c => c.remove());
      coverageCirclesRef.current = [];

      sensors.forEach(sensor => {
         const isSelected = selectedSensorId === sensor.id;
         const fillColor = isSelected ? '#0ea5e9' : colors.brand.primary;
         const coverageRadius =
            sensor.coverageRadius ?? DEFAULT_COVERAGE_RADIUS;

         // Coverage zone — real-world circle in metres
         const zone = leaflet.circle(
            [sensor.position.latitude, sensor.position.longitude],
            {
               radius: coverageRadius,
               color: fillColor,
               weight: 1.5,
               opacity: 0.5,
               fillColor,
               fillOpacity: 0.12,
               interactive: false
            }
         );
         zone.addTo(mapRef.current);
         coverageCirclesRef.current.push(zone);

         // Marker — smaller pin on top of the zone
         const marker = leaflet.circleMarker(
            [sensor.position.latitude, sensor.position.longitude],
            {
               radius: isSelected ? 8 : 6,
               color: '#ffffff',
               weight: isSelected ? 3 : 2,
               fillColor,
               fillOpacity: 1
            }
         );

         marker.bindTooltip(sensor.name, {
            direction: 'top',
            offset: [0, -10]
         });
         marker.on('click', () => {
            onSelectSensor?.(sensor.id);
         });

         marker.addTo(mapRef.current);
         if (isSelected) {
            marker.openTooltip();
         }
         markersRef.current.push(marker);
      });
   }, [colors.brand.primary, onSelectSensor, selectedSensorId, sensors]);

   return (
      <View
         style={[
            styles.card,
            {
               backgroundColor: colors.background,
               borderColor: colors.border,
               shadowColor: '#000000'
            },
            containerStyle
         ]}
      >
         <div
            ref={mapContainerRef}
            style={
               {
                  ...styles.map,
                  ...(mapHeight != null ? { height: mapHeight } : {})
               } as unknown as React.CSSProperties
            }
         />
      </View>
   );
}

const styles = StyleSheet.create({
   card: {
      marginHorizontal: 16,
      marginTop: 16,
      borderWidth: 1,
      borderRadius: 24,
      overflow: 'hidden',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.18,
      shadowRadius: 18,
      elevation: 8
   },
   map: {
      width: '100%',
      height: 500
   }
});

export default KingdomMap;
