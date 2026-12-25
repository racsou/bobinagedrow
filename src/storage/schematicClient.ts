import type {
  CouplingType,
  GroupJumperArc,
  MotorType,
  PhaseKey,
  PhaseLegendItem,
  SlotPhaseAssignment,
  StatorSchematicRecord,
  TerminalLead,
  WindingCoilArc,
  WindingDirection,
} from '../types/schematic.js';

const DEFAULT_DATAMANAGER_URL = 'http://127.0.0.1:4100';
const CACHE_KEY = 'drow_cached_schematics_v1';

const PHASE_COLORS: Record<PhaseKey, string> = {
  U: '#2563EB',
  V: '#16A34A',
  W: '#DC2626',
  Z: '#DC2626',
};

function wrapSlot(slot: number, totalSlots: number): number {
  return ((slot - 1 + totalSlots * 10) % totalSlots) + 1;
}

function buildSampleSchematic(opts: {
  id: string;
  modelName: string;
  motorType: MotorType;
  poles: number;
  slots: number;
  layers: 1 | 2;
  coilPitch: number;
  coupling: CouplingType;
  powerHp?: string;
  wireGauge?: string;
}): StatorSchematicRecord {
  const { id, modelName, motorType, poles: P, slots: Z, layers, coilPitch: pitch, coupling, powerHp, wireGauge } = opts;
  const now = 1735000000000;

  if (motorType === '1-phase') {
    const slotsPerPole = Math.max(2, Math.floor(Z / P));
    const mainPerPole = Math.max(1, Math.round(slotsPerPole * 0.65));
    const phases: PhaseLegendItem[] = [
      { key: 'U', label: 'Main (U)', color: PHASE_COLORS.U },
      { key: 'Z', label: 'Auxiliary (Z)', color: PHASE_COLORS.Z },
    ];
    const slotAssignments: SlotPhaseAssignment[] = [];
    const coils: WindingCoilArc[] = [];
    const mainSteps: { fromSlot: number; toSlot: number; direction: WindingDirection }[] = [];
    const auxSteps: { fromSlot: number; toSlot: number; direction: WindingDirection }[] = [];

    for (let s = 1; s <= Z; s++) {
      const poleIdx = Math.floor((s - 1) / slotsPerPole);
      const posInPole = (s - 1) % slotsPerPole;
      const isMain = posInPole < mainPerPole;
      const dir: WindingDirection = poleIdx % 2 === 0 ? 'cw' : 'ccw';
      const phase: PhaseKey = isMain ? 'U' : 'Z';
      slotAssignments.push({
        slot: s,
        outerPhase: phase,
        innerPhase: layers === 2 ? phase : null,
        outerDirection: dir,
        innerDirection: layers === 2 ? dir : undefined,
      });
      if (layers === 2 || dir === 'cw') {
        const toSlot = wrapSlot(s + pitch, Z);
        coils.push({
          id: `${id}_c_${s}`,
          fromSlot: s,
          toSlot,
          phase,
          layer: layers,
          direction: dir,
          tier: s % 3,
        });
        if (phase === 'U') mainSteps.push({ fromSlot: s, toSlot, direction: dir });
        else auxSteps.push({ fromSlot: s, toSlot, direction: dir });
      }
    }

    return {
      id,
      modelName,
      motorType,
      poles: P,
      slots: Z,
      layers,
      coilPitch: pitch,
      coupling: 'single-phase',
      powerHp,
      wireGauge,
      slotsPerPolePhase: Number((Z / (P * 2)).toFixed(2)),
      phases,
      slotAssignments,
      coils,
      jumpers: [],
      terminals: [
        { id: 't_u1', label: 'U1', slot: 1, phase: 'U', layer: 'inner', direction: 'in' },
        { id: 't_u2', label: 'U2', slot: wrapSlot(1 + Math.floor(Z / 2), Z), phase: 'U', layer: 'inner', direction: 'out' },
        { id: 't_z1', label: 'Z1', slot: wrapSlot(mainPerPole + 1, Z), phase: 'Z', layer: 'inner', direction: 'in' },
        { id: 't_z2', label: 'Z2', slot: wrapSlot(mainPerPole + 1 + Math.floor(Z / 2), Z), phase: 'Z', layer: 'inner', direction: 'out' },
      ],
      sequenceRows: [
        { phase: 'U', label: 'Main (U)', color: PHASE_COLORS.U, steps: mainSteps },
        { phase: 'Z', label: 'Aux (Z)', color: PHASE_COLORS.Z, steps: auxSteps },
      ],
      createdAt: now,
      updatedAt: now,
    };
  }

  const q = Math.max(1, Math.round(Z / (P * 3)));
  const phases: PhaseLegendItem[] = [
    { key: 'U', label: 'Phase U', color: PHASE_COLORS.U },
    { key: 'V', label: 'Phase V', color: PHASE_COLORS.V },
    { key: 'W', label: 'Phase W', color: PHASE_COLORS.W },
  ];
  const beltCycle: { phase: PhaseKey; dir: WindingDirection }[] = [
    { phase: 'U', dir: 'cw' },
    { phase: 'W', dir: 'ccw' },
    { phase: 'V', dir: 'cw' },
    { phase: 'U', dir: 'ccw' },
    { phase: 'W', dir: 'cw' },
    { phase: 'V', dir: 'ccw' },
  ];

  const slotAssignments: SlotPhaseAssignment[] = [];
  for (let s = 1; s <= Z; s++) {
    const belt = beltCycle[Math.floor((s - 1) / q) % beltCycle.length];
    const sourceSlot = wrapSlot(s - pitch, Z);
    const sourceBelt = beltCycle[Math.floor((sourceSlot - 1) / q) % beltCycle.length];
    slotAssignments.push({
      slot: s,
      outerPhase: belt.phase,
      innerPhase: layers === 2 ? sourceBelt.phase : null,
      outerDirection: belt.dir,
      innerDirection: layers === 2 ? sourceBelt.dir : undefined,
    });
  }

  const coils: WindingCoilArc[] = [];
  const seq: Record<'U' | 'V' | 'W', { fromSlot: number; toSlot: number; direction: WindingDirection }[]> = {
    U: [],
    V: [],
    W: [],
  };

  for (let s = 1; s <= Z; s++) {
    const a = slotAssignments[s - 1];
    if (!a.outerPhase) continue;
    if (layers === 1 && a.outerDirection === 'ccw') continue;
    const toSlot = wrapSlot(s + pitch, Z);
    const phase = a.outerPhase;
    const dir = a.outerDirection || 'cw';
    coils.push({
      id: `${id}_c_${s}`,
      fromSlot: s,
      toSlot,
      phase,
      layer: layers,
      direction: dir,
      tier: (s - 1) % q,
    });
    if (phase === 'U' || phase === 'V' || phase === 'W') {
      seq[phase].push({ fromSlot: s, toSlot, direction: dir });
    }
  }

  const jumpers: GroupJumperArc[] = [
    { id: 'j_S1', label: 'S1', fromSlot: wrapSlot(Z - q, Z), toSlot: wrapSlot(1 + q, Z), phase: 'W', color: PHASE_COLORS.W },
    { id: 'j_R', label: 'R', fromSlot: wrapSlot(Math.round(Z * 0.58), Z), toSlot: wrapSlot(Math.round(Z * 0.65), Z), phase: 'U', color: PHASE_COLORS.U },
    { id: 'j_Rp', label: "R'", fromSlot: wrapSlot(Math.round(Z * 0.72), Z), toSlot: wrapSlot(Math.round(Z * 0.8), Z), phase: 'V', color: PHASE_COLORS.V },
    { id: 'j_S', label: 'S', fromSlot: wrapSlot(Math.round(Z * 0.42), Z), toSlot: wrapSlot(Math.round(Z * 0.55), Z), phase: 'W', color: PHASE_COLORS.W },
    { id: 'j_T', label: 'T', fromSlot: wrapSlot(Math.round(Z * 0.25), Z), toSlot: wrapSlot(Math.round(Z * 0.34), Z), phase: 'W', color: PHASE_COLORS.W },
    { id: 'j_Tp', label: "T'", fromSlot: wrapSlot(Math.round(Z * 0.36), Z), toSlot: wrapSlot(Math.round(Z * 0.45), Z), phase: 'U', color: PHASE_COLORS.U },
  ];

  const terminals: TerminalLead[] = [
    { id: 't_u1', label: 'U1', slot: 1, phase: 'U', layer: 'inner', direction: 'in' },
    { id: 't_u2', label: 'U2', slot: wrapSlot(1 + Math.floor(Z / 2), Z), phase: 'U', layer: 'inner', direction: 'out' },
    { id: 't_v1', label: 'V1', slot: wrapSlot(1 + Math.round(Z * 0.66), Z), phase: 'V', layer: 'inner', direction: 'in' },
    { id: 't_v2', label: 'V2', slot: wrapSlot(1 + Math.round(Z * 0.83), Z), phase: 'V', layer: 'inner', direction: 'out' },
    { id: 't_w1', label: 'W1', slot: wrapSlot(1 + Math.round(Z * 0.17), Z), phase: 'W', layer: 'inner', direction: 'in' },
    { id: 't_w2', label: 'W2', slot: wrapSlot(1 + Math.round(Z * 0.33), Z), phase: 'W', layer: 'inner', direction: 'out' },
  ];

  return {
    id,
    modelName,
    motorType,
    poles: P,
    slots: Z,
    layers,
    coilPitch: pitch,
    coupling,
    powerHp,
    wireGauge,
    slotsPerPolePhase: Number((Z / (P * 3)).toFixed(2)),
    phases,
    slotAssignments,
    coils,
    jumpers,
    terminals,
    sequenceRows: (['U', 'V', 'W'] as const).map((p) => ({
      phase: p,
      label: `Phase ${p}`,
      color: PHASE_COLORS[p],
      steps: seq[p],
    })),
    createdAt: now,
    updatedAt: now,
  };
}

