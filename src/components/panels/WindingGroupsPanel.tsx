import { useState } from 'react';
import { Eye, EyeOff, Layers, Plus, Trash2 } from 'lucide-react';
import { DEFAULT_WIRE_COLOR_PRESETS } from '../../engine/index.js';
import { useDesignerStore } from '../../store/useDesignerStore.js';

export function WindingGroupsPanel() {
  const groups = useDesignerStore((s) => s.project.groups);
  const connections = useDesignerStore((s) => s.project.connections);
  const activeGroupId = useDesignerStore((s) => s.activeGroupId);

  const setActiveGroupId = useDesignerStore((s) => s.setActiveGroupId);
  const createGroup = useDesignerStore((s) => s.createGroup);
  const updateGroup = useDesignerStore((s) => s.updateGroup);
  const deleteGroup = useDesignerStore((s) => s.deleteGroup);

  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(DEFAULT_WIRE_COLOR_PRESETS[0].hex);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createGroup(newName, newColor);
    setNewName('');
  };

  return (
    <section className="rounded-lg border border-[#E2E8F0] bg-white p-3">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#0CA3FF]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            Winding Groups
          </h2>
        </div>
        <span className="text-[11px] font-mono-tech text-[#64748B]">
          {groups.length}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        {groups.map((group) => {
          const groupWires = connections.filter((c) => c.groupId === group.id);
          const connectedSlots = new Set<string>();
          for (const w of groupWires) {
            connectedSlots.add(w.fromSlotId);
            connectedSlots.add(w.toSlotId);
          }
          const isActive = activeGroupId === group.id;

          return (
            <div
              key={group.id}
              className={`rounded-md border p-2 transition-colors ${
                isActive
                  ? 'border-[#0CA3FF] bg-[#F0F9FF]'
                  : 'border-[#E2E8F0] bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveGroupId(group.id)}
                  className="flex items-center gap-2 min-w-0 flex-1 text-start cursor-pointer"
                  title="Set as active group for new connections"
                >
                  <span
                    className="h-3 w-3 rounded-full shrink-0 border border-black/15"
                    style={{ backgroundColor: group.color }}
                  />
                  <span className="text-xs font-semibold text-[#0F172A] truncate">
                    {group.name}
                  </span>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <input
                    type="color"
                    value={group.color}
                    onChange={(e) =>
                      updateGroup(group.id, { color: e.target.value.toUpperCase() })
                    }
                    className="h-5 w-5 rounded border-0 bg-transparent p-0 cursor-pointer"
                    title="Change group color"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateGroup(group.id, { visible: !group.visible })
                    }
                    className="p-1 rounded hover:bg-white text-[#475569] cursor-pointer"
                    title={group.visible ? 'Hide group wires' : 'Show group wires'}
                  >
                    {group.visible ? (
                      <Eye className="h-3.5 w-3.5 text-[#0CA3FF]" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5 text-[#94A3B8]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmDeleteId(confirmDeleteId === group.id ? null : group.id)
                    }
                    className="p-1 rounded hover:bg-red-50 text-[#DC2626] cursor-pointer"
                    title="Delete group"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-1 flex items-center justify-between text-[11px] text-[#64748B]">
                <span>{groupWires.length} wire(s)</span>
                <span>{connectedSlots.size} slot(s)</span>
              </div>

              {confirmDeleteId === group.id && (
                <div className="mt-2 pt-2 border-t border-[#E2E8F0] flex flex-col gap-1.5 text-[11px]">
                  <span className="text-[#475569]">
                    {groupWires.length > 0
                      ? `Group has ${groupWires.length} connection(s):`
                      : 'Delete this empty group?'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        deleteGroup(group.id, false);
                        setConfirmDeleteId(null);
                      }}
                      className="flex-1 rounded bg-[#E2E8F0] px-2 py-1 font-medium text-[#0F172A] hover:bg-[#CBD5E1] cursor-pointer"
                    >
                      Keep Wires
                    </button>
                    {groupWires.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          deleteGroup(group.id, true);
                          setConfirmDeleteId(null);
                        }}
                        className="flex-1 rounded bg-[#DC2626] px-2 py-1 font-medium text-white hover:bg-[#B91C1C] cursor-pointer"
                      >
                        Delete Wires
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Group Form */}
      <form onSubmit={handleAdd} className="mt-2.5 pt-2.5 border-t border-[#E2E8F0] flex items-center gap-1.5">
        <input
          type="color"
          value={newColor}
          onChange={(e) => setNewColor(e.target.value.toUpperCase())}
          className="h-7 w-7 rounded border border-[#CBD5E1] bg-white p-0.5 cursor-pointer shrink-0"
          title="Group Color"
        />
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New group name..."
          className="min-w-0 flex-1 rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-[#0F172A] focus:border-[#0CA3FF] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!newName.trim()}
          className="inline-flex items-center justify-center rounded-md bg-[#0CA3FF] p-1.5 text-white hover:bg-[#0284C7] disabled:opacity-40 cursor-pointer shrink-0"
          title="Create Group"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}
