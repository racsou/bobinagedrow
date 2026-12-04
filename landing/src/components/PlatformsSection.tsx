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
    <section
      id="platforms"
      className="py-8 sm:py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full"
    >
      <div className="rounded-2xl border border-[#DCE6F2] bg-white p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#146EF5]">
              100% Local • Web, Desktop &amp; Android
            </span>
            <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-[#0D2548]">
              Download &amp; Run on Any Device
            </h2>
          </div>

          <a
            href={GITHUB_RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#0D2548] hover:bg-[#EAF2FE] hover:border-[#146EF5] transition-colors"
          >
            <Download className="h-3.5 w-3.5 text-[#146EF5]" />
            <span>GitHub Releases (v1.0.0)</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#64748B]" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <article className="rounded-xl border border-[#DCE6F2] bg-[#F8FAFC] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="h-9 w-9 rounded-lg bg-[#0D2548] text-[#38BDF8] inline-flex items-center justify-center">
                  <Globe className="h-4.5 w-4.5" />
                </span>
                <span className="rounded-full bg-[#EAF2FE] px-2.5 py-0.5 text-[11px] font-bold text-[#146EF5]">
                  Browser
                </span>
              </div>
              <h3 className="text-base font-extrabold text-[#0D2548]">Web App</h3>
              <ul className="space-y-1.5 text-xs text-[#475569]">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A] shrink-0" />
                  <span>Offline IndexedDB storage</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A] shrink-0" />
                  <span>Static .zip web bundle</span>
                </li>
              </ul>
            </div>

            <a
              href={studioUrl}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#146EF5] px-4 py-2 text-xs font-bold text-white hover:bg-[#0E58CC] transition-colors"
            >
              <span>Open Web Studio</span>
            </a>
          </article>

          <article className="rounded-xl border-2 border-[#146EF5]/50 bg-white p-5 flex flex-col justify-between gap-4 shadow-xs">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="h-9 w-9 rounded-lg bg-[#0D2548] text-[#38BDF8] inline-flex items-center justify-center">
                  <Monitor className="h-4.5 w-4.5" />
                </span>
                <span className="rounded-full bg-[#EAF2FE] px-2.5 py-0.5 text-[11px] font-bold text-[#146EF5]">
                  Linux &amp; Windows
                </span>
              </div>
              <h3 className="text-base font-extrabold text-[#0D2548]">
                Desktop App (Electron)
              </h3>
              <ul className="space-y-1.5 text-xs text-[#475569]">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A] shrink-0" />
                  <span>Linux .AppImage &amp; .deb</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A] shrink-0" />
                  <span>Windows .exe / portable .zip</span>
                </li>
              </ul>
            </div>

            <a
              href={GITHUB_RELEASES_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0D2548] px-4 py-2 text-xs font-bold text-white hover:bg-[#143566] transition-colors"
            >
              <Download className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Download Desktop</span>
            </a>
          </article>

          <article className="rounded-xl border border-[#DCE6F2] bg-[#F8FAFC] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="h-9 w-9 rounded-lg bg-[#0D2548] text-[#38BDF8] inline-flex items-center justify-center">
                  <Smartphone className="h-4.5 w-4.5" />
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  Android APK
                </span>
              </div>
              <h3 className="text-base font-extrabold text-[#0D2548]">Android App</h3>
              <ul className="space-y-1.5 text-xs text-[#475569]">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A] shrink-0" />
                  <span>Pinch-to-zoom &amp; wire color drawer</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A] shrink-0" />
                  <span>Native A4 Print &amp; File Share</span>
                </li>
              </ul>
            </div>

            <a
              href={GITHUB_RELEASES_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#146EF5] px-4 py-2 text-xs font-bold text-white hover:bg-[#0E58CC] transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download APK</span>
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
