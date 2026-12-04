import { ArrowRight, BookOpen, Globe, Monitor, Play, Smartphone, Terminal } from 'lucide-react';
import { resolveStudioUrl } from '../constants.ts';

export function HeroSection() {
  const studioUrl = resolveStudioUrl();

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-br from-[#F7FAFF] via-[#EDF4FD] to-[#E2EEFC] border-b border-[#DCE6F2]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <div className="relative rounded-2xl bg-white/85 border border-[#DCE6F2] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 space-y-5 relative z-10">
            <div className="flex items-start gap-3.5">
              <span
                className="mt-1.5 h-11 w-1.5 rounded-full bg-[#146EF5] shrink-0"
                aria-hidden="true"
              />
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-[#0D2548] leading-none">
                  Stator Designer
                </h1>
                <p className="mt-2.5 text-lg sm:text-xl font-bold text-[#1E293B] leading-snug">
                  Your Complete Bobinage Learning and Design Tool
                </p>
              </div>
            </div>

            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl">
              Design stator layouts, plan winding connections, and learn motor
              bobinage with an easy and powerful open-source tool—running{' '}
              <strong className="text-[#0D2548]">100% locally with no external servers</strong>.
            </p>

            {/* Platform Pills matching mockup */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <PlatformChip icon={<Globe className="h-3.5 w-3.5 text-[#146EF5]" />} label="Web" />
              <PlatformChip
                icon={<Smartphone className="h-3.5 w-3.5 text-[#16A34A]" />}
                label="Android"
              />
              <PlatformChip
                icon={<Terminal className="h-3.5 w-3.5 text-[#0F172A]" />}
                label="Linux"
              />
              <PlatformChip
                icon={<Monitor className="h-3.5 w-3.5 text-[#0284C7]" />}
                label="Windows"
              />
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={studioUrl}
                className="inline-flex items-center gap-2 rounded-full bg-[#146EF5] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#146EF5]/25 hover:bg-[#0E58CC] transition-colors"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Start Now</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-full border border-[#CBD5E1] bg-white px-6 py-3 text-sm font-semibold text-[#0D2548] hover:bg-[#F8FAFC] transition-colors"
              >
                <BookOpen className="h-4 w-4 text-[#146EF5]" />
                <span>Learn More</span>
              </a>
            </div>
          </div>

          {/* Right Generated Copper Stator & Pump Visual */}
          <div className="lg:col-span-6 relative h-64 sm:h-80 lg:h-full min-h-[290px]">
            <img
              src="./images/hero-stator-pump.jpg"
              alt="Copper-wound electric motor stator core on technical blueprint drafting paper with blue water pump motor"
              className="h-full w-full object-cover object-center"
            />
            <div
              className="hidden lg:block pointer-events-none absolute inset-y-0 start-0 w-24 bg-gradient-to-r from-white/95 to-transparent"
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute bottom-3 end-4 text-right rounded-lg bg-white/80 backdrop-blur-xs px-3 py-1.5 border border-[#DCE6F2]/80 shadow-xs">
              <p className="font-script-motto text-sm sm:text-lg font-bold text-[#0D2548] leading-tight">
                Study. Design.
                <br />
                Wind Better.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PlatformChip({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <a
      href="#platforms"
      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6F2] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#0F172A] hover:border-[#146EF5] hover:bg-[#EAF2FE] transition-colors"
    >
      {icon}
      <span>{label}</span>
    </a>
  );
}
