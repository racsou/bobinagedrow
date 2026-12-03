import type { WireConnection, WindingGroup } from '../../types/index.js';
import type { ComputedStatorGeometry, Point2D } from '../statorGeometry.js';

export interface RoutedWire {
  connection: WireConnection;
  pathD: string;
  startPoint: Point2D;
  endPoint: Point2D;
  labelPoint: Point2D;
  resolvedSide: 'inner' | 'outer';
}

function shortestSignedAngleDelta(fromDeg: number, toDeg: number): number {
  let delta = ((toDeg - fromDeg) % 360 + 360) % 360;
  if (delta > 180) {
    delta -= 360;
  }
  return delta;
}

function midpointOnQuadratic(p0: Point2D, cp: Point2D, p1: Point2D): Point2D {
  return {
    x: Number((0.25 * p0.x + 0.5 * cp.x + 0.25 * p1.x).toFixed(3)),
    y: Number((0.25 * p0.y + 0.5 * cp.y + 0.25 * p1.y).toFixed(3)),
  };
}

/**
 * Compute smooth, non-overlapping curved SVG paths for all visible slot-to-slot wire connections.
 * Separates duplicate or overlapping pairs into radial lanes so wires remain legible without hiding slots.
 */
export function routeWireConnections(
  geometry: ComputedStatorGeometry,
  connections: WireConnection[],
  groups: WindingGroup[],
  options: { respectGroupVisibility?: boolean } = {},
): RoutedWire[] {
  const respectGroupVisibility = options.respectGroupVisibility ?? true;
  const slotMap = new Map(geometry.slots.map((s) => [s.slot.id, s]));
  const hiddenGroupIds = new Set(
    groups.filter((g) => !g.visible).map((g) => g.id),
  );

  const visibleConnections = connections.filter((conn) => {
    if (respectGroupVisibility && conn.groupId && hiddenGroupIds.has(conn.groupId)) {
      return false;
    }
    return slotMap.has(conn.fromSlotId) && slotMap.has(conn.toSlotId);
  });

  // Group parallel connections between the same unordered slot pair for lane offsetting
  const pairBuckets = new Map<string, WireConnection[]>();
  for (const conn of visibleConnections) {
    const key =
      conn.fromSlotId < conn.toSlotId
        ? `${conn.fromSlotId}::${conn.toSlotId}`
        : `${conn.toSlotId}::${conn.fromSlotId}`;
    const list = pairBuckets.get(key) ?? [];
    list.push(conn);
    pairBuckets.set(key, list);
  }

  const routed: RoutedWire[] = [];

  for (const conn of visibleConnections) {
    const fromGeom = slotMap.get(conn.fromSlotId);
    const toGeom = slotMap.get(conn.toSlotId);
    if (!fromGeom || !toGeom) continue;

    const key =
      conn.fromSlotId < conn.toSlotId
        ? `${conn.fromSlotId}::${conn.toSlotId}`
        : `${conn.toSlotId}::${conn.fromSlotId}`;
    const bucket = pairBuckets.get(key) ?? [conn];
    const laneIndex = bucket.findIndex((c) => c.id === conn.id);
    const centeredLane = laneIndex - (bucket.length - 1) / 2;

    const resolvedSide: 'inner' | 'outer' =
      conn.routingSide === 'outer' ? 'outer' : 'inner';

    const startPoint =
      resolvedSide === 'inner' ? fromGeom.innerAnchor : fromGeom.outerAnchor;
    const endPoint =
      resolvedSide === 'inner' ? toGeom.innerAnchor : toGeom.outerAnchor;

    const a1 = fromGeom.slot.angleDeg;
    const a2 = toGeom.slot.angleDeg;
    const delta = shortestSignedAngleDelta(a1, a2);
    const absDelta = Math.abs(delta);
    const midAngle = a1 + delta / 2;
    const midRad = (midAngle * Math.PI) / 180;

    // Curve depth scales cleanly with angular span and separates parallel lanes
    let controlRadius: number;
    if (resolvedSide === 'inner') {
      const spanFactor = Math.min(1, absDelta / 180);
      const baseInnerR = geometry.innerRadiusMm * (0.82 - spanFactor * 0.56);
      const laneShift = centeredLane * Math.max(2.2, geometry.innerRadiusMm * 0.08);
      // Add slight extra curve for diametric 180° chords so line doesn't pass dead-on center dot
      const diametricOffset = absDelta > 165 ? 5 : 0;
      controlRadius = Math.max(
        4,
        Math.min(geometry.innerRadiusMm - 3, baseInnerR + laneShift + diametricOffset),
      );
    } else {
      const spanFactor = Math.min(1, absDelta / 180);
      const baseOuterR =
        geometry.outerRadiusMm + Math.max(8, geometry.outerRadiusMm * (0.14 + spanFactor * 0.24));
      const laneShift = centeredLane * Math.max(2.6, geometry.outerRadiusMm * 0.05);
      controlRadius = baseOuterR + laneShift;
    }

    const controlPoint: Point2D = {
      x: Number((controlRadius * Math.cos(midRad)).toFixed(3)),
      y: Number((controlRadius * Math.sin(midRad)).toFixed(3)),
    };

    const pathD = `M ${startPoint.x} ${startPoint.y} Q ${controlPoint.x} ${controlPoint.y} ${endPoint.x} ${endPoint.y}`;
    const labelPoint = midpointOnQuadratic(startPoint, controlPoint, endPoint);

    routed.push({
      connection: conn,
      pathD,
      startPoint,
      endPoint,
      labelPoint,
      resolvedSide,
    });
  }

  return routed;
}
