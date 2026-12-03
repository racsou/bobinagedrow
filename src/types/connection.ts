export type ConnectionType =
  | 'coil-side'
  | 'jumper'
  | 'phase-lead'
  | 'star-point'
  | 'custom';

export type WireRoutingSide = 'auto' | 'inner' | 'outer';

export interface WireConnection {
  id: string;
  fromSlotId: string;
  toSlotId: string;
  color: string;
  thickness: number;
  connectionType: ConnectionType;
  groupId: string | null;
  label: string;
  routingSide: WireRoutingSide;
}

export interface WindingGroup {
  id: string;
  name: string;
  color: string;
  visible: boolean;
}
