import { Settings, X } from 'lucide-react';
import { useDesignerStore } from '../../store/useDesignerStore.js';

export function SettingsModal() {
  const activeModal = useDesignerStore((s) => s.activeModal);
  const settings = useDesignerStore((s) => s.settings);
  const syncStatus = useDesignerStore((s) => s.syncStatus);
  const setActiveModal = useDesignerStore((s) => s.setActiveModal);
  const updateAppSettings = useDesignerStore((s) => s.updateAppSettings);

  if (activeModal !== 'settings') return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg border border-[#CBD5E1] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5 bg-[#081426] text-white rounded-t-lg">
          <div className="flex items-center gap-2">
            <Settings className="h-4.5 w-4.5 text-[#0CA3FF]" />
            <h2 className="text-sm font-bold">Application Settings</h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            className="text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="p-4 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">
              Slot 1 Origin Position
            </label>
            <select
              value={settings.defaultSlotOrigin}
              onChange={(e) =>
                void updateAppSettings({
                  defaultSlotOrigin: e.target.value as 'top-12' | 'right-3',
                })
              }
              className="w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
            >
              <option value="top-12">12 o&apos;clock (Top, standard winding charts)</option>
              <option value="right-3">3 o&apos;clock (0° Mathematical East)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">
              Slot Numbering Direction
            </label>
            <select
              value={settings.defaultSlotDirection}
              onChange={(e) =>
                void updateAppSettings({
                  defaultSlotDirection: e.target.value as 'cw' | 'ccw',
                })
              }
              className="w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
            >
              <option value="cw">Clockwise (CW)</option>
              <option value="ccw">Counter-Clockwise (CCW)</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-[#0F172A]">
                Default Wire Thickness
              </label>
              <span className="font-mono-tech text-[#0CA3FF] font-semibold">
                {settings.defaultWireThickness.toFixed(1)} mm
              </span>
            </div>
            <input
              type="range"
              min={0.6}
              max={4}
              step={0.1}
              value={settings.defaultWireThickness}
              onChange={(e) =>
                void updateAppSettings({
                  defaultWireThickness: Number(e.target.value),
                })
              }
              className="w-full accent-[#0CA3FF] cursor-pointer"
            />
          </div>

          <div className="pt-2 border-t border-[#E2E8F0] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#0F172A]">
                Local MCP / API Sync Bridge
              </span>
              <span
                className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                  syncStatus === 'connected'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {syncStatus === 'connected' ? 'Connected' : 'Offline (Standalone)'}
              </span>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoSyncEnabled}
                onChange={(e) =>
                  void updateAppSettings({ autoSyncEnabled: e.target.checked })
                }
                className="accent-[#0CA3FF]"
              />
              <span className="text-[#475569]">
                Enable real-time sync with local API server
              </span>
            </label>

            <label className="block">
              <span className="text-[#475569] block mb-1">
                Local Sync Server URL (loopback)
              </span>
              <input
                type="text"
                value={settings.syncServerUrl}
                onChange={(e) =>
                  void updateAppSettings({ syncServerUrl: e.target.value })
                }
                className="w-full rounded-md border border-[#CBD5E1] px-2.5 py-1.5 font-mono-tech text-xs text-[#0F172A]"
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end border-t border-[#E2E8F0] px-4 py-3">
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            className="rounded-md bg-[#081426] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0F172A] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
