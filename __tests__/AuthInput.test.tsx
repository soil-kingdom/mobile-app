import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Mail } from 'lucide-react-native';
import { AuthInput } from '../modules/auth/components/AuthInput';
import { MOCK_COLORS } from '../testing/tabMocks';

jest.mock('../theme', () => ({
   useThemeColors: () => MOCK_COLORS
}));

describe('AuthInput', () => {
   const defaultProps = {
      icon: Mail,
      label: 'Email',
      placeholder: 'test@test.com',
      value: '',
      onChangeText: jest.fn()
   };

   it('renders label text', () => {
      const { getByText } = render(<AuthInput {...defaultProps} />);
      expect(getByText('Email')).toBeTruthy();
   });

   it('renders placeholder', () => {
      const { getByPlaceholderText } = render(<AuthInput {...defaultProps} />);
      expect(getByPlaceholderText('test@test.com')).toBeTruthy();
   });

   it('calls onChangeText when typing', () => {
      const onChangeText = jest.fn();
      const { getByPlaceholderText } = render(
         <AuthInput {...defaultProps} onChangeText={onChangeText} />
      );

      fireEvent.changeText(getByPlaceholderText('test@test.com'), 'hello');
      expect(onChangeText).toHaveBeenCalledWith('hello');
   });

   it('displays error message', () => {
      const { getByText } = render(
         <AuthInput {...defaultProps} error="Email invalide" />
      );
      expect(getByText('Email invalide')).toBeTruthy();
   });

   it('does not display error when not provided', () => {
      const { queryByText } = render(<AuthInput {...defaultProps} />);
      expect(queryByText('Email invalide')).toBeNull();
   });

   it('shows eye toggle for password fields', () => {
      const { getByLabelText } = render(
         <AuthInput {...defaultProps} isPassword />
      );
      expect(getByLabelText('Afficher le mot de passe')).toBeTruthy();
   });

   it('toggles password visibility on press', () => {
      const { getByLabelText, queryByLabelText } = render(
         <AuthInput {...defaultProps} isPassword />
      );

      fireEvent.press(getByLabelText('Afficher le mot de passe'));
      expect(queryByLabelText('Masquer le mot de passe')).toBeTruthy();
   });

   it('does not show eye toggle for non-password fields', () => {
      const { queryByLabelText } = render(<AuthInput {...defaultProps} />);
      expect(queryByLabelText('Afficher le mot de passe')).toBeNull();
   });
});
