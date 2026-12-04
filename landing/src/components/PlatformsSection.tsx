import {
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { GITHUB_RELEASES_URL, resolveStudioUrl } from '../constants.ts';

export function PlatformsSection() {
  const studioUrl = resolveStudioUrl();

  return (
    <section id="platforms" className="py-14 sm:py-18 bg-white border-y border-[#CBD5E1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
              Multi-Platform Releases
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              Run Anywhere — Web, Desktop PC, or Android Phone
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#475569]">
              Every platform shares the exact same pure TypeScript stator engine and runs
              100% locally on your own hardware.
            </p>
          </div>

          <a
            href={GITHUB_RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 self-start md:self-auto rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
          >
            <Download className="h-4 w-4 text-[#0CA3FF]" />
            <span>All GitHub Releases</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#64748B]" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Web */}
          <article className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-11 w-11 rounded-md bg-[#081426] text-[#0CA3FF] flex items-center justify-center">
                  <Globe className="h-5 w-5" />
                </div>
                <span className="rounded bg-[#E2E8F0] px-2.5 py-0.5 text-[11px] font-bold text-[#334155]">
                  Browser
                </span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Web Application</h3>
                <p className="mt-1 text-sm text-[#475569]">
                  Instant browser workspace with offline IndexedDB storage, SVG/PNG
                  exports, and A4 print preview.
                </p>
              </div>
              <ul className="space-y-2 text-xs text-[#334155]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Works in Chrome, Firefox, Edge &amp; Safari</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Downloadable static `.zip` web bundle</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-2">
              <a
                href={studioUrl}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0CA3FF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
              >
                <span>Open Web Studio</span>
              </a>
              <a
                href={GITHUB_RELEASES_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9]"
              >
                <Download className="h-3.5 w-3.5 text-[#0CA3FF]" />
                <span>Download Web Bundle (.zip)</span>
              </a>
            </div>
          </article>

          {/* Desktop */}
          <article className="rounded-lg border-2 border-[#0CA3FF] bg-white p-6 flex flex-col justify-between gap-6 shadow-sm">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-11 w-11 rounded-md bg-[#081426] text-[#0CA3FF] flex items-center justify-center">
                  <Monitor className="h-5 w-5" />
                </div>
                <span className="rounded bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-bold text-[#0284C7]">
                  Linux &amp; Windows
                </span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Desktop App (Electron)
                </h3>
                <p className="mt-1 text-sm text-[#475569]">
                  Dedicated offline desktop app with native Save dialogs, direct A4 PDF
                  export, and optional loopback sync bridge.
                </p>
              </div>
              <ul className="space-y-2 text-xs text-[#334155]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Linux: `.AppImage` &amp; `.deb` packages</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Windows: `.exe` installer &amp; portable `.zip`</span>
                </li>
              </ul>
            </div>

            <a
              href={GITHUB_RELEASES_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#081426] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0F2342] transition-colors"
            >
              <Download className="h-4 w-4 text-[#0CA3FF]" />
              <span>Download Linux / Windows</span>
            </a>
          </article>

          {/* Android */}
          <article className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-11 w-11 rounded-md bg-[#081426] text-[#0CA3FF] flex items-center justify-center">
                  <Smartphone className="h-5 w-5" />
                </div>
                <span className="rounded bg-[#E2E8F0] px-2.5 py-0.5 text-[11px] font-bold text-[#334155]">
                  Mobile
                </span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Android App (.apk)</h3>
                <p className="mt-1 text-sm text-[#475569]">
                  Carry bobinage diagrams to the workshop bench with touch drawers,
                  pinch-to-zoom, and native Android Print &amp; Share.
                </p>
              </div>
              <ul className="space-y-2 text-xs text-[#334155]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Auto-opens wire color &amp; group drawer on wire tap</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Native Android A4 PrintManager &amp; Share export</span>
                </li>
              </ul>
            </div>

            <a
              href={GITHUB_RELEASES_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0CA3FF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Download Android APK</span>
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
