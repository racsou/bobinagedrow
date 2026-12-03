import type {
  ComputedStatorGeometry,
  Point2D,
  RoutedWire,
} from '../../engine/index.js';
import type { StatorDimensions } from '../../types/index.js';
import { SlotLayer } from '../slots/SlotLayer.js';
import { WireLayer } from '../connections/WireLayer.js';

interface StatorSvgDiagramProps {
  geometry: ComputedStatorGeometry;
  dimensions: StatorDimensions;
  routedWires: RoutedWire[];
  showCenterlines: boolean;
  showDimensions: boolean;
  showSlotNumbers: boolean;
  showSlotAngles: boolean;
  showWires: boolean;
  showConnectionLabels: boolean;
  selectedSlotIds?: string[];
  selectedConnectionId?: string | null;
  connectSourceSlotId?: string | null;
  hoveredSlotId?: string | null;
  hoveredConnectionId?: string | null;
  interactive?: boolean;
  monochrome?: boolean;
  previewLine?: { from: Point2D; to: Point2D } | null;
  measurePoints?: Point2D[];
  onSlotClick?: (slotId: string, multiSelect: boolean) => void;
  onSlotHover?: (slotId: string | null) => void;
  onConnectionClick?: (connectionId: string) => void;
  onConnectionHover?: (connectionId: string | null) => void;
}

