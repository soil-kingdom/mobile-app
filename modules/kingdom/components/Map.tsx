// Metro picks `Map.android.tsx` / `Map.web.tsx` / `Map.native.tsx` before this file.
// This barrel is mainly for shared types and TypeScript fallback.
export type { KingdomSensor, KingdomMapProps } from './KingdomMapTypes';
export { KingdomMap, default } from './Map.native';
