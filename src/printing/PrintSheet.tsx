import { useMemo } from 'react';
import {
  computeStatorGeometry,
  routeWireConnections,
} from '../engine/index.js';
import type { StatorProject } from '../types/index.js';
import { computeA4Layout } from './a4LayoutEngine.js';
import { StatorSvgDiagram } from '../components/stator/StatorSvgDiagram.js';

interface PrintSheetProps {
  project: StatorProject;
  className?: string;
}

export function PrintSheet({ project, className = '' }: PrintSheetProps) {
  const layout = project.printLayout;
  const computed = useMemo(
    () => computeA4Layout(project, layout),
    [project, layout],
  );
  const geometry = useMemo(
    () => computeStatorGeometry(project.stator, project.slots),
    [project.stator, project.slots],
  );
  const routedWires = useMemo(
    () =>
      layout.showWires
        ? routeWireConnections(geometry, project.connections, project.groups)
        : [],
    [geometry, project.connections, project.groups, layout.showWires],
  );

  const monochrome = layout.colorMode === 'monochrome';
  const accent = monochrome ? '#0F172A' : '#0CA3FF';
  const navy = '#081426';
  const m = layout.marginMm;
  const W = computed.pageWidthMm;
  const H = computed.pageHeightMm;

  const statorTypeLabel =
    project.stator.type === 'standard-radial'
      ? 'Standard (Radial Slots)'
      : project.stator.type === 'tapered-radial'
        ? 'Tapered (Parallel Teeth)'
        : 'Semi-Closed (Slot Lip)';

  const bottomBoxY = H - m - 44;
  const boxGap = 4;
  const innerW = W - m * 2;
  const activeBottomBoxes =
    (layout.showSlotDetail ? 1 : 0) +
    (layout.showCalculations ? 1 : 0) +
    (layout.showNotes ? 1 : 0);
  const boxW =
    activeBottomBoxes > 0
      ? (innerW - boxGap * (activeBottomBoxes - 1)) / activeBottomBoxes
      : innerW;

  let nextBoxX = m;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={`${W}mm`}
      height={`${H}mm`}
      viewBox={`0 0 ${W} ${H}`}
      className={`bg-white block ${className}`}
    >
      <defs>
        <marker
          id="stator-arrow-start"
          viewBox="0 0 10 10"
          refX="2"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M 10 1.5 L 0 5 L 10 8.5 z" fill={accent} />
        </marker>
        <marker
          id="stator-arrow-end"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto"
        >
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill={accent} />
        </marker>
      </defs>

      {/* Pure White A4 Paper Background */}
      <rect x={0} y={0} width={W} height={H} fill="#FFFFFF" />

      {/* Subtle Outer Sheet Border */}
      <rect
        x={m - 2}
        y={m - 2}
        width={W - (m - 2) * 2}
        height={H - (m - 2) * 2}
        fill="none"
        stroke="#E2E8F0"
        strokeWidth={0.35}
      />

      {/* Header Block */}
      {layout.showHeader && (
        <g>
          <circle
            cx={m + 5}
            cy={m + 6}
            r={4.2}
            fill="none"
            stroke={accent}
            strokeWidth={1.3}
            strokeDasharray="2 0.9"
          />
          <circle cx={m + 5} cy={m + 6} r={1.8} fill={accent} />
          <text
            x={m + 12}
            y={m + 6}
            fontSize={6.2}
            fontWeight={700}
            fill={navy}
          >
            Stator Designer
          </text>
          <text
            x={m + 12}
            y={m + 11}
            fontSize={3.4}
            fill="#475569"
          >
            2D Stator Drawing Template • {project.name}
          </text>
          <text
            x={m + 12}
            y={m + 15.5}
            fontSize={2.8}
            fill="#64748B"
            fontFamily="JetBrains Mono, monospace"
          >
            Scale: {computed.verified1to1 ? '1:1 Actual Size (mm)' : `1:${(1 / computed.scale).toFixed(2)} (${(computed.scale * 100).toFixed(1)}%)`}
          </text>
        </g>
      )}

      {/* Specifications Box (Top Right) */}
      {layout.showSpecifications && (
        <g transform={`translate(${W - m - 74}, ${m})`}>
          <rect
            x={0}
            y={0}
            width={74}
            height={28}
            rx={1.5}
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth={0.35}
          />
          <text x={3} y={4.8} fontSize={3.3} fontWeight={700} fill={navy}>
            Stator Specifications
          </text>
          <g fontSize={2.7} fill="#334155">
            <text x={3} y={9.5}>Type:</text>
            <text x={34} y={9.5} fontWeight={600} fill={navy}>{statorTypeLabel}</text>

            <text x={3} y={13.5}>Number of Slots:</text>
            <text x={34} y={13.5} fontWeight={700} fill={accent}>{project.stator.slotCount}</text>

            <text x={3} y={17.5}>Outer Diameter (OD):</text>
            <text x={34} y={17.5} fontWeight={700} fill={navy}>{project.stator.dimensions.outerDiameterMm} mm</text>

            <text x={3} y={21.5}>Inner Diameter (ID):</text>
            <text x={34} y={21.5} fontWeight={700} fill={navy}>{project.stator.dimensions.innerDiameterMm} mm</text>

            <text x={3} y={25.5}>Slot Angle:</text>
            <text x={34} y={25.5} fontWeight={700} fill={accent}>{geometry.slotPitchDeg.toFixed(2)}°</text>
          </g>
        </g>
      )}

      {/* Main Positioned Stator Drawing */}
      <g
        transform={`translate(${computed.centerXMm}, ${computed.centerYMm}) scale(${computed.scale})`}
      >
        <StatorSvgDiagram
          geometry={geometry}
          dimensions={project.stator.dimensions}
          routedWires={routedWires}
          showCenterlines={layout.showCenterlines}
          showDimensions={layout.showDimensions}
          showSlotNumbers={layout.showSlotNumbers}
          showSlotAngles={false}
          showWires={layout.showWires}
          showConnectionLabels={layout.showConnectionLabels}
          interactive={false}
          monochrome={monochrome}
        />
      </g>

      {/* Bottom Technical Metadata Blocks */}
      {layout.showSlotDetail && (() => {
        const bx = nextBoxX;
        nextBoxX += boxW + boxGap;
        return (
          <g transform={`translate(${bx}, ${bottomBoxY})`}>
            <rect
              x={0}
              y={0}
              width={boxW}
              height={36}
              rx={1.5}
              fill="#F8FAFC"
              stroke="#CBD5E1"
              strokeWidth={0.35}
            />
            <text x={3} y={4.8} fontSize={3.1} fontWeight={700} fill={navy}>
              Slot Detail
            </text>
            {/* Schematic single radial slot */}
            <g transform={`translate(${boxW * 0.42}, 9)`}>
              <path
                d="M 2 1 L 12 1 Q 14 1 14 3 L 12 17 Q 12 19 10 19 L 4 19 Q 2 19 2 17 L 0 3 Q 0 1 2 1 Z"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth={0.55}
              />
              <text x={7} y={-0.8} fontSize={2.4} textAnchor="middle" fill={accent} fontWeight={700}>
                {project.stator.dimensions.slotWidthMm} mm
              </text>
              <text x={17} y={11} fontSize={2.4} fill={accent} fontWeight={700}>
                {project.stator.dimensions.slotDepthMm} mm
              </text>
              <text x={7} y={23.2} fontSize={2.4} textAnchor="middle" fill={accent} fontWeight={700}>
                {geometry.slotPitchDeg.toFixed(2)}°
              </text>
            </g>
          </g>
        );
      })()}

      {layout.showCalculations && (() => {
        const bx = nextBoxX;
        nextBoxX += boxW + boxGap;
        return (
          <g transform={`translate(${bx}, ${bottomBoxY})`}>
            <rect
              x={0}
              y={0}
              width={boxW}
              height={36}
              rx={1.5}
              fill="#F8FAFC"
              stroke="#CBD5E1"
              strokeWidth={0.35}
            />
            <text x={3} y={4.8} fontSize={3.1} fontWeight={700} fill={navy}>
              Calculations
            </text>
            <g fontSize={2.6} fill="#334155">
              <text x={3} y={10.5}>Slot Angle:</text>
              <text x={boxW - 3} y={10.5} textAnchor="end" fontWeight={700} fill={navy}>
                {geometry.slotPitchDeg.toFixed(2)}° (360°/{project.stator.slotCount})
              </text>

              <text x={3} y={15.5}>Bore Pitch Arc:</text>
              <text x={boxW - 3} y={15.5} textAnchor="end" fontWeight={700} fill={navy}>
                {geometry.slotArcAtBoreMm} mm
              </text>

              <text x={3} y={20.5}>Tooth Width:</text>
              <text x={boxW - 3} y={20.5} textAnchor="end" fontWeight={700} fill={navy}>
                {geometry.toothWidthAtBoreMm} mm
              </text>

              <text x={3} y={25.5}>Back-Iron Yoke:</text>
              <text x={boxW - 3} y={25.5} textAnchor="end" fontWeight={700} fill={navy}>
                {geometry.yokeThicknessMm} mm
              </text>

              <text x={3} y={30.5}>Active Wires:</text>
              <text x={boxW - 3} y={30.5} textAnchor="end" fontWeight={700} fill={accent}>
                {project.connections.length}
              </text>
            </g>
          </g>
        );
      })()}

      {layout.showNotes && (() => {
        const bx = nextBoxX;
        nextBoxX += boxW + boxGap;
        const words = layout.customNotes.split(/\s+/).filter(Boolean);
        const lines: string[] = [];
        let line = '';
        for (const w of words) {
          if ((line + ' ' + w).trim().length > 42) {
            lines.push(line.trim());
            line = w;
          } else {
            line = `${line} ${w}`;
          }
        }
        if (line.trim()) lines.push(line.trim());

        return (
          <g transform={`translate(${bx}, ${bottomBoxY})`}>
            <rect
              x={0}
              y={0}
              width={boxW}
              height={36}
              rx={1.5}
              fill="#F8FAFC"
              stroke="#CBD5E1"
              strokeWidth={0.35}
            />
            <text x={3} y={4.8} fontSize={3.1} fontWeight={700} fill={navy}>
              Notes
            </text>
            {lines.slice(0, 5).map((ln, idx) => (
              <text
                key={idx}
                x={3}
                y={10 + idx * 4.4}
                fontSize={2.45}
                fill="#475569"
              >
                {ln}
              </text>
            ))}
          </g>
        );
      })()}

      {/* 50 mm Physical Verification Ruler Bar */}
      {layout.showCalibrationRuler && (
        <g transform={`translate(${m}, ${H - m - 5.5})`}>
          <line x1={0} y1={2.5} x2={50} y2={2.5} stroke="#0F172A" strokeWidth={0.45} />
          {[0, 10, 20, 30, 40, 50].map((tick) => (
            <g key={tick}>
              <line
                x1={tick}
                y1={0.5}
                x2={tick}
                y2={3.5}
                stroke="#0F172A"
                strokeWidth={tick === 0 || tick === 50 ? 0.5 : 0.3}
              />
              <text
                x={tick}
                y={5.6}
                fontSize={2.1}
                textAnchor="middle"
                fill="#475569"
                fontFamily="JetBrains Mono, monospace"
              >
                {tick}
              </text>
            </g>
          ))}
          <text
            x={53}
            y={3.2}
            fontSize={2.3}
            fill="#475569"
            fontFamily="JetBrains Mono, monospace"
          >
            mm Calibration Bar (measure with physical ruler to verify 100% print scale)
          </text>
        </g>
      )}
    </svg>
  );
}
