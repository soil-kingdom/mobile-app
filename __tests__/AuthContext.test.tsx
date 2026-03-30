import React from 'react';
import {
   View,
   Text,
   Pressable
} from 'react-native';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { AuthProvider, useAuth } from '../modules/auth/core/AuthContext';

const mockGetTokens = jest.fn();
const mockSetTokens = jest.fn();
const mockClearTokens = jest.fn();
const mockLogin = jest.fn();
const mockSignup = jest.fn();
const mockLogout = jest.fn();

jest.mock('../modules/auth/core/tokenStore', () => ({
   getTokens: (...args: unknown[]) => mockGetTokens(...args),
   setTokens: (...args: unknown[]) => mockSetTokens(...args),
   clearTokens: (...args: unknown[]) => mockClearTokens(...args)
}));

jest.mock('../modules/auth/core/authService', () => ({
   login: (...args: unknown[]) => mockLogin(...args),
   signup: (...args: unknown[]) => mockSignup(...args),
   logout: (...args: unknown[]) => mockLogout(...args)
}));

function TestConsumer() {
   const auth = useAuth();
   return (
      <View>
         <Text testID="status">{auth.status}</Text>
         <Text testID="signed-in">
            {String(auth.status === 'signed_in')}
         </Text>
         <Pressable
            testID="sign-in"
            onPress={() =>
               auth.signIn({ username: 'a@b.com', password: 'pwd' })
            }
         />
         <Pressable
            testID="sign-up"
            onPress={() =>
               auth.signUp({
                  username: 'Test',
                  email: 'a@b.com',
                  password: 'pwd'
               })
            }
         />
         <Pressable testID="sign-out" onPress={() => auth.signOut()} />
      </View>
   );
}

describe('AuthContext', () => {
   beforeEach(() => {
      jest.clearAllMocks();
      mockGetTokens.mockResolvedValue(null);
   });

   it('throws when useAuth is used outside AuthProvider', () => {
      expect(() => render(<TestConsumer />)).toThrow(
         'useAuth must be used within AuthProvider'
      );
   });

   it('starts with loading then signed_out when no tokens', async () => {
      mockGetTokens.mockResolvedValue(null);

      render(
         <AuthProvider>
            <TestConsumer />
         </AuthProvider>
      );

      await waitFor(() => {
         expect(mockGetTokens).toHaveBeenCalled();
      });

      await waitFor(() => {
         const status = screen.getByTestId('status');
         expect(status).toBeTruthy();
         expect(status.props.children).toBe('signed_out');
      });
   });

   it('starts with loading then signed_in when tokens exist', async () => {
      mockGetTokens.mockResolvedValue({
         accessToken: 'at',
         refreshToken: 'rt'
      });

      render(
         <AuthProvider>
            <TestConsumer />
         </AuthProvider>
      );

      await waitFor(() => {
         const signedIn = screen.getByTestId('signed-in');
         expect(signedIn.props.children).toBe('true');
      });
   });

   it('signIn calls login, setTokens, and updates state', async () => {
      mockGetTokens.mockResolvedValue(null);
      mockLogin.mockResolvedValue({
         accessToken: 'new-at',
         refreshToken: 'new-rt'
      });
      mockSetTokens.mockResolvedValue(undefined);

      render(
         <AuthProvider>
            <TestConsumer />
         </AuthProvider>
      );

      await waitFor(() => {
         expect(screen.getByTestId('status').props.children).toBe('signed_out');
      });

      fireEvent.press(screen.getByTestId('sign-in'));

      await waitFor(() => {
         expect(mockLogin).toHaveBeenCalledWith({
            username: 'a@b.com',
            password: 'pwd'
         });
         expect(mockSetTokens).toHaveBeenCalledWith({
            accessToken: 'new-at',
            refreshToken: 'new-rt'
         });
      });

      await waitFor(() => {
         expect(screen.getByTestId('signed-in').props.children).toBe('true');
      });
   });

   it('signOut calls logout, clearTokens, and updates state', async () => {
      mockGetTokens.mockResolvedValue({
         accessToken: 'at',
         refreshToken: 'rt'
      });
      mockLogout.mockResolvedValue(undefined);
      mockClearTokens.mockResolvedValue(undefined);

      render(
         <AuthProvider>
            <TestConsumer />
         </AuthProvider>
      );

      await waitFor(() => {
         expect(screen.getByTestId('signed-in').props.children).toBe('true');
      });

      fireEvent.press(screen.getByTestId('sign-out'));

      await waitFor(() => {
         expect(mockLogout).toHaveBeenCalled();
         expect(mockClearTokens).toHaveBeenCalled();
      });

      await waitFor(() => {
         expect(screen.getByTestId('status').props.children).toBe('signed_out');
      });
   });
});
