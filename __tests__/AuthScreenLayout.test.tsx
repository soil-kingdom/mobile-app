import React from 'react';
import { View, Text } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { AuthScreenLayout } from '../modules/auth/components/AuthScreenLayout';
import { MOCK_COLORS } from '../testing/tabMocks';

const mockBack = jest.fn();

jest.mock('expo-router', () => ({
   useRouter: () => ({ back: mockBack })
}));

jest.mock('react-native-safe-area-context', () => ({
   useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 })
}));

jest.mock('../theme', () => ({
   useThemeColors: () => MOCK_COLORS
}));

jest.mock('expo-linear-gradient', () => {
   // eslint-disable-next-line @typescript-eslint/no-require-imports
   const React = require('react');
   // eslint-disable-next-line @typescript-eslint/no-require-imports
   const { View } = require('react-native');
   return {
      LinearGradient: (props: Record<string, unknown>) =>
         React.createElement(View, props)
   };
});

describe('AuthScreenLayout', () => {
   beforeEach(() => {
      mockBack.mockClear();
   });

   it('renders title and subtitle', () => {
      render(
         <AuthScreenLayout
            title="Connexion"
            subtitle="Connectez-vous à votre compte"
         >
            <></>
         </AuthScreenLayout>
      );

      expect(screen.getByText('Connexion')).toBeTruthy();
      expect(screen.getByText('Connectez-vous à votre compte')).toBeTruthy();
   });

   it('renders children', () => {
      render(
         <AuthScreenLayout title="Test" subtitle="Sub">
            <View testID="child">
               <Text>Child content</Text>
            </View>
         </AuthScreenLayout>
      );

      expect(screen.getByTestId('child')).toBeTruthy();
      expect(screen.getByText('Child content')).toBeTruthy();
   });

   it('calls router.back when Retour is pressed', () => {
      render(
         <AuthScreenLayout title="Test" subtitle="Sub">
            <></>
         </AuthScreenLayout>
      );

      fireEvent.press(screen.getByText('Retour'));

      expect(mockBack).toHaveBeenCalledTimes(1);
   });
});