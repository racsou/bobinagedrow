import type { RoutedWire } from '../../engine/index.js';

interface WireLayerProps {
  routedWires: RoutedWire[];
  outerDiameterMm: number;
  selectedConnectionId: string | null;
  hoveredConnectionId: string | null;
  showConnectionLabels: boolean;
  interactive: boolean;
  monochrome?: boolean;
  onConnectionClick?: (connectionId: string) => void;
  onConnectionHover?: (connectionId: string | null) => void;
}

export function WireLayer({
  routedWires,
  outerDiameterMm,
  selectedConnectionId,
  hoveredConnectionId,
  showConnectionLabels,
  interactive,
  monochrome = false,
  onConnectionClick,
  onConnectionHover,
}: WireLayerProps) {
  const lblFont = Math.max(2.2, Math.min(3.4, outerDiameterMm * 0.026));
  const wireCount = routedWires.length;
  const densityScale =
    wireCount > 44 ? 0.5 : wireCount > 28 ? 0.65 : wireCount > 16 ? 0.82 : 1;

  return (
    <g data-layer="wires">
      {routedWires.map((w) => {
        const isSelected = selectedConnectionId === w.connection.id;
        const isHovered = hoveredConnectionId === w.connection.id;
        const strokeColor = monochrome ? '#0F172A' : w.connection.color;
        const baseThickness = Math.max(0.45, Number((w.connection.thickness * densityScale).toFixed(2)));

        return (
          <g
            key={w.connection.id}
            data-connection-id={w.connection.id}
            className={interactive ? 'cursor-pointer' : undefined}
            onClick={
              interactive && onConnectionClick
                ? (e) => {
                    e.stopPropagation();
                    onConnectionClick(w.connection.id);
                  }
                : undefined
            }
            onMouseEnter={
              interactive && onConnectionHover
                ? () => onConnectionHover(w.connection.id)
                : undefined
            }
            onMouseLeave={
              interactive && onConnectionHover
                ? () => onConnectionHover(null)
                : undefined
            }
          >
            {/* Selection / hover halo */}
            {(isSelected || isHovered) && interactive && (
              <path
                d={w.pathD}
                fill="none"
                stroke="#0CA3FF"
                strokeWidth={baseThickness + 2.4}
                strokeLinecap="round"
                opacity={isSelected ? 0.45 : 0.25}
                pointerEvents="none"
              />
            )}

            {/* Generous invisible hit target for easy click selection */}
            {interactive && (
              <path
                d={w.pathD}
                fill="none"
                stroke="transparent"
                strokeWidth={Math.max(7, baseThickness + 5)}
                strokeLinecap="round"
              />
            )}

            {/* Actual wire stroke */}
            <path
              d={w.pathD}
              fill="none"
              stroke={strokeColor}
              strokeWidth={baseThickness}
              strokeLinecap="round"
              strokeDasharray={
                w.connection.connectionType === 'jumper'
                  ? '3 1.5'
                  : w.connection.connectionType === 'star-point'
                    ? '1.5 1.5'
                    : undefined
              }
              opacity={0.94}
            />

            {/* Terminal anchor dots */}
            <circle
              cx={w.startPoint.x}
              cy={w.startPoint.y}
              r={Math.max(1.25, baseThickness * 0.8)}
              fill={strokeColor}
              stroke="#0F172A"
              strokeWidth={0.28}
              pointerEvents="none"
            />
            <circle
              cx={w.endPoint.x}
              cy={w.endPoint.y}
              r={Math.max(1.25, baseThickness * 0.8)}
              fill={strokeColor}
              stroke="#0F172A"
              strokeWidth={0.28}
              pointerEvents="none"
            />

            {/* Optional connection label */}
            {showConnectionLabels && w.connection.label.trim() && (
              <g pointerEvents="none">
                <rect
                  x={w.labelPoint.x - Math.max(3, w.connection.label.length * lblFont * 0.36)}
                  y={w.labelPoint.y - lblFont * 0.72}
                  width={Math.max(6, w.connection.label.length * lblFont * 0.72)}
                  height={lblFont * 1.44}
                  rx={0.9}
                  fill="#FFFFFF"
                  fillOpacity={0.9}
                  stroke={strokeColor}
                  strokeWidth={0.25}
                />
                <text
                  x={w.labelPoint.x}
                  y={w.labelPoint.y}
                  fontSize={lblFont}
                  fontWeight={700}
                  fill={strokeColor}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="select-none font-mono-tech"
                >
                  {w.connection.label}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}
