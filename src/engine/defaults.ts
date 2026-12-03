import type { AppSettings, PrintLayoutConfig, StatorProject, WindingGroup } from '../types/index.js';

export const DEFAULT_WIRE_COLOR_PRESETS: ReadonlyArray<{ name: string; hex: string }> = [
  { name: 'Phase U / Red', hex: '#EF4444' },
  { name: 'Phase V / Blue', hex: '#2563EB' },
  { name: 'Phase W / Green', hex: '#16A34A' },
  { name: 'Start / Orange', hex: '#F97316' },
  { name: 'Run / Purple', hex: '#9333EA' },
  { name: 'Common / Charcoal', hex: '#1E293B' },
  { name: 'Jumper / Amber', hex: '#EAB308' },
  { name: 'Aux / Brown', hex: '#92400E' },
];

export function createDefaultPrintLayout(): PrintLayoutConfig {
  return {
    orientation: 'portrait',
    sizePreset: 'full',
    placement: 'center',
    scaleMode: 'fit',
    customScalePercent: 100,
    customTargetDiameterMm: 130,
    offsetXMm: 0,
    offsetYMm: 0,
    marginMm: 10,
    colorMode: 'color',
    showHeader: true,
    showSpecifications: true,
    showSlotDetail: true,
    showCalculations: true,
    showNotes: true,
    showCalibrationRuler: true,
    showSlotNumbers: true,
    showWires: true,
    showConnectionLabels: true,
    showDimensions: true,
    showCenterlines: true,
    customNotes:
      'Dimensions in millimeters (mm). Use this A4 sheet for manual winding layout planning and bench verification.',
  };
}

export function createDefaultGroups(): WindingGroup[] {
  return [
    { id: 'group-a', name: 'Group A (Phase U)', color: '#EF4444', visible: true },
    { id: 'group-b', name: 'Group B (Phase V)', color: '#2563EB', visible: true },
    { id: 'group-c', name: 'Group C (Phase W)', color: '#16A34A', visible: true },
  ];
}

export function createDefaultSettings(): AppSettings {
  return {
    defaultSlotOrigin: 'top-12',
    defaultSlotDirection: 'cw',
    defaultWireThickness: 1.4,
    syncServerUrl: 'http://127.0.0.1:43110',
    autoSyncEnabled: true,
  };
}

export function createProjectId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `proj-${Date.now().toString(36)}-${rand}`;
}

export function createDefaultProject(
  name = '24-Slot Standard Stator',
  settings: Partial<AppSettings> = {},
): StatorProject {
  const now = new Date().toISOString();
  const slotCount = 24;
  const origin = settings.defaultSlotOrigin ?? 'top-12';
  const direction = settings.defaultSlotDirection ?? 'cw';
  const slotPitch = 360 / slotCount;
  const originDeg = origin === 'top-12' ? -90 : 0;
  const dirSign = direction === 'cw' ? 1 : -1;

  const slots = Array.from({ length: slotCount }, (_, i) => ({
    id: `slot-${i + 1}`,
    number: i + 1,
    angleDeg: originDeg + dirSign * i * slotPitch,
    displayAngleDeg: ((i * slotPitch) % 360 + 360) % 360,
  }));

  return {
    schemaVersion: 1,
    id: createProjectId(),
    name,
    description: '24-slot radial induction motor stator lamination template',
    createdAt: now,
    updatedAt: now,
    stator: {
      type: 'standard-radial',
      slotCount,
      dimensions: {
        outerDiameterMm: 100,
        innerDiameterMm: 60,
        slotDepthMm: 12,
        slotWidthMm: 5,
        slotOpeningMm: 2.5,
        coreThicknessMm: 50,
      },
      origin,
      direction,
    },
    slots,
    connections: [],
    groups: createDefaultGroups(),
    preferences: {
      showCenterlines: true,
      showDimensions: true,
      showSlotNumbers: true,
      showSlotAngles: false,
      showWires: true,
      showConnectionLabels: true,
    },
    printLayout: createDefaultPrintLayout(),
  };
}
