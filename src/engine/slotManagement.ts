import type {
  Slot,
  SlotNumberingDirection,
  SlotOriginPosition,
  StatorConfig,
  StatorProject,
  WireConnection,
} from '../types/index.js';

export interface SlotCountChangeImpact {
  currentSlotCount: number;
  newSlotCount: number;
  removedSlotIds: string[];
  affectedConnections: WireConnection[];
  hasConflict: boolean;
}

/**
 * Generate evenly spaced slots with stable identifiers (`slot-1` .. `slot-N`).
 */
export function generateSlots(
  slotCount: number,
  origin: SlotOriginPosition,
  direction: SlotNumberingDirection,
  existingSlots: Slot[] = [],
): Slot[] {
  const safeCount = Math.max(2, Math.min(120, Math.round(slotCount)));
  const pitch = 360 / safeCount;
  const originDeg = origin === 'top-12' ? -90 : 0;
  const dirSign = direction === 'cw' ? 1 : -1;

  const existingById = new Map(existingSlots.map((s) => [s.id, s]));

  return Array.from({ length: safeCount }, (_, index) => {
    const number = index + 1;
    const id = `slot-${number}`;
    const prev = existingById.get(id);
    const angleDeg = Number((originDeg + dirSign * index * pitch).toFixed(4));
    const displayAngleDeg = Number((((index * pitch) % 360 + 360) % 360).toFixed(2));

    return {
      id,
      number,
      angleDeg,
      displayAngleDeg,
      ...(prev?.label ? { label: prev.label } : {}),
      ...(prev?.notes ? { notes: prev.notes } : {}),
    };
  });
}

/**
 * Analyze whether changing `slotCount` would invalidate any existing wire connections.
 * Never silently discards invalid connections.
 */
export function analyzeSlotCountChange(
  project: StatorProject,
  newSlotCount: number,
): SlotCountChangeImpact {
  const clampedCount = Math.max(2, Math.min(120, Math.round(newSlotCount)));
  const currentSlotCount = project.stator.slotCount;

  if (clampedCount >= currentSlotCount) {
    return {
      currentSlotCount,
      newSlotCount: clampedCount,
      removedSlotIds: [],
      affectedConnections: [],
      hasConflict: false,
    };
  }

  const validSlotIds = new Set(
    Array.from({ length: clampedCount }, (_, idx) => `slot-${idx + 1}`),
  );
  const removedSlotIds = project.slots
    .filter((slot) => !validSlotIds.has(slot.id))
    .map((slot) => slot.id);

  const affectedConnections = project.connections.filter(
    (conn) => !validSlotIds.has(conn.fromSlotId) || !validSlotIds.has(conn.toSlotId),
  );

  return {
    currentSlotCount,
    newSlotCount: clampedCount,
    removedSlotIds,
    affectedConnections,
    hasConflict: affectedConnections.length > 0,
  };
}

/**
 * Apply a slot count change safely. Throws if invalid connections would be left dangling
 * and `removeAffectedConnections` is false.
 */
export function applySlotCountChange(
  project: StatorProject,
  newSlotCount: number,
  removeAffectedConnections = false,
): StatorProject {
  const impact = analyzeSlotCountChange(project, newSlotCount);
  if (impact.hasConflict && !removeAffectedConnections) {
    throw new Error(
      `Cannot reduce slots from ${impact.currentSlotCount} to ${impact.newSlotCount}: ${impact.affectedConnections.length} wire connection(s) reference removed slots.`,
    );
  }

  const affectedIds = new Set(impact.affectedConnections.map((c) => c.id));
  const nextStator: StatorConfig = {
    ...project.stator,
    slotCount: impact.newSlotCount,
  };

  return {
    ...project,
    updatedAt: new Date().toISOString(),
    stator: nextStator,
    slots: generateSlots(
      impact.newSlotCount,
      nextStator.origin,
      nextStator.direction,
      project.slots,
    ),
    connections: project.connections.filter((c) => !affectedIds.has(c.id)),
  };
}
