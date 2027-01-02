export type StudioViewMode = 'photo' | '2d' | '3d';
export type StudioSceneId = 'ceiling' | 'kitchen' | 'bath' | 'facade' | 'stairs';
export type StudioLedType = 'strip' | 'cob' | 'neon' | 'panel' | 'lamp';
export type StudioColorChoice = '#ffb45e' | '#ffe9c4' | '#dbeafe' | 'rgb';
export type StudioLightEffect = 'steady' | 'breathe' | 'wave' | 'chase';
export type StudioRgbAccent = 'rainbow' | '#22d3ee' | '#a855f7' | '#84cc16' | '#f43f5e';

export interface LedStudioVisualProps {
  scene: StudioSceneId;
  isOn: boolean;
  brightness: number; // 10..100
  color: StudioColorChoice;
  rgbAccent: StudioRgbAccent;
  effect: StudioLightEffect;
  ledType: StudioLedType;
  lengthM: number;
  powerPerM: number;
  resolvedVolt: number;
  ipRating: string;
  hasVisibleDrop: boolean;
}

export const STUDIO_RAINBOW_STOPS = [
  '#ef4444',
  '#f59e0b',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#a855f7',
  '#ec4899',
  '#ef4444',
] as const;

export const STUDIO_RAINBOW_CSS =
  'linear-gradient(90deg, #ef4444, #f59e0b, #22c55e, #06b6d4, #3b82f6, #a855f7, #ec4899, #ef4444)';

export function resolveActiveHex(
  color: StudioColorChoice,
  rgbAccent: StudioRgbAccent
): string {
  if (color === 'rgb') {
    return rgbAccent === 'rainbow' ? '#22d3ee' : rgbAccent;
  }
  return color;
}

export function isRainbowMode(
  color: StudioColorChoice,
  rgbAccent: StudioRgbAccent
): boolean {
  return color === 'rgb' && rgbAccent === 'rainbow';
}
