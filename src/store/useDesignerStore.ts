import { create } from 'zustand';
import type {
  AppSettings,
  ConnectionType,
  DrawingPreferences,
  DrawingTool,
  PrintLayoutConfig,
  StatorDimensions,
  StatorProject,
  StatorType,
  WindingGroup,
  WireConnection,
  WireRoutingSide,
} from '../types/index.js';
import {
  analyzeSlotCountChange,
  applySlotCountChange,
  createDefaultProject,
  createDefaultSettings,
  createProjectId,
  DEFAULT_WIRE_COLOR_PRESETS,
  generateSlots,
  type Point2D,
  type SlotCountChangeImpact,
} from '../engine/index.js';
import {
  createHistory,
  pushHistory,
  redoHistory,
  undoHistory,
  type HistoryStack,
} from './historyMiddleware.js';
import { indexedDbAdapter } from '../storage/indexedDbAdapter.js';
import { LocalSyncClient, type SyncStatus } from '../storage/syncClient.js';
import { isMobileNativePlatform } from '../platform/platformBridge.js';
import type { PhaseSequenceRow, StatorSchematicRecord } from '../types/schematic.js';

export type ActiveModal = 'none' | 'projects' | 'settings' | 'print';
export type MobileDrawer = 'none' | 'config' | 'inspector' | 'database';
export type RightPanelMode = 'inspector' | 'database' | null;

export interface ViewportState {
  zoom: number;
  panX: number;
  panY: number;
}

interface DesignerState {
  initialized: boolean;
  history: HistoryStack<StatorProject>;
  project: StatorProject;
  savedProjects: StatorProject[];
  settings: AppSettings;
  syncStatus: SyncStatus;

  activeTool: DrawingTool;
  selectedSlotIds: string[];
  selectedConnectionId: string | null;
  connectSourceSlotId: string | null;
  activeGroupId: string | null;
  activeWireColor: string;
  hoveredSlotId: string | null;
  hoveredConnectionId: string | null;

  viewport: ViewportState;
  measurePoints: Point2D[];
  pendingSlotImpact: SlotCountChangeImpact | null;
  activeModal: ActiveModal;
  mobileDrawer: MobileDrawer;
  activeRightPanel: RightPanelMode;
  activeSchematic: StatorSchematicRecord | null;
  loadedSequenceRows: PhaseSequenceRow[] | null;
  statusBanner: string | null;

  // Initialization & Persistence
  initApp: () => Promise<void>;
  saveCurrentProject: () => Promise<void>;
  createNewProject: (name?: string) => Promise<void>;
  openSavedProject: (id: string) => Promise<void>;
  renameProject: (id: string, name: string) => Promise<void>;
  duplicateProject: (id: string) => Promise<void>;
  deleteSavedProject: (id: string) => Promise<void>;
  importProject: (project: StatorProject) => Promise<void>;

  // History
  undo: () => void;
  redo: () => void;

  // Stator Config & Dimensions
  setStatorType: (type: StatorType) => void;
  updateDimensions: (patch: Partial<StatorDimensions>) => void;
  requestSlotCountChange: (newSlotCount: number) => void;
  confirmSlotCountChange: () => void;
  cancelSlotCountChange: () => void;
  setDrawingPreference: (patch: Partial<DrawingPreferences>) => void;
  updatePrintLayout: (patch: Partial<PrintLayoutConfig>) => void;
  updateAppSettings: (patch: Partial<AppSettings>) => Promise<void>;

  // Interaction & Selection
  setActiveTool: (tool: DrawingTool) => void;
  setActiveGroupId: (groupId: string | null) => void;
  setActiveWireColor: (color: string) => void;
  handleSlotClick: (slotId: string, multiSelect: boolean) => void;
  selectConnection: (connectionId: string | null) => void;
  clearSelection: () => void;
  setHoveredSlot: (slotId: string | null) => void;
  setHoveredConnection: (connectionId: string | null) => void;
  updateSlotMeta: (slotId: string, patch: { label?: string; notes?: string }) => void;

