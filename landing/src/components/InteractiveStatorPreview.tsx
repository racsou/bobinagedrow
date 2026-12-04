import { useMemo, useState } from 'react';
import { Cable, Crosshair, Hash, Zap } from 'lucide-react';
import { STATOR_STUDY_PRESETS, type StudyPresetKey } from '../constants.ts';

function polarToCartesian(radius: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: radius * Math.cos(rad),
    y: radius * Math.sin(rad),
  };
}

export function InteractiveStatorPreview() {
  const [presetKey, setPresetKey] = useState<StudyPresetKey>('three-phase');
  const [selectedSlot, setSelectedSlot] = useState<number>(1);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [showCenterlines, setShowCenterlines] = useState(true);
  const [showSlotNumbers, setShowSlotNumbers] = useState(true);
  const [showWires, setShowWires] = useState(true);

  const preset = STATOR_STUDY_PRESETS[presetKey];
  const outerR = preset.odMm / 2;
  const innerR = preset.idMm / 2;
  const pitch = 360 / preset.slots;
  const halfSpan = preset.odMm * 0.68;

  const slotGeoms = useMemo(() => {
    return Array.from({ length: preset.slots }, (_, idx) => {
      const num = idx + 1;
      const svgDeg = -90 + idx * pitch;
      const displayDeg = idx * pitch;
      const rad = (svgDeg * Math.PI) / 180;
      const nx = -Math.sin(rad);
      const ny = Math.cos(rad);
      const hw = preset.widthMm / 2;
      const baseR = innerR + 1.2;
      const topR = innerR + preset.depthMm;

      const p1 = polarToCartesian(baseR, svgDeg);
      const p2 = polarToCartesian(topR, svgDeg);
      const points = [
        `${(p1.x - nx * hw).toFixed(2)},${(p1.y - ny * hw).toFixed(2)}`,
        `${(p2.x - nx * hw * 1.15).toFixed(2)},${(p2.y - ny * hw * 1.15).toFixed(2)}`,
        `${(p2.x + nx * hw * 1.15).toFixed(2)},${(p2.y + ny * hw * 1.15).toFixed(2)}`,
        `${(p1.x + nx * hw).toFixed(2)},${(p1.y + ny * hw).toFixed(2)}`,
      ].join(' ');

      const anchor = polarToCartesian(innerR - 1.4, svgDeg);
      const numPos = polarToCartesian(topR + 6, svgDeg);
      return { num, displayDeg, points, anchor, numPos };
    });
  }, [preset.slots, preset.widthMm, preset.depthMm, innerR, pitch]);

  const activeSlot = slotGeoms.find((s) => s.num === selectedSlot);
  const connectedWires = preset.wires.filter(
    (w) => w.fromSlot === selectedSlot || w.toSlot === selectedSlot,
  );

  return (
    <div className="rounded-xl border border-[#334155] bg-[#0F172A] shadow-2xl overflow-hidden">
      {/* Mini Stator Designer App Chrome matching TopToolbar */}
      <div className="h-11 bg-[#081426] border-b border-[#1E293B] px-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-6 w-6 rounded bg-[#0CA3FF]/15 border border-[#0CA3FF]/40 flex items-center justify-center shrink-0">
            <Zap className="h-3.5 w-3.5 text-[#0CA3FF]" strokeWidth={2.2} />
          </div>
          <span className="text-xs font-bold text-white truncate">
            Stator <span className="text-[#0CA3FF]">Designer</span>
          </span>
          <span className="hidden sm:inline text-[11px] text-slate-400 truncate">
            • {preset.statorTypeLabel}
          </span>
        </div>

        {/* Preset Switcher */}
        <div className="flex items-center gap-1 rounded-md bg-[#0D1E38] border border-slate-700 p-0.5">
          {(Object.keys(STATOR_STUDY_PRESETS) as StudyPresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setPresetKey(key);
                setSelectedSlot(1);
              }}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                presetKey === key
                  ? 'bg-[#0CA3FF] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {STATOR_STUDY_PRESETS[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Mini DrawingToolbar matching the tool's #F8FAFC bar */}
      <div className="bg-[#F8FAFC] border-b border-[#CBD5E1] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="text-[#475569] font-medium truncate">{preset.subtitle}</span>
        <div className="flex items-center gap-1">
          <MiniToggle
            active={showCenterlines}
            onClick={() => setShowCenterlines((v) => !v)}
            icon={<Crosshair className="h-3 w-3" />}
            label="Center"
          />
          <MiniToggle
            active={showSlotNumbers}
            onClick={() => setShowSlotNumbers((v) => !v)}
            icon={<Hash className="h-3 w-3" />}
            label="Slots"
          />
          <MiniToggle
            active={showWires}
            onClick={() => setShowWires((v) => !v)}
            icon={<Cable className="h-3 w-3" />}
            label="Wires"
          />
        </div>
      </div>

      {/* Pure White CAD Canvas + Compact Inspector Strip */}
      <div className="bg-white p-2.5 sm:p-3">
        <div className="relative aspect-square max-h-[340px] w-full flex items-center justify-center">
          <svg
            viewBox={`${-halfSpan} ${-halfSpan} ${halfSpan * 2} ${halfSpan * 2}`}
            className="h-full w-full block"
            role="img"
            aria-label={`Interactive ${preset.label} stator diagram`}
          >
            {showCenterlines && (
              <g opacity={0.55}>
                <line
                  x1={-outerR * 1.12}
                  y1={0}
                  x2={outerR * 1.12}
                  y2={0}
                  stroke="#0CA3FF"
                  strokeWidth={0.45}
                  strokeDasharray="3 2"
                />
                <line
                  x1={0}
                  y1={-outerR * 1.12}
                  x2={0}
                  y2={outerR * 1.12}
                  stroke="#0CA3FF"
                  strokeWidth={0.45}
                  strokeDasharray="3 2"
                />
              </g>
            )}

            <circle
              cx={0}
              cy={0}
              r={outerR}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth={1.2}
            />
            <circle
              cx={0}
              cy={0}
              r={innerR}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth={1.0}
            />
            <circle cx={0} cy={0} r={1.4} fill="#0CA3FF" />

            {slotGeoms.map((slot) => {
              const isSelected = selectedSlot === slot.num;
              const isHovered = hoveredSlot === slot.num;
              return (
                <g
                  key={slot.num}
                  className="cursor-pointer"
                  onClick={() => setSelectedSlot(slot.num)}
                  onMouseEnter={() => setHoveredSlot(slot.num)}
                  onMouseLeave={() => setHoveredSlot(null)}
                >
                  <polygon
                    points={slot.points}
                    fill={
                      isSelected ? '#BAE6FD' : isHovered ? '#E0F2FE' : '#FFFFFF'
                    }
                    stroke={isSelected ? '#0CA3FF' : '#1E293B'}
                    strokeWidth={isSelected ? 1.15 : 0.7}
                  />
                  {showSlotNumbers && (
                    <text
                      x={slot.numPos.x}
                      y={slot.numPos.y}
                      fontSize={4.4}
                      fontWeight={700}
                      fill={isSelected ? '#0284C7' : '#334155'}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="select-none font-mono-tech"
                    >
                      {slot.num}
                    </text>
                  )}
                </g>
              );
            })}

            {showWires &&
              preset.wires.map((w, idx) => {
                const a = slotGeoms[w.fromSlot - 1]?.anchor;
                const b = slotGeoms[w.toSlot - 1]?.anchor;
                if (!a || !b) return null;
                const midX = (a.x + b.x) / 2;
                const midY = (a.y + b.y) / 2;
                const ctrlScale = 0.28 + (idx % 2) * 0.14;
                const cx = midX * ctrlScale;
                const cy = midY * ctrlScale;
                const lx = 0.25 * a.x + 0.5 * cx + 0.25 * b.x;
                const ly = 0.25 * a.y + 0.5 * cy + 0.25 * b.y;

                const isHighlighted =
                  w.fromSlot === selectedSlot || w.toSlot === selectedSlot;

                return (
                  <g key={w.id} pointerEvents="none">
                    {isHighlighted && (
                      <path
                        d={`M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`}
                        fill="none"
                        stroke="#0CA3FF"
                        strokeWidth={3.6}
                        strokeLinecap="round"
                        opacity={0.35}
                      />
                    )}
                    <path
                      d={`M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`}
                      fill="none"
                      stroke={w.color}
                      strokeWidth={1.85}
                      strokeLinecap="round"
                      opacity={0.94}
                    />
                    <rect
                      x={lx - 4.8}
                      y={ly - 2.6}
                      width={9.6}
                      height={5.2}
                      rx={1.1}
                      fill="#FFFFFF"
                      stroke={w.color}
                      strokeWidth={0.4}
                    />
                    <text
                      x={lx}
                      y={ly}
                      fontSize={3.1}
                      fontWeight={700}
                      fill={w.color}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="font-mono-tech"
                    >
                      {w.label}
                    </text>
                  </g>
                );
              })}
          </svg>
        </div>

        {/* Bottom Inspector Bar matching RightInspector tokens */}
        <div className="mt-2 pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#081426] text-white px-2 py-0.5 font-mono-tech font-semibold">
              OD {preset.odMm} mm • ID {preset.idMm} mm
            </span>
            <span className="text-[#475569] font-mono-tech">
              {preset.slots} slots ({pitch.toFixed(1)}°)
            </span>
          </div>

          {activeSlot && (
            <div className="flex items-center gap-1.5">
              <span className="rounded bg-[#E0F2FE] border border-[#0CA3FF]/40 text-[#0284C7] px-2 py-0.5 font-mono-tech font-bold">
                Slot {activeSlot.num} ({activeSlot.displayDeg.toFixed(1)}°)
              </span>
              {connectedWires[0] && (
                <span className="rounded bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] px-2 py-0.5 font-medium">
                  → Slot{' '}
                  {connectedWires[0].fromSlot === selectedSlot
                    ? connectedWires[0].toSlot
                    : connectedWires[0].fromSlot}{' '}
                  ({connectedWires[0].label})
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MiniToggle({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded px-2 py-1 font-medium border transition-colors cursor-pointer ${
        active
          ? 'bg-[#E0F2FE] border-[#0CA3FF]/50 text-[#0284C7]'
          : 'bg-white border-[#CBD5E1] text-[#475569] hover:bg-[#F1F5F9]'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