export const BUILTIN_SAMPLE_SCHEMATICS: StatorSchematicRecord[] = [
  buildSampleSchematic({
    id: 'builtin_gamak_54_6p',
    modelName: 'GAMAK GM 180 L 6',
    motorType: '3-phase',
    poles: 6,
    slots: 54,
    layers: 2,
    coilPitch: 9,
    coupling: 'delta',
    powerHp: '20 HP',
    wireGauge: '1.15 mm',
  }),
  buildSampleSchematic({
    id: 'builtin_36_4p_star',
    modelName: 'Standard 36-Slot 4-Pole (Y)',
    motorType: '3-phase',
    poles: 4,
    slots: 36,
    layers: 2,
    coilPitch: 9,
    coupling: 'star',
    powerHp: '7.5 HP',
    wireGauge: '0.95 mm',
  }),
  buildSampleSchematic({
    id: 'builtin_24_2p_delta',
    modelName: '3-Phase 24-Slot 2-Pole (Δ)',
    motorType: '3-phase',
    poles: 2,
    slots: 24,
    layers: 1,
    coilPitch: 10,
    coupling: 'delta',
    powerHp: '3 HP',
    wireGauge: '0.80 mm',
  }),
  buildSampleSchematic({
    id: 'builtin_pedrollo_24_1p',
    modelName: 'Pedrollo PKm 60 (1-Phase)',
    motorType: '1-phase',
    poles: 2,
    slots: 24,
    layers: 1,
    coilPitch: 10,
    coupling: 'single-phase',
    powerHp: '0.5 HP',
    wireGauge: '0.55 / 0.40 mm',
  }),
];

