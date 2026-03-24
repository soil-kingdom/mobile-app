import {
   createContext,
   useContext,
   useMemo,
   useState,
   useCallback
} from 'react';
import { useColorScheme } from 'react-native';
import { lightColors, darkColors, type ThemeColors } from './colors';

type ThemeMode = 'system' | 'light' | 'dark';

interface ThemeContextValue {
   colors: ThemeColors;
   isDark: boolean;
   mode: ThemeMode;
   setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
   colors: lightColors,
   isDark: false,
   mode: 'system',
   setMode: () => {}
});

interface ThemeProviderProps {
   children: React.ReactNode;
   defaultMode?: ThemeMode;
}

export function ThemeProvider({
   children,
   defaultMode = 'system'
}: ThemeProviderProps) {
   const systemScheme = useColorScheme();
   const [mode, setModeState] = useState<ThemeMode>(defaultMode);

   const setMode = useCallback((m: ThemeMode) => setModeState(m), []);

   const isDark =
      mode === 'dark' || (mode === 'system' && systemScheme === 'dark');

   const value = useMemo<ThemeContextValue>(
      () => ({
         colors: isDark ? darkColors : lightColors,
         isDark,
         mode,
         setMode
      }),
      [isDark, mode, setMode]
   );

   return (
      <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
   );
}

export function useThemeColors(): ThemeColors {
   return useContext(ThemeContext).colors;
}

export function useIsDark(): boolean {
   return useContext(ThemeContext).isDark;
}

export function useThemeMode() {
   const { mode, setMode } = useContext(ThemeContext);
   return { mode, setMode };
}
