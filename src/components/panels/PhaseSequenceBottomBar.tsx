import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ListOrdered } from 'lucide-react';
import { useDesignerStore } from '../../store/useDesignerStore.js';

/**
 * Slim bottom bar under the CAD canvas with an icon button to expand/collapse
 * the "Phase Winding Sequence" (→ = CW, ← = CCW) for the active canvas wires.
 */
export function PhaseSequenceBottomBar() {
  const [isExpanded, setIsExpanded] = useState(false);
  const project = useDesignerStore((s) => s.project);
  const loadedSequenceRows = useDesignerStore((s) => s.loadedSequenceRows);
  const selectConnection = useDesignerStore((s) => s.selectConnection);
  const selectedConnectionId = useDesignerStore((s) => s.selectedConnectionId);

  const slotNumberById = useMemo(
    () => new Map(project.slots.map((s) => [s.id, s.number])),
    [project.slots],
  );

  const rows = useMemo(() => {
    if (loadedSequenceRows && loadedSequenceRows.length > 0) {
      return loadedSequenceRows.map((row) => ({
        key: `db_${row.phase}`,
        label: row.label,
        color: row.color,
        steps: row.steps.map((st, idx) => {
          const matchingConn = project.connections.find((c) => {
            const f = slotNumberById.get(c.fromSlotId);
            const t = slotNumberById.get(c.toSlotId);
            return f === st.fromSlot && t === st.toSlot;
          });
          return {
            id: matchingConn?.id ?? `db_step_${row.phase}_${idx}`,
            from: st.fromSlot,
            to: st.toSlot,
            isCw: st.direction === 'cw',
            clickable: Boolean(matchingConn),
          };
        }),
      }));
    }

    const totalSlots = Math.max(1, project.stator.slotCount);
    const groupMap = new Map(project.groups.map((g) => [g.id, g]));

    const buckets = new Map<
      string,
      {
        key: string;
        label: string;
        color: string;
        steps: { id: string; from: number; to: number; isCw: boolean; clickable: boolean }[];
      }
    >();

    for (const conn of project.connections) {
      const from = slotNumberById.get(conn.fromSlotId);
      const to = slotNumberById.get(conn.toSlotId);
      if (from == null || to == null) continue;

      const grp = conn.groupId ? groupMap.get(conn.groupId) : undefined;
      const key = grp ? grp.id : `color_${conn.color}`;
      const label = grp ? grp.name : 'Winding';
      const color = grp ? grp.color : conn.color;

      const cwDist = (to - from + totalSlots) % totalSlots;
      const isCw = cwDist > 0 && cwDist <= totalSlots / 2;

      const bucket = buckets.get(key) ?? { key, label, color, steps: [] };
      bucket.steps.push({ id: conn.id, from, to, isCw, clickable: true });
      buckets.set(key, bucket);
    }

    return Array.from(buckets.values());
  }, [loadedSequenceRows, project.connections, project.groups, project.stator.slotCount, slotNumberById]);

  return (
    <div className="no-print shrink-0 border-t border-[#CBD5E1] bg-white">
      {/* Bottom Icon Bar */}
      <div className="h-9 px-3 flex items-center justify-between bg-[#F8FAFC]">
        <button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          className={`inline-flex items-center gap-2 rounded-md px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
            isExpanded
              ? 'bg-[#0CA3FF] text-white'
              : 'text-[#0F172A] hover:bg-[#E2E8F0]'
          }`}
          title="Toggle Phase Winding Sequence"
        >
          <ListOrdered className="h-4 w-4" />
          <span>Phase Winding Sequence</span>
          <span className="text-[11px] opacity-80 font-mono">
            ({project.connections.length})
          </span>
          {isExpanded ? (
            <ChevronDown className="h-3.5 w-3.5" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5" />
          )}
        </button>

        <div className="hidden sm:flex items-center gap-3 text-[11px] font-mono text-[#475569]">
          <span>→ = CW</span>
          <span>← = CCW</span>
        </div>
      </div>

      {/* Expandable Sequence Table */}
      {isExpanded && (
        <div
          dir="ltr"
          className="max-h-48 overflow-y-auto px-4 py-3 border-t border-[#E2E8F0] space-y-2 bg-white"
        >
          {rows.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-2">
              No wire connections on canvas yet. Connect slots or load a schematic from the Database sidebar.
            </p>
          ) : (
            rows.map((row) => (
              <div key={row.key} className="flex items-start gap-3 text-xs">
                <div
                  className="flex items-center gap-2 w-28 shrink-0 font-bold pt-0.5"
                  style={{ color: row.color }}
                >
                  <span
                    className="w-4 h-2 rounded-sm inline-block shrink-0"
                    style={{ backgroundColor: row.color }}
                  />
                  <span className="truncate">{row.label}</span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {row.steps.map((step) => {
                    const isSelected = selectedConnectionId === step.id;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        disabled={!step.clickable}
                        onClick={() => step.clickable && selectConnection(step.id)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-mono font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-sky-50 border-[#0CA3FF] ring-1 ring-[#0CA3FF]'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                        }`}
                        style={{ color: row.color }}
                      >
                        <span>{step.from}</span>
                        <span>{step.isCw ? '→' : '←'}</span>
                        <span>{step.to}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