export function StatorSvgDiagram({
  geometry,
  dimensions,
  routedWires,
  showCenterlines,
  showDimensions,
  showSlotNumbers,
  showSlotAngles,
  showWires,
  showConnectionLabels,
  selectedSlotIds = [],
  selectedConnectionId = null,
  connectSourceSlotId = null,
  hoveredSlotId = null,
  hoveredConnectionId = null,
  interactive = false,
  monochrome = false,
  previewLine = null,
  measurePoints = [],
  onSlotClick,
  onSlotHover,
  onConnectionClick,
  onConnectionHover,
}: StatorSvgDiagramProps) {
  const od = dimensions.outerDiameterMm;
  const id = dimensions.innerDiameterMm;
  const pad = showDimensions ? Math.max(22, od * 0.28) : Math.max(10, od * 0.14);
  const clExt = geometry.outerRadiusMm + Math.max(6, pad * 0.36);
  const dimColor = monochrome ? '#334155' : '#0CA3FF';
  const dimFont = Math.max(3.2, od * 0.042);
  const odLineY = -(geometry.outerRadiusMm + pad * 0.56);
  const idLineY = geometry.outerRadiusMm + pad * 0.56;

  return (
    <g data-layer="stator-diagram">
      {/* Centerlines & Origin Marker */}
      {showCenterlines && (
        <g data-layer="centerlines" pointerEvents="none">
          <line
            x1={-clExt}
            y1={0}
            x2={clExt}
            y2={0}
            stroke={dimColor}
            strokeWidth={0.35}
            strokeDasharray="2.5 1.8"
            opacity={0.75}
          />
          <line
            x1={0}
            y1={-clExt}
            x2={0}
            y2={clExt}
            stroke={dimColor}
            strokeWidth={0.35}
            strokeDasharray="2.5 1.8"
            opacity={0.75}
          />
          <circle cx={0} cy={0} r={1.2} fill={dimColor} />
        </g>
      )}

      {/* Stator Lamination Outline (OD & ID) */}
      <g data-layer="stator-outline" pointerEvents="none">
        <circle
          cx={0}
          cy={0}
          r={geometry.outerRadiusMm}
          fill="none"
          stroke="#0F172A"
          strokeWidth={0.95}
        />
        <circle
          cx={0}
          cy={0}
          r={geometry.innerRadiusMm}
          fill="none"
          stroke="#0F172A"
          strokeWidth={0.95}
        />
      </g>

      {/* Individual Stator Slots */}
      <SlotLayer
        slots={geometry.slots}
        outerDiameterMm={od}
        selectedSlotIds={selectedSlotIds}
        connectSourceSlotId={connectSourceSlotId}
        hoveredSlotId={hoveredSlotId}
        showSlotNumbers={showSlotNumbers}
        showSlotAngles={showSlotAngles}
        interactive={interactive}
        monochrome={monochrome}
        onSlotClick={onSlotClick}
        onSlotHover={onSlotHover}
      />

      {/* Winding Wire Connections */}
      {showWires && (
        <WireLayer
          routedWires={routedWires}
          outerDiameterMm={od}
          selectedConnectionId={selectedConnectionId}
          hoveredConnectionId={hoveredConnectionId}
          showConnectionLabels={showConnectionLabels}
          interactive={interactive}
          monochrome={monochrome}
          onConnectionClick={onConnectionClick}
          onConnectionHover={onConnectionHover}
        />
      )}

      {/* Interactive Connect-Mode Rubber Band Line */}
      {previewLine && (
        <line
          x1={previewLine.from.x}
          y1={previewLine.from.y}
          x2={previewLine.to.x}
          y2={previewLine.to.y}
          stroke="#0CA3FF"
          strokeWidth={1.1}
          strokeDasharray="2.4 1.6"
          pointerEvents="none"
        />
      )}

      {/* Measurement Overlay */}
      {measurePoints.length > 0 && (
        <g data-layer="measurement" pointerEvents="none">
          {measurePoints.map((pt, idx) => (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r={1.4}
              fill="#D97706"
              stroke="#FFFFFF"
              strokeWidth={0.4}
            />
          ))}
          {measurePoints.length === 2 && (() => {
            const [p1, p2] = measurePoints;
            const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            return (
              <>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#D97706"
                  strokeWidth={0.7}
                  strokeDasharray="2 1"
                />
                <rect
                  x={mx - 12}
                  y={my - 4}
                  width={24}
                  height={6.5}
                  rx={1.2}
                  fill="#FFFBEB"
                  stroke="#D97706"
                  strokeWidth={0.35}
                />
                <text
                  x={mx}
                  y={my - 0.75}
                  fontSize={3.1}
                  fontWeight={700}
                  fill="#B45309"
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="font-mono-tech"
                >
                  {dist.toFixed(1)} mm
                </text>
              </>
            );
          })()}
        </g>
      )}

      {/* Dimension Callouts (OD & ID) */}
      {showDimensions && (
        <g data-layer="dimensions" pointerEvents="none">
          {/* OD Extension Lines */}
          <line
            x1={-geometry.outerRadiusMm}
            y1={0}
            x2={-geometry.outerRadiusMm}
            y2={odLineY - 2.5}
            stroke={dimColor}
            strokeWidth={0.32}
            strokeDasharray="1.8 1.2"
            opacity={0.7}
          />
          <line
            x1={geometry.outerRadiusMm}
            y1={0}
            x2={geometry.outerRadiusMm}
            y2={odLineY - 2.5}
            stroke={dimColor}
            strokeWidth={0.32}
            strokeDasharray="1.8 1.2"
            opacity={0.7}
          />
          <line
            x1={-geometry.outerRadiusMm}
            y1={odLineY}
            x2={geometry.outerRadiusMm}
            y2={odLineY}
            stroke={dimColor}
            strokeWidth={0.45}
            markerStart="url(#stator-arrow-start)"
            markerEnd="url(#stator-arrow-end)"
          />
          <text
            x={0}
            y={odLineY - 3}
            fontSize={dimFont}
            fontWeight={700}
            fill={monochrome ? '#0F172A' : '#081426'}
            textAnchor="middle"
            className="select-none"
          >
            Ø{od} mm
          </text>

          {/* ID Extension Lines */}
          <line
            x1={-geometry.innerRadiusMm}
            y1={0}
            x2={-geometry.innerRadiusMm}
            y2={idLineY + 2.5}
            stroke={dimColor}
            strokeWidth={0.32}
            strokeDasharray="1.8 1.2"
            opacity={0.7}
          />
          <line
            x1={geometry.innerRadiusMm}
            y1={0}
            x2={geometry.innerRadiusMm}
            y2={idLineY + 2.5}
            stroke={dimColor}
            strokeWidth={0.32}
            strokeDasharray="1.8 1.2"
            opacity={0.7}
          />
          <line
            x1={-geometry.innerRadiusMm}
            y1={idLineY}
            x2={geometry.innerRadiusMm}
            y2={idLineY}
            stroke={dimColor}
            strokeWidth={0.45}
            markerStart="url(#stator-arrow-start)"
            markerEnd="url(#stator-arrow-end)"
          />
          <text
            x={0}
            y={idLineY + dimFont + 2}
            fontSize={dimFont}
            fontWeight={700}
            fill={monochrome ? '#0F172A' : '#081426'}
            textAnchor="middle"
            className="select-none"
          >
            Ø{id} mm
          </text>
        </g>
      )}
    </g>
  );
}
