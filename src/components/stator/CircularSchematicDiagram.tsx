import type { PhaseKey, StatorSchematicRecord } from '../../types/schematic.js';

const PHASE_COLOR: Record<PhaseKey, string> = {
  U: '#1D4ED8', // Rich Blue
  V: '#15803D', // Rich Green
  W: '#DC2626', // Rich Red
  Z: '#DC2626',
};

interface CircularSchematicDiagramProps {
  schematic: StatorSchematicRecord;
  showSequenceTable?: boolean;
}

/**
 * Renders the circular stator winding diagram matching the reference GAMAK schematic style:
 * - Smooth radial-tangent cubic Bezier "petal" end-winding loops
 * - Outer group jumper collector brackets (R, R', S, S1, T, T')
 * - Clean radial slot ring with inner & outer colored dots
 * - Inner terminal lead arrows (U1, U2, V1, V2, W1, W2)
 */
export function CircularSchematicDiagram({
  schematic,
  showSequenceTable = true,
}: CircularSchematicDiagramProps) {
  const Z = schematic.slots;
  const cx = 420;
  const cy = 400;
  const innerR = 148;
  const outerR = 205;
  const midLabelR = 176;

  const slotAngle = (slot: number) => ((slot - 1) / Z) * Math.PI * 2 - Math.PI / 2;
  const polar = (r: number, angle: number) => ({
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  });

  // Radial-tangent cubic Bezier path producing smooth concentric petal loops
  const buildPetalPath = (fromSlot: number, toSlot: number, tier: number) => {
    const a1 = slotAngle(fromSlot);
    const a2 = slotAngle(toSlot);
    const p1 = polar(outerR, a1);
    const p2 = polar(outerR, a2);

    const crownR = outerR + 102 + (tier % 3) * 14;
    const c1 = polar(crownR, a1 + 0.04);
    const c2 = polar(crownR, a2 - 0.04);

    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(
      1,
    )}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  };

  const couplingLabel =
    schematic.coupling === 'delta'
      ? 'Couplage : Triangle (Δ)'
      : schematic.coupling === 'star'
      ? 'Couplage : Étoile (Y)'
      : 'Couplage : Monophasé (1~)';

  return (
    <div className="flex-1 min-h-0 overflow-auto bg-[#EEF2F6] p-4 flex flex-col items-center gap-4">
      <svg
        viewBox="0 0 840 800"
        className="w-full max-w-[800px] bg-white rounded-2xl border border-[#CBD5E1] shadow-sm shrink-0"
      >
        <defs>
          {(['U', 'V', 'W', 'Z'] as PhaseKey[]).map((pk) => (
            <marker
              key={pk}
              id={`drow-arrow-${pk}`}
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={PHASE_COLOR[pk]} />
            </marker>
          ))}
        </defs>

        {/* Outer End-Winding Petal Loops (smooth cubic Beziers, adaptive thickness for dense windings) */}
        <g>
          {(() => {
            const count = schematic.coils.length;
            const strokeW = count > 44 ? 1.25 : count > 28 ? 1.5 : count > 16 ? 1.7 : 1.9;
            return schematic.coils.map((coil) => (
              <path
                key={coil.id}
                d={buildPetalPath(coil.fromSlot, coil.toSlot, coil.tier)}
                fill="none"
                stroke={PHASE_COLOR[coil.phase]}
                strokeWidth={strokeW}
                strokeOpacity={0.92}
                strokeLinecap="round"
              />
            ));
          })()}
        </g>

        {/* Outer Group Jumper Collector Brackets (R, R', S, S1, T, T') */}
        <g>
          {schematic.jumpers.map((jmp) => {
            const a1 = slotAngle(jmp.fromSlot);
            const a2 = slotAngle(jmp.toSlot);
            const tapStart1 = polar(outerR + 68, a1);
            const tapStart2 = polar(outerR + 68, a2);
            const bracketR = outerR + 124;
            const b1 = polar(bracketR, a1);
            const b2 = polar(bracketR, a2);

            let diff = a2 - a1;
            while (diff < 0) diff += Math.PI * 2;
            if (diff > Math.PI) diff -= Math.PI * 2;
            const midAngle = a1 + diff / 2;
            const ctrl = polar(bracketR + 28, midAngle);
            const labelPos = polar(bracketR + 34, midAngle);
            const color = PHASE_COLOR[jmp.phase] || jmp.color;

            return (
              <g key={jmp.id}>
                <line
                  x1={tapStart1.x}
                  y1={tapStart1.y}
                  x2={b1.x}
                  y2={b1.y}
                  stroke={color}
                  strokeWidth={2}
                />
                <line
                  x1={tapStart2.x}
                  y1={tapStart2.y}
                  x2={b2.x}
                  y2={b2.y}
                  stroke={color}
                  strokeWidth={2}
                />
                <path
                  d={`M ${b1.x.toFixed(1)} ${b1.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(
                    1,
                  )} ${b2.x.toFixed(1)} ${b2.y.toFixed(1)}`}
                  fill="none"
                  stroke={color}
                  strokeWidth={2.2}
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  fill={color}
                  fontSize="18"
                  fontWeight="bold"
                  fontStyle="italic"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {jmp.label}
                </text>
              </g>
            );
          })}
        </g>

        {/* Stator Ring & Radial Slots */}
        <circle cx={cx} cy={cy} r={outerR} fill="white" stroke="#0F172A" strokeWidth={1.8} />
        <circle cx={cx} cy={cy} r={innerR} fill="white" stroke="#0F172A" strokeWidth={1.8} />

        {schematic.slotAssignments.map((assign) => {
          const angle = slotAngle(assign.slot);
          const halfStep = (Math.PI * 2) / Z / 2;
          const borderAngle = angle - halfStep;
          const b1 = polar(innerR, borderAngle);
          const b2 = polar(outerR, borderAngle);

          const numPos = polar(midLabelR, angle);
          const outerDot = polar(outerR, angle);
          const innerDot = polar(innerR, angle);

          return (
            <g key={assign.slot}>
              <line
                x1={b1.x}
                y1={b1.y}
                x2={b2.x}
                y2={b2.y}
                stroke="#0F172A"
                strokeWidth={1.15}
              />
              <text
                x={numPos.x}
                y={numPos.y}
                fill="#0F172A"
                fontSize={Z > 42 ? '11' : '12.5'}
                fontWeight="bold"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {assign.slot}
              </text>
              {assign.outerPhase && (
                <circle
                  cx={outerDot.x}
                  cy={outerDot.y}
                  r={4.5}
                  fill={PHASE_COLOR[assign.outerPhase]}
                  stroke="#0F172A"
                  strokeWidth={0.8}
                />
              )}
              {assign.innerPhase && (
                <circle
                  cx={innerDot.x}
                  cy={innerDot.y}
                  r={4.5}
                  fill={PHASE_COLOR[assign.innerPhase]}
                  stroke="#0F172A"
                  strokeWidth={0.8}
                />
              )}
            </g>
          );
        })}

        {/* Inner Terminal Leads (U1, U2, V1, V2, W1, W2) */}
        <g>
          {schematic.terminals.map((term) => {
            const angle = slotAngle(term.slot);
            const tip = polar(innerR - 9, angle);
            const tail = polar(innerR - 34, angle);
            const labelPos = polar(innerR - 49, angle);
            const color = PHASE_COLOR[term.phase];

            return (
              <g key={term.id}>
                <line
                  x1={tail.x}
                  y1={tail.y}
                  x2={tip.x}
                  y2={tip.y}
                  stroke={color}
                  strokeWidth={2}
                  markerEnd={`url(#drow-arrow-${term.phase})`}
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  fill={color}
                  fontSize="16"
                  fontWeight="bold"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {term.label}
                </text>
              </g>
            );
          })}
        </g>

        {/* Top-Right Phase Legend Box */}
        <g transform="translate(682, 16)">
          <rect
            width="142"
            height={16 + schematic.phases.length * 24}
            rx="8"
            fill="white"
            stroke="#0F172A"
            strokeWidth="1.5"
          />
          {schematic.phases.map((p, idx) => (
            <g key={p.key} transform={`translate(14, ${22 + idx * 24})`}>
              <line x1="0" y1="0" x2="28" y2="0" stroke={PHASE_COLOR[p.key] || p.color} strokeWidth="2.8" />
              <text x="36" y="4" fontSize="14" fontWeight="bold" fill="#0F172A">
                {p.label}
              </text>
            </g>
          ))}
        </g>

        {/* Bottom-Left Technical Specs Box */}
        <g transform="translate(16, 686)">
          <rect width="224" height="98" rx="8" fill="white" stroke="#0F172A" strokeWidth="1.5" />
          <text x="14" y="23" fontSize="14" fontWeight="bold" fill="#0F172A">
            {schematic.modelName}
          </text>
          <text x="14" y="44" fontSize="13" fontWeight="bold" fill="#0F172A">
            {`P = ${schematic.poles}   Z = ${schematic.slots}`}
          </text>
          <text x="14" y="64" fontSize="13" fontWeight="bold" fill="#0F172A">
            {`q = ${schematic.slotsPerPolePhase}  (${schematic.layers} ${
              schematic.layers === 2 ? 'couches' : 'couche'
            })`}
          </text>
          <text x="14" y="84" fontSize="13" fontWeight="bold" fill="#0F172A">
            {`Pas de bobine = ${schematic.coilPitch}`}
          </text>
        </g>

        {/* Bottom-Right Coupling Box */}
        <g transform="translate(588, 742)">
          <rect width="236" height="42" rx="8" fill="white" stroke="#0F172A" strokeWidth="1.5" />
          <text
            x="118"
            y="22"
            fontSize="14"
            fontWeight="bold"
            fill="#0F172A"
            textAnchor="middle"
            dominantBaseline="central"
          >
            {couplingLabel}
          </text>
        </g>
      </svg>

      {showSequenceTable && schematic.sequenceRows.length > 0 && (
        <div
          dir="ltr"
          className="w-full max-w-[800px] bg-white rounded-2xl border border-[#CBD5E1] p-4 shadow-sm space-y-2.5 overflow-x-auto shrink-0"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#475569] border-b border-[#E2E8F0] pb-2">
            <span>Phase Winding Sequence (→ = CW, ← = CCW)</span>
            <span>{schematic.modelName}</span>
          </div>
          {schematic.sequenceRows.map((row) => (
            <div key={row.phase} className="flex items-center gap-3 text-xs">
              <div
                className="flex items-center gap-2 w-24 shrink-0 font-bold"
                style={{ color: PHASE_COLOR[row.phase] || row.color }}
              >
                <span
                  className="w-4 h-2 rounded-sm inline-block"
                  style={{ backgroundColor: PHASE_COLOR[row.phase] || row.color }}
                />
                <span>{row.label}</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {row.steps.slice(0, 12).map((step, i) => (
                  <span
                    key={`${row.phase}_${i}`}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 font-mono font-semibold"
                    style={{ color: PHASE_COLOR[row.phase] || row.color }}
                  >
                    <span>{step.fromSlot}</span>
                    <span>{step.direction === 'cw' ? '→' : '←'}</span>
                    <span>{step.toSlot}</span>
                  </span>
                ))}
                {row.steps.length > 12 && (
                  <span className="text-slate-400 font-mono">
                    +{row.steps.length - 12} more
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
