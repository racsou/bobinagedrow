import { z } from 'zod';

export const hexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid 6-digit HEX color (e.g. #0CA3FF)');

export const statorTypeSchema = z.enum([
  'standard-radial',
  'tapered-radial',
  'semi-closed',
]);

export const slotOriginSchema = z.enum(['top-12', 'right-3']);
export const slotDirectionSchema = z.enum(['cw', 'ccw']);

export const statorDimensionsSchema = z.object({
  outerDiameterMm: z.number().finite().min(20).max(1500),
  innerDiameterMm: z.number().finite().min(10).max(1400),
  slotDepthMm: z.number().finite().min(2).max(300),
  slotWidthMm: z.number().finite().min(1).max(100),
  slotOpeningMm: z.number().finite().min(0.5).max(80),
  coreThicknessMm: z.number().finite().min(1).max(1000),
});

export const slotSchema = z.object({
  id: z.string().min(1),
  number: z.number().int().min(1),
  angleDeg: z.number().finite(),
  displayAngleDeg: z.number().finite(),
  label: z.string().optional(),
  notes: z.string().optional(),
});

export const statorConfigSchema = z.object({
  type: statorTypeSchema,
  slotCount: z.number().int().min(2).max(120),
  dimensions: statorDimensionsSchema,
  origin: slotOriginSchema,
  direction: slotDirectionSchema,
});

export const connectionTypeSchema = z.enum([
  'coil-side',
  'jumper',
  'phase-lead',
  'star-point',
  'custom',
]);

export const wireRoutingSideSchema = z.enum(['auto', 'inner', 'outer']);

export const wireConnectionSchema = z.object({
  id: z.string().min(1),
  fromSlotId: z.string().min(1),
  toSlotId: z.string().min(1),
  color: hexColorSchema,
  thickness: z.number().finite().min(0.4).max(12),
  connectionType: connectionTypeSchema,
  groupId: z.string().nullable(),
  label: z.string(),
  routingSide: wireRoutingSideSchema,
});

export const windingGroupSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(60),
  color: hexColorSchema,
  visible: z.boolean(),
});

export const drawingPreferencesSchema = z.object({
  showCenterlines: z.boolean(),
  showDimensions: z.boolean(),
  showSlotNumbers: z.boolean(),
  showSlotAngles: z.boolean(),
  showWires: z.boolean(),
  showConnectionLabels: z.boolean(),
});

export const printLayoutConfigSchema = z.object({
  orientation: z.enum(['portrait', 'landscape']),
  sizePreset: z.enum(['full', 'half', 'third', 'quarter', 'custom-mm']),
  placement: z.enum([
    'center',
    'top',
    'bottom',
    'left',
    'right',
    'top-left',
    'top-right',
    'bottom-left',
    'bottom-right',
  ]),
  scaleMode: z.enum(['fit', 'actual-1-1', 'custom-scale']),
  customScalePercent: z.number().finite().min(10).max(400),
  customTargetDiameterMm: z.number().finite().min(20).max(280),
  offsetXMm: z.number().finite().min(-150).max(150),
  offsetYMm: z.number().finite().min(-150).max(150),
  marginMm: z.number().finite().min(0).max(40),
  colorMode: z.enum(['color', 'monochrome']),
  showHeader: z.boolean(),
  showSpecifications: z.boolean(),
  showSlotDetail: z.boolean(),
  showCalculations: z.boolean(),
  showNotes: z.boolean(),
  showCalibrationRuler: z.boolean(),
  showSlotNumbers: z.boolean(),
  showWires: z.boolean(),
  showConnectionLabels: z.boolean(),
  showDimensions: z.boolean(),
  showCenterlines: z.boolean(),
  customNotes: z.string().max(1000),
});

export const statorProjectSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().min(1),
  name: z.string().min(1).max(120),
  description: z.string().max(500),
  createdAt: z.string(),
  updatedAt: z.string(),
  stator: statorConfigSchema,
  slots: z.array(slotSchema),
  connections: z.array(wireConnectionSchema),
  groups: z.array(windingGroupSchema),
  preferences: drawingPreferencesSchema,
  printLayout: printLayoutConfigSchema,
});
