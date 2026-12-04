import { useMemo } from 'react';
import {
  AlertTriangle,
  Cog,
  Eye,
  Minus,
  Plus,
  Ruler,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  computeStatorGeometry,
  validateStatorConfig,
} from '../../engine/index.js';
import type { StatorType } from '../../types/index.js';
import { useDesignerStore } from '../../store/useDesignerStore.js';

export function LeftSidebar() {
  const project = useDesignerStore((s) => s.project);
  const setStatorType = useDesignerStore((s) => s.setStatorType);
  const requestSlotCountChange = useDesignerStore((s) => s.requestSlotCountChange);
  const updateDimensions = useDesignerStore((s) => s.updateDimensions);
  const setDrawingPreference = useDesignerStore((s) => s.setDrawingPreference);
  const mobileDrawer = useDesignerStore((s) => s.mobileDrawer);
  const setMobileDrawer = useDesignerStore((s) => s.setMobileDrawer);

  const { stator, preferences } = project;
  const { dimensions } = stator;

  const geometry = useMemo(
    () => computeStatorGeometry(stator, project.slots),
    [stator, project.slots],
  );
  const validationIssues = useMemo(
    () => validateStatorConfig(stator),
    [stator],
  );

  const handleNumberInput = (
    raw: string,
    min: number,
    max: number,
    apply: (val: number) => void,
  ) => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    apply(Math.max(min, Math.min(max, parsed)));
  };

  const isOpenMobile = mobileDrawer === 'config';

  return (
    <aside
      className={`no-print w-72 shrink-0 bg-[#F8FAFC] border-e border-[#CBD5E1] overflow-y-auto p-3 flex-col gap-3 ${
        isOpenMobile
          ? 'fixed inset-y-0 start-0 z-40 flex shadow-2xl'
          : 'hidden lg:flex'
      }`}
      style={
        isOpenMobile
          ? {
              paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
              paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
            }
          : undefined
      }
    >
      {/* Mobile Drawer Header */}
      <div className="lg:hidden flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
        <span className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
          Stator Configuration
        </span>
        <button
          type="button"
          onClick={() => setMobileDrawer('none')}
          className="rounded-md p-1 text-[#475569] hover:bg-[#E2E8F0]"
          aria-label="Close Configuration"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Stator Type */}
      <section className="rounded-lg border border-[#E2E8F0] bg-white p-3">
        <div className="flex items-center gap-2 mb-2.5">
          <Cog className="h-4 w-4 text-[#0CA3FF]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            Stator Type
          </h2>
        </div>
        <select
          aria-label="Stator Type"
          value={stator.type}
          onChange={(e) => setStatorType(e.target.value as StatorType)}
          className="w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-sm font-medium text-[#0F172A] focus:border-[#0CA3FF] focus:outline-none"
        >
          <option value="standard-radial">Standard (Radial Slots)</option>
          <option value="tapered-radial">Tapered (Parallel Teeth)</option>
          <option value="semi-closed">Semi-Closed (Slot Lip)</option>
        </select>
      </section>

      {/* Slot Configuration */}
      <section className="rounded-lg border border-[#E2E8F0] bg-white p-3">
        <div className="flex items-center gap-2 mb-2.5">
          <SlidersHorizontal className="h-4 w-4 text-[#0CA3FF]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            Slots
          </h2>
        </div>

        <label className="flex items-center justify-between gap-2 text-xs font-medium text-[#475569] mb-2.5">
          <span>Number of Slots:</span>
          <input
            type="number"
            min={2}
            max={120}
            value={stator.slotCount}
            onChange={(e) =>
              handleNumberInput(e.target.value, 2, 120, (v) =>
                requestSlotCountChange(v),
              )
            }
            className="w-20 rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-end font-mono-tech text-sm font-semibold text-[#0F172A] focus:border-[#0CA3FF] focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => requestSlotCountChange(stator.slotCount + 1)}
            disabled={stator.slotCount >= 120}
            className="inline-flex items-center justify-center gap-1 rounded-md bg-[#0CA3FF] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0284C7] disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add 1</span>
          </button>

          <button
            type="button"
            onClick={() => requestSlotCountChange(stator.slotCount - 1)}
            disabled={stator.slotCount <= 2}
            className="inline-flex items-center justify-center gap-1 rounded-md bg-[#DC2626] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" />
            <span>Remove 1</span>
          </button>
        </div>
      </section>

      {/* Dimensions (mm) */}
      <section className="rounded-lg border border-[#E2E8F0] bg-white p-3">
        <div className="flex items-center gap-2 mb-2.5">
          <Ruler className="h-4 w-4 text-[#0CA3FF]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            Dimensions (mm)
          </h2>
        </div>

        <div className="flex flex-col gap-2">
          <DimensionRow
            label="Outer Diameter (OD)"
            value={dimensions.outerDiameterMm}
            min={20}
            max={1500}
            step={1}
            onChange={(v) => updateDimensions({ outerDiameterMm: v })}
          />
          <DimensionRow
            label="Inner Diameter (ID)"
            value={dimensions.innerDiameterMm}
            min={10}
            max={1400}
            step={1}
            onChange={(v) => updateDimensions({ innerDiameterMm: v })}
          />
          <DimensionRow
            label="Slot Depth"
            value={dimensions.slotDepthMm}
            min={2}
            max={300}
            step={0.5}
            onChange={(v) => updateDimensions({ slotDepthMm: v })}
          />
          <DimensionRow
            label="Slot Width"
            value={dimensions.slotWidthMm}
            min={1}
            max={100}
            step={0.5}
            onChange={(v) => updateDimensions({ slotWidthMm: v })}
          />
          {stator.type === 'semi-closed' && (
            <DimensionRow
              label="Slot Opening"
              value={dimensions.slotOpeningMm}
              min={0.5}
              max={80}
              step={0.5}
              onChange={(v) => updateDimensions({ slotOpeningMm: v })}
            />
          )}
          <DimensionRow
            label="Core Thickness (Stack)"
            value={dimensions.coreThicknessMm}
            min={1}
            max={1000}
            step={1}
            onChange={(v) => updateDimensions({ coreThicknessMm: v })}
          />
        </div>

        <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#475569]">
          <span>Radial Back-Iron Yoke:</span>
          <span className="font-mono-tech font-semibold text-[#0F172A]">
            {geometry.yokeThicknessMm} mm
          </span>
        </div>

        {validationIssues.length > 0 && (
          <div className="mt-2.5 flex flex-col gap-1.5">
            {validationIssues.map((issue) => (
              <div
                key={issue.code}
                className={`rounded-md border px-2 py-1.5 text-[11px] flex items-start gap-1.5 ${
                  issue.severity === 'error'
                    ? 'border-red-300 bg-red-50 text-red-800'
                    : 'border-amber-300 bg-amber-50 text-amber-800'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>{issue.message}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Drawing Display Options */}
      <section className="rounded-lg border border-[#E2E8F0] bg-white p-3">
        <div className="flex items-center gap-2 mb-2.5">
          <Eye className="h-4 w-4 text-[#0CA3FF]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            Display Options
          </h2>
        </div>

        <div className="flex flex-col gap-2 text-xs text-[#0F172A]">
          <CheckboxOption
            label="Show Centerlines"
            checked={preferences.showCenterlines}
            onChange={(checked) =>
              setDrawingPreference({ showCenterlines: checked })
            }
          />
          <CheckboxOption
            label="Show Dimensions (OD / ID)"
            checked={preferences.showDimensions}
            onChange={(checked) =>
              setDrawingPreference({ showDimensions: checked })
            }
          />
          <CheckboxOption
            label="Show Slot Numbers"
            checked={preferences.showSlotNumbers}
            onChange={(checked) =>
              setDrawingPreference({ showSlotNumbers: checked })
            }
          />
          <CheckboxOption
            label="Show Slot Angles (°)"
            checked={preferences.showSlotAngles}
            onChange={(checked) =>
              setDrawingPreference({ showSlotAngles: checked })
            }
          />
          <CheckboxOption
            label="Show Wire Connections"
            checked={preferences.showWires}
            onChange={(checked) => setDrawingPreference({ showWires: checked })}
          />
          <CheckboxOption
            label="Show Connection Labels"
            checked={preferences.showConnectionLabels}
            onChange={(checked) =>
              setDrawingPreference({ showConnectionLabels: checked })
            }
          />
        </div>
      </section>
    </aside>
  );
}

interface DimensionRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

function DimensionRow({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: DimensionRowProps) {
  return (
    <label className="flex items-center justify-between gap-2 text-xs text-[#475569]">
      <span className="truncate">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          const parsed = Number(e.target.value);
          if (Number.isFinite(parsed) && parsed > 0) {
            onChange(Math.max(min, Math.min(max, parsed)));
          }
        }}
        className="w-20 shrink-0 rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-end font-mono-tech text-xs font-semibold text-[#0F172A] focus:border-[#0CA3FF] focus:outline-none"
      />
    </label>
  );
}

function CheckboxOption({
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
        className="h-3.5 w-3.5 rounded border-[#CBD5E1] accent-[#0CA3FF] cursor-pointer"
      />
      <span>{label}</span>
    </label>
  );
}
