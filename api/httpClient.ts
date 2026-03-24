import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL } from '../config/env';
import {
   clearTokens,
   getTokens,
   setTokens
} from '../modules/auth/core/tokenStore';

type RefreshResponse = {
   access_token?: string;
   refresh_token?: string;
   accessToken?: string;
   refreshToken?: string;
};

type RefreshRequest = {
   refresh_token: string;
};

const client = axios.create({
   baseURL: API_BASE_URL,
   timeout: 20_000
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
   if (refreshPromise) return refreshPromise;

   refreshPromise = (async () => {
      const tokens = await getTokens();
      if (!tokens?.refreshToken) return null;

      try {
         const res = await axios.post<RefreshResponse>(
            `${API_BASE_URL}/auth/refresh`,
            { refresh_token: tokens.refreshToken } satisfies RefreshRequest,
            { timeout: 20_000 }
         );

         const accessToken = res.data.access_token ?? res.data.accessToken;
         const refreshToken = res.data.refresh_token ?? res.data.refreshToken;
         if (!accessToken || !refreshToken) return null;

         await setTokens({ accessToken, refreshToken });
         return accessToken;
      } catch {
         await clearTokens();
         return null;
      } finally {
         refreshPromise = null;
      }
   })();

   return refreshPromise;
}

client.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
   const tokens = await getTokens();
   if (tokens?.accessToken) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${tokens.accessToken}`;
   }
   return config;
});

client.interceptors.response.use(
   res => res,
   async (error: AxiosError) => {
      const status = error.response?.status;
      const original = error.config as
         | (InternalAxiosRequestConfig & {
              _retry?: boolean;
           })
         | null;

      if (!original || status !== 401 || original._retry) {
         throw error;
      }

      original._retry = true;
      const newAccessToken = await refreshAccessToken();
      if (!newAccessToken) throw error;

      original.headers = original.headers ?? {};
      original.headers.Authorization = `Bearer ${newAccessToken}`;
      return client.request(original);
   }
);

export { client };
