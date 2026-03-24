import Constants from 'expo-constants';

function getDevHost(): string | null {
   const hostUri =
      Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
   if (!hostUri) return null;

   const host = hostUri.split(':')[0];
   if (!host || host === 'localhost') return null;
   return host;
}

function getDefaultBaseUrl(): string {
   if (!__DEV__) return 'http://localhost:8000';

   const host = getDevHost();

   if (host) return `http://${host}:8000`;

   return 'http://localhost:8000';
}

export const API_BASE_URL =
   process.env.EXPO_PUBLIC_API_URL ?? getDefaultBaseUrl();
