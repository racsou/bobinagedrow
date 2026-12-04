import { useState } from 'react';
import {
  Cable,
  CheckCircle2,
  Cpu,
  Database,
  Download,
  ExternalLink,
  Github,
  Globe,
  HardDrive,
  Layers,
  Menu,
  MessageCircle,
  Monitor,
  Printer,
  ShieldCheck,
  Smartphone,
  X,
  Zap,
} from 'lucide-react';
import { InteractiveStatorShowcase } from './InteractiveStatorShowcase.js';

const GITHUB_REPO_URL = 'https://github.com/racsou/bobinagedrow';
const GITHUB_RELEASES_URL = 'https://github.com/racsou/bobinagedrow/releases/latest';
const WHATSAPP_NUMBER_DISPLAY = '0667068842';
const WHATSAPP_URL =
  'https://wa.me/212667068842?text=Hello%20Rachid%20Ali%2C%20I%20have%20a%20question%20or%20feature%20request%20about%20Stator%20Designer.';

interface LandingPageProps {
  webAppHref?: string;
}

export function LandingPage({ webAppHref = './app/index.html' }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Sticky Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#081426]/95 backdrop-blur-md text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5 shrink-0">
            <div className="h-9 w-9 rounded-lg bg-[#0CA3FF]/15 border border-[#0CA3FF]/40 flex items-center justify-center">
              <Zap className="h-5 w-5 text-[#0CA3FF]" strokeWidth={2.2} />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Stator <span className="text-[#0CA3FF]">Designer</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#platforms" className="hover:text-white transition-colors">
              Web, Desktop &amp; Android
            </a>
            <a href="#roadmap" className="hover:text-white transition-colors">
              Next Update
            </a>
            <a href="#contact" className="hover:text-white transition-colors">
              Contact
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors"
            >
              <Github className="h-4 w-4" />
              <span>GitHub</span>
            </a>
            <a
              href={webAppHref}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0CA3FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0284C7] transition-colors shadow-sm"
            >
              <Globe className="h-4 w-4" />
              <span>Open Web App</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-800 bg-[#081426] px-4 py-4 space-y-3 text-sm">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-slate-200 hover:text-white"
            >
              Features
            </a>
            <a
              href="#platforms"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-slate-200 hover:text-white"
            >
              Web, Desktop &amp; Android
            </a>
            <a
              href="#roadmap"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-slate-200 hover:text-white"
            >
              Next Update
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-slate-200 hover:text-white"
            >
              Contact Rachid Ali
            </a>
            <div className="pt-2 flex flex-col gap-2">
              <a
                href={webAppHref}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0CA3FF] px-4 py-2.5 text-xs font-semibold text-white"
              >
                <Globe className="h-4 w-4" />
                <span>Open Web App</span>
              </a>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-200"
              >
                <Github className="h-4 w-4" />
                <span>GitHub Repository</span>
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="top" className="bg-[#081426] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#0CA3FF]/35 bg-[#0CA3FF]/10 px-3 py-1 text-xs font-semibold text-[#7DD3FC]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0CA3FF]" />
              <span>Open Source (MIT) • 100% Local • Zero External Servers</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Study Motor <span className="text-[#0CA3FF]">Bobinage Wiring</span> on Web, Desktop &amp; Android
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              <strong>Stator Designer</strong> is an open-source 2D engineering drawing and
              rewinding study tool built for electric motor and water-pump technicians,
              workshop apprentices, and students. Plan stator slot layouts, trace
              slot-to-slot winding connections, and print exact 1:1 A4 workshop diagrams—all
              running locally on your device.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={webAppHref}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0CA3FF] px-5 py-3 text-sm font-bold text-white hover:bg-[#0284C7] transition-colors shadow-lg shadow-[#0CA3FF]/20"
              >
                <Globe className="h-4 w-4" />
                <span>Launch Web Studio</span>
              </a>

              <a
                href="#platforms"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                <Download className="h-4 w-4 text-[#0CA3FF]" />
                <span>Download Desktop &amp; Android</span>
              </a>

              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition-colors"
              >
                <Github className="h-4 w-4" />
                <span>racsou/bobinagedrow</span>
              </a>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-800/90 text-xs">
              <div>
                <div className="font-mono-tech font-bold text-lg text-[#0CA3FF]">1:1 mm</div>
                <div className="text-slate-400">Exact SVG &amp; A4 Scale</div>
              </div>
              <div>
                <div className="font-mono-tech font-bold text-lg text-white">3 Platforms</div>
                <div className="text-slate-400">Web, Desktop, Android</div>
              </div>
              <div>
                <div className="font-mono-tech font-bold text-lg text-emerald-400">Offline</div>
                <div className="text-slate-400">Zero External Servers</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <InteractiveStatorShowcase />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-14 sm:py-18 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
            Built for Bobinage Study &amp; Workshop Precision
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Everything Needed to Analyze &amp; Document Stator Windings
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#475569]">
            Designed to replace messy hand sketches with clean, verifiable 2D diagrams
            while staying lightweight and completely offline.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <FeatureCard
            icon={<Cpu className="h-5 w-5 text-[#0CA3FF]" />}
            title="Parametric 2D Geometry"
            description="Configure Standard, Tapered, or Semi-Closed radial slots, slot counts, OD/ID, slot depth, and width with instant radial math validation."
          />
          <FeatureCard
            icon={<Cable className="h-5 w-5 text-[#0CA3FF]" />}
            title="Slot-to-Slot Bobinage Wiring"
            description="Connect slots visually with automatic multi-lane curved wire routing, phase color presets, thickness controls, and color-coded winding groups."
          />
          <FeatureCard
            icon={<Printer className="h-5 w-5 text-[#0CA3FF]" />}
            title="Custom A4 Print &amp; Exports"
            description="Print Portrait or Landscape A4 sheets (Full, Half, Third, 100% Actual Size 1:1 with 50 mm calibration bar) or export SVG, PNG, PDF, and JSON."
          />
          <FeatureCard
            icon={<HardDrive className="h-5 w-5 text-[#0CA3FF]" />}
            title="100% Local Persistence"
            description="Projects save locally in IndexedDB with full Undo/Redo history and portable JSON import/export—no cloud accounts or external servers."
          />
        </div>
      </section>

      {/* Platforms & Releases Section */}
      <section id="platforms" className="py-14 sm:py-18 bg-white border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                Multi-Platform Releases
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                Run Anywhere — Browser, Desktop PC, or Android Phone
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#475569]">
                Every platform shares the exact same pure TypeScript geometry engine and
                runs completely locally on your hardware.
              </p>
            </div>

            <a
              href={GITHUB_RELEASES_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 self-start md:self-auto rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
            >
              <Download className="h-4 w-4 text-[#0CA3FF]" />
              <span>All GitHub Releases</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#64748B]" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Web App Card */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-11 w-11 rounded-xl bg-[#081426] text-[#0CA3FF] flex items-center justify-center">
                  <Globe className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A]">Web Application</h3>
                  <p className="mt-1 text-sm text-[#475569]">
                    Instant browser workspace with offline IndexedDB storage, SVG/PNG
                    exports, and A4 browser print preview.
                  </p>
                </div>
                <ul className="space-y-2 text-xs text-[#334155]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Works in Chrome, Firefox, Edge, Safari</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Static bundle downloadable for offline hosting</span>
                  </li>
                </ul>
              </div>
              <div className="pt-6 flex flex-col gap-2">
                <a
                  href={webAppHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0CA3FF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
                >
                  <span>Open Web Studio Now</span>
                </a>
                <a
                  href={GITHUB_RELEASES_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9]"
                >
                  <Download className="h-3.5 w-3.5 text-[#0CA3FF]" />
                  <span>Download Web Bundle (.zip)</span>
                </a>
              </div>
            </div>

            {/* Desktop App Card */}
            <div className="rounded-2xl border-2 border-[#0CA3FF]/40 bg-white p-6 flex flex-col justify-between shadow-sm">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-11 w-11 rounded-xl bg-[#081426] text-[#0CA3FF] flex items-center justify-center">
                    <Monitor className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-bold text-[#0284C7]">
                    Linux &amp; Windows
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A]">Desktop App (Electron)</h3>
                  <p className="mt-1 text-sm text-[#475569]">
                    Dedicated offline desktop application with native Save dialogs,
                    direct A4 PDF export, and optional local MCP sync bridge.
                  </p>
                </div>
                <ul className="space-y-2 text-xs text-[#334155]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Linux: .AppImage &amp; .deb packages</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Windows: .exe installer &amp; portable .zip</span>
                  </li>
                </ul>
              </div>
              <div className="pt-6 flex flex-col gap-2">
                <a
                  href={GITHUB_RELEASES_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#081426] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0F2342] transition-colors"
                >
                  <Download className="h-4 w-4 text-[#0CA3FF]" />
                  <span>Download Linux / Windows</span>
                </a>
              </div>
            </div>

            {/* Android App Card */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-11 w-11 rounded-xl bg-[#081426] text-[#0CA3FF] flex items-center justify-center">
                  <Smartphone className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A]">Android App (.apk)</h3>
                  <p className="mt-1 text-sm text-[#475569]">
                    Carry your bobinage diagrams to the workshop bench with touch
                    navigation, two-finger pinch-to-zoom, and Android Print / Share.
                  </p>
                </div>
                <ul className="space-y-2 text-xs text-[#334155]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Responsive drawers &amp; pinch-to-zoom canvas</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Native Android A4 PrintManager &amp; Share export</span>
                  </li>
                </ul>
              </div>
              <div className="pt-6 flex flex-col gap-2">
                <a
                  href={GITHUB_RELEASES_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0CA3FF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Android APK</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Next Update Roadmap */}
      <section id="roadmap" className="py-14 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="rounded-2xl bg-[#081426] text-white p-6 sm:p-10 border border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#0CA3FF]/15 border border-[#0CA3FF]/35 px-3 py-1 text-xs font-bold text-[#7DD3FC]">
              <Database className="h-3.5 w-3.5 text-[#0CA3FF]" />
              <span>Upcoming Next Update</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Local Offline Database for Stators &amp; Water-Pump Motors
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              The next release will include a built-in, locally-bundled database of
              different electric motor stators and water-pump (<em>pompe à eau</em>)
              bobinage wiring configurations—slot counts, dimensions, coil pitches, and
              reference diagrams—running <strong>100% locally with zero external servers</strong>.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3 rounded-xl bg-white/5 border border-white/10 p-5 text-xs text-slate-200">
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

      {/* Open Source & WhatsApp Developer Contact Footer */}
      <footer id="contact" className="mt-auto bg-[#081426] text-white border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="rounded-2xl border border-slate-700/80 bg-[#0D1E38] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0CA3FF]">
                Developer Support &amp; Feature Requests
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold">
                Questions or Feature Ideas? Contact Rachid Ali
              </h2>
              <p className="text-sm text-slate-300">
                Reach out directly on WhatsApp at{' '}
                <strong className="font-mono-tech text-white">{WHATSAPP_NUMBER_DISPLAY}</strong>{' '}
                for questions about bobinage wiring study presets, stator support, or new
                features—or open an issue on the open-source GitHub repository.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-[#052E16] hover:bg-[#22C55E] transition-colors shadow-lg"
              >
                <MessageCircle className="h-5 w-5" />
                <span>WhatsApp: {WHATSAPP_NUMBER_DISPLAY}</span>
              </a>

              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-white/5 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                <Github className="h-4 w-4" />
                <span>GitHub Repo</span>
              </a>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-[#0CA3FF]" />
              <span>
                <strong className="text-slate-200">Stator Designer</strong> — Open-Source
                Bobinage Wiring Study Tool (MIT License)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                github.com/racsou/bobinagedrow
              </a>
              <span>•</span>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                Developer: Rachid Ali ({WHATSAPP_NUMBER_DISPLAY})
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs hover:border-[#0CA3FF]/50 transition-colors">
      <div className="h-10 w-10 rounded-xl bg-[#E0F2FE] flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-base font-bold text-[#0F172A]">{title}</h3>
      <p className="mt-1.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
        {description}
      </p>
    </div>
  );
}
