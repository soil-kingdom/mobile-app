import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { TabItem } from '../modules/shared/TabItem';
import { MOCK_COLORS, TAB_LABELS } from '../testing/tabMocks';

jest.mock('expo-haptics', () => ({
   impactAsync: jest.fn(),
   ImpactFeedbackStyle: { Light: 'light' }
}));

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

describe('TabItem', () => {
   const defaultProps = {
      routeName: 'index',
      isActive: false,
      onPress: jest.fn()
   };

   beforeEach(() => {
      jest.clearAllMocks();
   });

   it('renders the correct label for each route', () => {
      const routes = ['index', 'carte', 'hubs', 'stats', 'profil'];
      routes.forEach((routeName, i) => {
         const { getByText } = render(
            <TabItem {...defaultProps} routeName={routeName} />
         );
         expect(getByText(TAB_LABELS[i])).toBeTruthy();
      });
   });

   it('renders nothing for an unknown route', () => {
      const { toJSON } = render(
         <TabItem {...defaultProps} routeName="unknown" />
      );
      expect(toJSON()).toBeNull();
   });

   it('has accessibility role tab', () => {
      const { getByRole } = render(<TabItem {...defaultProps} />);
      expect(getByRole('tab')).toBeTruthy();
   });

   it('marks as selected when active', () => {
      const { getByLabelText } = render(
         <TabItem {...defaultProps} isActive={true} />
      );
      expect(getByLabelText('Accueil').props.accessibilityState).toEqual({
         selected: true
      });
   });

   it('marks as not selected when inactive', () => {
      const { getByLabelText } = render(
         <TabItem {...defaultProps} isActive={false} />
      );
      expect(getByLabelText('Accueil').props.accessibilityState).toEqual({
         selected: false
      });
   });

   it('calls onPress when pressed', () => {
      const onPress = jest.fn();
      const { getByLabelText } = render(
         <TabItem {...defaultProps} onPress={onPress} />
      );

      fireEvent.press(getByLabelText('Accueil'));
      expect(onPress).toHaveBeenCalledTimes(1);
   });

   it('triggers haptic feedback on press', () => {
      const { getByLabelText } = render(<TabItem {...defaultProps} />);

      fireEvent.press(getByLabelText('Accueil'));
      expect(Haptics.impactAsync).toHaveBeenCalledWith('light');
   });

   it('applies active label color (brand.primaryDark)', () => {
      const { getByText } = render(
         <TabItem {...defaultProps} isActive={true} />
      );

      const label = getByText('Accueil');
      const flatStyle = Array.isArray(label.props.style)
         ? Object.assign({}, ...label.props.style)
         : label.props.style;

      expect(flatStyle.color).toBe('#059669');
   });

   it('applies inactive label color (textMuted)', () => {
      const { getByText } = render(
         <TabItem {...defaultProps} isActive={false} />
      );

      const label = getByText('Accueil');
      const flatStyle = Array.isArray(label.props.style)
         ? Object.assign({}, ...label.props.style)
         : label.props.style;

      expect(flatStyle.color).toBe('#78716c');
   });

   it('sets correct accessibilityLabel for each route', () => {
      const routes = ['index', 'carte', 'hubs', 'stats', 'profil'];
      routes.forEach((routeName, i) => {
         const { getByLabelText } = render(
            <TabItem {...defaultProps} routeName={routeName} />
         );
         expect(getByLabelText(TAB_LABELS[i])).toBeTruthy();
      });
   });
});
