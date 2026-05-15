import { login, signup, logout } from '../modules/auth/core/authService';

const mockPost = jest.fn();

jest.mock('../api/httpClient', () => ({
   client: {
      post: (...args: unknown[]) => mockPost(...args)
   }
}));

describe('authService', () => {
   beforeEach(() => {
      mockPost.mockReset();
   });

   describe('login', () => {
      it('sends form-urlencoded body and returns tokens', async () => {
         mockPost.mockResolvedValue({
            data: {
               access_token: 'at-123',
               refresh_token: 'rt-456'
            }
         });

         const result = await login({
            username: 'user@test.com',
            password: 'secret123'
         });

         expect(mockPost).toHaveBeenCalledWith(
            '/user/login',
            expect.any(URLSearchParams),
            { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
         );
         const body = mockPost.mock.calls[0][1] as URLSearchParams;
         expect(body.get('username')).toBe('user@test.com');
         expect(body.get('password')).toBe('secret123');

         expect(result).toEqual({
            accessToken: 'at-123',
            refreshToken: 'rt-456'
         });
      });
   });

   describe('signup', () => {
      it('sends JSON body and returns tokens and user', async () => {
         mockPost.mockResolvedValue({
            data: {
               uuid: 'user-uuid-1',
               username: 'Jean Dupont',
               email: 'jean@test.com',
               access_token: 'at-789',
               refresh_token: 'rt-012'
            }
         });

         const result = await signup({
            username: 'Jean Dupont',
            email: 'jean@test.com',
            password: 'pass123'
         });

         expect(mockPost).toHaveBeenCalledWith('/user/register', {
            username: 'Jean Dupont',
            email: 'jean@test.com',
            password: 'pass123'
         });

         expect(result.tokens).toEqual({
            accessToken: 'at-789',
            refreshToken: 'rt-012'
         });
         expect(result.user).toEqual({
            uuid: 'user-uuid-1',
            username: 'Jean Dupont',
            email: 'jean@test.com'
         });
      });
   });

   describe('logout', () => {
      it('calls POST /user/logout', async () => {
         mockPost.mockResolvedValue(undefined);

         await logout();

         expect(mockPost).toHaveBeenCalledWith('/user/logout');
      });
   });
});
