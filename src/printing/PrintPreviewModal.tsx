import { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, FileDown, Printer, X } from 'lucide-react';
import type {
  PagePlacement,
  PageSizePreset,
  PrintScaleMode,
} from '../types/index.js';
import { useDesignerStore } from '../store/useDesignerStore.js';
import {
  exportA4PdfDocument,
  getRuntimePlatform,
  printA4Document,
} from '../platform/platformBridge.js';
import { computeA4Layout } from './a4LayoutEngine.js';
import { PrintSheet } from './PrintSheet.js';

const PLACEMENT_GRID: ReadonlyArray<{ id: PagePlacement; label: string }> = [
  { id: 'top-left', label: 'Top-Left' },
  { id: 'top', label: 'Top' },
  { id: 'top-right', label: 'Top-Right' },
  { id: 'left', label: 'Left' },
  { id: 'center', label: 'Middle' },
  { id: 'right', label: 'Right' },
  { id: 'bottom-left', label: 'Bot-Left' },
  { id: 'bottom', label: 'Bottom' },
  { id: 'bottom-right', label: 'Bot-Right' },
];

export function PrintPreviewModal() {
  const activeModal = useDesignerStore((s) => s.activeModal);
  const project = useDesignerStore((s) => s.project);
  const setActiveModal = useDesignerStore((s) => s.setActiveModal);
  const updatePrintLayout = useDesignerStore((s) => s.updatePrintLayout);
  const setStatusBanner = useDesignerStore((s) => s.setStatusBanner);
  const isElectron = getRuntimePlatform() === 'electron';

  const layout = project.printLayout;
  const computed = useMemo(
    () => computeA4Layout(project, layout),
    [project, layout],
  );

  if (activeModal !== 'print') return null;

  return (
    <>
      {/* Dynamic @page orientation rule for browser print engine */}
      <style>{`@media print { @page { size: A4 ${layout.orientation}; margin: 0; } }`}</style>

      {/* Printable A4 sheet (hidden on screen, sole output on @media print) */}
      <div className="print-only-container">
        <PrintSheet project={project} />
      </div>

      {/* Screen Print Preview Modal */}
      <div className="no-print fixed inset-0 z-50 flex flex-col bg-[#0F172A]/85">
        {/* Top Preview Bar */}
        <div
          className="min-h-14 shrink-0 bg-[#081426] text-white border-b border-[#1E293B] px-4 sm:px-5 pb-1 flex flex-wrap items-center justify-between gap-3"
          style={{ paddingTop: 'max(0.25rem, env(safe-area-inset-top))' }}
        >
          <div className="flex items-center gap-3">
            <Printer className="h-5 w-5 text-[#0CA3FF]" />
            <div>
              <h2 className="text-sm font-bold leading-tight">
                A4 Print Preview &amp; Customizable Paper Layout
              </h2>
              <p className="text-[11px] text-slate-300">
                A4 {layout.orientation === 'portrait' ? '210 × 297 mm' : '297 × 210 mm'} •
                Rendered Stator OD: {computed.renderedOuterDiameterMm} mm
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {computed.verified1to1 ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                <span>1:1 Scale Verified (set printer to 100% Actual Size)</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-2.5 py-1 text-xs font-mono-tech text-slate-200">
                Scale 1:{(1 / computed.scale).toFixed(2)} ({(computed.scale * 100).toFixed(1)}%)
              </span>
            )}

            {isElectron && (
              <button
                type="button"
                onClick={() => {
                  const slug =
                    project.name.toLowerCase().replace(/[^a-z0-9-_]+/g, '-') || 'stator';
                  void exportA4PdfDocument(layout.orientation, `${slug}-a4.pdf`).then(
                    (res) => {
                      if (res.saved) {
                        setStatusBanner('Exported A4 PDF sheet.');
                      }
                    },
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
              >
                <FileDown className="h-4 w-4" />
                <span>Save PDF</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                void printA4Document(layout.orientation, `${project.name} - A4`)
              }
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0CA3FF] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0284C7] cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>Print A4</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModal('none')}
              className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              title="Close Print Preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Preview Workspace + Left Settings */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row">
          {/* Print Layout Controls */}
          <aside className="w-full md:w-80 max-h-[42vh] md:max-h-none shrink-0 bg-[#F8FAFC] border-b md:border-b-0 md:border-e border-[#CBD5E1] overflow-y-auto p-3 space-y-3 text-xs">
            {/* Orientation */}
            <section className="rounded-lg border border-[#E2E8F0] bg-white p-3 space-y-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A]">
                Paper Orientation
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {(['portrait', 'landscape'] as const).map((ori) => (
                  <button
                    key={ori}
                    type="button"
                    onClick={() => updatePrintLayout({ orientation: ori })}
                    className={`rounded-md border px-2.5 py-1.5 font-semibold capitalize cursor-pointer ${
                      layout.orientation === ori
                        ? 'border-[#0CA3FF] bg-[#E0F2FE] text-[#0284C7]'
                        : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    {ori}
                  </button>
                ))}
              </div>
            </section>

            {/* Scale Mode */}
            <section className="rounded-lg border border-[#E2E8F0] bg-white p-3 space-y-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A]">
                Print Scaling
              </h3>
              <select
                value={layout.scaleMode}
                onChange={(e) =>
                  updatePrintLayout({
                    scaleMode: e.target.value as PrintScaleMode,
                  })
                }
                className="w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F172A]"
              >
                <option value="fit">Fit to Selected Page Size</option>
                <option value="actual-1-1">100% Actual Size (1:1 mm)</option>
                <option value="custom-scale">Custom Scale (%)</option>
              </select>

              {layout.scaleMode === 'fit' && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-medium text-[#475569]">
                    Stator Size on A4 Paper
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ['full', 'Full Page'],
                        ['half', 'Half (1/2)'],
                        ['third', 'Third (1/3)'],
                        ['quarter', 'Quarter (1/4)'],
                        ['custom-mm', 'Exact OD (mm)'],
                      ] as Array<[PageSizePreset, string]>
                    ).map(([preset, label]) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => updatePrintLayout({ sizePreset: preset })}
                        className={`rounded border px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                          layout.sizePreset === preset
                            ? 'border-[#0CA3FF] bg-[#E0F2FE] text-[#0284C7]'
                            : 'border-[#CBD5E1] bg-white text-[#475569]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {layout.sizePreset === 'custom-mm' && (
                    <label className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-[#475569]">Paper Diameter (mm):</span>
                      <input
                        type="number"
                        min={20}
                        max={280}
                        value={layout.customTargetDiameterMm}
                        onChange={(e) =>
                          updatePrintLayout({
                            customTargetDiameterMm: Math.max(
                              20,
                              Math.min(280, Number(e.target.value) || 100),
                            ),
                          })
                        }
                        className="w-20 rounded border border-[#CBD5E1] px-2 py-1 text-end font-mono-tech"
                      />
                    </label>
                  )}
                </div>
              )}

              {layout.scaleMode === 'custom-scale' && (
                <label className="block pt-1 space-y-1">
                  <div className="flex justify-between text-[11px] text-[#475569]">
                    <span>Scale Percentage</span>
                    <span className="font-mono-tech font-semibold text-[#0F172A]">
                      {layout.customScalePercent}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={250}
                    step={5}
                    value={layout.customScalePercent}
                    onChange={(e) =>
                      updatePrintLayout({
                        customScalePercent: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#0CA3FF]"
                  />
                </label>
              )}
            </section>

            {/* Placement Anchor on A4 Paper */}
            <section className="rounded-lg border border-[#E2E8F0] bg-white p-3 space-y-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A]">
                Paper Placement
              </h3>
              <div className="grid grid-cols-3 gap-1.5">
                {PLACEMENT_GRID.map((pos) => (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => updatePrintLayout({ placement: pos.id })}
                    className={`rounded border px-1.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
                      layout.placement === pos.id
                        ? 'border-[#0CA3FF] bg-[#0CA3FF] text-white'
                        : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {pos.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <label className="text-[11px] text-[#475569]">
                  <span className="block mb-0.5">Offset X (mm)</span>
                  <input
                    type="number"
                    min={-150}
                    max={150}
                    value={layout.offsetXMm}
                    onChange={(e) =>
                      updatePrintLayout({
                        offsetXMm: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded border border-[#CBD5E1] px-2 py-1 font-mono-tech text-[#0F172A]"
                  />
                </label>
                <label className="text-[11px] text-[#475569]">
                  <span className="block mb-0.5">Offset Y (mm)</span>
                  <input
                    type="number"
                    min={-150}
                    max={150}
                    value={layout.offsetYMm}
                    onChange={(e) =>
                      updatePrintLayout({
                        offsetYMm: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded border border-[#CBD5E1] px-2 py-1 font-mono-tech text-[#0F172A]"
                  />
                </label>
              </div>
            </section>

            {/* Diagram & Sheet Content Options */}
            <section className="rounded-lg border border-[#E2E8F0] bg-white p-3 space-y-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A]">
                Sheet Content &amp; Ink
              </h3>

              <div className="grid grid-cols-2 gap-2 pb-1">
                {(['color', 'monochrome'] as const).map((cm) => (
                  <button
                    key={cm}
                    type="button"
                    onClick={() => updatePrintLayout({ colorMode: cm })}
                    className={`rounded border px-2 py-1 text-[11px] font-semibold capitalize cursor-pointer ${
                      layout.colorMode === cm
                        ? 'border-[#0CA3FF] bg-[#E0F2FE] text-[#0284C7]'
                        : 'border-[#CBD5E1] bg-white text-[#475569]'
                    }`}
                  >
                    {cm === 'color' ? 'Color Wires' : 'Black & White'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-1.5 text-xs text-[#0F172A]">
                <PrintCheck
                  label="Show Slot Numbers"
                  checked={layout.showSlotNumbers}
                  onChange={(v) => updatePrintLayout({ showSlotNumbers: v })}
                />
                <PrintCheck
                  label="Show Wire Connections"
                  checked={layout.showWires}
                  onChange={(v) => updatePrintLayout({ showWires: v })}
                />
                <PrintCheck
                  label="Show Connection Labels"
                  checked={layout.showConnectionLabels}
                  onChange={(v) =>
                    updatePrintLayout({ showConnectionLabels: v })
                  }
                />
                <PrintCheck
                  label="Show Dimensions (OD / ID)"
                  checked={layout.showDimensions}
                  onChange={(v) => updatePrintLayout({ showDimensions: v })}
                />
                <PrintCheck
                  label="Show Centerlines"
                  checked={layout.showCenterlines}
                  onChange={(v) => updatePrintLayout({ showCenterlines: v })}
                />
                <PrintCheck
                  label="Header & Title"
                  checked={layout.showHeader}
                  onChange={(v) => updatePrintLayout({ showHeader: v })}
                />
                <PrintCheck
                  label="Specifications Box"
                  checked={layout.showSpecifications}
                  onChange={(v) => updatePrintLayout({ showSpecifications: v })}
                />
                <PrintCheck
                  label="Slot Detail Box"
                  checked={layout.showSlotDetail}
                  onChange={(v) => updatePrintLayout({ showSlotDetail: v })}
                />
                <PrintCheck
                  label="Calculations Box"
                  checked={layout.showCalculations}
                  onChange={(v) => updatePrintLayout({ showCalculations: v })}
                />
                <PrintCheck
                  label="Notes Box"
                  checked={layout.showNotes}
                  onChange={(v) => updatePrintLayout({ showNotes: v })}
                />
                <PrintCheck
                  label="50 mm Calibration Ruler"
                  checked={layout.showCalibrationRuler}
                  onChange={(v) =>
                    updatePrintLayout({ showCalibrationRuler: v })
                  }
                />
              </div>

              {layout.showNotes && (
                <textarea
                  rows={3}
                  value={layout.customNotes}
                  onChange={(e) =>
                    updatePrintLayout({ customNotes: e.target.value })
                  }
                  placeholder="Add notes for bench winding..."
                  className="w-full rounded border border-[#CBD5E1] p-2 text-[11px] text-[#0F172A]"
                />
              )}
            </section>

            {/* Warnings */}
            {computed.warnings.length > 0 && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-[11px] text-amber-900 space-y-1">
                {computed.warnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-700" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </aside>

          {/* Center Paper Preview */}
          <div className="flex-1 overflow-auto p-6 flex items-start justify-center bg-[#1E293B]">
            <div className="shadow-2xl border border-slate-400 bg-white">
              <PrintSheet
                project={project}
                className={
                  layout.orientation === 'portrait'
                    ? 'w-[595px] h-auto'
                    : 'w-[842px] h-auto'
                }
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function PrintCheck({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-3.5 w-3.5 accent-[#0CA3FF]"
      />
      <span>{label}</span>
    </label>
  );
}
