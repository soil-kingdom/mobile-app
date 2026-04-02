// Fallback bridge for environments that do not apply platform resolution.
// Native is the safest default because it does not depend on browser globals.
export { KingdomMap } from './Map.native';
export { default } from './Map.native';
export type { KingdomSensor } from './Map.native';
