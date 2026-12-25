import type { ComputedSlotGeometry } from '../../engine/index.js';

interface SlotLayerProps {
  slots: ComputedSlotGeometry[];
  outerDiameterMm: number;
  selectedSlotIds: string[];
  connectSourceSlotId: string | null;
  hoveredSlotId: string | null;
  showSlotNumbers: boolean;
  showSlotAngles: boolean;
  interactive: boolean;
  monochrome?: boolean;
  onSlotClick?: (slotId: string, multiSelect: boolean) => void;
  onSlotHover?: (slotId: string | null) => void;
}

export function SlotLayer({
  slots,
  outerDiameterMm,
  selectedSlotIds,
  connectSourceSlotId,
  hoveredSlotId,
  showSlotNumbers,
  showSlotAngles,
  interactive,
  monochrome = false,
  onSlotClick,
  onSlotHover,
}: SlotLayerProps) {
  const selectedSet = new Set(selectedSlotIds);
  const pitchScale = slots.length > 24 ? Math.max(0.4, 24 / slots.length) : 1;
  const numFontSize = Math.max(1.15, Math.min(4.2, outerDiameterMm * 0.032 * pitchScale));
  const angleFontSize = numFontSize * 0.78;
  const baseStroke = slots.length > 40 ? 0.45 : 0.65;

  return (
    <g data-layer="slots">
      {slots.map((s) => {
        const isSource = connectSourceSlotId === s.slot.id;
        const isSelected = selectedSet.has(s.slot.id);
        const isHovered = hoveredSlotId === s.slot.id;

        let fill = '#FFFFFF';
        let stroke = '#1E293B';
        let strokeWidth = baseStroke;

        if (!monochrome) {
          if (isSource) {
            fill = '#FEF08A';
            stroke = '#D97706';
            strokeWidth = 1.1;
          } else if (isSelected) {
            fill = '#BAE6FD';
            stroke = '#0CA3FF';
            strokeWidth = 1.05;
          } else if (isHovered && interactive) {
            fill = '#E0F2FE';
            stroke = '#0CA3FF';
            strokeWidth = 0.85;
          }
        }

        return (
          <g
            key={s.slot.id}
            data-slot-id={s.slot.id}
            className={interactive ? 'cursor-pointer' : undefined}
            onClick={
              interactive && onSlotClick
                ? (e) => {
                    e.stopPropagation();
                    onSlotClick(s.slot.id, e.shiftKey || e.ctrlKey || e.metaKey);
                  }
                : undefined
            }
            onMouseEnter={
              interactive && onSlotHover ? () => onSlotHover(s.slot.id) : undefined
            }
            onMouseLeave={
              interactive && onSlotHover ? () => onSlotHover(null) : undefined
            }
          >
            <path
              d={s.pathD}
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              vectorEffect="non-scaling-stroke"
            />
            {isSelected && !monochrome && (
              <circle
                cx={s.centerPoint.x}
                cy={s.centerPoint.y}
                r={Math.max(0.8, outerDiameterMm * 0.009)}
                fill="#0CA3FF"
                pointerEvents="none"
              />
            )}
            {showSlotNumbers && (
              <text
                x={s.labelPoint.x}
                y={s.labelPoint.y}
                fontSize={numFontSize}
                fontWeight={isSelected || isSource ? 700 : 600}
                fill={
                  monochrome
                    ? '#0F172A'
                    : isSource
                      ? '#B45309'
                      : isSelected
                        ? '#0284C7'
                        : '#0F172A'
                }
                textAnchor="middle"
                dominantBaseline="central"
                pointerEvents="none"
                className="select-none"
              >
                {s.slot.number}
              </text>
            )}
            {showSlotAngles && (
              <text
                x={s.angleLabelPoint.x}
                y={s.angleLabelPoint.y}
                fontSize={angleFontSize}
                fill="#475569"
                textAnchor="middle"
                dominantBaseline="central"
                pointerEvents="none"
                className="select-none font-mono-tech"
              >
                {s.slot.displayAngleDeg.toFixed(1)}°
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
