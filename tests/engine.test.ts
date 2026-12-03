import { describe, expect, it } from 'vitest';
import {
  analyzeSlotCountChange,
  applySlotCountChange,
  buildStandaloneStatorSvg,
  computeStatorGeometry,
  createDefaultProject,
  generateSlots,
  routeWireConnections,
  validateStatorConfig,
} from '../src/engine/index.js';
import { computeA4Layout } from '../src/printing/a4LayoutEngine.js';

describe('Stator Geometry Engine', () => {
  it('computes 24 evenly spaced slots at 15.00 degrees each', () => {
    const project = createDefaultProject();
    const geom = computeStatorGeometry(project.stator, project.slots);

    expect(geom.slotPitchDeg).toBe(15);
    expect(geom.slots).toHaveLength(24);
    expect(geom.slots[0].slot.id).toBe('slot-1');
    expect(geom.slots[0].slot.angleDeg).toBe(-90);
    expect(geom.slots[0].slot.displayAngleDeg).toBe(0);
    expect(geom.slots[6].slot.angleDeg).toBe(0);
    expect(geom.slots[6].slot.displayAngleDeg).toBe(90);
    expect(geom.yokeThicknessMm).toBe(8);
  });

  it('supports tapered-radial and semi-closed slot paths', () => {
    const project = createDefaultProject();
    project.stator.type = 'tapered-radial';
    const tapered = computeStatorGeometry(project.stator, project.slots);
    expect(tapered.slots[0].pathD).toContain('M ');

    project.stator.type = 'semi-closed';
    const semiClosed = computeStatorGeometry(project.stator, project.slots);
    expect(semiClosed.slots[0].pathD).toContain('Z');
  });

  it('validates invalid OD/ID and overlapping slot dimensions', () => {
    const project = createDefaultProject();
    project.stator.dimensions.innerDiameterMm = 98;
    const issues = validateStatorConfig(project.stator);
    expect(issues.some((i) => i.code === 'ID_EXCEEDS_OD')).toBe(true);

    const project2 = createDefaultProject();
    project2.stator.dimensions.slotWidthMm = 15;
    const overlapIssues = validateStatorConfig(project2.stator);
    expect(overlapIssues.some((i) => i.code === 'SLOTS_OVERLAP')).toBe(true);
  });
});

describe('Slot Management & Connection Safety', () => {
  it('preserves connections when increasing slot count', () => {
    const project = createDefaultProject();
    project.connections.push({
      id: 'conn-1',
      fromSlotId: 'slot-1',
      toSlotId: 'slot-7',
      color: '#EF4444',
      thickness: 1.5,
      connectionType: 'coil-side',
      groupId: 'group-a',
      label: '1-7',
      routingSide: 'auto',
    });

    const resized = applySlotCountChange(project, 36, false);
    expect(resized.slots).toHaveLength(36);
    expect(resized.connections).toHaveLength(1);
    expect(resized.connections[0].toSlotId).toBe('slot-7');
  });

  it('never silently removes invalid connections when decreasing slot count', () => {
    const project = createDefaultProject();
    project.connections.push({
      id: 'conn-2',
      fromSlotId: 'slot-1',
      toSlotId: 'slot-20',
      color: '#2563EB',
      thickness: 1.5,
      connectionType: 'coil-side',
      groupId: 'group-b',
      label: '1-20',
      routingSide: 'inner',
    });

    const impact = analyzeSlotCountChange(project, 12);
    expect(impact.hasConflict).toBe(true);
    expect(impact.affectedConnections).toHaveLength(1);
    expect(() => applySlotCountChange(project, 12, false)).toThrow();

    const confirmed = applySlotCountChange(project, 12, true);
    expect(confirmed.slots).toHaveLength(12);
    expect(confirmed.connections).toHaveLength(0);
  });

  it('routes parallel wires on separate lanes without hiding slots', () => {
    const project = createDefaultProject();
    project.slots = generateSlots(24, 'top-12', 'cw');
    project.connections.push(
      {
        id: 'w1',
        fromSlotId: 'slot-1',
        toSlotId: 'slot-7',
        color: '#EF4444',
        thickness: 1.5,
        connectionType: 'coil-side',
        groupId: 'group-a',
        label: 'A1',
        routingSide: 'inner',
      },
      {
        id: 'w2',
        fromSlotId: 'slot-1',
        toSlotId: 'slot-7',
        color: '#2563EB',
        thickness: 1.5,
        connectionType: 'coil-side',
        groupId: 'group-b',
        label: 'B1',
        routingSide: 'inner',
      },
    );

    const geom = computeStatorGeometry(project.stator, project.slots);
    const routed = routeWireConnections(geom, project.connections, project.groups);
    expect(routed).toHaveLength(2);
    expect(routed[0].pathD).not.toBe(routed[1].pathD);
  });

  it('serializes valid standalone SVG containing stator circles and wires', () => {
    const project = createDefaultProject();
    project.connections.push({
      id: 'w1',
      fromSlotId: 'slot-1',
      toSlotId: 'slot-7',
      color: '#EF4444',
      thickness: 1.5,
      connectionType: 'coil-side',
      groupId: 'group-a',
      label: '1-7',
      routingSide: 'inner',
    });
    const svg = buildStandaloneStatorSvg(project);
    expect(svg).toContain('<svg xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain('Ø100 mm (OD)');
    expect(svg).toContain('#EF4444');
  });
});

describe('A4 Customizable Paper Layout Engine', () => {
  it('verifies 1:1 scale honestly when OD fits vs exceeds A4 printable area', () => {
    const project = createDefaultProject();
    const layout100 = {
      ...project.printLayout,
      scaleMode: 'actual-1-1' as const,
      orientation: 'portrait' as const,
    };
    const res100 = computeA4Layout(project, layout100);
    expect(res100.scale).toBe(1);
    expect(res100.verified1to1).toBe(true);

    // Huge 260 mm OD cannot fit on 210 mm wide A4 portrait at 1:1
    project.stator.dimensions.outerDiameterMm = 260;
    const res260 = computeA4Layout(project, layout100);
    expect(res260.verified1to1).toBe(false);
    expect(res260.warnings.length).toBeGreaterThan(0);
  });

  it('scales down cleanly for half/third presets and shifts center for left/right/bottom placements', () => {
    const project = createDefaultProject();
    const full = computeA4Layout(project, {
      ...project.printLayout,
      sizePreset: 'full',
      placement: 'center',
    });
    const halfLeft = computeA4Layout(project, {
      ...project.printLayout,
      sizePreset: 'half',
      placement: 'left',
    });
    const thirdRightBottom = computeA4Layout(project, {
      ...project.printLayout,
      sizePreset: 'third',
      placement: 'bottom-right',
    });

    expect(halfLeft.scale).toBeCloseTo(full.scale * 0.5, 2);
    expect(thirdRightBottom.scale).toBeCloseTo(full.scale / 3, 2);
    expect(halfLeft.centerXMm).toBeLessThan(full.centerXMm);
    expect(thirdRightBottom.centerXMm).toBeGreaterThan(full.centerXMm);
    expect(thirdRightBottom.centerYMm).toBeGreaterThan(full.centerYMm);
  });
});
