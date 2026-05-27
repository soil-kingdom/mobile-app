import React, { useMemo } from 'react';
import { StyleSheet, View, Platform, type ViewStyle } from 'react-native';
import { useThemeColors } from '@/theme';
import WebView from 'react-native-webview';
import type { KingdomSensorBean } from '../beans/KingdomSensor';

export type { KingdomSensorBean as KingdomSensor } from '../beans/KingdomSensor';

interface LatLng {
   latitude: number;
   longitude: number;
}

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

function buildHtml(
   sensors: KingdomSensorBean[],
   center?: LatLng,
   selectedSensorId?: string | null
) {
   const safeSensors = JSON.stringify(sensors).replace(/</g, '\\u003c');
   const safeCenter = JSON.stringify(center ?? DEFAULT_CENTER).replace(
      /</g,
      '\\u003c'
   );
   const safeSelectedSensorId = JSON.stringify(
      selectedSensorId ?? null
   ).replace(/</g, '\\u003c');

   return `
<!doctype html>
<html>
  <head>
    <meta name="viewport" content="initial-scale=1.0, maximum-scale=1.0">
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <style>
      html,body,#map { height: 100%; margin:0; padding:0 }
      .marker-label{color:#fff;font-weight:700}
    </style>
  </head>
  <body>
    <div id="map"></div>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script>
      const sensors = ${safeSensors};
      const center = ${safeCenter};
      const selectedSensorId = ${safeSelectedSensorId};
      const map = L.map('map').setView([center.latitude, center.longitude], 16);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      const DEFAULT_COVERAGE_RADIUS = 20;
      const markers = {};
      sensors.forEach(s => {
        const isSelected = selectedSensorId && selectedSensorId === s.id;
        const coverageRadius = s.coverageRadius ?? DEFAULT_COVERAGE_RADIUS;

        // Coverage zone — translucent circle in real-world metres
        L.circle([s.position.latitude, s.position.longitude], {
          radius: coverageRadius,
          color: isSelected ? '#0ea5e9' : '#059669',
          weight: 1.5,
          opacity: 0.5,
          fillColor: isSelected ? '#0ea5e9' : '#059669',
          fillOpacity: 0.12,
          interactive: false
        }).addTo(map);

        // Marker — smaller pin on top of the zone
        const m = L.circleMarker([s.position.latitude, s.position.longitude], {
          radius: isSelected ? 8 : 6,
          color: '#ffffff',
          weight: isSelected ? 3 : 2,
          fillColor: isSelected ? '#0ea5e9' : '#059669',
          fillOpacity: 1
        }).addTo(map);
        m.bindTooltip(s.name, { direction: 'top', offset: [0, -10] });
        m.on('click', () => {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'select', id: s.id }));
        });
        markers[s.id] = m;

        if (isSelected) {
          m.openTooltip();
        }
      });

      map.on('click', (e) => {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'mapClick', lat: e.latlng.lat, lng: e.latlng.lng }));
      });
    </script>
  </body>
</html>
`;
}

export function KingdomMap({
   sensors,
   center,
   selectedSensorId,
   containerStyle,
   mapHeight,
   onSelectSensor,
   onAddPoint
}: KingdomMapProps) {
   const colors = useThemeColors();

   const html = useMemo(
      () => buildHtml(sensors, center, selectedSensorId),
      [sensors, center, selectedSensorId]
   );

   const handleMessage = (event: any) => {
      try {
         const data = JSON.parse(event.nativeEvent.data);
         if (data?.type === 'select' && data.id) {
            onSelectSensor?.(data.id);
         } else if (data?.type === 'mapClick' && data.lat && data.lng) {
            onAddPoint?.({ latitude: data.lat, longitude: data.lng });
         }
      } catch (e) {
         // ignore
      }
   };

   return (
      <View
         style={[
            styles.card,
            { backgroundColor: colors.background, borderColor: colors.border },
            containerStyle
         ]}
         // Capture touch events so parent ScrollView doesn't steal gestures
         onStartShouldSetResponder={() => true}
         onMoveShouldSetResponder={() => true}
         onResponderTerminationRequest={() => false}
      >
         <WebView
            originWhitelist={['*']}
            source={{ html }}
            style={[
               styles.map,
               mapHeight != null ? { height: mapHeight } : undefined
            ]}
            onMessage={handleMessage}
            javaScriptEnabled
            domStorageEnabled
            allowFileAccess
            allowUniversalAccessFromFileURLs
            // allow nested scrolling on Android so map can pan inside ScrollView
            nestedScrollEnabled={true}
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
      height: 500,
      backgroundColor: Platform.OS === 'android' ? '#eeeeee' : undefined
   }
});

export default KingdomMap;
