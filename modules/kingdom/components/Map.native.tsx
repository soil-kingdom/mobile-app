import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useThemeColors } from '@/theme';

interface LatLng {
   latitude: number;
   longitude: number;
}

interface Region extends LatLng {
   latitudeDelta: number;
   longitudeDelta: number;
}

export interface KingdomSensor {
   id: string;
   name: string;
   position: LatLng;
   plantType?: string;
   humidity?: number;
   ph?: number;
}

interface KingdomMapProps {
   sensors: KingdomSensor[];
   center?: LatLng;
   zoomDelta?: number;
   isAddMode?: boolean;
   onSelectSensor?: (id: string) => void;
   onAddPoint?: (position: LatLng) => void;
}

const DEFAULT_CENTER: LatLng = {
   latitude: 48.8566,
   longitude: 2.3522
};

const DEFAULT_DELTA = {
   latitudeDelta: 0.01,
   longitudeDelta: 0.01
};

export function KingdomMap({
   sensors,
   center,
   zoomDelta,
   isAddMode = false,
   onSelectSensor,
   onAddPoint
}: KingdomMapProps) {
   const colors = useThemeColors();
   const mapRef = useRef<MapView | null>(null);

   const initialRegion = useMemo<Region>(() => {
      const target = center ?? sensors[0]?.position ?? DEFAULT_CENTER;
      const delta = zoomDelta ?? DEFAULT_DELTA.latitudeDelta;

      return {
         latitude: target.latitude,
         longitude: target.longitude,
         latitudeDelta: delta,
         longitudeDelta: delta
      };
   }, [center, sensors, zoomDelta]);

   useEffect(() => {
      if (!mapRef.current || !center) {
         return;
      }

      const delta = zoomDelta ?? DEFAULT_DELTA.latitudeDelta;
      mapRef.current.animateToRegion(
         {
            latitude: center.latitude,
            longitude: center.longitude,
            latitudeDelta: delta,
            longitudeDelta: delta
         },
         250
      );
   }, [center, zoomDelta]);

   const handleMapPress = (event: any) => {
      if (!isAddMode || !onAddPoint) {
         return;
      }

      onAddPoint(event.nativeEvent.coordinate);
   };

   return (
      <View
         style={[
            styles.card,
            {
               backgroundColor: colors.background,
               borderColor: colors.border,
               shadowColor: '#000000'
            }
         ]}
      >
         <MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={initialRegion}
            onPress={handleMapPress}
            showsCompass
            showsUserLocation
         >
            {sensors.map(sensor => (
               <Marker
                  key={sensor.id}
                  coordinate={sensor.position}
                  onPress={() => onSelectSensor?.(sensor.id)}
                  tracksViewChanges={false}
               >
                  <View
                     style={[
                        styles.marker,
                        {
                           backgroundColor: colors.brand.primary,
                           borderColor: colors.background
                        }
                     ]}
                  >
                     <Text style={styles.markerLabel}>
                        {sensor.name.trim().charAt(0).toUpperCase() || 'S'}
                     </Text>
                  </View>
               </Marker>
            ))}
         </MapView>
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
   },
   marker: {
      width: 38,
      height: 38,
      borderRadius: 19,
      borderWidth: 2,
      alignItems: 'center',
      justifyContent: 'center'
   },
   markerLabel: {
      color: '#ffffff',
      fontWeight: '700',
      fontSize: 14
   }
});

export default KingdomMap;
