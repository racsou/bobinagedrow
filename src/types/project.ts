import type { StatorConfig, Slot } from './stator.js';
import type { WireConnection, WindingGroup } from './connection.js';
import type { PrintLayoutConfig } from './printing.js';

export interface DrawingPreferences {
  showCenterlines: boolean;
  showDimensions: boolean;
  showSlotNumbers: boolean;
  showSlotAngles: boolean;
  showWires: boolean;
  showConnectionLabels: boolean;
}

export interface StatorProject {
  schemaVersion: 1;
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  stator: StatorConfig;
  slots: Slot[];
  connections: WireConnection[];
  groups: WindingGroup[];
  preferences: DrawingPreferences;
  printLayout: PrintLayoutConfig;
}

export interface AppSettings {
  defaultSlotOrigin: 'top-12' | 'right-3';
  defaultSlotDirection: 'cw' | 'ccw';
  defaultWireThickness: number;
  syncServerUrl: string;
  autoSyncEnabled: boolean;
}

export type DrawingTool = 'select' | 'connect' | 'pan' | 'measure';
