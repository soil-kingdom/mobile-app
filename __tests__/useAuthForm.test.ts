import { renderHook, act } from '@testing-library/react-native';
import { useAuthForm } from '../modules/auth/hooks/useAuthForm';

describe('useAuthForm', () => {
   describe('login mode', () => {
      it('fails validation with empty fields', () => {
         const { result } = renderHook(() => useAuthForm('login'));

         let valid: boolean;
         act(() => {
            valid = result.current.validate();
         });

         expect(valid!).toBe(false);
         expect(result.current.errors.email).toBe('Email requis');
         expect(result.current.errors.password).toBe('Mot de passe requis');
      });

      it('fails validation with invalid email', () => {
         const { result } = renderHook(() => useAuthForm('login'));

         act(() => {
            result.current.setField('email', 'bad-email');
            result.current.setField('password', '123456');
         });
         act(() => {
            result.current.validate();
         });

         expect(result.current.errors.email).toBe('Email invalide');
      });

      it('fails validation with short password', () => {
         const { result } = renderHook(() => useAuthForm('login'));

         act(() => {
            result.current.setField('email', 'test@test.com');
            result.current.setField('password', '123');
         });
         act(() => {
            result.current.validate();
         });

         expect(result.current.errors.password).toBe('Minimum 6 caractères');
      });

      it('passes validation with valid fields', () => {
         const { result } = renderHook(() => useAuthForm('login'));

         act(() => {
            result.current.setField('email', 'test@test.com');
            result.current.setField('password', '123456');
         });

         let valid: boolean;
         act(() => {
            valid = result.current.validate();
         });

         expect(valid!).toBe(true);
         expect(result.current.errors).toEqual({});
      });
   });

   describe('signup mode', () => {
      it('fails validation when name is missing', () => {
         const { result } = renderHook(() => useAuthForm('signup'));

         act(() => {
            result.current.setField('email', 'test@test.com');
            result.current.setField('password', '123456');
            result.current.setField('confirmPassword', '123456');
         });
         act(() => {
            result.current.validate();
         });

         expect(result.current.errors.name).toBe('Nom requis');
      });

      it('fails validation when passwords do not match', () => {
         const { result } = renderHook(() => useAuthForm('signup'));

         act(() => {
            result.current.setField('name', 'Jean');
            result.current.setField('email', 'test@test.com');
            result.current.setField('password', '123456');
            result.current.setField('confirmPassword', '654321');
         });
         act(() => {
            result.current.validate();
         });

         expect(result.current.errors.confirmPassword).toBe(
            'Les mots de passe ne correspondent pas'
         );
      });

      it('passes validation with all valid fields', () => {
         const { result } = renderHook(() => useAuthForm('signup'));

         act(() => {
            result.current.setField('name', 'Jean Dupont');
            result.current.setField('email', 'jean@test.com');
            result.current.setField('password', '123456');
            result.current.setField('confirmPassword', '123456');
         });

         let valid: boolean;
         act(() => {
            valid = result.current.validate();
         });

         expect(valid!).toBe(true);
      });
   });

   describe('forgot mode', () => {
      it('does not validate password', () => {
         const { result } = renderHook(() => useAuthForm('forgot'));

         act(() => {
            result.current.setField('email', 'test@test.com');
         });

         let valid: boolean;
         act(() => {
            valid = result.current.validate();
         });

         expect(valid!).toBe(true);
         expect(result.current.errors.password).toBeUndefined();
      });
   });

   describe('setField', () => {
      it('clears field error when typing', () => {
         const { result } = renderHook(() => useAuthForm('login'));

         act(() => {
            result.current.validate();
         });
         expect(result.current.errors.email).toBe('Email requis');

         act(() => {
            result.current.setField('email', 'a');
         });
         expect(result.current.errors.email).toBeUndefined();
      });
   });

   describe('resetForm', () => {
      it('clears all values and errors', () => {
         const { result } = renderHook(() => useAuthForm('login'));

         act(() => {
            result.current.setField('email', 'test@test.com');
            result.current.validate();
         });
         act(() => {
            result.current.resetForm();
         });

         expect(result.current.values.email).toBe('');
         expect(result.current.errors).toEqual({});
      });
   });
});
