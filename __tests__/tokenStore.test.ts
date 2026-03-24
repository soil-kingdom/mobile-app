import * as SecureStore from 'expo-secure-store';
import {
   getTokens,
   setTokens,
   clearTokens,
   type AuthTokens
} from '../modules/auth/core/tokenStore';

jest.mock('expo-secure-store');

const mockGetItem = SecureStore.getItemAsync as jest.Mock;
const mockSetItem = SecureStore.setItemAsync as jest.Mock;
const mockDeleteItem = SecureStore.deleteItemAsync as jest.Mock;

const TOKENS: AuthTokens = {
   accessToken: 'access-123',
   refreshToken: 'refresh-456'
};

describe('tokenStore', () => {
   beforeEach(() => {
      jest.clearAllMocks();
      mockGetItem.mockResolvedValue(null);
   });

   describe('getTokens', () => {
      it('returns null when no tokens stored', async () => {
         mockGetItem.mockResolvedValue(null);

         const result = await getTokens();

         expect(result).toBeNull();
      });

      it('returns null when only access token is stored', async () => {
         mockGetItem
            .mockResolvedValueOnce(TOKENS.accessToken)
            .mockResolvedValueOnce(null);

         const result = await getTokens();

         expect(result).toBeNull();
      });

      it('returns tokens when both are stored', async () => {
         mockGetItem
            .mockResolvedValueOnce(TOKENS.accessToken)
            .mockResolvedValueOnce(TOKENS.refreshToken);

         const result = await getTokens();

         expect(result).toEqual(TOKENS);
      });
   });

   describe('setTokens', () => {
      it('stores both tokens', async () => {
         mockSetItem.mockResolvedValue(undefined);

         await setTokens(TOKENS);

         expect(mockSetItem).toHaveBeenCalledTimes(2);
         expect(mockSetItem).toHaveBeenCalledWith(
            'auth.accessToken',
            TOKENS.accessToken
         );
         expect(mockSetItem).toHaveBeenCalledWith(
            'auth.refreshToken',
            TOKENS.refreshToken
         );
      });

      it('makes getTokens return cached tokens after set', async () => {
         mockSetItem.mockResolvedValue(undefined);

         await setTokens(TOKENS);

         mockGetItem.mockResolvedValue(null);

         const result = await getTokens();

         expect(result).toEqual(TOKENS);
      });
   });

   describe('clearTokens', () => {
      it('deletes both tokens', async () => {
         mockDeleteItem.mockResolvedValue(undefined);

         await clearTokens();

         expect(mockDeleteItem).toHaveBeenCalledTimes(2);
         expect(mockDeleteItem).toHaveBeenCalledWith('auth.accessToken');
         expect(mockDeleteItem).toHaveBeenCalledWith('auth.refreshToken');
      });

      it('after clear, getTokens returns null', async () => {
         mockGetItem.mockResolvedValue(null);
         mockDeleteItem.mockResolvedValue(undefined);

         await setTokens(TOKENS);
         await clearTokens();

         mockGetItem.mockResolvedValue(null);

         const result = await getTokens();

         expect(result).toBeNull();
      });
   });
});