  // Connections & Winding Groups
  createConnection: (
    fromSlotId: string,
    toSlotId: string,
    overrides?: Partial<Omit<WireConnection, 'id' | 'fromSlotId' | 'toSlotId'>>,
  ) => void;
  updateConnection: (
    connectionId: string,
    patch: Partial<Omit<WireConnection, 'id'>>,
  ) => void;
  deleteConnection: (connectionId: string) => void;
  createGroup: (name: string, color: string) => void;
  updateGroup: (groupId: string, patch: Partial<Omit<WindingGroup, 'id'>>) => void;
  deleteGroup: (groupId: string, deleteConnections: boolean) => void;

  // Viewport & Measure
  zoomBy: (factor: number) => void;
  setZoom: (zoom: number) => void;
  panBy: (dx: number, dy: number) => void;
  resetView: () => void;
  clearAllWires: () => void;
  addMeasurePoint: (pt: Point2D) => void;
  clearMeasure: () => void;

  // Modals & Banner
  setActiveModal: (modal: ActiveModal) => void;
  setMobileDrawer: (drawer: MobileDrawer) => void;
  toggleRightPanel: (panel: 'inspector' | 'database') => void;
  loadSchematicFromDatabase: (schematic: StatorSchematicRecord) => void;
  clearActiveSchematic: () => void;
  setStatusBanner: (msg: string | null) => void;
}

const initialProject = createDefaultProject();

let syncClient: LocalSyncClient | null = null;

function commitProjectChange(
  set: (partial: Partial<DesignerState>) => void,
  get: () => DesignerState,
  nextProject: StatorProject,
  persistToDb = true,
): void {
  const stamped: StatorProject = {
    ...nextProject,
    updatedAt: new Date().toISOString(),
  };
  const nextHistory = pushHistory(get().history, stamped);
  set({
    history: nextHistory,
    project: stamped,
  });
  if (persistToDb && typeof indexedDB !== 'undefined') {
    void indexedDbAdapter.saveProject(stamped).then(async () => {
      const saved = await indexedDbAdapter.listProjects();
      set({ savedProjects: saved });
    });
  }
  syncClient?.schedulePush(stamped);
}

