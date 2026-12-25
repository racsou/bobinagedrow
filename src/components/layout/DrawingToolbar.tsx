import {
  Cable,
  Crosshair,
  Hand,
  Hash,
  MousePointer2,
  RotateCcw,
  Ruler,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { DrawingTool } from '../../types/index.js';
import { useDesignerStore } from '../../store/useDesignerStore.js';

export function DrawingToolbar() {
  const activeTool = useDesignerStore((s) => s.activeTool);
  const preferences = useDesignerStore((s) => s.project.preferences);
  const selectedSlotIds = useDesignerStore((s) => s.selectedSlotIds);
  const selectedConnectionId = useDesignerStore((s) => s.selectedConnectionId);
  const connectSourceSlotId = useDesignerStore((s) => s.connectSourceSlotId);

  const setActiveTool = useDesignerStore((s) => s.setActiveTool);
  const zoomBy = useDesignerStore((s) => s.zoomBy);
  const clearAllWires = useDesignerStore((s) => s.clearAllWires);
  const setDrawingPreference = useDesignerStore((s) => s.setDrawingPreference);
  const clearSelection = useDesignerStore((s) => s.clearSelection);

  const hasSelection =
    selectedSlotIds.length > 0 ||
    selectedConnectionId !== null ||
    connectSourceSlotId !== null;

  return (
    <div className="no-print relative z-10 shrink-0 bg-[#F8FAFC] border-b border-[#CBD5E1] px-3 py-1.5 flex items-center justify-between gap-2 overflow-x-auto">
      {/* Primary Drawing Tools */}
      <div className="flex items-center gap-1 shrink-0">
        <ToolButton
          active={activeTool === 'select'}
          icon={<MousePointer2 className="h-4 w-4" />}
          label="Select"
          onClick={() => setActiveTool('select')}
        />
        <ToolButton
          active={activeTool === 'connect'}
          icon={<Cable className="h-4 w-4" />}
          label="Connect"
          onClick={() => setActiveTool('connect')}
        />
        <ToolButton
          active={activeTool === 'pan'}
          icon={<Hand className="h-4 w-4" />}
          label="Pan"
          onClick={() => setActiveTool('pan')}
        />
        <ToolButton
          active={activeTool === 'measure'}
          icon={<Ruler className="h-4 w-4" />}
          label="Measure"
          onClick={() => setActiveTool('measure')}
        />

        <div className="mx-1.5 h-5 w-px bg-[#CBD5E1]" />

        <button
          type="button"
          onClick={() => zoomBy(1.2)}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A] cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => zoomBy(1 / 1.2)}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A] cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={clearAllWires}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A] cursor-pointer"
          title="Reset (Clear All Wire Lines)"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Quick Overlay Toggles & Deselect */}
      <div className="flex items-center gap-1 shrink-0">
        <TogglePill
          active={preferences.showCenterlines}
          icon={<Crosshair className="h-3.5 w-3.5" />}
          label="Centerlines"
          onClick={() =>
            setDrawingPreference({ showCenterlines: !preferences.showCenterlines })
          }
        />
        <TogglePill
          active={preferences.showSlotNumbers}
          icon={<Hash className="h-3.5 w-3.5" />}
          label="Slot #"
          onClick={() =>
            setDrawingPreference({ showSlotNumbers: !preferences.showSlotNumbers })
          }
        />
        <TogglePill
          active={preferences.showWires}
          icon={<Cable className="h-3.5 w-3.5" />}
          label="Wires"
          onClick={() =>
            setDrawingPreference({ showWires: !preferences.showWires })
          }
        />

        <div className="mx-1 h-5 w-px bg-[#CBD5E1]" />

        <button
          type="button"
          onClick={clearSelection}
          disabled={!hasSelection}
          className="inline-flex items-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          title="Deselect (Esc)"
        >
          <XCircle className="h-3.5 w-3.5 text-[#DC2626]" />
          <span>Deselect</span>
        </button>
      </div>
    </div>
  );
}

function ToolButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  tool?: DrawingTool;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
        active
          ? 'bg-[#0CA3FF] text-white shadow-xs'
          : 'text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A]'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function TogglePill({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
        active
          ? 'border-[#0CA3FF] bg-[#E0F2FE] text-[#0284C7]'
          : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F1F5F9]'
      }`}
    >
      {icon}
      <span className="hidden md:inline">{label}</span>
    </button>
  );
}
