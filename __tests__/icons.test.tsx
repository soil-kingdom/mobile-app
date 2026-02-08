import React from 'react';
import { render } from '@testing-library/react-native';
import Svg from 'react-native-svg';

import { HomeIcon } from '../components/icons/HomeIcon';
import { ParametersIcon } from '../components/icons/ParametersIcon';
import { RoyaumeIcon } from '../components/icons/RoyaumeIcon';

describe('Icons', () => {
   it('renders HomeIcon (outlined)', () => {
      const { UNSAFE_getByType } = render(<HomeIcon filled={false} />);
      expect(UNSAFE_getByType(Svg)).toBeTruthy();
   });

   it('renders HomeIcon (filled)', () => {
      const { UNSAFE_getByType } = render(<HomeIcon filled />);
      expect(UNSAFE_getByType(Svg)).toBeTruthy();
   });

   it('renders ParametersIcon (outlined)', () => {
      const { UNSAFE_getByType } = render(<ParametersIcon filled={false} />);
      expect(UNSAFE_getByType(Svg)).toBeTruthy();
   });

   it('renders ParametersIcon (filled)', () => {
      const { UNSAFE_getByType } = render(<ParametersIcon filled />);
      expect(UNSAFE_getByType(Svg)).toBeTruthy();
   });

   it('renders RoyaumeIcon (outlined)', () => {
      const { UNSAFE_getByType } = render(<RoyaumeIcon filled={false} />);
      expect(UNSAFE_getByType(Svg)).toBeTruthy();
   });

   it('renders RoyaumeIcon (filled)', () => {
      const { UNSAFE_getByType } = render(<RoyaumeIcon filled />);
      expect(UNSAFE_getByType(Svg)).toBeTruthy();
   });
});

