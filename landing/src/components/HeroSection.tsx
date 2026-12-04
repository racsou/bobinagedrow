import { Download, Github, Globe, ShieldCheck } from 'lucide-react';
import { GITHUB_REPO_URL, resolveStudioUrl } from '../constants.ts';
import { InteractiveStatorPreview } from './InteractiveStatorPreview.tsx';

export function HeroSection() {
  const studioUrl = resolveStudioUrl();

  return (
    <section id="top" className="bg-[#081426] text-white border-b border-[#1E293B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-md border border-[#0CA3FF]/35 bg-[#0CA3FF]/10 px-3 py-1 text-xs font-semibold text-[#7DD3FC]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0CA3FF]" />
            <span>Open Source (MIT) • 100% Local • Zero External Servers</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Study Motor <span className="text-[#0CA3FF]">Bobinage Wiring</span> on Web,
            Desktop &amp; Android
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed">
            <strong>Stator Designer</strong> is an open-source 2D engineering drawing and
            rewinding study tool built for electric motor and water-pump technicians,
            workshop apprentices, and students. Plan parametric stator laminations, trace
            slot-to-slot winding connections, and print verified 1:1 A4 diagrams—all
            running locally with no external servers.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={studioUrl}
              className="inline-flex items-center gap-2 rounded-md bg-[#0CA3FF] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0284C7] transition-colors"
            >
              <Globe className="h-4 w-4" />
              <span>Launch Web Studio</span>
            </a>

            <a
              href="#platforms"
              className="inline-flex items-center gap-2 rounded-md border border-slate-600 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              <Download className="h-4 w-4 text-[#0CA3FF]" />
              <span>Download Desktop &amp; Android</span>
            </a>

            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition-colors"
            >
              <Github className="h-4 w-4" />
              <span>racsou/bobinagedrow</span>
            </a>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-5 border-t border-[#1E293B] text-xs">
            <div>
              <div className="font-mono-tech font-bold text-lg text-[#0CA3FF]">
                1:1 mm
              </div>
              <div className="text-slate-400">Exact SVG &amp; A4 Scale</div>
            </div>
            <div>
              <div className="font-mono-tech font-bold text-lg text-white">
                3 Platforms
              </div>
              <div className="text-slate-400">Web, Linux/Win, Android</div>
            </div>
            <div>
              <div className="font-mono-tech font-bold text-lg text-emerald-400">
                Offline
              </div>
              <div className="text-slate-400">Zero External Servers</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <InteractiveStatorPreview />
        </div>
      </div>
    </section>
  );
}
