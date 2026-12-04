import { Cable, Cpu, HardDrive, Printer } from 'lucide-react';

const FEATURES = [
  {
    icon: Cpu,
    title: 'Parametric 2D Geometry',
    description:
      'Configure Standard, Tapered, or Semi-Closed radial slots, slot counts, OD/ID, slot depth, and width with instant radial math validation (1 SVG unit = 1 mm).',
  },
  {
    icon: Cable,
    title: 'Slot-to-Slot Bobinage Wiring',
    description:
      'Connect slots visually with automatic multi-lane curved routing, phase color presets, wire thickness controls, and color-coded winding groups.',
  },
  {
    icon: Printer,
    title: 'Custom A4 Print & Exports',
    description:
      'Print Portrait or Landscape A4 sheets (Full, Half, Third, 100% Actual Size 1:1 with 50 mm calibration bar) or export SVG, PNG, PDF, and JSON.',
  },
  {
    icon: HardDrive,
    title: '100% Local Persistence',
    description:
      'Projects save locally in IndexedDB with Undo/Redo history and portable JSON import/export—no cloud accounts, no tracking, no external servers.',
  },
] as const;

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="py-14 sm:py-18 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full"
    >
      <div className="max-w-2xl mb-10">
        <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
          Built for Bobinage Study &amp; Workshop Precision
        </span>
        <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
          Everything Needed to Analyze &amp; Document Stator Windings
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[#475569]">
          Designed with the crisp CAD drafting clarity of Stator Designer so learners
          and technicians can focus on clean winding geometry.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {FEATURES.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              className="rounded-lg border border-[#CBD5E1] bg-white p-5 hover:border-[#0CA3FF] transition-colors"
            >
              <div className="h-10 w-10 rounded-md bg-[#E0F2FE] border border-[#0CA3FF]/30 flex items-center justify-center mb-4">
                <Icon className="h-5 w-5 text-[#0284C7]" strokeWidth={1.75} />
              </div>
              <h3 className="text-base font-bold text-[#0F172A]">{item.title}</h3>
              <p className="mt-1.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
                {item.description}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
