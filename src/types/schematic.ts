export type MotorType = '3-phase' | '1-phase';
export type CouplingType = 'delta' | 'star' | 'single-phase';
export type PhaseKey = 'U' | 'V' | 'W' | 'Z';
export type WindingDirection = 'cw' | 'ccw';

export interface PhaseLegendItem {
  key: PhaseKey;
  label: string;
  color: string;
}

export interface SlotPhaseAssignment {
  slot: number;
  outerPhase: PhaseKey | null;
  innerPhase: PhaseKey | null;
  outerDirection?: WindingDirection;
  innerDirection?: WindingDirection;
}

export interface WindingCoilArc {
  id: string;
  fromSlot: number;
  toSlot: number;
  phase: PhaseKey;
  layer: 1 | 2;
  direction: WindingDirection;
  tier: number;
}

export interface GroupJumperArc {
  id: string;
  label: string;
  fromSlot: number;
  toSlot: number;
  phase: PhaseKey;
  color: string;
}

export interface TerminalLead {
  id: string;
  label: string;
  slot: number;
  phase: PhaseKey;
  layer: 'inner' | 'outer';
  direction: 'in' | 'out';
}

export interface SequenceStep {
  fromSlot: number;
  toSlot: number;
  direction: WindingDirection;
}

export interface PhaseSequenceRow {
  phase: PhaseKey;
  label: string;
  color: string;
  steps: SequenceStep[];
}

export interface StatorSchematicRecord {
  id: string;
  modelName: string;
  motorType: MotorType;
  poles: number;
  slots: number;
  layers: 1 | 2;
  coilPitch: number;
  coupling: CouplingType;
  powerHp?: string;
  powerKw?: string;
  wireGauge?: string;
  turnsCount?: string;
  notes?: string;
  slotsPerPolePhase: number;
  phases: PhaseLegendItem[];
  slotAssignments: SlotPhaseAssignment[];
  coils: WindingCoilArc[];
  jumpers: GroupJumperArc[];
  terminals: TerminalLead[];
  sequenceRows: PhaseSequenceRow[];
  createdAt: number;
  updatedAt: number;
}
