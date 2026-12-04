import { Cable, Info, Trash2, X } from 'lucide-react';
import {
  computeStatorGeometry,
  DEFAULT_WIRE_COLOR_PRESETS,
} from '../../engine/index.js';
import type { ConnectionType, WireRoutingSide } from '../../types/index.js';
import { useDesignerStore } from '../../store/useDesignerStore.js';
import { WindingGroupsPanel } from './WindingGroupsPanel.js';

export function RightInspector() {
  const project = useDesignerStore((s) => s.project);
  const selectedSlotIds = useDesignerStore((s) => s.selectedSlotIds);
  const selectedConnectionId = useDesignerStore((s) => s.selectedConnectionId);

  const clearSelection = useDesignerStore((s) => s.clearSelection);
  const setActiveTool = useDesignerStore((s) => s.setActiveTool);
  const selectConnection = useDesignerStore((s) => s.selectConnection);
  const updateSlotMeta = useDesignerStore((s) => s.updateSlotMeta);
  const updateConnection = useDesignerStore((s) => s.updateConnection);
  const deleteConnection = useDesignerStore((s) => s.deleteConnection);
  const mobileDrawer = useDesignerStore((s) => s.mobileDrawer);
  const setMobileDrawer = useDesignerStore((s) => s.setMobileDrawer);

  const geometry = computeStatorGeometry(project.stator, project.slots);
  const selectedConnection = project.connections.find(
    (c) => c.id === selectedConnectionId,
  );
  const selectedSlots = project.slots.filter((s) =>
    selectedSlotIds.includes(s.id),
  );
  const primarySlot = selectedSlots.length === 1 ? selectedSlots[0] : null;

  const isOpenMobile = mobileDrawer === 'inspector';

  return (
    <aside
      className={`no-print w-80 max-w-[90vw] shrink-0 bg-[#F8FAFC] border-s border-[#CBD5E1] overflow-y-auto p-3 flex-col gap-3 ${
        isOpenMobile
          ? 'fixed inset-y-0 end-0 z-40 flex shadow-2xl'
          : 'hidden lg:flex'
      }`}
      style={
        isOpenMobile
          ? {
              paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
              paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
            }
          : undefined
      }
    >
      {/* Mobile Drawer Header */}
      <div className="lg:hidden flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
        <span className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
          Inspector &amp; Winding Groups
        </span>
        <button
          type="button"
          onClick={() => setMobileDrawer('none')}
          className="rounded-md p-1 text-[#475569] hover:bg-[#E2E8F0]"
          aria-label="Close Inspector"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Design Summary Card */}
      <section className="rounded-lg border border-[#E2E8F0] bg-white p-3">
        <div className="flex items-center gap-2 mb-2">
          <Info className="h-4 w-4 text-[#0CA3FF]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            Design Info
          </h2>
        </div>

        <dl className="grid grid-cols-2 gap-y-1.5 text-xs">
          <dt className="text-[#475569]">Slots:</dt>
          <dd className="text-end font-mono-tech font-bold text-[#0CA3FF]">
            {project.stator.slotCount}
          </dd>

          <dt className="text-[#475569]">OD:</dt>
          <dd className="text-end font-mono-tech font-bold text-[#0F172A]">
            {project.stator.dimensions.outerDiameterMm} mm
          </dd>

          <dt className="text-[#475569]">ID:</dt>
          <dd className="text-end font-mono-tech font-bold text-[#0F172A]">
            {project.stator.dimensions.innerDiameterMm} mm
          </dd>

          <dt className="text-[#475569]">Slot Angle:</dt>
          <dd className="text-end font-mono-tech font-bold text-[#0CA3FF]">
            {geometry.slotPitchDeg.toFixed(2)}°
          </dd>

          <dt className="text-[#475569]">Wires:</dt>
          <dd className="text-end font-mono-tech font-bold text-[#0F172A]">
            {project.connections.length}
          </dd>
        </dl>
      </section>

      {/* Selected Wire Connection Properties */}
      {selectedConnection && (
        <section className="rounded-lg border border-[#0CA3FF] bg-white p-3">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <Cable className="h-4 w-4 text-[#0CA3FF]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                Wire Connection
              </h2>
            </div>
            <button
              type="button"
              onClick={clearSelection}
              className="p-0.5 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              title="Deselect"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-col gap-2.5 text-xs">
            <div className="grid grid-cols-2 gap-2 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] p-2">
              <div>
                <div className="text-[11px] text-[#64748B]">Start Slot</div>
                <div className="font-mono-tech font-bold text-[#0F172A]">
                  {selectedConnection.fromSlotId.replace('slot-', 'Slot ')}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B]">End Slot</div>
                <div className="font-mono-tech font-bold text-[#0F172A]">
                  {selectedConnection.toSlotId.replace('slot-', 'Slot ')}
                </div>
              </div>
            </div>

            {/* Wire Color Picker + HEX Input + Presets */}
            <div>
              <div className="text-[11px] font-medium text-[#475569] mb-1">
                Wire Color
              </div>
              <div className="flex items-center gap-2 mb-1.5">
                <input
                  type="color"
                  value={selectedConnection.color}
                  onChange={(e) =>
                    updateConnection(selectedConnection.id, {
                      color: e.target.value.toUpperCase(),
                    })
                  }
                  className="h-8 w-10 rounded border border-[#CBD5E1] bg-white p-0.5 cursor-pointer"
                />
                <input
                  type="text"
                  value={selectedConnection.color}
                  onChange={(e) => {
                    const val = e.target.value.trim();
                    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
                      updateConnection(selectedConnection.id, {
                        color: val.toUpperCase(),
                      });
                    }
                  }}
                  placeholder="#EF4444"
                  className="flex-1 rounded-md border border-[#CBD5E1] px-2 py-1 font-mono-tech text-xs uppercase text-[#0F172A] focus:border-[#0CA3FF] focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DEFAULT_WIRE_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() =>
                      updateConnection(selectedConnection.id, {
                        color: preset.hex,
                      })
                    }
                    className={`h-5 w-5 rounded-full border cursor-pointer ${
                      selectedConnection.color.toUpperCase() === preset.hex
                        ? 'ring-2 ring-[#0CA3FF] ring-offset-1 border-white'
                        : 'border-black/15'
                    }`}
                    style={{ backgroundColor: preset.hex }}
                    title={preset.name}
                  />
                ))}
              </div>
            </div>

            {/* Thickness */}
            <label className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px] font-medium text-[#475569]">
                <span>Thickness</span>
                <span className="font-mono-tech text-[#0F172A]">
                  {selectedConnection.thickness.toFixed(1)} mm
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={4.5}
                step={0.1}
                value={selectedConnection.thickness}
                onChange={(e) =>
                  updateConnection(selectedConnection.id, {
                    thickness: Number(e.target.value),
                  })
                }
                className="accent-[#0CA3FF] cursor-pointer"
              />
            </label>

            {/* Connection Type */}
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-[#475569]">
                Connection Type
              </span>
              <select
                value={selectedConnection.connectionType}
                onChange={(e) =>
                  updateConnection(selectedConnection.id, {
                    connectionType: e.target.value as ConnectionType,
                  })
                }
                className="rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-[#0F172A] focus:border-[#0CA3FF] focus:outline-none"
              >
                <option value="coil-side">Coil Side (Main Winding)</option>
                <option value="jumper">Group Jumper</option>
                <option value="phase-lead">Phase Lead</option>
                <option value="star-point">Star / Common Point</option>
                <option value="custom">Custom</option>
              </select>
            </label>

            {/* Routing Side */}
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-[#475569]">
                Curve Routing
              </span>
              <select
                value={selectedConnection.routingSide}
                onChange={(e) =>
                  updateConnection(selectedConnection.id, {
                    routingSide: e.target.value as WireRoutingSide,
                  })
                }
                className="rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-[#0F172A] focus:border-[#0CA3FF] focus:outline-none"
              >
                <option value="auto">Auto (Inner Bore Arc)</option>
                <option value="inner">Inner Bore Arc</option>
                <option value="outer">Outer End-Winding Arc</option>
              </select>
            </label>

            {/* Winding Group */}
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-[#475569]">
                Winding Group
              </span>
              <select
                value={selectedConnection.groupId ?? ''}
                onChange={(e) =>
                  updateConnection(selectedConnection.id, {
                    groupId: e.target.value || null,
                  })
                }
                className="rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-[#0F172A] focus:border-[#0CA3FF] focus:outline-none"
              >
                <option value="">Unassigned</option>
                {project.groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </label>

            {/* Label */}
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-[#475569]">
                Connection Label
              </span>
              <input
                type="text"
                value={selectedConnection.label}
                onChange={(e) =>
                  updateConnection(selectedConnection.id, {
                    label: e.target.value,
                  })
                }
                placeholder="e.g. 1-7"
                className="rounded-md border border-[#CBD5E1] px-2 py-1 font-mono-tech text-xs text-[#0F172A] focus:border-[#0CA3FF] focus:outline-none"
              />
            </label>

            <button
              type="button"
              onClick={() => deleteConnection(selectedConnection.id)}
              className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B91C1C] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Connection</span>
            </button>
          </div>
        </section>
      )}

      {/* Selected Slot(s) Properties */}
      {!selectedConnection && selectedSlots.length > 0 && (
        <section className="rounded-lg border border-[#0CA3FF] bg-white p-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
              {primarySlot
                ? `Slot ${primarySlot.number}`
                : `${selectedSlots.length} Slots Selected`}
            </h2>
            <button
              type="button"
              onClick={clearSelection}
              className="p-0.5 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              title="Deselect"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {primarySlot ? (
            <div className="flex flex-col gap-2 text-xs">
              <dl className="grid grid-cols-2 gap-y-1 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] p-2">
                <dt className="text-[#64748B]">Stable ID:</dt>
                <dd className="text-end font-mono-tech text-[#0F172A]">
                  {primarySlot.id}
                </dd>
                <dt className="text-[#64748B]">Angle:</dt>
                <dd className="text-end font-mono-tech text-[#0CA3FF] font-semibold">
                  {primarySlot.displayAngleDeg.toFixed(2)}°
                </dd>
              </dl>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-[#475569]">
                  Slot Label / Winding Note
                </span>
                <input
                  type="text"
                  value={primarySlot.label ?? ''}
                  onChange={(e) =>
                    updateSlotMeta(primarySlot.id, { label: e.target.value })
                  }
                  placeholder="e.g. U1 start"
                  className="rounded-md border border-[#CBD5E1] px-2 py-1 text-xs text-[#0F172A] focus:border-[#0CA3FF] focus:outline-none"
                />
              </label>

              <button
                type="button"
                onClick={() => setActiveTool('connect')}
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0CA3FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0284C7] cursor-pointer"
              >
                <Cable className="h-3.5 w-3.5" />
                <span>Connect From Slot {primarySlot.number}</span>
              </button>

              {/* Connected wires list */}
              <div className="pt-1">
                <div className="text-[11px] font-medium text-[#475569] mb-1">
                  Connected Wires
                </div>
                {(() => {
                  const wires = project.connections.filter(
                    (c) =>
                      c.fromSlotId === primarySlot.id ||
                      c.toSlotId === primarySlot.id,
                  );
                  if (wires.length === 0) {
                    return (
                      <p className="text-[11px] text-[#94A3B8]">
                        No wires connected to this slot yet.
                      </p>
                    );
                  }
                  return (
                    <div className="flex flex-col gap-1">
                      {wires.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => selectConnection(w.id)}
                          className="flex items-center justify-between rounded border border-[#E2E8F0] px-2 py-1 text-start hover:bg-[#F1F5F9] cursor-pointer"
                        >
                          <span className="flex items-center gap-1.5 font-mono-tech">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: w.color }}
                            />
                            <span>
                              {w.fromSlotId.replace('slot-', 'S')} →{' '}
                              {w.toSlotId.replace('slot-', 'S')}
                            </span>
                          </span>
                          <span className="text-[11px] text-[#64748B]">
                            {w.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-1">
              {selectedSlots.map((s) => (
                <span
                  key={s.id}
                  className="rounded bg-[#E0F2FE] px-2 py-0.5 font-mono-tech text-xs font-semibold text-[#0284C7]"
                >
                  Slot {s.number}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Winding Groups */}
      <WindingGroupsPanel />

      {/* Drawing Legend */}
      <section className="rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2">
          Legend
        </h3>
        <div className="flex flex-col gap-1.5 text-[#475569]">
          <div className="flex items-center gap-2">
            <span className="h-3 w-5 rounded-xs border border-[#0F172A] bg-white inline-block" />
            <span>Stator Outline &amp; Slots</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-5 rounded-xs border border-[#0CA3FF] bg-[#BAE6FD] inline-block" />
            <span>Selected Slot</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 border-t border-dashed border-[#0CA3FF] inline-block" />
            <span>Centerlines &amp; Dimensions</span>
          </div>
        </div>
      </section>
    </aside>
  );
}
