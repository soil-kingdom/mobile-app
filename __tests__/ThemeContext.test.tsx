import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';
import {
   ThemeProvider,
   useThemeColors,
   useIsDark,
   useThemeMode
} from '../theme/ThemeContext';
import { lightColors, darkColors } from '../theme/colors';

const mockUseColorScheme = jest.fn(() => 'light');
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
   __esModule: true,
   default: () => mockUseColorScheme()
}));

function ThemeConsumer() {
   const colors = useThemeColors();
   const isDark = useIsDark();
   const { mode, setMode } = useThemeMode();
   return (
      <View>
         <Text testID="background">{colors.background}</Text>
         <Text testID="is-dark">{String(isDark)}</Text>
         <Text testID="mode">{mode}</Text>
         <Pressable testID="set-dark" onPress={() => setMode('dark')} />
         <Pressable testID="set-light" onPress={() => setMode('light')} />
      </View>
   );
}

describe('ThemeContext', () => {
   beforeEach(() => {
      mockUseColorScheme.mockReturnValue('light');
   });

   it('provides light colors by default', () => {
      render(
         <ThemeProvider>
            <ThemeConsumer />
         </ThemeProvider>
      );

      expect(screen.getByTestId('background').props.children).toBe(
         lightColors.background
      );
      expect(screen.getByTestId('is-dark').props.children).toBe('false');
      expect(screen.getByTestId('mode').props.children).toBe('system');
   });

   it('provides dark colors when mode is dark', () => {
      render(
         <ThemeProvider defaultMode="dark">
            <ThemeConsumer />
         </ThemeProvider>
      );

      expect(screen.getByTestId('background').props.children).toBe(
         darkColors.background
      );
      expect(screen.getByTestId('is-dark').props.children).toBe('true');
   });

   it('switches to dark when setMode dark is called', () => {
      render(
         <ThemeProvider defaultMode="light">
            <ThemeConsumer />
         </ThemeProvider>
      );

      expect(screen.getByTestId('background').props.children).toBe(
         lightColors.background
      );

      fireEvent.press(screen.getByTestId('set-dark'));

      expect(screen.getByTestId('background').props.children).toBe(
         darkColors.background
      );
      expect(screen.getByTestId('mode').props.children).toBe('dark');
   });

   it('uses system scheme when mode is system', () => {
      mockUseColorScheme.mockReturnValue('dark');

      render(
         <ThemeProvider defaultMode="system">
            <ThemeConsumer />
         </ThemeProvider>
      );

      expect(screen.getByTestId('background').props.children).toBe(
         darkColors.background
      );
      expect(screen.getByTestId('is-dark').props.children).toBe('true');
   });
});