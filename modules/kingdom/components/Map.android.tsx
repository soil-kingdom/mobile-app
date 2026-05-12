import { useCallback, useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useThemeColors } from '@/theme';
import type { KingdomMapProps } from './KingdomMapTypes';

const DEFAULT_CENTER = { latitude: 48.8566, longitude: 2.3522 };
const DEFAULT_ZOOM = 16;

function zoomFromDelta(zoomDelta?: number) {
   if (zoomDelta == null) {
      return DEFAULT_ZOOM;
   }
   return Math.max(4, Math.round(16 - zoomDelta * 100));
}

/**
 * Leaflet inside WebView avoids Google Maps SDK on Android APK (which can crash
 * without API key).
 */
const LEAFLET_MAP_HTML = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>
html, body, #map { margin: 0; padding: 0; height: 100%; width: 100%; }
</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
(function () {
	var map = null;
	var markersLayer = null;
	var latestCfg = { isAddMode: false };

	function send(obj) {
		if (window.ReactNativeWebView) {
			window.ReactNativeWebView.postMessage(JSON.stringify(obj));
		}
	}

	window.__KINMAP_APPLY = function (cfgJson) {
		var cfg = JSON.parse(cfgJson);
		latestCfg = cfg;

		if (!map) {
			map = L.map('map', { zoomControl: true }).setView(
				[cfg.center.latitude, cfg.center.longitude],
				cfg.zoom || 16
			);
			L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
				maxZoom: 19,
				attribution: '&copy; OpenStreetMap contributors'
			}).addTo(map);
			markersLayer = L.layerGroup().addTo(map);
			map.on('click', function (e) {
				if (!latestCfg.isAddMode) {
					return;
				}
				send({
					type: 'add',
					position: { latitude: e.latlng.lat, longitude: e.latlng.lng }
				});
			});
		}

		map.setView([cfg.center.latitude, cfg.center.longitude], cfg.zoom || 16);

		markersLayer.clearLayers();
		(cfg.sensors || []).forEach(function (s) {
			var marker = L.circleMarker(
				[s.position.latitude, s.position.longitude],
				{
					radius: 14,
					color: '#ffffff',
					weight: 2,
					fillColor: cfg.markerColor || '#059669',
					fillOpacity: 1
				}
			);
			marker.bindTooltip(s.name, { direction: 'top', offset: [0, -10] });
			marker.on('click', function () {
				send({ type: 'select', id: s.id });
			});
			markersLayer.addLayer(marker);
		});
	};
})();
</script>
</body>
</html>`;

export function KingdomMap({
   sensors,
   center,
   zoomDelta,
   isAddMode = false,
   onSelectSensor,
   onAddPoint
}: KingdomMapProps) {
   const colors = useThemeColors();
   const webRef = useRef<WebView>(null);

   const targetCenter = useMemo(
      () => center ?? sensors[0]?.position ?? DEFAULT_CENTER,
      [center, sensors]
   );

   const zoom = useMemo(() => zoomFromDelta(zoomDelta), [zoomDelta]);

   const payload = useMemo(
      () => ({
         center: targetCenter,
         zoom,
         sensors,
         markerColor: colors.brand.primary,
         isAddMode
      }),
      [targetCenter, zoom, sensors, colors.brand.primary, isAddMode]
   );

   const payloadJson = useMemo(() => JSON.stringify(payload), [payload]);

   const injectApply = useCallback(() => {
      const script =
         'window.__KINMAP_APPLY && window.__KINMAP_APPLY(' +
         JSON.stringify(payloadJson) +
         '); true;';
      webRef.current?.injectJavaScript(script);
   }, [payloadJson]);

   useEffect(() => {
      injectApply();
   }, [injectApply]);

   const handleMessage = useCallback(
      (event: { nativeEvent: { data: string } }) => {
         try {
            const msg = JSON.parse(event.nativeEvent.data) as {
               type?: string;
               id?: string;
               position?: { latitude: number; longitude: number };
            };

            if (msg.type === 'select' && msg.id) {
               onSelectSensor?.(msg.id);
            }

            if (msg.type === 'add' && msg.position) {
               onAddPoint?.(msg.position);
            }
         } catch {
            // malformed message from WebView — ignore
         }
      },
      [onSelectSensor, onAddPoint]
   );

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
         <WebView
            ref={webRef}
            style={styles.map}
            originWhitelist={['*']}
            source={{ html: LEAFLET_MAP_HTML }}
            onMessage={handleMessage}
            onLoadEnd={injectApply}
            javaScriptEnabled
            domStorageEnabled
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
      backgroundColor: 'transparent'
   }
});

export default KingdomMap;
