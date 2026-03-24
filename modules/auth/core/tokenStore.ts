import * as SecureStore from 'expo-secure-store';

export type AuthTokens = {
   accessToken: string;
   refreshToken: string;
};

const ACCESS_TOKEN_KEY = 'auth.accessToken';
const REFRESH_TOKEN_KEY = 'auth.refreshToken';

let memoryTokens: AuthTokens | null = null;

export async function getTokens(): Promise<AuthTokens | null> {
   if (memoryTokens) return memoryTokens;
   const [accessToken, refreshToken] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.getItemAsync(REFRESH_TOKEN_KEY)
   ]);

   if (!accessToken || !refreshToken) return null;
   memoryTokens = { accessToken, refreshToken };
   return memoryTokens;
}

export async function setTokens(tokens: AuthTokens): Promise<void> {
   memoryTokens = tokens;
   await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken)
   ]);
}

export async function clearTokens(): Promise<void> {
   memoryTokens = null;
   await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY)
   ]);
}
