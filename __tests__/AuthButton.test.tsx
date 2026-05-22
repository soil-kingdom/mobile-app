import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AuthButton } from '../modules/auth/components/AuthButton';
import { MOCK_COLORS } from '../testing/tabMocks';

jest.mock('expo-linear-gradient', () => {
   // eslint-disable-next-line @typescript-eslint/no-require-imports
   const { View } = require('react-native');
   return {
      LinearGradient: (props: any) => <View {...props} />
   };
});

jest.mock('../theme', () => ({
   useThemeColors: () => MOCK_COLORS
}));

describe('AuthButton', () => {
   it('renders label text', () => {
      const { getByText } = render(
         <AuthButton label="Se connecter" onPress={() => {}} />
      );
      expect(getByText('Se connecter')).toBeTruthy();
   });

   it('calls onPress when pressed', () => {
      const onPress = jest.fn();
      const { getByText } = render(
         <AuthButton label="Se connecter" onPress={onPress} />
      );

      fireEvent.press(getByText('Se connecter'));
      expect(onPress).toHaveBeenCalledTimes(1);
   });

   it('shows loading indicator when loading', () => {
      const { queryByText } = render(
         <AuthButton label="Se connecter" onPress={() => {}} loading />
      );
      expect(queryByText('Se connecter')).toBeNull();
   });

   it('renders outline variant', () => {
      const { getByText } = render(
         <AuthButton
            label="Créer un compte"
            onPress={() => {}}
            variant="outline"
         />
      );
      expect(getByText('Créer un compte')).toBeTruthy();
   });
});
