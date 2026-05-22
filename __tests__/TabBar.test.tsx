import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TabBar } from '../modules/shared/TabBar';
import { MOCK_COLORS, TAB_NAMES, TAB_LABELS } from '../testing/tabMocks';

jest.mock('react-native-safe-area-context', () => ({
   useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 })
}));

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

function createMockProps(activeIndex = 0) {
   const routes = TAB_NAMES.map((name) => ({
      key: `${name}-key`,
      name,
      params: undefined
   }));

   return {
      state: {
         index: activeIndex,
         routes,
         key: 'tab-state',
         routeNames: TAB_NAMES,
         type: 'tab' as const,
         stale: false as const,
         history: [{ type: 'route' as const, key: routes[activeIndex].key }]
      },
      navigation: {
         emit: jest.fn(() => ({ defaultPrevented: false })),
         navigate: jest.fn(),
         dispatch: jest.fn(),
         reset: jest.fn(),
         goBack: jest.fn(),
         isFocused: jest.fn(() => true),
         canGoBack: jest.fn(() => false),
         getParent: jest.fn(),
         getState: jest.fn(),
         setParams: jest.fn(),
         addListener: jest.fn(),
         removeListener: jest.fn(),
         setOptions: jest.fn(),
         getId: jest.fn()
      },
      descriptors: {},
      insets: { top: 0, right: 0, bottom: 0, left: 0 }
   } as any;
}

describe('TabBar', () => {
   it('renders all 5 tab labels', () => {
      const props = createMockProps(0);
      const { getByText } = render(<TabBar {...props} />);

      TAB_LABELS.forEach((label) => {
         expect(getByText(label)).toBeTruthy();
      });
   });

   it('renders all 5 tabs with correct accessibility role', () => {
      const props = createMockProps(0);
      const { getAllByRole } = render(<TabBar {...props} />);
      expect(getAllByRole('tab')).toHaveLength(5);
   });

   it('emits tabPress event on press', () => {
      const props = createMockProps(0);
      const { getByLabelText } = render(<TabBar {...props} />);

      fireEvent.press(getByLabelText('Carte'));

      expect(props.navigation.emit).toHaveBeenCalledWith({
         type: 'tabPress',
         target: 'carte-key',
         canPreventDefault: true
      });
   });

   it('navigates to the pressed tab when not active', () => {
      const props = createMockProps(0);
      const { getByLabelText } = render(<TabBar {...props} />);

      fireEvent.press(getByLabelText('Stats'));

      expect(props.navigation.navigate).toHaveBeenCalledWith(
         'stats',
         undefined
      );
   });

   it('does not navigate when pressing the already active tab', () => {
      const props = createMockProps(0);
      const { getByLabelText } = render(<TabBar {...props} />);

      fireEvent.press(getByLabelText('Accueil'));

      expect(props.navigation.navigate).not.toHaveBeenCalled();
   });

   it('does not navigate when event is default-prevented', () => {
      const props = createMockProps(0);
      props.navigation.emit.mockReturnValue({ defaultPrevented: true });
      const { getByLabelText } = render(<TabBar {...props} />);

      fireEvent.press(getByLabelText('Carte'));

      expect(props.navigation.navigate).not.toHaveBeenCalled();
   });

   it('renders nothing for unknown route names', () => {
      const props = createMockProps(0);
      props.state.routes = [
         { key: 'unknown-key', name: 'unknown', params: undefined }
      ];
      props.state.index = 0;

      const { queryByRole } = render(<TabBar {...props} />);
      expect(queryByRole('tab')).toBeNull();
   });

   it.each([
      [0, 'Accueil'],
      [1, 'Carte'],
      [2, 'Hubs'],
      [3, 'Stats'],
      [4, 'Profil']
   ])('shows tab %i (%s) as selected when active', (index, label) => {
      const props = createMockProps(index);
      const { getByLabelText } = render(<TabBar {...props} />);

      expect(getByLabelText(label).props.accessibilityState).toEqual({
         selected: true
      });
   });
});
