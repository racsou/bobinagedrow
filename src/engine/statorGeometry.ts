import type { Slot, StatorConfig } from '../types/index.js';

export interface Point2D {
  x: number;
  y: number;
}

export interface ComputedSlotGeometry {
  slot: Slot;
  /** Closed SVG path in millimeter coordinates centered at (0, 0) */
  pathD: string;
  /** Geometric center of the slot cavity */
  centerPoint: Point2D;
  /** Anchor point near inner bore for inner wire routing */
  innerAnchor: Point2D;
  /** Anchor point near outer slot bottom for outer wire routing */
  outerAnchor: Point2D;
  /** Optimal position for slot number label */
  labelPoint: Point2D;
  /** Optimal position for optional angle callout */
  angleLabelPoint: Point2D;
}

export interface ComputedStatorGeometry {
  outerRadiusMm: number;
  innerRadiusMm: number;
  radialWallMm: number;
  yokeThicknessMm: number;
  slotPitchDeg: number;
  slotArcAtBoreMm: number;
  toothWidthAtBoreMm: number;
  slots: ComputedSlotGeometry[];
}

const DEG_TO_RAD = Math.PI / 180;

export function polarToCartesian(radius: number, angleDeg: number): Point2D {
  const rad = angleDeg * DEG_TO_RAD;
  return {
    x: Number((radius * Math.cos(rad)).toFixed(4)),
    y: Number((radius * Math.sin(rad)).toFixed(4)),
  };
}

/**
 * Transform a local point (radial u along slot axis, tangential v perpendicular)
 * into global millimeter coordinates centered at (0, 0).
 */
function localToWorld(u: number, v: number, cosA: number, sinA: number): Point2D {
  return {
    x: Number((u * cosA - v * sinA).toFixed(4)),
    y: Number((u * sinA + v * cosA).toFixed(4)),
  };
}

function buildRoundedSlotPath(
  rInner: number,
  rOuter: number,
  halfWidthInner: number,
  halfWidthOuter: number,
  cornerR: number,
  angleDeg: number,
): string {
  const rad = angleDeg * DEG_TO_RAD;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);

  const r = Math.max(
    0.1,
    Math.min(cornerR, halfWidthInner * 0.45, halfWidthOuter * 0.45, (rOuter - rInner) * 0.35),
  );

  // Build rounded polygon in local (u = radial, v = tangential) space
  const p1 = localToWorld(rInner + r, -halfWidthInner, cosA, sinA);
  const p2 = localToWorld(rOuter - r, -halfWidthOuter, cosA, sinA);
  const p3 = localToWorld(rOuter, -halfWidthOuter + r, cosA, sinA);
  const p4 = localToWorld(rOuter, halfWidthOuter - r, cosA, sinA);
  const p5 = localToWorld(rOuter - r, halfWidthOuter, cosA, sinA);
  const p6 = localToWorld(rInner + r, halfWidthInner, cosA, sinA);
  const p7 = localToWorld(rInner, halfWidthInner - r, cosA, sinA);
  const p8 = localToWorld(rInner, -halfWidthInner + r, cosA, sinA);

  const c2 = localToWorld(rOuter, -halfWidthOuter, cosA, sinA);
  const c4 = localToWorld(rOuter, halfWidthOuter, cosA, sinA);
  const c6 = localToWorld(rInner, halfWidthInner, cosA, sinA);
  const c8 = localToWorld(rInner, -halfWidthInner, cosA, sinA);

  return [
    `M ${p1.x} ${p1.y}`,
    `L ${p2.x} ${p2.y}`,
    `Q ${c2.x} ${c2.y} ${p3.x} ${p3.y}`,
    `L ${p4.x} ${p4.y}`,
    `Q ${c4.x} ${c4.y} ${p5.x} ${p5.y}`,
    `L ${p6.x} ${p6.y}`,
    `Q ${c6.x} ${c6.y} ${p7.x} ${p7.y}`,
    `L ${p8.x} ${p8.y}`,
    `Q ${c8.x} ${c8.y} ${p1.x} ${p1.y}`,
    'Z',
  ].join(' ');
}

function buildSemiClosedSlotPath(
  rBore: number,
  rOuter: number,
  halfOpening: number,
  halfWidth: number,
  angleDeg: number,
): string {
  const rad = angleDeg * DEG_TO_RAD;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);

  const depth = Math.max(2, rOuter - rBore);
  const throatHeight = Math.min(1.8, depth * 0.16);
  const shoulderEnd = rBore + throatHeight + Math.min(1.4, depth * 0.12);
  const cornerR = Math.min(1.1, halfWidth * 0.35, depth * 0.12);

  const s1 = localToWorld(rBore, -halfOpening, cosA, sinA);
  const s2 = localToWorld(rBore + throatHeight, -halfOpening, cosA, sinA);
  const s3 = localToWorld(shoulderEnd, -halfWidth, cosA, sinA);
  const s4 = localToWorld(rOuter - cornerR, -halfWidth, cosA, sinA);
  const c4 = localToWorld(rOuter, -halfWidth, cosA, sinA);
  const s5 = localToWorld(rOuter, -halfWidth + cornerR, cosA, sinA);
  const s6 = localToWorld(rOuter, halfWidth - cornerR, cosA, sinA);
  const c6 = localToWorld(rOuter, halfWidth, cosA, sinA);
  const s7 = localToWorld(rOuter - cornerR, halfWidth, cosA, sinA);
  const s8 = localToWorld(shoulderEnd, halfWidth, cosA, sinA);
  const s9 = localToWorld(rBore + throatHeight, halfOpening, cosA, sinA);
  const s10 = localToWorld(rBore, halfOpening, cosA, sinA);

  return [
    `M ${s1.x} ${s1.y}`,
    `L ${s2.x} ${s2.y}`,
    `L ${s3.x} ${s3.y}`,
    `L ${s4.x} ${s4.y}`,
    `Q ${c4.x} ${c4.y} ${s5.x} ${s5.y}`,
    `L ${s6.x} ${s6.y}`,
    `Q ${c6.x} ${c6.y} ${s7.x} ${s7.y}`,
    `L ${s8.x} ${s8.y}`,
    `L ${s9.x} ${s9.y}`,
    `L ${s10.x} ${s10.y}`,
    'Z',
  ].join(' ');
}

