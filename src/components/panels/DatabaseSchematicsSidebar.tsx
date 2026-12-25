import { useEffect, useState } from 'react';
import { Database, RefreshCw, Search, WifiOff, X } from 'lucide-react';
import type { StatorSchematicRecord } from '../../types/schematic.js';
import { fetchDatabaseSchematics } from '../../storage/schematicClient.js';
import { useDesignerStore } from '../../store/useDesignerStore.js';

/**
 * Read-only sidebar in drow for browsing and viewing stator schematics from the Data Manager database.
 */
export function DatabaseSchematicsSidebar() {
  const activeRightPanel = useDesignerStore((s) => s.activeRightPanel);
  const mobileDrawer = useDesignerStore((s) => s.mobileDrawer);
  const project = useDesignerStore((s) => s.project);
  const activeSchematic = useDesignerStore((s) => s.activeSchematic);
  const loadSchematicFromDatabase = useDesignerStore((s) => s.loadSchematicFromDatabase);
  const clearActiveSchematic = useDesignerStore((s) => s.clearActiveSchematic);
  const toggleRightPanel = useDesignerStore((s) => s.toggleRightPanel);

  const [schematics, setSchematics] = useState<StatorSchematicRecord[]>([]);
  const [query, setQuery] = useState('');
  const [motorFilter, setMotorFilter] = useState<'all' | '3-phase' | '1-phase'>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [isOfflineCache, setIsOfflineCache] = useState(false);

  const refresh = async (q?: string) => {
    setIsLoading(true);
    try {
      const res = await fetchDatabaseSchematics(q);
      setSchematics(res.schematics);
      setIsOfflineCache(res.fromCache);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (activeRightPanel === 'database') {
      void refresh(query);
    }
  }, [activeRightPanel, query]);

  const isOpenMobile = mobileDrawer === 'database';
  const isDbVisible = activeRightPanel === 'database';

  if (!isDbVisible && !isOpenMobile) {
    return null;
  }

  const visibleSchematics = schematics.filter(
    (s) => motorFilter === 'all' || s.motorType === motorFilter,
  );

  return (
    <aside
      className={`no-print w-80 max-w-[85vw] shrink-0 bg-[#F8FAFC] border-s border-[#CBD5E1] overflow-y-auto p-3 flex flex-col gap-3 ${
        isOpenMobile
          ? 'fixed inset-y-0 end-11 z-40 shadow-2xl lg:static lg:shadow-none'
          : 'hidden lg:flex'
      }`}
    >
      <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-[#0CA3FF]" />
          <span className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            Database Schematics
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => void refresh(query)}
            title="Refresh from Data Manager"
            className="rounded-md p-1 text-[#475569] hover:bg-[#E2E8F0]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => toggleRightPanel('database')}
            className="rounded-md p-1 text-[#475569] hover:bg-[#E2E8F0]"
            aria-label="Close Database Panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isOfflineCache && (
        <div className="flex items-center gap-1.5 rounded-md bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] text-amber-800">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>Data Manager (:4100) offline — showing cached data</span>
        </div>
      )}

      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search model, Z slots, P poles..."
          className="w-full rounded-lg border border-[#CBD5E1] bg-white ps-8 pe-2.5 py-1.5 text-xs text-[#0F172A] focus:border-[#0CA3FF] focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-1">
        {(['all', '3-phase', '1-phase'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setMotorFilter(f)}
            className={`flex-1 py-1 rounded-md text-[11px] font-bold transition-colors ${
              motorFilter === f
                ? 'bg-[#0CA3FF] text-white'
                : 'bg-white border border-[#E2E8F0] text-[#475569] hover:bg-slate-100'
            }`}
          >
            {f === 'all' ? 'All' : f}
          </button>
        ))}
      </div>

      {activeSchematic && (
        <button
          type="button"
          onClick={clearActiveSchematic}
          className="w-full rounded-lg border border-slate-300 bg-white py-1.5 text-xs font-semibold text-[#334155] hover:bg-slate-100"
        >
          Exit Schematic View (Back to CAD)
        </button>
      )}

      <div className="space-y-2 flex-1 overflow-y-auto">
        {visibleSchematics.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">
            No schematics found. Add schematics in Data Manager Center.
          </p>
        ) : (
          visibleSchematics.map((s) => {
            const isSelected =
              activeSchematic?.id === s.id ||
              (project.name === s.modelName && project.stator.slotCount === s.slots);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => loadSchematicFromDatabase(s)}
                className={`w-full text-start p-2.5 rounded-lg border transition-all ${
                  isSelected
                    ? 'bg-sky-50 border-[#0CA3FF] shadow-sm'
                    : 'bg-white border-[#E2E8F0] hover:border-[#0CA3FF]/50'
                }`}
              >
                <div className="font-bold text-xs text-[#0F172A] truncate">
                  {s.modelName}
                </div>
                <div className="text-[11px] text-[#475569] font-mono mt-0.5">
                  Z={s.slots} • P={s.poles} • Pas={s.coilPitch} •{' '}
                  {s.motorType === '1-phase' ? '1~' : s.coupling.toUpperCase()}
                </div>
                {(s.powerHp || s.wireGauge) && (
                  <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                    {[s.powerHp, s.wireGauge].filter(Boolean).join(' • ')}
                  </div>
                )}
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
