import Constants from 'expo-constants';
import { Platform } from 'react-native';

/** IP de l’émulateur Android → machine hôte (Docker / uvicorn sur le Mac). */
const ANDROID_EMULATOR_HOST = '10.0.2.2';

function getDevHost(): string | null {
   const hostUri =
      Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
   if (!hostUri) return null;

   const host = hostUri.split(':')[0];
   if (!host || host === 'localhost' || host === '127.0.0.1') return null;
   return host;
}

function getDefaultBaseUrl(): string {
   const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL;
   if (fromEnv) return fromEnv.replace(/\/$/, '');

   if (!__DEV__) return 'https://soil-kingdom.noan-server.com';

   const host = getDevHost();
   if (host) return `http://${host}:8000`;

   if (Platform.OS === 'android') {
      return `http://${ANDROID_EMULATOR_HOST}:8000`;
   }

   return 'http://localhost:8000';
}

export const API_BASE_URL = 'https://soil-kingdom.noan-server.com';
