import { useMemo, useState } from 'react';
import {
  computeStatorGeometry,
  createDefaultWindingGroups,
  generateSlots,
  routeWireConnections,
} from '../engine/index.js';
import type { StatorConfig, WireConnection } from '../types/index.js';
import { StatorSvgDiagram } from '../components/stator/StatorSvgDiagram.js';

type StudyPresetKey = 'three-phase-24' | 'water-pump-12';

interface StudyPreset {
  id: StudyPresetKey;
  label: string;
  subtitle: string;
  stator: StatorConfig;
  connections: WireConnection[];
}

const STUDY_PRESETS: Record<StudyPresetKey, StudyPreset> = {
  'three-phase-24': {
    id: 'three-phase-24',
    label: '24-Slot 3-Phase',
    subtitle: '4-pole distributed bobinage (U / V / W)',
    stator: {
      type: 'semi-closed',
      slotCount: 24,
      slotOrigin: 'top-12',
      slotDirection: 'cw',
      dimensions: {
        outerDiameterMm: 140,
        innerDiameterMm: 86,
        slotDepthMm: 15,
        slotWidthMm: 5.5,
      },
    },
    connections: [
      { id: 'demo-u1', fromSlotId: 'slot-1', toSlotId: 'slot-7', groupId: 'group-a', color: '#EF4444', thickness: 1.8, type: 'normal', routingSide: 'inner', label: 'U1' },
      { id: 'demo-u2', fromSlotId: 'slot-2', toSlotId: 'slot-8', groupId: 'group-a', color: '#EF4444', thickness: 1.8, type: 'normal', routingSide: 'inner', label: 'U2' },
      { id: 'demo-v1', fromSlotId: 'slot-5', toSlotId: 'slot-11', groupId: 'group-b', color: '#2563EB', thickness: 1.8, type: 'normal', routingSide: 'inner', label: 'V1' },
      { id: 'demo-v2', fromSlotId: 'slot-6', toSlotId: 'slot-12', groupId: 'group-b', color: '#2563EB', thickness: 1.8, type: 'normal', routingSide: 'inner', label: 'V2' },
      { id: 'demo-w1', fromSlotId: 'slot-9', toSlotId: 'slot-15', groupId: 'group-c', color: '#16A34A', thickness: 1.8, type: 'normal', routingSide: 'inner', label: 'W1' },
      { id: 'demo-w2', fromSlotId: 'slot-10', toSlotId: 'slot-16', groupId: 'group-c', color: '#16A34A', thickness: 1.8, type: 'normal', routingSide: 'inner', label: 'W2' },
    ],
  },
  'water-pump-12': {
    id: 'water-pump-12',
    label: '12-Slot Pump Study',
    subtitle: 'Single-phase main + auxiliary start winding',
    stator: {
      type: 'tapered-radial',
      slotCount: 12,
      slotOrigin: 'top-12',
      slotDirection: 'cw',
      dimensions: {
        outerDiameterMm: 112,
        innerDiameterMm: 64,
        slotDepthMm: 14,
        slotWidthMm: 7.5,
      },
    },
    connections: [
      { id: 'pump-m1', fromSlotId: 'slot-1', toSlotId: 'slot-6', groupId: 'group-a', color: '#EF4444', thickness: 2.0, type: 'normal', routingSide: 'inner', label: 'Main' },
      { id: 'pump-m2', fromSlotId: 'slot-7', toSlotId: 'slot-12', groupId: 'group-a', color: '#EF4444', thickness: 2.0, type: 'normal', routingSide: 'inner', label: 'Main' },
      { id: 'pump-a1', fromSlotId: 'slot-3', toSlotId: 'slot-8', groupId: 'group-b', color: '#2563EB', thickness: 1.7, type: 'normal', routingSide: 'inner', label: 'Aux' },
      { id: 'pump-a2', fromSlotId: 'slot-9', toSlotId: 'slot-2', groupId: 'group-b', color: '#2563EB', thickness: 1.7, type: 'normal', routingSide: 'inner', label: 'Aux' },
    ],
  },
};

export function InteractiveStatorShowcase() {
  const [presetKey, setPresetKey] = useState<StudyPresetKey>('three-phase-24');
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>('slot-1');
  const [hoveredSlotId, setHoveredSlotId] = useState<string | null>(null);

  const preset = STUDY_PRESETS[presetKey];
  const groups = useMemo(() => createDefaultWindingGroups(), []);
  const slots = useMemo(
    () => generateSlots(preset.stator.slotCount, preset.stator.slotOrigin, preset.stator.slotDirection),
    [preset.stator],
  );
  const geometry = useMemo(
    () => computeStatorGeometry(preset.stator, slots),
    [preset.stator, slots],
  );
  const routedWires = useMemo(
    () => routeWireConnections(geometry, preset.connections, groups),
    [geometry, preset.connections, groups],
  );

  const halfSpan = preset.stator.dimensions.outerDiameterMm * 0.72;
  const activeSlot = geometry.slots.find((s) => s.slot.id === selectedSlotId);

  return (
    <div className="rounded-2xl border border-slate-700/80 bg-[#0D1E38] p-3 sm:p-4 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-700/70">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0CA3FF]">
            Interactive 2D SVG Preview
          </span>
          <p className="text-xs text-slate-300">{preset.subtitle}</p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#081426] p-1 rounded-lg border border-slate-700">
          {(Object.keys(STUDY_PRESETS) as StudyPresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setPresetKey(key);
                setSelectedSlotId('slot-1');
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                presetKey === key
                  ? 'bg-[#0CA3FF] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {STUDY_PRESETS[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-white border border-slate-200 p-2 sm:p-3 aspect-square max-h-[380px] w-full flex items-center justify-center relative">
        <svg
          viewBox={`${-halfSpan} ${-halfSpan} ${halfSpan * 2} ${halfSpan * 2}`}
          className="h-full w-full block"
          role="img"
          aria-label={`Interactive ${preset.label} stator diagram`}
        >
          <StatorSvgDiagram
            geometry={geometry}
            dimensions={preset.stator.dimensions}
            routedWires={routedWires}
            showCenterlines={true}
            showDimensions={true}
            showSlotNumbers={true}
            showSlotAngles={false}
            showWires={true}
            showConnectionLabels={true}
            selectedSlotIds={selectedSlotId ? [selectedSlotId] : []}
            hoveredSlotId={hoveredSlotId}
            interactive={true}
            onSlotClick={(slotId) => setSelectedSlotId(slotId)}
            onSlotHover={setHoveredSlotId}
          />
        </svg>

        <div className="absolute bottom-2.5 start-2.5 end-2.5 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <span className="rounded-md bg-[#081426]/90 text-white px-2.5 py-1 text-[11px] font-mono-tech">
            Tap any slot • {preset.stator.slotCount} slots ({geometry.slotPitchDeg.toFixed(1)}° pitch)
          </span>
          {activeSlot && (
            <span className="rounded-md bg-[#E0F2FE] border border-[#0CA3FF]/50 text-[#0369A1] px-2.5 py-1 text-[11px] font-mono-tech font-semibold">
              Slot {activeSlot.slot.number} • {activeSlot.angleDeg.toFixed(1)}°
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
