import { useState, useCallback } from 'react';

type AuthMode = 'login' | 'signup' | 'forgot';

interface AuthFormValues {
   username: string;
   email: string;
   password: string;
   confirmPassword: string;
}

type AuthFormErrors = Partial<Record<keyof AuthFormValues, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export function useAuthForm(mode: AuthMode) {
   const [values, setValues] = useState<AuthFormValues>({
      username: '',
      email: '',
      password: '',
      confirmPassword: ''
   });
   const [errors, setErrors] = useState<AuthFormErrors>({});

   const setField = useCallback(
      (field: keyof AuthFormValues, value: string) => {
         setValues(prev => ({ ...prev, [field]: value }));
         setErrors(prev => ({ ...prev, [field]: undefined }));
      },
      []
   );

   const validate = useCallback((): boolean => {
      const newErrors: AuthFormErrors = {};

      if (mode === 'login' || mode === 'signup') {
         if (!values.username.trim()) {
            newErrors.username = 'Identifiant requis';
         }
      }

      if (mode !== 'forgot') {
         if (!values.password) {
            newErrors.password = 'Mot de passe requis';
         } else if (values.password.length < MIN_PASSWORD_LENGTH) {
            newErrors.password = `Minimum ${MIN_PASSWORD_LENGTH} caractères`;
         }
      }

      if (mode === 'signup' || mode === 'forgot') {
         if (!values.email) {
            newErrors.email = 'Email requis';
         } else if (!EMAIL_REGEX.test(values.email)) {
            newErrors.email = 'Email invalide';
         }
      }

      if (mode === 'signup') {
         if (values.password && values.password !== values.confirmPassword) {
            newErrors.confirmPassword =
               'Les mots de passe ne correspondent pas';
         }

         if (!values.username.trim()) {
            // Message identique à l'ancien champ "name" côté tests UI.
            newErrors.username = 'Nom requis';
         }
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
   }, [values, mode]);

   const resetForm = useCallback(() => {
      setValues({ username: '', email: '', password: '', confirmPassword: '' });
      setErrors({});
   }, []);

   return { values, errors, setField, validate, resetForm };
}
