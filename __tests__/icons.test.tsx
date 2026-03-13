import React from 'react';
import { render } from '@testing-library/react-native';
import { Home, Map, Radio, BarChart3, User } from 'lucide-react-native';

describe('Lucide Icons', () => {
   const icons = [
      { name: 'Home', Component: Home },
      { name: 'Map', Component: Map },
      { name: 'Radio', Component: Radio },
      { name: 'BarChart3', Component: BarChart3 },
      { name: 'User', Component: User }
   ];

   icons.forEach(({ name, Component }) => {
      it(`renders ${name} icon`, () => {
         const { toJSON } = render(
            <Component size={20} color="#10b981" strokeWidth={2} />
         );
         expect(toJSON()).toBeTruthy();
      });
   });
});
