import { BookOpen, Check, Database, HardDrive, Map } from 'lucide-react';

const ROADMAP_PHASES = [
  {
    phase: 'Phase 1',
    title: 'Core Designer',
    status: '(Completed)',
    state: 'done',
    icon: Check,
  },
  {
    phase: 'Phase 2',
    title: 'Wiring & Colors',
    status: '(Completed)',
    state: 'done',
    icon: Check,
  },
  {
    phase: 'Phase 3',
    title: 'Stator & Pump Database',
    status: '(Next Update • Local)',
    state: 'current',
    icon: Database,
  },
  {
    phase: 'Phase 4',
    title: 'Advanced Learning & Guides',
    status: '(Planned)',
    state: 'upcoming',
    icon: BookOpen,
  },
  {
    phase: 'Phase 5',
    title: 'Offline Tools & Local Backup',
    status: '(No External Servers)',
    state: 'upcoming',
    icon: HardDrive,
  },
] as const;

export function RoadmapSection() {
  return (
    <section
      id="roadmap"
      className="py-6 sm:py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full"
    >
      <div className="rounded-2xl border border-[#DCE6F2] bg-white p-6 sm:p-8 shadow-sm">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 text-[#0D2548]">
            <Map className="h-5 w-5 text-[#146EF5]" />
            <h2 className="text-xl sm:text-2xl font-extrabold">Our Roadmap</h2>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm text-[#475569]">
            We&apos;re working to make Stator Designer even more powerful—100% locally with
            zero external servers. Here&apos;s what&apos;s coming next:
          </p>
        </div>

        <div className="relative">
          {/* Desktop Horizontal Connector */}
          <div
            className="hidden md:block absolute top-5 left-[10%] right-[10%] h-0.5 bg-[#DCE6F2]"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6 relative z-10">
            {ROADMAP_PHASES.map((step) => {
              const Icon = step.icon;
              const circleClasses =
                step.state === 'done'
                  ? 'bg-[#22C55E] text-white border-[#16A34A]'
                  : step.state === 'current'
                    ? 'bg-[#146EF5] text-white border-[#0E58CC] ring-4 ring-[#146EF5]/20'
                    : 'bg-[#E2E8F0] text-[#475569] border-[#CBD5E1]';

              const statusColor =
                step.state === 'done'
                  ? 'text-[#16A34A]'
                  : step.state === 'current'
                    ? 'text-[#146EF5] font-bold'
                    : 'text-[#64748B]';

              return (
                <div
                  key={step.phase}
                  className="flex flex-col items-center text-center"
                >
                  <div
                    className={`h-10 w-10 rounded-full border flex items-center justify-center shadow-xs ${circleClasses}`}
                  >
                    <Icon className="h-4.5 w-4.5" strokeWidth={2.2} />
                  </div>
                  <div className="mt-3 text-xs font-bold text-[#475569]">
                    {step.phase}
                  </div>
                  <div className="text-sm font-extrabold text-[#0D2548] mt-0.5 leading-snug">
                    {step.title}
                  </div>
                  <div className={`text-[11px] mt-0.5 ${statusColor}`}>
                    {step.status}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
