import { useEffect } from 'react';
import { TopToolbar } from './components/layout/TopToolbar.js';
import { LeftSidebar } from './components/layout/LeftSidebar.js';
import { DrawingToolbar } from './components/layout/DrawingToolbar.js';
import { StatorCanvas } from './components/stator/StatorCanvas.js';
import { RightInspector } from './components/panels/RightInspector.js';
import { DatabaseSchematicsSidebar } from './components/panels/DatabaseSchematicsSidebar.js';
import { RightIconRail } from './components/panels/RightIconRail.js';
import { PhaseSequenceBottomBar } from './components/panels/PhaseSequenceBottomBar.js';
import { ProjectManagerModal } from './components/modals/ProjectManagerModal.js';
import { SlotShrinkWarningModal } from './components/modals/SlotShrinkWarningModal.js';
import { SettingsModal } from './components/modals/SettingsModal.js';
import { PrintPreviewModal } from './printing/PrintPreviewModal.js';
import { useDesignerStore } from './store/useDesignerStore.js';

export function App() {
  const initApp = useDesignerStore((s) => s.initApp);
  const statusBanner = useDesignerStore((s) => s.statusBanner);
  const setStatusBanner = useDesignerStore((s) => s.setStatusBanner);
  const mobileDrawer = useDesignerStore((s) => s.mobileDrawer);
  const setMobileDrawer = useDesignerStore((s) => s.setMobileDrawer);

  useEffect(() => {
    void initApp();
  }, [initApp]);

  useEffect(() => {
    if (!statusBanner) return;
    const timer = window.setTimeout(() => setStatusBanner(null), 3600);
    return () => window.clearTimeout(timer);
  }, [statusBanner, setStatusBanner]);

  return (
    <div className="h-[100dvh] w-screen overflow-hidden flex flex-col bg-[#EEF2F6]">
      <TopToolbar />

      <div className="no-print flex-1 min-h-0 flex relative">
        {mobileDrawer !== 'none' && (
          <div
            onClick={() => setMobileDrawer('none')}
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            aria-hidden="true"
          />
        )}

        <LeftSidebar />

        <main className="flex-1 min-w-0 flex flex-col relative">
          <DrawingToolbar />
          <StatorCanvas />
          <PhaseSequenceBottomBar />

          {statusBanner && (
            <div className="pointer-events-none absolute bottom-3 end-3 z-20 rounded-md bg-[#081426] text-white px-3 py-1.5 text-xs font-medium shadow-lg border border-[#0CA3FF]/40">
              {statusBanner}
            </div>
          )}
        </main>

        <RightInspector />
        <DatabaseSchematicsSidebar />
        <RightIconRail />
      </div>

      {/* Modals & Printable A4 Sheet */}
      <ProjectManagerModal />
      <SlotShrinkWarningModal />
      <SettingsModal />
      <PrintPreviewModal />
    </div>
  );
}

export default App;
