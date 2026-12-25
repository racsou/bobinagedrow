import {
  Download,
  FilePlus2,
  FolderOpen,
  Image as ImageIcon,
  PanelRight,
  Printer,
  Redo2,
  Save,
  Settings,
  SlidersHorizontal,
  Undo2,
  Zap,
} from 'lucide-react';
import { buildStandaloneStatorSvg } from '../../engine/index.js';
import {
  exportSvgStringToPng,
  triggerFileDownload,
} from '../../storage/jsonPortability.js';
import { useDesignerStore } from '../../store/useDesignerStore.js';

function sanitizeFilename(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-|-$/g, '') || 'stator';
}

export function TopToolbar() {
  const project = useDesignerStore((s) => s.project);
  const canUndo = useDesignerStore((s) => s.history.past.length > 0);
  const canRedo = useDesignerStore((s) => s.history.future.length > 0);
  const syncStatus = useDesignerStore((s) => s.syncStatus);

  const createNewProject = useDesignerStore((s) => s.createNewProject);
  const saveCurrentProject = useDesignerStore((s) => s.saveCurrentProject);
  const undo = useDesignerStore((s) => s.undo);
  const redo = useDesignerStore((s) => s.redo);
  const setActiveModal = useDesignerStore((s) => s.setActiveModal);
  const mobileDrawer = useDesignerStore((s) => s.mobileDrawer);
  const setMobileDrawer = useDesignerStore((s) => s.setMobileDrawer);
  const setStatusBanner = useDesignerStore((s) => s.setStatusBanner);

  const handleExportSvg = async () => {
    try {
      const svg = buildStandaloneStatorSvg(project);
      const res = await triggerFileDownload(
        `${sanitizeFilename(project.name)}.svg`,
        svg,
        'image/svg+xml;charset=utf-8',
      );
      if (res.saved) {
        setStatusBanner('Exported vector SVG diagram.');
      }
    } catch (err) {
      setStatusBanner(
        err instanceof Error ? err.message : 'Failed to export SVG diagram.',
      );
    }
  };

  const handleExportPng = async () => {
    try {
      const svg = buildStandaloneStatorSvg(project);
      const pngBlob = await exportSvgStringToPng(svg, 2048);
      const res = await triggerFileDownload(
        `${sanitizeFilename(project.name)}.png`,
        pngBlob,
        'image/png',
      );
      if (res.saved) {
        setStatusBanner('Exported high-resolution PNG diagram (2048×2048).');
      }
    } catch (err) {
      setStatusBanner(
        err instanceof Error ? err.message : 'Failed to export PNG image.',
      );
    }
  };

  return (
    <header className="no-print h-14 shrink-0 relative z-20 bg-[#081426] text-white border-b border-[#1E293B] px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-3">
      {/* Brand Logo & Active Project Title */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="flex items-center gap-2 shrink-0">
          <div className="h-8 w-8 rounded-md bg-[#0CA3FF]/15 border border-[#0CA3FF]/40 flex items-center justify-center">
            <Zap className="h-4.5 w-4.5 text-[#0CA3FF]" strokeWidth={2.2} />
          </div>
          <span className="text-sm sm:text-lg font-bold tracking-tight whitespace-nowrap">
            Stator <span className="text-[#0CA3FF]">Designer</span>
          </span>
        </div>

        <span className="hidden lg:inline-block text-[#475569]">|</span>
        <span
          className="hidden lg:inline-block truncate max-w-[200px] text-xs font-medium text-slate-300"
          title={project.name}
        >
          {project.name}
        </span>
      </div>

      {/* Primary Action Controls */}
      <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto min-w-0 [&>button]:shrink-0 [&>div]:shrink-0">
        <button
          type="button"
          onClick={() => void createNewProject()}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          title="New Project"
        >
          <FilePlus2 className="h-4 w-4 text-[#0CA3FF]" />
          <span className="hidden sm:inline">New</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('projects')}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          title="Open / Manage Projects"
        >
          <FolderOpen className="h-4 w-4 text-[#0CA3FF]" />
          <span className="hidden sm:inline">Open</span>
        </button>

        <button
          type="button"
          onClick={() => void saveCurrentProject()}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          title="Save Project to IndexedDB"
        >
          <Save className="h-4 w-4 text-[#0CA3FF]" />
          <span className="hidden sm:inline">Save</span>
        </button>

        <div className="mx-1 h-5 w-px bg-slate-700" />

        <button
          type="button"
          disabled={!canUndo}
          onClick={undo}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="h-4 w-4 text-amber-400" />
          <span className="hidden sm:inline">Undo</span>
        </button>

        <button
          type="button"
          disabled={!canRedo}
          onClick={redo}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          title="Redo (Ctrl+Y)"
        >
          <Redo2 className="h-4 w-4" />
        </button>

        <div className="mx-1 h-5 w-px bg-slate-700" />

        <button
          type="button"
          onClick={() => setMobileDrawer(mobileDrawer === 'config' ? 'none' : 'config')}
          className={`lg:hidden inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            mobileDrawer === 'config'
              ? 'bg-[#0CA3FF] text-white'
              : 'text-slate-200 hover:bg-white/10'
          }`}
          title="Stator Config"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setMobileDrawer(mobileDrawer === 'inspector' ? 'none' : 'inspector')}
          className={`lg:hidden inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            mobileDrawer === 'inspector'
              ? 'bg-[#0CA3FF] text-white'
              : 'text-slate-200 hover:bg-white/10'
          }`}
          title="Inspector & Groups"
        >
          <PanelRight className="h-4 w-4" />
        </button>

        <div className="lg:hidden mx-1 h-5 w-px bg-slate-700" />

        <button
          type="button"
          onClick={() => void handleExportSvg()}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          title="Export SVG"
        >
          <Download className="h-4 w-4 text-[#0CA3FF]" />
          <span className="hidden md:inline">Export SVG</span>
        </button>

        <button
          type="button"
          onClick={() => void handleExportPng()}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          title="Export PNG"
        >
          <ImageIcon className="h-4 w-4 text-[#0CA3FF]" />
          <span className="hidden md:inline">Export PNG</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('print')}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0CA3FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0284C7] transition-colors cursor-pointer"
          title="Open A4 Print Preview"
        >
          <Printer className="h-4 w-4" />
          <span>Print A4</span>
        </button>

        <div className="hidden xl:flex items-center gap-1.5 ms-2 px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[11px] text-slate-300">
          <span
            className={`h-2 w-2 rounded-full ${
              syncStatus === 'connected'
                ? 'bg-emerald-400'
                : syncStatus === 'connecting'
                  ? 'bg-amber-400'
                  : 'bg-slate-500'
            }`}
          />
          <span>{syncStatus === 'connected' ? 'API Synced' : 'Local Offline'}</span>
        </div>

        <button
          type="button"
          onClick={() => setActiveModal('settings')}
          className="inline-flex items-center justify-center rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          title="Settings"
        >
          <Settings className="h-4.5 w-4.5" />
        </button>
      </div>
    </header>
  );
}