/**
 * Compute full 2D millimeter geometry for a stator configuration and its slots.
 * Pure mathematical calculation with zero DOM or UI dependencies.
 */
export function computeStatorGeometry(
  config: StatorConfig,
  slots: Slot[],
): ComputedStatorGeometry {
  const { outerDiameterMm, innerDiameterMm, slotDepthMm, slotWidthMm, slotOpeningMm } =
    config.dimensions;

  const outerRadiusMm = outerDiameterMm / 2;
  const innerRadiusMm = innerDiameterMm / 2;
  const radialWallMm = Math.max(0.5, outerRadiusMm - innerRadiusMm);
  const clampedDepth = Math.min(slotDepthMm, Math.max(1, radialWallMm - 0.5));
  const yokeThicknessMm = Number((radialWallMm - clampedDepth).toFixed(2));
  const slotPitchDeg = 360 / Math.max(1, config.slotCount);
  const slotArcAtBoreMm = Number(
    ((Math.PI * innerDiameterMm) / Math.max(1, config.slotCount)).toFixed(2),
  );
  // Shrink slot width proportionally when slot count is high so adjacent slots never stick together
  const maxSafeSlotWidth = Math.max(0.6, slotArcAtBoreMm * 0.64);
  const effectiveSlotWidthMm = Math.min(slotWidthMm, maxSafeSlotWidth);
  const effectiveSlotOpeningMm = Math.min(slotOpeningMm, effectiveSlotWidthMm * 0.7);
  const toothWidthAtBoreMm = Number((slotArcAtBoreMm - effectiveSlotWidthMm).toFixed(2));

  // Position slot cavity cleanly inside the radial wall
  const boreLipMm =
    config.type === 'semi-closed'
      ? 0
      : Math.min(2.0, Math.max(0.8, (radialWallMm - clampedDepth) * 0.25));
  const rInnerSlot = innerRadiusMm + boreLipMm;
  const rOuterSlot = Math.min(outerRadiusMm - 0.5, rInnerSlot + clampedDepth);
  const rMidSlot = (rInnerSlot + rOuterSlot) / 2;

  const computedSlots: ComputedSlotGeometry[] = slots.map((slot) => {
    let pathD = '';
    const halfW = effectiveSlotWidthMm / 2;

    if (config.type === 'standard-radial') {
      pathD = buildRoundedSlotPath(
        rInnerSlot,
        rOuterSlot,
        halfW,
        halfW,
        Math.min(1.2, halfW * 0.35),
        slot.angleDeg,
      );
    } else if (config.type === 'tapered-radial') {
      // Parallel-tooth trapezoidal slot widens proportionally with radius
      const innerHalfW = Math.max(0.3, halfW * 0.78);
      const outerHalfW = Math.min(halfW * 1.22, (Math.PI * (rOuterSlot * 2)) / Math.max(1, config.slotCount) * 0.34);
      pathD = buildRoundedSlotPath(
        rInnerSlot,
        rOuterSlot,
        innerHalfW,
        outerHalfW,
        Math.min(1.1, innerHalfW * 0.35),
        slot.angleDeg,
      );
    } else {
      const halfOpen = Math.min(halfW, Math.max(0.2, effectiveSlotOpeningMm / 2));
      pathD = buildSemiClosedSlotPath(
        innerRadiusMm,
        Math.min(outerRadiusMm - 0.5, innerRadiusMm + clampedDepth),
        halfOpen,
        halfW,
        slot.angleDeg,
      );
    }

    const labelRadius = Math.max(4, innerRadiusMm - Math.max(4.5, outerDiameterMm * 0.045));
    const angleLabelRadius = outerRadiusMm + Math.max(4.5, outerDiameterMm * 0.045);

    return {
      slot,
      pathD,
      centerPoint: polarToCartesian(rMidSlot, slot.angleDeg),
      innerAnchor: polarToCartesian(rInnerSlot + Math.min(1.5, clampedDepth * 0.15), slot.angleDeg),
      outerAnchor: polarToCartesian(rOuterSlot - Math.min(1.5, clampedDepth * 0.15), slot.angleDeg),
      labelPoint: polarToCartesian(labelRadius, slot.angleDeg),
      angleLabelPoint: polarToCartesian(angleLabelRadius, slot.angleDeg),
    };
  });

  return {
    outerRadiusMm,
    innerRadiusMm,
    radialWallMm,
    yokeThicknessMm,
    slotPitchDeg,
    slotArcAtBoreMm,
    toothWidthAtBoreMm,
    slots: computedSlots,
  };
}
