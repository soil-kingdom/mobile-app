import React, {
   createContext,
   useCallback,
   useContext,
   useEffect,
   useMemo,
   useState
} from 'react';
import {
   clearTokens,
   getTokens,
   setTokens,
   type AuthTokens
} from './tokenStore';
import * as authService from './authService';

type AuthStatus = 'loading' | 'signed_out' | 'signed_in';

type AuthState = {
   status: AuthStatus;
   tokens: AuthTokens | null;
};

type AuthContextValue = AuthState & {
   signIn(input: authService.LoginInput): Promise<void>;
   signUp(input: authService.SignupInput): Promise<void>;
   signOut(): Promise<void>;
   reload(): Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
   const [state, setState] = useState<AuthState>({
      status: 'loading',
      tokens: null
   });

   const reload = useCallback(async () => {
      const tokens = await getTokens();
      setState(
         tokens
            ? { status: 'signed_in', tokens }
            : { status: 'signed_out', tokens: null }
      );
   }, []);

   useEffect(() => {
      void reload();
   }, [reload]);

   const signIn = useCallback(async (input: authService.LoginInput) => {
      const tokens = await authService.login(input);
      await setTokens(tokens);
      setState({ status: 'signed_in', tokens });
   }, []);

   const signUp = useCallback(async (input: authService.SignupInput) => {
      const { tokens } = await authService.signup(input);
      await setTokens(tokens);
      setState({ status: 'signed_in', tokens });
   }, []);

   const signOut = useCallback(async () => {
      try {
         await authService.logout();
      } catch {
         // ignore network errors, still clear local tokens
      }
      await clearTokens();
      setState({ status: 'signed_out', tokens: null });
   }, []);

   const value = useMemo<AuthContextValue>(
      () => ({ ...state, signIn, signUp, signOut, reload }),
      [state, signIn, signUp, signOut, reload]
   );

   return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
   const ctx = useContext(AuthContext);
   if (!ctx) throw new Error('useAuth must be used within AuthProvider');
   return ctx;
}
