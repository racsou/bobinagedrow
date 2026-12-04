import { ArrowRight, CheckCircle2, Info, Monitor } from 'lucide-react';
import { resolveStudioUrl } from '../constants.ts';

const CAPABILITIES = [
  'Select & connect slots',
  'Custom colors',
  'Manage winding groups',
  'Export SVG / PNG',
  'Print on A4 paper',
] as const;

export function ShowcaseAndAboutSection() {
  const studioUrl = resolveStudioUrl();

  return (
    <section
      id="about"
      className="py-4 sm:py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Powerful 2D Stator Designer with REAL App Screenshot */}
        <div className="lg:col-span-8 rounded-2xl border border-[#DCE6F2] bg-white shadow-sm overflow-hidden flex flex-col">
          <div className="bg-[#0D2548] text-white px-5 py-3 flex items-center gap-2.5">
            <Monitor className="h-4.5 w-4.5 text-[#38BDF8]" />
            <h2 className="text-sm sm:text-base font-bold tracking-tight">
              Powerful 2D Stator Designer
            </h2>
          </div>

          <div className="p-4 sm:p-5 flex-1 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-8">
              <div className="rounded-xl border border-[#CBD5E1] bg-[#081426] p-1.5 shadow-md overflow-hidden">
                <img
                  src="./images/app-screenshot.png"
                  alt="Real screenshot of Stator Designer showing 24-slot stator with colored bobinage wire connections and inspector panel"
                  className="w-full h-auto rounded-lg block border border-slate-700/60"
                />
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col justify-between gap-5">
              <ul className="space-y-3 text-xs sm:text-sm font-semibold text-[#1E293B]">
                {CAPABILITIES.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4.5 w-4.5 text-[#16A34A] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <a
                href={studioUrl}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#146EF5] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[#0E58CC] transition-colors"
              >
                <span>Try the App</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Right: About Stator Designer + Water Pump Image */}
        <div className="lg:col-span-4 rounded-2xl border border-[#CFE0F5] bg-[#E9F1FC] p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="h-6 w-6 rounded-full bg-[#146EF5] text-white inline-flex items-center justify-center shrink-0">
                <Info className="h-3.5 w-3.5" />
              </span>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0D2548]">
                About Stator Designer
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-[#1E293B] leading-relaxed">
              <strong>Stator Designer</strong> is an open-source educational and
              engineering tool designed for electric motor and water-pump bobinage.
            </p>
            <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
              It helps technicians and learners understand winding configurations, study
              real examples, and design stators locally with zero external servers.
            </p>
          </div>

          <div className="relative flex flex-col items-center pt-1">
            <img
              src="./images/water-pump.jpg"
              alt="Blue electric centrifugal water pump motor"
              className="w-full max-w-[240px] h-auto rounded-xl object-contain mix-blend-multiply"
            />
            <p className="mt-2 font-script-motto text-sm font-bold text-[#0D2548] text-center">
              For technicians...
              <br />
              students... and professionals.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
