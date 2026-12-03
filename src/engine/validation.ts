import type {
  GeometryValidationIssue,
  Slot,
  StatorConfig,
  WireConnection,
} from '../types/index.js';

/**
 * Validate stator dimensions and slot count for physical manufacturability & visual legibility.
 */
export function validateStatorConfig(config: StatorConfig): GeometryValidationIssue[] {
  const issues: GeometryValidationIssue[] = [];
  const { dimensions, slotCount, type } = config;
  const { outerDiameterMm, innerDiameterMm, slotDepthMm, slotWidthMm, slotOpeningMm } =
    dimensions;

  if (slotCount < 2 || slotCount > 120) {
    issues.push({
      code: 'SLOT_COUNT_RANGE',
      severity: 'error',
      field: 'slotCount',
      message: 'Slot count must be between 2 and 120.',
    });
  }

  if (innerDiameterMm >= outerDiameterMm - 4) {
    issues.push({
      code: 'ID_EXCEEDS_OD',
      severity: 'error',
      field: 'innerDiameterMm',
      message: 'Inner diameter (ID) must be at least 4 mm smaller than Outer diameter (OD).',
    });
    return issues;
  }

  const radialWall = (outerDiameterMm - innerDiameterMm) / 2;
  if (slotDepthMm >= radialWall - 0.5) {
    issues.push({
      code: 'SLOT_DEPTH_EXCEEDS_WALL',
      severity: 'error',
      field: 'slotDepthMm',
      message: `Slot depth (${slotDepthMm} mm) leaves insufficient radial wall (${radialWall.toFixed(1)} mm available).`,
    });
  } else if (radialWall - slotDepthMm < 2.5) {
    issues.push({
      code: 'THIN_BACK_IRON',
      severity: 'warning',
      field: 'slotDepthMm',
      message: `Back-iron yoke thickness is very thin (${(radialWall - slotDepthMm).toFixed(1)} mm).`,
    });
  }

  const borePitchArc = (Math.PI * innerDiameterMm) / Math.max(1, slotCount);
  if (slotWidthMm >= borePitchArc * 0.92) {
    issues.push({
      code: 'SLOTS_OVERLAP',
      severity: 'error',
      field: 'slotWidthMm',
      message: `Slot width (${slotWidthMm} mm) exceeds available bore pitch (${borePitchArc.toFixed(2)} mm).`,
    });
  } else if (borePitchArc - slotWidthMm < 1.2) {
    issues.push({
      code: 'NARROW_TOOTH',
      severity: 'warning',
      field: 'slotWidthMm',
      message: `Stator tooth width at bore is narrow (${(borePitchArc - slotWidthMm).toFixed(2)} mm).`,
    });
  }

  if (type === 'semi-closed' && slotOpeningMm > slotWidthMm) {
    issues.push({
      code: 'OPENING_WIDER_THAN_SLOT',
      severity: 'warning',
      field: 'slotOpeningMm',
      message: 'Slot opening should be narrower than or equal to slot width.',
    });
  }

  return issues;
}

/**
 * Find any connections referencing missing/invalid slot IDs.
 */
export function findInvalidConnectionIds(
  slots: Slot[],
  connections: WireConnection[],
): string[] {
  const validIds = new Set(slots.map((s) => s.id));
  return connections
    .filter(
      (c) =>
        !validIds.has(c.fromSlotId) ||
        !validIds.has(c.toSlotId) ||
        c.fromSlotId === c.toSlotId,
    )
    .map((c) => c.id);
}
