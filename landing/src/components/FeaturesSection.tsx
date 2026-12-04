import { BookOpen, Database, Palette, PencilRuler, Printer } from 'lucide-react';

const KEY_FEATURES = [
  {
    icon: PencilRuler,
    title: 'Interactive Stator Designer',
    description: 'Draw and configure stators with ease.',
  },
  {
    icon: Palette,
    title: 'Colored Wiring',
    description: 'Connect slots and visualize windings.',
  },
  {
    icon: Printer,
    title: 'A4 Print Support',
    description: 'Print your designs for study and practice.',
  },
  {
    icon: BookOpen,
    title: 'Winding Knowledge',
    description: 'Learn from real examples and guides.',
  },
  {
    icon: Database,
    title: 'Future Database',
    description: 'Access local stator and pump data offline.',
  },
] as const;

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="py-10 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full"
    >
      {/* Centered Heading with Flanking Lines matching mockup */}
      <div className="flex items-center justify-center gap-4 mb-7">
        <span className="h-px flex-1 max-w-[160px] bg-[#CBD5E1]" />
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D2548] tracking-tight">
          Key Features
        </h2>
        <span className="h-px flex-1 max-w-[160px] bg-[#CBD5E1]" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {KEY_FEATURES.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              className="rounded-xl border border-[#DCE6F2] bg-white p-5 text-center shadow-2xs hover:border-[#146EF5] hover:shadow-sm transition-all flex flex-col items-center"
            >
              <div className="h-11 w-11 rounded-xl bg-[#EAF2FE] border border-[#CFE0F5] flex items-center justify-center mb-3.5">
                <Icon className="h-5 w-5 text-[#146EF5]" strokeWidth={1.85} />
              </div>
              <h3 className="text-sm font-extrabold text-[#0D2548] leading-snug">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs text-[#475569] leading-relaxed">
                {item.description}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
