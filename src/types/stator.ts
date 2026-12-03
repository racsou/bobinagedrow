export type StatorType = 'standard-radial' | 'tapered-radial' | 'semi-closed';

export type SlotOriginPosition = 'top-12' | 'right-3';

export type SlotNumberingDirection = 'cw' | 'ccw';

export interface StatorDimensions {
  outerDiameterMm: number;
  innerDiameterMm: number;
  slotDepthMm: number;
  slotWidthMm: number;
  slotOpeningMm: number;
  coreThicknessMm: number;
}

export interface Slot {
  id: string;
  number: number;
  /** SVG polar angle in degrees (0° = 3 o'clock, -90° = 12 o'clock) */
  angleDeg: number;
  /** Display angle in degrees [0, 360) relative to configured origin & direction */
  displayAngleDeg: number;
  label?: string;
  notes?: string;
}

export interface StatorConfig {
  type: StatorType;
  slotCount: number;
  dimensions: StatorDimensions;
  origin: SlotOriginPosition;
  direction: SlotNumberingDirection;
}

export interface GeometryValidationIssue {
  code: string;
  severity: 'error' | 'warning';
  message: string;
  field?: keyof StatorDimensions | 'slotCount';
}