export const useDesignerStore = create<DesignerState>((set, get) => ({
  initialized: false,
  history: createHistory(initialProject),
  project: initialProject,
  savedProjects: [],
  settings: createDefaultSettings(),
  syncStatus: 'offline',

  activeTool: 'select',
  selectedSlotIds: [],
  selectedConnectionId: null,
  connectSourceSlotId: null,
  activeGroupId: initialProject.groups[0]?.id ?? null,
  activeWireColor: DEFAULT_WIRE_COLOR_PRESETS[0].hex,
  hoveredSlotId: null,
  hoveredConnectionId: null,

  viewport: { zoom: 1, panX: 0, panY: 0 },
  measurePoints: [],
  pendingSlotImpact: null,
  activeModal: 'none',
  mobileDrawer: 'none',
  activeRightPanel: 'inspector',
  activeSchematic: null,
  loadedSequenceRows: null,
  statusBanner: null,

  initApp: async () => {
    if (get().initialized) return;

    const rawSettings =
      typeof indexedDB !== 'undefined'
        ? await indexedDbAdapter.getSettings()
        : createDefaultSettings();
    const settings = isMobileNativePlatform()
      ? { ...rawSettings, autoSyncEnabled: false }
      : rawSettings;

    let project = createDefaultProject('24-Slot Standard Stator', settings);
    let savedProjects: StatorProject[] = [];

    if (typeof indexedDB !== 'undefined') {
      savedProjects = await indexedDbAdapter.listProjects();
      const activeId = await indexedDbAdapter.getActiveProjectId();
      const found =
        (activeId ? savedProjects.find((p) => p.id === activeId) : undefined) ??
        savedProjects[0];

      if (found) {
        project = found;
      } else {
        await indexedDbAdapter.saveProject(project);
        await indexedDbAdapter.setActiveProjectId(project.id);
        savedProjects = [project];
      }
    }

    syncClient = new LocalSyncClient({
      onStatusChange: (syncStatus) => set({ syncStatus }),
      onRemoteDesign: (remoteProject) => {
        const current = get().project;
        if (remoteProject.updatedAt <= current.updatedAt && remoteProject.id === current.id) {
          return;
        }
        const nextHistory = pushHistory(get().history, remoteProject);
        set({
          history: nextHistory,
          project: remoteProject,
          statusBanner: `Synced design "${remoteProject.name}" from local MCP/API bridge.`,
        });
        if (typeof indexedDB !== 'undefined') {
          void indexedDbAdapter.saveProject(remoteProject).then(async () => {
            const list = await indexedDbAdapter.listProjects();
            set({ savedProjects: list });
          });
        }
      },
    });
    syncClient.configure(settings.syncServerUrl, settings.autoSyncEnabled);

    set({
      initialized: true,
      settings,
      project,
      history: createHistory(project),
      savedProjects,
      activeGroupId: project.groups[0]?.id ?? null,
      activeWireColor: project.groups[0]?.color ?? DEFAULT_WIRE_COLOR_PRESETS[0].hex,
    });
  },

  saveCurrentProject: async () => {
    const project = {
      ...get().project,
      updatedAt: new Date().toISOString(),
    };
    if (typeof indexedDB !== 'undefined') {
      await indexedDbAdapter.saveProject(project);
      await indexedDbAdapter.setActiveProjectId(project.id);
      const savedProjects = await indexedDbAdapter.listProjects();
      set({ project, savedProjects, statusBanner: `Saved "${project.name}" locally.` });
    }
    syncClient?.schedulePush(project);
  },

  createNewProject: async (name) => {
    const { settings } = get();
    const project = createDefaultProject(
      name?.trim() || `Stator Design ${get().savedProjects.length + 1}`,
      settings,
    );
    if (typeof indexedDB !== 'undefined') {
      await indexedDbAdapter.saveProject(project);
      await indexedDbAdapter.setActiveProjectId(project.id);
    }
    const savedProjects =
      typeof indexedDB !== 'undefined'
        ? await indexedDbAdapter.listProjects()
        : [project];
    set({
      project,
      history: createHistory(project),
      savedProjects,
      selectedSlotIds: [],
      selectedConnectionId: null,
      connectSourceSlotId: null,
      activeGroupId: project.groups[0]?.id ?? null,
      activeWireColor: project.groups[0]?.color ?? DEFAULT_WIRE_COLOR_PRESETS[0].hex,
      viewport: { zoom: 1, panX: 0, panY: 0 },
      activeModal: 'none',
      statusBanner: `Created new project "${project.name}".`,
    });
    syncClient?.schedulePush(project);
  },

  openSavedProject: async (id) => {
    const found =
      get().savedProjects.find((p) => p.id === id) ??
      (typeof indexedDB !== 'undefined' ? await indexedDbAdapter.getProject(id) : undefined);
    if (!found) return;
    if (typeof indexedDB !== 'undefined') {
      await indexedDbAdapter.setActiveProjectId(found.id);
    }
    set({
      project: found,
      history: createHistory(found),
      selectedSlotIds: [],
      selectedConnectionId: null,
      connectSourceSlotId: null,
      activeGroupId: found.groups[0]?.id ?? null,
      activeWireColor: found.groups[0]?.color ?? DEFAULT_WIRE_COLOR_PRESETS[0].hex,
      viewport: { zoom: 1, panX: 0, panY: 0 },
      activeModal: 'none',
      statusBanner: `Opened "${found.name}".`,
    });
    syncClient?.schedulePush(found);
  },

  renameProject: async (id, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const current = get().project;
    if (current.id === id) {
      commitProjectChange(set, get, { ...current, name: trimmed });
      return;
    }
    const target = get().savedProjects.find((p) => p.id === id);
    if (!target || typeof indexedDB === 'undefined') return;
    const updated = { ...target, name: trimmed, updatedAt: new Date().toISOString() };
    await indexedDbAdapter.saveProject(updated);
    const savedProjects = await indexedDbAdapter.listProjects();
    set({ savedProjects });
  },

  duplicateProject: async (id) => {
    const source =
      get().project.id === id
        ? get().project
        : get().savedProjects.find((p) => p.id === id);
    if (!source) return;
    const now = new Date().toISOString();
    const copy: StatorProject = {
      ...structuredClone(source),
      id: createProjectId(),
      name: `${source.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
    };
    if (typeof indexedDB !== 'undefined') {
      await indexedDbAdapter.saveProject(copy);
      await indexedDbAdapter.setActiveProjectId(copy.id);
    }
    const savedProjects =
      typeof indexedDB !== 'undefined'
        ? await indexedDbAdapter.listProjects()
        : [copy, ...get().savedProjects];
    set({
      project: copy,
      history: createHistory(copy),
      savedProjects,
      selectedSlotIds: [],
      selectedConnectionId: null,
      connectSourceSlotId: null,
      statusBanner: `Duplicated as "${copy.name}".`,
    });
    syncClient?.schedulePush(copy);
  },

  deleteSavedProject: async (id) => {
    if (typeof indexedDB !== 'undefined') {
      await indexedDbAdapter.deleteProject(id);
    }
    let savedProjects =
      typeof indexedDB !== 'undefined'
        ? await indexedDbAdapter.listProjects()
        : get().savedProjects.filter((p) => p.id !== id);

    if (get().project.id === id) {
      const next = savedProjects[0] ?? createDefaultProject('New Stator', get().settings);
      if (savedProjects.length === 0 && typeof indexedDB !== 'undefined') {
        await indexedDbAdapter.saveProject(next);
        savedProjects = [next];
      }
      if (typeof indexedDB !== 'undefined') {
        await indexedDbAdapter.setActiveProjectId(next.id);
      }
      set({
        project: next,
        history: createHistory(next),
        savedProjects,
        selectedSlotIds: [],
        selectedConnectionId: null,
        connectSourceSlotId: null,
      });
      syncClient?.schedulePush(next);
    } else {
      set({ savedProjects });
    }
  },

  importProject: async (imported) => {
    if (typeof indexedDB !== 'undefined') {
      await indexedDbAdapter.saveProject(imported);
      await indexedDbAdapter.setActiveProjectId(imported.id);
    }
    const savedProjects =
      typeof indexedDB !== 'undefined'
        ? await indexedDbAdapter.listProjects()
        : [imported, ...get().savedProjects];
    set({
      project: imported,
      history: createHistory(imported),
      savedProjects,
      selectedSlotIds: [],
      selectedConnectionId: null,
      connectSourceSlotId: null,
      activeModal: 'none',
      statusBanner: `Imported project "${imported.name}".`,
    });
    syncClient?.schedulePush(imported);
  },

  undo: () => {
    const nextHistory = undoHistory(get().history);
    if (nextHistory === get().history) return;
    const nextProject = nextHistory.present;
    set({
      history: nextHistory,
      project: nextProject,
      selectedSlotIds: [],
      selectedConnectionId: null,
      connectSourceSlotId: null,
    });
    if (typeof indexedDB !== 'undefined') {
      void indexedDbAdapter.saveProject(nextProject);
    }
    syncClient?.schedulePush(nextProject);
  },

  redo: () => {
    const nextHistory = redoHistory(get().history);
    if (nextHistory === get().history) return;
    const nextProject = nextHistory.present;
    set({
      history: nextHistory,
      project: nextProject,
      selectedSlotIds: [],
      selectedConnectionId: null,
      connectSourceSlotId: null,
    });
    if (typeof indexedDB !== 'undefined') {
      void indexedDbAdapter.saveProject(nextProject);
    }
    syncClient?.schedulePush(nextProject);
  },

  setStatorType: (type) => {
    const cur = get().project;
    if (cur.stator.type === type) return;
    commitProjectChange(set, get, {
      ...cur,
      stator: { ...cur.stator, type },
    });
  },

  updateDimensions: (patch) => {
    const cur = get().project;
    commitProjectChange(set, get, {
      ...cur,
      stator: {
        ...cur.stator,
        dimensions: {
          ...cur.stator.dimensions,
          ...patch,
        },
      },
    });
  },

  requestSlotCountChange: (newSlotCount) => {
    const cur = get().project;
    const clamped = Math.max(2, Math.min(120, Math.round(newSlotCount)));
    if (clamped === cur.stator.slotCount) return;

    const impact = analyzeSlotCountChange(cur, clamped);
    if (impact.hasConflict) {
      set({ pendingSlotImpact: impact });
      return;
    }

    const nextProject = applySlotCountChange(cur, clamped, false);
    commitProjectChange(set, get, nextProject);
  },

  confirmSlotCountChange: () => {
    const impact = get().pendingSlotImpact;
    if (!impact) return;
    const nextProject = applySlotCountChange(
      get().project,
      impact.newSlotCount,
      true,
    );
    set({
      pendingSlotImpact: null,
      selectedSlotIds: [],
      selectedConnectionId: null,
      connectSourceSlotId: null,
    });
    commitProjectChange(set, get, nextProject);
  },

  cancelSlotCountChange: () => {
    set({ pendingSlotImpact: null });
  },

  setDrawingPreference: (patch) => {
    const cur = get().project;
    commitProjectChange(set, get, {
      ...cur,
      preferences: { ...cur.preferences, ...patch },
    });
  },

  updatePrintLayout: (patch) => {
    const cur = get().project;
    commitProjectChange(set, get, {
      ...cur,
      printLayout: { ...cur.printLayout, ...patch },
    });
  },

  updateAppSettings: async (patch) => {
    const next = { ...get().settings, ...patch };
    set({ settings: next });
    if (typeof indexedDB !== 'undefined') {
      await indexedDbAdapter.saveSettings(next);
    }
    syncClient?.configure(next.syncServerUrl, next.autoSyncEnabled);

    // Recompute slot angles if origin/direction changed on the current stator
    const cur = get().project;
    if (
      cur.stator.origin !== next.defaultSlotOrigin ||
      cur.stator.direction !== next.defaultSlotDirection
    ) {
      const nextSlots = generateSlots(
        cur.stator.slotCount,
        next.defaultSlotOrigin,
        next.defaultSlotDirection,
        cur.slots,
      );
      commitProjectChange(set, get, {
        ...cur,
        stator: {
          ...cur.stator,
          origin: next.defaultSlotOrigin,
          direction: next.defaultSlotDirection,
        },
        slots: nextSlots,
      });
    }
  },

  setActiveTool: (tool) => {
    const state = get();
    // Smooth UX: if exactly 1 slot is selected and user switches to Connect tool,
    // use that slot immediately as the starting slot!
    if (tool === 'connect' && state.selectedSlotIds.length === 1) {
      set({
        activeTool: tool,
        connectSourceSlotId: state.selectedSlotIds[0],
        selectedConnectionId: null,
        measurePoints: [],
      });
      return;
    }
    set({
      activeTool: tool,
      connectSourceSlotId: null,
      measurePoints: tool === 'measure' ? state.measurePoints : [],
    });
  },

  setActiveGroupId: (groupId) => {
    const group = get().project.groups.find((g) => g.id === groupId);
    set({
      activeGroupId: groupId,
      ...(group ? { activeWireColor: group.color } : {}),
    });
  },

  setActiveWireColor: (color) => set({ activeWireColor: color }),

  handleSlotClick: (slotId, multiSelect) => {
    const state = get();

    if (state.activeTool === 'connect') {
      if (!state.connectSourceSlotId) {
        set({
          connectSourceSlotId: slotId,
          selectedSlotIds: [slotId],
          selectedConnectionId: null,
        });
        return;
      }

      if (state.connectSourceSlotId === slotId) {
        // Clicking the same slot toggles off connect origin
        set({ connectSourceSlotId: null, selectedSlotIds: [] });
        return;
      }

      state.createConnection(state.connectSourceSlotId, slotId);
      set({
        connectSourceSlotId: null,
        selectedSlotIds: [slotId],
      });
      return;
    }

    // Select mode (or clicking slot in non-pan mode)
    if (multiSelect) {
      const exists = state.selectedSlotIds.includes(slotId);
      const next = exists
        ? state.selectedSlotIds.filter((id) => id !== slotId)
        : [...state.selectedSlotIds, slotId];
      set({
        selectedSlotIds: next,
        selectedConnectionId: null,
      });
    } else {
      set({
        selectedSlotIds: [slotId],
        selectedConnectionId: null,
      });
    }
  },

  selectConnection: (connectionId) => {
    set({
      selectedConnectionId: connectionId,
      selectedSlotIds: [],
      connectSourceSlotId: null,
      ...(connectionId ? { mobileDrawer: 'inspector' as const } : {}),
    });
  },

  clearSelection: () => {
    set({
      selectedSlotIds: [],
      selectedConnectionId: null,
      connectSourceSlotId: null,
      measurePoints: [],
    });
  },

  setHoveredSlot: (slotId) => set({ hoveredSlotId: slotId }),
  setHoveredConnection: (connectionId) => set({ hoveredConnectionId: connectionId }),

  updateSlotMeta: (slotId, patch) => {
    const cur = get().project;
    const nextSlots = cur.slots.map((slot) =>
      slot.id === slotId ? { ...slot, ...patch } : slot,
    );
    commitProjectChange(set, get, { ...cur, slots: nextSlots });
  },

  createConnection: (fromSlotId, toSlotId, overrides = {}) => {
    if (fromSlotId === toSlotId) return;
    const state = get();
    const cur = state.project;
    const fromSlot = cur.slots.find((s) => s.id === fromSlotId);
    const toSlot = cur.slots.find((s) => s.id === toSlotId);
    if (!fromSlot || !toSlot) return;

    const groupId =
      overrides.groupId !== undefined ? overrides.groupId : state.activeGroupId;
    const group = cur.groups.find((g) => g.id === groupId);
    const color = overrides.color ?? group?.color ?? state.activeWireColor;
    const thickness = overrides.thickness ?? state.settings.defaultWireThickness;
    const connectionType: ConnectionType = overrides.connectionType ?? 'coil-side';
    const routingSide: WireRoutingSide = overrides.routingSide ?? 'auto';
    const label = overrides.label ?? `${fromSlot.number}-${toSlot.number}`;

    const newConn: WireConnection = {
      id: `wire-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      fromSlotId,
      toSlotId,
      color,
      thickness,
      connectionType,
      groupId,
      label,
      routingSide,
    };

    commitProjectChange(set, get, {
      ...cur,
      connections: [...cur.connections, newConn],
    });
    set({ selectedConnectionId: newConn.id });
  },

  updateConnection: (connectionId, patch) => {
    const cur = get().project;
    const nextConnections = cur.connections.map((conn) =>
      conn.id === connectionId ? { ...conn, ...patch } : conn,
    );
    commitProjectChange(set, get, { ...cur, connections: nextConnections });
  },

  deleteConnection: (connectionId) => {
    const cur = get().project;
    commitProjectChange(set, get, {
      ...cur,
      connections: cur.connections.filter((c) => c.id !== connectionId),
    });
    if (get().selectedConnectionId === connectionId) {
      set({ selectedConnectionId: null });
    }
  },

  createGroup: (name, color) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const cur = get().project;
    const newGroup: WindingGroup = {
      id: `group-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      name: trimmed,
      color,
      visible: true,
    };
    commitProjectChange(set, get, {
      ...cur,
      groups: [...cur.groups, newGroup],
    });
    set({ activeGroupId: newGroup.id, activeWireColor: newGroup.color });
  },

  updateGroup: (groupId, patch) => {
    const cur = get().project;
    const nextGroups = cur.groups.map((g) =>
      g.id === groupId ? { ...g, ...patch } : g,
    );
    commitProjectChange(set, get, { ...cur, groups: nextGroups });
  },

  deleteGroup: (groupId, deleteConnections) => {
    const cur = get().project;
    const nextGroups = cur.groups.filter((g) => g.id !== groupId);
    const nextConnections = deleteConnections
      ? cur.connections.filter((c) => c.groupId !== groupId)
      : cur.connections.map((c) =>
          c.groupId === groupId ? { ...c, groupId: null } : c,
        );
    commitProjectChange(set, get, {
      ...cur,
      groups: nextGroups,
      connections: nextConnections,
    });
    if (get().activeGroupId === groupId) {
      set({ activeGroupId: nextGroups[0]?.id ?? null });
    }
  },

  zoomBy: (factor) => {
    const { viewport } = get();
    const nextZoom = Math.max(0.35, Math.min(8, Number((viewport.zoom * factor).toFixed(3))));
    set({ viewport: { ...viewport, zoom: nextZoom } });
  },

  setZoom: (zoom) => {
    const { viewport } = get();
    set({
      viewport: {
        ...viewport,
        zoom: Math.max(0.35, Math.min(8, zoom)),
      },
    });
  },

  panBy: (dx, dy) => {
    const { viewport } = get();
    set({
      viewport: {
        ...viewport,
        panX: viewport.panX + dx,
        panY: viewport.panY + dy,
      },
    });
  },

  resetView: () => set({ viewport: { zoom: 1, panX: 0, panY: 0 } }),
  clearAllWires: () => {
    const cur = get().project;
    if (cur.connections.length === 0) return;
    commitProjectChange(set, get, {
      ...cur,
      connections: [],
    });
    set({
      selectedConnectionId: null,
      connectSourceSlotId: null,
      loadedSequenceRows: null,
      statusBanner: 'Cleared all wire lines (click Undo to revert).',
    });
  },

  addMeasurePoint: (pt) => {
    const cur = get().measurePoints;
    if (cur.length >= 2) {
      set({ measurePoints: [pt] });
    } else {
      set({ measurePoints: [...cur, pt] });
    }
  },

  clearMeasure: () => set({ measurePoints: [] }),

  setActiveModal: (activeModal) => set({ activeModal }),
  setMobileDrawer: (mobileDrawer) => set({ mobileDrawer }),
  toggleRightPanel: (panel) => {
    const current = get().activeRightPanel;
    const next = current === panel ? null : panel;
    set({
      activeRightPanel: next,
      mobileDrawer: next === null ? 'none' : next,
    });
  },
  loadSchematicFromDatabase: (schematic) => {
    const cur = get().project;
    const now = new Date().toISOString();
    const nextSlots = generateSlots(
      schematic.slots,
      cur.stator.origin,
      cur.stator.direction,
    );
    const slotByNumber = new Map(nextSlots.map((s) => [s.number, s]));

    const nextGroups: WindingGroup[] = schematic.phases.map((p, idx) => ({
      id: `grp_${p.key}_${idx}`,
      name: p.label,
      color: p.color,
      visible: true,
    }));
    const groupByPhase = new Map(
      schematic.phases.map((p, idx) => [p.key, nextGroups[idx]]),
    );

    const nextConnections: WireConnection[] = schematic.coils
      .map((coil, idx): WireConnection | null => {
        const fromSlot = slotByNumber.get(coil.fromSlot);
        const toSlot = slotByNumber.get(coil.toSlot);
        if (!fromSlot || !toSlot) return null;
        const grp = groupByPhase.get(coil.phase);
        return {
          id: `conn_db_${idx}_${coil.fromSlot}_${coil.toSlot}`,
          fromSlotId: fromSlot.id,
          toSlotId: toSlot.id,
          label: `${coil.fromSlot}-${coil.toSlot}`,
          color: grp?.color ?? '#0CA3FF',
          thickness: 1.5,
          routingSide: 'outer',
          connectionType: 'coil-side',
          groupId: grp?.id ?? null,
        };
      })
      .filter((c): c is WireConnection => c !== null);

    const nextProject: StatorProject = {
      ...cur,
      name: schematic.modelName,
      description:
        schematic.notes ||
        `P=${schematic.poles}, Z=${schematic.slots}, Pas=${schematic.coilPitch}, ${schematic.coupling}`,
      updatedAt: now,
      stator: {
        ...cur.stator,
        slotCount: schematic.slots,
      },
      slots: nextSlots,
      groups: nextGroups.length > 0 ? nextGroups : cur.groups,
      connections: nextConnections,
    };

    commitProjectChange(set, get, nextProject);
    set({
      activeSchematic: null,
      loadedSequenceRows: schematic.sequenceRows ?? null,
      selectedSlotIds: [],
      selectedConnectionId: null,
      connectSourceSlotId: null,
      activeGroupId: nextGroups[0]?.id ?? null,
      activeWireColor: nextGroups[0]?.color ?? cur.groups[0]?.color ?? '#0CA3FF',
      statusBanner: `Loaded "${schematic.modelName}" onto canvas (click Undo to revert).`,
    });
  },
  clearActiveSchematic: () => set({ activeSchematic: null }),
  setStatusBanner: (statusBanner) => set({ statusBanner }),
}));
