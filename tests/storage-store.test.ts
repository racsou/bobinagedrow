import { beforeEach, describe, expect, it } from 'vitest';
import { createDefaultProject } from '../src/engine/defaults.js';
import {
  parseProjectJson,
  serializeProjectJson,
} from '../src/storage/jsonPortability.js';
import { useDesignerStore } from '../src/store/useDesignerStore.js';

describe('JSON Project Portability', () => {
  it('round-trips a project cleanly and rejects malformed payloads', () => {
    const project = createDefaultProject('Test Pump Stator');
    const json = serializeProjectJson(project);
    const parsed = parseProjectJson(json, { assignNewId: false });

    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.project.name).toBe('Test Pump Stator');
      expect(parsed.project.stator.slotCount).toBe(24);
    }

    const badJson = parseProjectJson('{bad json');
    expect(badJson.ok).toBe(false);

    const badSchema = parseProjectJson(JSON.stringify({ schemaVersion: 1, name: 'x' }));
    expect(badSchema.ok).toBe(false);
  });
});

describe('Designer Store (Selection, Connections, Undo/Redo, Slot Conflict)', () => {
  beforeEach(() => {
    const fresh = createDefaultProject('Store Test');
    useDesignerStore.setState({
      project: fresh,
      history: { past: [], present: fresh, future: [] },
      selectedSlotIds: [],
      selectedConnectionId: null,
      connectSourceSlotId: null,
      activeTool: 'select',
      pendingSlotImpact: null,
    });
  });

  it('connects two slots via Connect tool and supports undo/redo', () => {
    const store = useDesignerStore.getState();
    store.setActiveTool('connect');
    store.handleSlotClick('slot-1', false);
    expect(useDesignerStore.getState().connectSourceSlotId).toBe('slot-1');

    store.handleSlotClick('slot-7', false);
    const afterConnect = useDesignerStore.getState();
    expect(afterConnect.project.connections).toHaveLength(1);
    expect(afterConnect.project.connections[0].fromSlotId).toBe('slot-1');
    expect(afterConnect.project.connections[0].toSlotId).toBe('slot-7');

    afterConnect.undo();
    expect(useDesignerStore.getState().project.connections).toHaveLength(0);

    useDesignerStore.getState().redo();
    expect(useDesignerStore.getState().project.connections).toHaveLength(1);
  });

  it('triggers pendingSlotImpact when shrinking slots would invalidate a wire', () => {
    const store = useDesignerStore.getState();
    store.createConnection('slot-2', 'slot-18');
    store.requestSlotCountChange(12);

    const state = useDesignerStore.getState();
    expect(state.pendingSlotImpact).not.toBeNull();
    expect(state.pendingSlotImpact?.affectedConnections).toHaveLength(1);
    expect(state.project.stator.slotCount).toBe(24);

    state.confirmSlotCountChange();
    const afterConfirm = useDesignerStore.getState();
    expect(afterConfirm.pendingSlotImpact).toBeNull();
    expect(afterConfirm.project.stator.slotCount).toBe(12);
    expect(afterConfirm.project.connections).toHaveLength(0);
  });

  it('updates connection color independently without modifying other wires', () => {
    const store = useDesignerStore.getState();
    store.createConnection('slot-1', 'slot-7', { color: '#EF4444' });
    store.createConnection('slot-2', 'slot-8', { color: '#EF4444' });

    const [w1, w2] = useDesignerStore.getState().project.connections;
    useDesignerStore.getState().updateConnection(w1.id, { color: '#16A34A' });

    const updated = useDesignerStore.getState().project.connections;
    expect(updated.find((c) => c.id === w1.id)?.color).toBe('#16A34A');
    expect(updated.find((c) => c.id === w2.id)?.color).toBe('#EF4444');
  });

  it('opens the inspector drawer automatically when selecting a wire', () => {
    const store = useDesignerStore.getState();
    store.setMobileDrawer('none');
    store.createConnection('slot-1', 'slot-7', { color: '#EF4444' });
    const [wire] = useDesignerStore.getState().project.connections;

    useDesignerStore.getState().selectConnection(wire.id);
    const state = useDesignerStore.getState();
    expect(state.selectedConnectionId).toBe(wire.id);
    expect(state.mobileDrawer).toBe('inspector');
  });
});
