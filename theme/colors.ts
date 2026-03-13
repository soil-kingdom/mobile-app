const shared = {
   brand: {
      primary: '#10b981',
      primaryDark: '#059669',
      accent: '#0d9488',
      accentDark: '#0f766e'
   },
   sensors: {
      nitrogen: '#2563eb',
      phosphorus: '#d97706',
      potassium: '#9333ea',
      humidity: '#0891b2'
   },
   status: {
      success: '#16a34a',
      warning: '#f97316',
      error: '#dc2626',
      successLight: '#d1fae5'
   },
   accents: {
      language: '#7c3aed',
      help: '#0d9488',
      palette: '#db2777',
      link: '#3b82f6'
   }
} as const;

const lightPalette = {
   background: '#ffffff',
   surface: '#fafaf9',
   surfaceHover: '#f5f5f4',
   border: '#e7e5e4',
   borderLight: 'rgba(214, 211, 209, 0.8)',
   textPrimary: '#1c1917',
   textSecondary: '#57534e',
   textMuted: '#78716c',
   textSubtle: '#a8a29e',
   gradient: ['#97B49F', '#8AAF92', '#447251'] as readonly string[]
} as const;

const darkPalette = {
   background: '#1c1917',
   surface: '#292524',
   surfaceHover: '#44403c',
   border: '#57534e',
   borderLight: 'rgba(87, 83, 78, 0.8)',
   textPrimary: '#fafaf9',
   textSecondary: '#d6d3d1',
   textMuted: '#a8a29e',
   textSubtle: '#78716c',
   gradient: ['#292524', '#1c1917', '#0f0e0d'] as readonly string[]
} as const;

interface Palette {
   background: string;
   surface: string;
   surfaceHover: string;
   border: string;
   borderLight: string;
   textPrimary: string;
   textSecondary: string;
   textMuted: string;
   textSubtle: string;
   gradient: readonly string[];
}

export type ThemeColors = typeof shared & Palette;

export const lightColors: ThemeColors = { ...shared, ...lightPalette };
export const darkColors: ThemeColors = { ...shared, ...darkPalette };
