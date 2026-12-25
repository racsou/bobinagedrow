import { Database, SlidersHorizontal } from 'lucide-react';
import { useDesignerStore } from '../../store/useDesignerStore.js';

/**
 * Slim vertical icon rail on the right edge of drow.
 * First icon toggles the Inspector panel; second icon toggles the read-only Database Schematics panel.
 */
export function RightIconRail() {
  const activeRightPanel = useDesignerStore((s) => s.activeRightPanel);
  const toggleRightPanel = useDesignerStore((s) => s.toggleRightPanel);

  return (
    <div className="no-print w-11 shrink-0 bg-[#0F172A] border-s border-[#1E293B] flex flex-col items-center py-3 gap-2 z-20">
      <button
        type="button"
        onClick={() => toggleRightPanel('inspector')}
        title="Inspector & Winding Groups"
        aria-label="Toggle Inspector Panel"
        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
          activeRightPanel === 'inspector'
            ? 'bg-[#0CA3FF] text-white shadow-sm'
            : 'text-slate-400 hover:text-white hover:bg-slate-800'
        }`}
      >
        <SlidersHorizontal className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={() => toggleRightPanel('database')}
        title="Database Stator Schematics (Read-Only)"
        aria-label="Toggle Database Schematics Panel"
        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
          activeRightPanel === 'database'
            ? 'bg-[#0CA3FF] text-white shadow-sm'
            : 'text-slate-400 hover:text-white hover:bg-slate-800'
        }`}
      >
        <Database className="w-4 h-4" />
      </button>
    </div>
  );
}
