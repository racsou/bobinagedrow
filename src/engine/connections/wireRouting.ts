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

function midpointOnCubic(p0: Point2D, c1: Point2D, c2: Point2D, p1: Point2D): Point2D {
  return {
    x: Number((0.125 * p0.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * p1.x).toFixed(3)),
    y: Number((0.125 * p0.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * p1.y).toFixed(3)),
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
      conn.routingSide === 'inner' ||
      (conn.routingSide === 'auto' && conn.connectionType === 'star-point')
        ? 'inner'
        : 'outer';

    const startPoint =
      resolvedSide === 'inner' ? fromGeom.innerAnchor : fromGeom.outerAnchor;
    const endPoint =
      resolvedSide === 'inner' ? toGeom.innerAnchor : toGeom.outerAnchor;

    const a1 = fromGeom.slot.angleDeg;
    const a2 = toGeom.slot.angleDeg;
    const delta = shortestSignedAngleDelta(a1, a2);
    const absDelta = Math.abs(delta);
    const deltaRad = (delta * Math.PI) / 180;
    const a1Rad = (a1 * Math.PI) / 180;
    const a2Rad = (a2 * Math.PI) / 180;
    const midRad = ((a1 + delta / 2) * Math.PI) / 180;

    if (resolvedSide === 'inner') {
      const spanFactor = Math.min(1, absDelta / 180);
      const baseInnerR = geometry.innerRadiusMm * (0.8 - spanFactor * 0.52);
      const laneShift = centeredLane * Math.max(2.2, geometry.innerRadiusMm * 0.08);
      const diametricOffset = absDelta > 165 ? 5 : 0;
      const controlRadius = Math.max(
        4,
        Math.min(geometry.innerRadiusMm - 3, baseInnerR + laneShift + diametricOffset),
      );
      const c1: Point2D = {
        x: Number((controlRadius * Math.cos(a1Rad + 0.25 * deltaRad)).toFixed(3)),
        y: Number((controlRadius * Math.sin(a1Rad + 0.25 * deltaRad)).toFixed(3)),
      };
      const c2: Point2D = {
        x: Number((controlRadius * Math.cos(a2Rad - 0.25 * deltaRad)).toFixed(3)),
        y: Number((controlRadius * Math.sin(a2Rad - 0.25 * deltaRad)).toFixed(3)),
      };
      const pathD = `M ${startPoint.x} ${startPoint.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${endPoint.x} ${endPoint.y}`;
      const labelPoint = midpointOnCubic(startPoint, c1, c2, endPoint);
      routed.push({ connection: conn, pathD, startPoint, endPoint, labelPoint, resolvedSide });
      continue;
    }

    // Outer petal-loop routing: guaranteed to stay smoothly outside outerRadiusMm for any span
    const spanFactor = Math.min(1, absDelta / 180);
    const petalHeight = Math.max(10, geometry.outerRadiusMm * (0.24 + spanFactor * 0.26));
    const laneShift = centeredLane * Math.max(3.0, geometry.outerRadiusMm * 0.06);
    const crownR = geometry.outerRadiusMm + petalHeight + laneShift;

    const halfCos = Math.cos(Math.abs(deltaRad) / 2);
    const quarterCos = Math.max(0.35, Math.cos(Math.abs(deltaRad) * 0.25));
    const ctrlR = Math.max(
      crownR * 1.05,
      (crownR - 0.25 * geometry.outerRadiusMm * halfCos) / (0.75 * quarterCos),
    );

    const c1: Point2D = {
      x: Number((ctrlR * Math.cos(a1Rad + 0.25 * deltaRad)).toFixed(3)),
      y: Number((ctrlR * Math.sin(a1Rad + 0.25 * deltaRad)).toFixed(3)),
    };
    const c2: Point2D = {
      x: Number((ctrlR * Math.cos(a2Rad - 0.25 * deltaRad)).toFixed(3)),
      y: Number((ctrlR * Math.sin(a2Rad - 0.25 * deltaRad)).toFixed(3)),
    };

    // Keep unused midRad reference clean or use for fallback
    void midRad;

    const pathD = `M ${startPoint.x} ${startPoint.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${endPoint.x} ${endPoint.y}`;
    const labelPoint = midpointOnCubic(startPoint, c1, c2, endPoint);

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
