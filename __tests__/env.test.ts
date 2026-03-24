describe('config/env', () => {
   const originalEnv = process.env;

   beforeEach(() => {
      jest.resetModules();
      process.env = { ...originalEnv };
   });

   afterEach(() => {
      process.env = originalEnv;
   });

   it('uses EXPO_PUBLIC_API_URL when set', () => {
      process.env.EXPO_PUBLIC_API_URL = 'https://api.example.com';

      const { API_BASE_URL } = require('../config/env');

      expect(API_BASE_URL).toBe('https://api.example.com');
   });

   it('returns a valid URL when EXPO_PUBLIC_API_URL not set', () => {
      delete process.env.EXPO_PUBLIC_API_URL;

      const { API_BASE_URL } = require('../config/env');

      expect(API_BASE_URL).toMatch(/^https?:\/\/.+/);
   });
});
