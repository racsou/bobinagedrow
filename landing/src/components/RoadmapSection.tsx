import { CheckCircle2, Database, Layers } from 'lucide-react';

export function RoadmapSection() {
  return (
    <section
      id="roadmap"
      className="py-14 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full"
    >
      <div className="rounded-xl bg-[#081426] text-white p-6 sm:p-10 border border-[#1E293B] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-md bg-[#0CA3FF]/15 border border-[#0CA3FF]/35 px-3 py-1 text-xs font-bold text-[#7DD3FC]">
            <Database className="h-3.5 w-3.5 text-[#0CA3FF]" />
            <span>Upcoming Next Update</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold">
            Local Offline Database for Stators &amp; Water-Pump Motors
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            The next release will include a built-in, locally-bundled database of
            different electric motor stators and water-pump (<em>pompe à eau</em>)
            bobinage wiring specifications—slot counts, dimensions, coil pitches, and
            reference schemes—running <strong>100% locally with zero external servers</strong>.
          </p>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-3 rounded-lg bg-white/5 border border-white/10 p-5 text-xs text-slate-200">
          <div className="flex items-center gap-2 font-bold text-white text-sm">
            <Layers className="h-4 w-4 text-[#0CA3FF]" />
            <span>Planned Local Preset Categories</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#0CA3FF] shrink-0" />
            <span>Single-phase water-pump stators (12 / 24 slots)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#0CA3FF] shrink-0" />
            <span>Three-phase induction stators (24 / 36 / 48 slots)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#0CA3FF] shrink-0" />
            <span>100% offline local catalog — no external servers</span>
          </div>
        </div>
      </div>
    </section>
  );
}
