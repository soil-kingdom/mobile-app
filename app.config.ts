import type { ExpoConfig } from 'expo/config';

const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
const androidConfig: ExpoConfig['android'] & { usesCleartextTraffic: boolean } =
   {
      adaptiveIcon: {
         backgroundColor: '#8AAF92',
         foregroundImage: './assets/images/android-icon-foreground.png',
         backgroundImage: './assets/images/android-icon-background.png',
         monochromeImage: './assets/images/android-icon-monochrome.png'
      },
      permissions: ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION'],
      config: googleMapsApiKey
         ? {
              googleMaps: {
                 apiKey: googleMapsApiKey
              }
           }
         : undefined,
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      usesCleartextTraffic: true,
      package: 'com.anonymous.soilkingdommobileapp'
   };

const config: ExpoConfig = {
   name: 'soil-kingdom-mobile-app',
   slug: 'soil-kingdom-mobile-app',
   version: '1.0.0',
   orientation: 'portrait',
   icon: './assets/images/icon.png',
   scheme: 'soilkingdommobileapp',
   userInterfaceStyle: 'automatic',
   newArchEnabled: true,
   ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.anonymous.soilkingdommobileapp',
      infoPlist: {
         NSAppTransportSecurity: {
            NSAllowsArbitraryLoads: true
         }
      }
   },
   android: androidConfig,
   web: {
      output: 'static',
      favicon: './assets/images/favicon.png'
   },
   plugins: [
      'expo-router',
      [
         'expo-splash-screen',
         {
            image: './assets/images/splash-icon.png',
            imageWidth: 200,
            resizeMode: 'contain',
            backgroundColor: '#8AAF92'
         }
      ]
   ],
   experiments: {
      typedRoutes: true,
      reactCompiler: true
   }
};

export default config;