export interface FetchSchematicsResult {
  schematics: StatorSchematicRecord[];
  fromCache: boolean;
  error?: string;
}

export async function fetchDatabaseSchematics(
  query?: string,
  baseUrl = DEFAULT_DATAMANAGER_URL,
): Promise<FetchSchematicsResult> {
  try {
    const url = query?.trim()
      ? `${baseUrl}/api/schematics?q=${encodeURIComponent(query.trim())}`
      : `${baseUrl}/api/schematics`;
    const res = await fetch(url, { method: 'GET' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as { schematics?: StatorSchematicRecord[] };
    const list = Array.isArray(data.schematics) ? data.schematics : [];
    if (!query?.trim() && typeof localStorage !== 'undefined') {
      localStorage.setItem(CACHE_KEY, JSON.stringify(list));
    }
    return { schematics: list, fromCache: false };
  } catch (err) {
    const cached = readCachedSchematics(query);
    return {
      schematics: cached.length > 0 ? cached : filterSamples(BUILTIN_SAMPLE_SCHEMATICS, query),
      fromCache: true,
      error: err instanceof Error ? err.message : 'Database server offline',
    };
  }
}

function filterSamples(list: StatorSchematicRecord[], query?: string): StatorSchematicRecord[] {
  const q = (query || '').trim().toLowerCase();
  if (!q) return list;
  return list.filter(
    (s) =>
      s.modelName.toLowerCase().includes(q) ||
      String(s.slots).includes(q) ||
      String(s.poles).includes(q) ||
      (s.powerHp || '').toLowerCase().includes(q),
  );
}

export function readCachedSchematics(query?: string): StatorSchematicRecord[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StatorSchematicRecord[];
    if (!Array.isArray(parsed)) return [];
    return filterSamples(parsed, query);
  } catch {
    return [];
  }
}
