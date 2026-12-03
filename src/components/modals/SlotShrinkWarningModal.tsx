import { AlertTriangle, X } from 'lucide-react';
import { useDesignerStore } from '../../store/useDesignerStore.js';

export function SlotShrinkWarningModal() {
  const pending = useDesignerStore((s) => s.pendingSlotImpact);
  const confirmSlotCountChange = useDesignerStore((s) => s.confirmSlotCountChange);
  const cancelSlotCountChange = useDesignerStore((s) => s.cancelSlotCountChange);

  if (!pending) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg border border-[#CBD5E1] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
          <div className="flex items-center gap-2 text-[#D97706]">
            <AlertTriangle className="h-5 w-5" />
            <h3 className="text-sm font-bold text-[#0F172A]">
              Confirm Slot Reduction
            </h3>
          </div>
          <button
            type="button"
            onClick={cancelSlotCountChange}
            className="text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 text-xs text-[#475569] space-y-3">
          <p>
            Reducing slots from{' '}
            <strong className="text-[#0F172A]">{pending.currentSlotCount}</strong>{' '}
            to <strong className="text-[#0F172A]">{pending.newSlotCount}</strong>{' '}
            will remove{' '}
            <strong className="text-[#0F172A]">
              {pending.removedSlotIds.length} slot(s)
            </strong>{' '}
            and invalidate{' '}
            <strong className="text-[#DC2626]">
              {pending.affectedConnections.length} wire connection(s)
            </strong>
            :
          </p>

          <ul className="max-h-36 overflow-y-auto rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-2 space-y-1 font-mono-tech">
            {pending.affectedConnections.map((c) => (
              <li key={c.id} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full inline-block"
                    style={{ backgroundColor: c.color }}
                  />
                  <span>
                    {c.fromSlotId.replace('slot-', 'Slot ')} →{' '}
                    {c.toSlotId.replace('slot-', 'Slot ')}
                  </span>
                </span>
                <span className="text-[#64748B]">{c.label}</span>
              </li>
            ))}
          </ul>

          <p>
            To keep your winding diagram valid, confirm removing those affected
            wire connections or cancel to keep all slots.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#E2E8F0] px-4 py-3">
          <button
            type="button"
            onClick={cancelSlotCountChange}
            className="rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmSlotCountChange}
            className="rounded-md bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B91C1C] cursor-pointer"
          >
            Remove Affected Wires &amp; Resize
          </button>
        </div>
      </div>
    </div>
  );
}
