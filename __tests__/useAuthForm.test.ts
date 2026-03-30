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
         expect(result.current.errors.username).toBe('Identifiant requis');
         expect(result.current.errors.password).toBe('Mot de passe requis');
      });

      it('ignores email field in login mode', () => {
         const { result } = renderHook(() => useAuthForm('login'));

         act(() => {
            result.current.setField('username', 'test_user');
            result.current.setField('email', 'bad-email');
            result.current.setField('password', '123456');
         });
         act(() => {
            result.current.validate();
         });

         expect(result.current.errors).toEqual({});
      });

      it('fails validation with short password', () => {
         const { result } = renderHook(() => useAuthForm('login'));

         act(() => {
            result.current.setField('username', 'test_user');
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
            result.current.setField('username', 'test_user');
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

         expect(result.current.errors.username).toBe('Nom requis');
      });

      it('fails validation when passwords do not match', () => {
         const { result } = renderHook(() => useAuthForm('signup'));

         act(() => {
            result.current.setField('username', 'Jean');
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
            result.current.setField('username', 'Jean Dupont');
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
         expect(result.current.errors.username).toBe('Identifiant requis');

         act(() => {
            result.current.setField('username', 'a');
         });
         expect(result.current.errors.username).toBeUndefined();
      });
   });

   describe('resetForm', () => {
      it('clears all values and errors', () => {
         const { result } = renderHook(() => useAuthForm('login'));

         act(() => {
            result.current.setField('username', 'test_user');
            result.current.validate();
         });
         act(() => {
            result.current.resetForm();
         });

         expect(result.current.values.username).toBe('');
         expect(result.current.errors).toEqual({});
      });
   });
});
