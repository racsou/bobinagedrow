import fs from 'node:fs';
import path from 'node:path';
import {
  analyzeSlotCountChange,
  applySlotCountChange,
  buildStandaloneStatorSvg,
  computeStatorGeometry,
  createDefaultProject,
  createProjectId,
  generateSlots,
  validateStatorConfig,
} from '../src/engine/index.js';
import {
  connectionTypeSchema,
  hexColorSchema,
  statorDimensionsSchema,
  statorProjectSchema,
  statorTypeSchema,
  wireRoutingSideSchema,
} from '../src/types/schemas.js';
import type {
  ConnectionType,
  Slot,
  StatorDimensions,
  StatorProject,
  StatorType,
  WindingGroup,
  WireConnection,
  WireRoutingSide,
} from '../src/types/index.js';

interface WorkspaceDiskStore {
  currentProject: StatorProject;
  archivedProjects: Record<string, StatorProject>;
}

export class DesignServiceError extends Error {
  statusCode: number;
  details?: unknown;

  constructor(message: string, statusCode = 400, details?: unknown) {
    super(message);
    this.name = 'DesignServiceError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

export class DesignService {
  private filePath: string;
  private store: WorkspaceDiskStore;
  private onChangeListeners = new Set<(project: StatorProject) => void>();

  constructor(dataDir = path.resolve(process.cwd(), '.stator-designer')) {
    fs.mkdirSync(dataDir, { recursive: true });
    this.filePath = path.join(dataDir, 'workspace.json');
    this.store = this.loadFromDisk();
  }

  private loadFromDisk(): WorkspaceDiskStore {
    if (fs.existsSync(this.filePath)) {
      try {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<WorkspaceDiskStore>;
        const checked = statorProjectSchema.safeParse(parsed.currentProject);
        if (checked.success) {
          return {
            currentProject: checked.data,
            archivedProjects: parsed.archivedProjects ?? {},
          };
        }
      } catch {
        // Fall through to clean default project
      }
    }
    const defaultProj = createDefaultProject();
    const initial: WorkspaceDiskStore = {
      currentProject: defaultProj,
      archivedProjects: {},
    };
    this.writeToDisk(initial);
    return initial;
  }

  private writeToDisk(store: WorkspaceDiskStore): void {
    fs.writeFileSync(this.filePath, JSON.stringify(store, null, 2), 'utf-8');
  }

  private commit(nextProject: StatorProject): StatorProject {
    const stamped: StatorProject = {
      ...nextProject,
      updatedAt: new Date().toISOString(),
    };
    this.store.currentProject = stamped;
    this.store.archivedProjects[stamped.id] = stamped;
    this.writeToDisk(this.store);
    for (const listener of this.onChangeListeners) {
      listener(stamped);
    }
    return stamped;
  }

  onChange(listener: (project: StatorProject) => void): () => void {
    this.onChangeListeners.add(listener);
    return () => this.onChangeListeners.delete(listener);
  }

  getCurrentDesign(): {
    project: StatorProject;
    computed: ReturnType<typeof computeStatorGeometry>;
    validationIssues: ReturnType<typeof validateStatorConfig>;
  } {
    const project = this.store.currentProject;
    return {
      project,
      computed: computeStatorGeometry(project.stator, project.slots),
      validationIssues: validateStatorConfig(project.stator),
    };
  }

  replaceCurrentDesign(rawProject: unknown): StatorProject {
    const parsed = statorProjectSchema.safeParse(rawProject);
    if (!parsed.success) {
      throw new DesignServiceError(
        'Invalid project payload',
        400,
        parsed.error.issues,
      );
    }
    return this.commit(parsed.data);
  }

  createStator(input: {
    name?: string;
    type?: StatorType;
    slotCount?: number;
    dimensions?: Partial<StatorDimensions>;
    savePreviousInArchive?: boolean;
  }): StatorProject {
    const prev = this.store.currentProject;
    if (input.savePreviousInArchive === false && prev.connections.length > 0) {
      throw new DesignServiceError(
        'Current design has active wire connections. Archive it (savePreviousInArchive: true) instead of discarding.',
        409,
      );
    }
    // Always preserve previous project in archive so nothing is silently lost
    this.store.archivedProjects[prev.id] = prev;

    const base = createDefaultProject(input.name?.trim() || 'MCP Stator Design');
    const type = input.type
      ? statorTypeSchema.parse(input.type)
      : base.stator.type;
    const slotCount = input.slotCount ?? base.stator.slotCount;
    const dims: StatorDimensions = {
      ...base.stator.dimensions,
      ...(input.dimensions ?? {}),
    };

    const nextStator = {
      ...base.stator,
      type,
      slotCount,
      dimensions: dims,
    };

    const issues = validateStatorConfig(nextStator);
    const errors = issues.filter((i) => i.severity === 'error');
    if (errors.length > 0) {
      throw new DesignServiceError(errors[0].message, 400, issues);
    }

    const project: StatorProject = {
      ...base,
      id: createProjectId(),
      stator: nextStator,
      slots: generateSlots(slotCount, nextStator.origin, nextStator.direction),
    };

    return this.commit(project);
  }

  updateStatorDimensions(patch: Partial<StatorDimensions>): {
    project: StatorProject;
    validationIssues: ReturnType<typeof validateStatorConfig>;
  } {
    const cur = this.store.currentProject;
    const nextDims = {
      ...cur.stator.dimensions,
      ...patch,
    };
    const parsedDims = statorDimensionsSchema.safeParse(nextDims);
    if (!parsedDims.success) {
      throw new DesignServiceError(
        'Invalid stator dimensions',
        400,
        parsedDims.error.issues,
      );
    }

    const nextStator = {
      ...cur.stator,
      dimensions: parsedDims.data,
    };
    const issues = validateStatorConfig(nextStator);
    const errors = issues.filter((i) => i.severity === 'error');
    if (errors.length > 0) {
      throw new DesignServiceError(errors[0].message, 400, issues);
    }

    const updated = this.commit({
      ...cur,
      stator: nextStator,
    });
    return { project: updated, validationIssues: issues };
  }

  setSlotCount(
    newSlotCount: number,
    forceRemoveInvalidConnections = false,
  ): StatorProject {
    const cur = this.store.currentProject;
    if (!Number.isInteger(newSlotCount) || newSlotCount < 2 || newSlotCount > 120) {
      throw new DesignServiceError('slotCount must be an integer between 2 and 120.', 400);
    }

    const impact = analyzeSlotCountChange(cur, newSlotCount);
    if (impact.hasConflict && !forceRemoveInvalidConnections) {
      throw new DesignServiceError(
        `Cannot reduce slots to ${newSlotCount}: ${impact.affectedConnections.length} wire connection(s) reference removed slots. Pass forceRemoveInvalidConnections: true to remove them.`,
        409,
        {
          removedSlotIds: impact.removedSlotIds,
          affectedConnectionIds: impact.affectedConnections.map((c) => c.id),
        },
      );
    }

    const nextProject = applySlotCountChange(
      cur,
      newSlotCount,
      forceRemoveInvalidConnections,
    );
    return this.commit(nextProject);
  }

  getSlotDetails(slotRef: string | number): {
    slot: Slot;
    connectedWires: WireConnection[];
    groups: WindingGroup[];
  } {
    const cur = this.store.currentProject;
    const slot =
      typeof slotRef === 'number'
        ? cur.slots.find((s) => s.number === slotRef)
        : cur.slots.find(
            (s) => s.id === slotRef || s.number === Number(slotRef),
          );

    if (!slot) {
      throw new DesignServiceError(`Slot "${slotRef}" not found.`, 404);
    }

    const connectedWires = cur.connections.filter(
      (c) => c.fromSlotId === slot.id || c.toSlotId === slot.id,
    );
    const groupIds = new Set(
      connectedWires.map((w) => w.groupId).filter((g): g is string => Boolean(g)),
    );
    const groups = cur.groups.filter((g) => groupIds.has(g.id));

    return { slot, connectedWires, groups };
  }

  createConnection(input: {
    fromSlot: string | number;
    toSlot: string | number;
    color?: string;
    thickness?: number;
    connectionType?: ConnectionType;
    groupId?: string | null;
    label?: string;
    routingSide?: WireRoutingSide;
  }): WireConnection {
    const cur = this.store.currentProject;
    const resolveSlot = (ref: string | number) =>
      typeof ref === 'number'
        ? cur.slots.find((s) => s.number === ref)
        : cur.slots.find((s) => s.id === ref || s.number === Number(ref));

    const from = resolveSlot(input.fromSlot);
    const to = resolveSlot(input.toSlot);

    if (!from) {
      throw new DesignServiceError(`Starting slot "${input.fromSlot}" not found.`, 404);
    }
    if (!to) {
      throw new DesignServiceError(`Ending slot "${input.toSlot}" not found.`, 404);
    }
    if (from.id === to.id) {
      throw new DesignServiceError('Cannot connect a slot to itself.', 400);
    }

    let groupId: string | null = input.groupId ?? null;
    let groupColor: string | undefined;
    if (groupId) {
      const grp = cur.groups.find((g) => g.id === groupId);
      if (!grp) {
        throw new DesignServiceError(`Winding group "${groupId}" not found.`, 404);
      }
      groupColor = grp.color;
    }

    const rawColor = input.color ?? groupColor ?? '#EF4444';
    const color = hexColorSchema.parse(rawColor).toUpperCase();
    const thickness = input.thickness ?? 1.4;
    const connectionType = input.connectionType
      ? connectionTypeSchema.parse(input.connectionType)
      : 'coil-side';
    const routingSide = input.routingSide
      ? wireRoutingSideSchema.parse(input.routingSide)
      : 'auto';

    const conn: WireConnection = {
      id: `wire-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      fromSlotId: from.id,
      toSlotId: to.id,
      color,
      thickness,
      connectionType,
      groupId,
      label: input.label ?? `${from.number}-${to.number}`,
      routingSide,
    };

    this.commit({
      ...cur,
      connections: [...cur.connections, conn],
    });
    return conn;
  }

  deleteConnection(connectionId: string): { deletedId: string } {
    const cur = this.store.currentProject;
    const exists = cur.connections.some((c) => c.id === connectionId);
    if (!exists) {
      throw new DesignServiceError(`Connection "${connectionId}" not found.`, 404);
    }
    this.commit({
      ...cur,
      connections: cur.connections.filter((c) => c.id !== connectionId),
    });
    return { deletedId: connectionId };
  }

  updateConnectionColor(connectionId: string, color: string): WireConnection {
    const cur = this.store.currentProject;
    const validColor = hexColorSchema.parse(color).toUpperCase();
    const target = cur.connections.find((c) => c.id === connectionId);
    if (!target) {
      throw new DesignServiceError(`Connection "${connectionId}" not found.`, 404);
    }

    const updatedConn: WireConnection = { ...target, color: validColor };
    this.commit({
      ...cur,
      connections: cur.connections.map((c) =>
        c.id === connectionId ? updatedConn : c,
      ),
    });
    return updatedConn;
  }

  createWindingGroup(name: string, color: string): WindingGroup {
    const trimmed = name.trim();
    if (!trimmed) {
      throw new DesignServiceError('Group name cannot be empty.', 400);
    }
    const validColor = hexColorSchema.parse(color).toUpperCase();
    const cur = this.store.currentProject;
    const group: WindingGroup = {
      id: `group-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      name: trimmed,
      color: validColor,
      visible: true,
    };
    this.commit({
      ...cur,
      groups: [...cur.groups, group],
    });
    return group;
  }

  getWindingGroups(): Array<{
    group: WindingGroup;
    connectionIds: string[];
    connectedSlotIds: string[];
  }> {
    const cur = this.store.currentProject;
    return cur.groups.map((group) => {
      const wires = cur.connections.filter((c) => c.groupId === group.id);
      const slotSet = new Set<string>();
      for (const w of wires) {
        slotSet.add(w.fromSlotId);
        slotSet.add(w.toSlotId);
      }
      return {
        group,
        connectionIds: wires.map((w) => w.id),
        connectedSlotIds: Array.from(slotSet),
      };
    });
  }

  exportDesign(format: 'json' | 'svg'): { format: 'json' | 'svg'; content: string } {
    const cur = this.store.currentProject;
    if (format === 'svg') {
      return {
        format: 'svg',
        content: buildStandaloneStatorSvg(cur),
      };
    }
    return {
      format: 'json',
      content: JSON.stringify(cur, null, 2),
    };
  }
}
