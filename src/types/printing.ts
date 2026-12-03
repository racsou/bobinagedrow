export type PaperOrientation = 'portrait' | 'landscape';

export type PrintScaleMode = 'fit' | 'actual-1-1' | 'custom-scale';

export type PageSizePreset =
  | 'full'
  | 'half'
  | 'third'
  | 'quarter'
  | 'custom-mm';

export type PagePlacement =
  | 'center'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

export interface PrintLayoutConfig {
  orientation: PaperOrientation;
  sizePreset: PageSizePreset;
  placement: PagePlacement;
  scaleMode: PrintScaleMode;
  customScalePercent: number;
  customTargetDiameterMm: number;
  offsetXMm: number;
  offsetYMm: number;
  marginMm: number;
  colorMode: 'color' | 'monochrome';
  showHeader: boolean;
  showSpecifications: boolean;
  showSlotDetail: boolean;
  showCalculations: boolean;
  showNotes: boolean;
  showCalibrationRuler: boolean;
  showSlotNumbers: boolean;
  showWires: boolean;
  showConnectionLabels: boolean;
  showDimensions: boolean;
  showCenterlines: boolean;
  customNotes: string;
}
