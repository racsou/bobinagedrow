import {
  ArrowRight,
  Github,
  Handshake,
  Heart,
  Mail,
  MessageCircle,
  Users,
} from 'lucide-react';
import {
  GITHUB_RELEASES_URL,
  GITHUB_REPO_URL,
  WHATSAPP_NUMBER,
  WHATSAPP_URL,
} from '../constants.ts';
import { BrandMark } from './BrandMark.tsx';

export function ContactFooter() {
  return (
    <>
      {/* Get in Touch Card matching reference design */}
      <section
        id="contact"
        className="pt-4 pb-10 sm:pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full"
      >
        <div className="relative overflow-hidden rounded-2xl border border-[#DCE6F2] bg-white p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left WhatsApp CTA */}
          <div className="lg:col-span-5 space-y-3 relative z-10">
            <div className="flex items-center gap-2.5">
              <Mail className="h-5 w-5 text-[#0D2548]" />
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D2548]">
                Get in Touch
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              Have a question, suggestion, or feature request? Feel free to message
              developer <strong className="text-[#0D2548]">Rachid Ali</strong> directly
              on WhatsApp (<span className="font-mono-tech font-bold">{WHATSAPP_NUMBER}</span>).
            </p>
            <div className="pt-1">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#22C55E] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[#16A34A] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Contact Us on WhatsApp ({WHATSAPP_NUMBER})</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Middle 3 Community Pillars */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 relative z-10 lg:border-s lg:border-[#E2E8F0] lg:ps-6">
            <TrustItem
              icon={<Heart className="h-5 w-5 text-[#0D2548] fill-[#0D2548]" />}
              label="Built with passion for the community"
            />
            <TrustItem
              icon={<Users className="h-5 w-5 text-[#0D2548]" />}
              label="Supporting Algerian technicians"
            />
            <TrustItem
              icon={<Handshake className="h-5 w-5 text-[#0D2548]" />}
              label="Together for smarter learning"
            />
          </div>

          {/* Faint Technical Stator Wireframe Watermark on Right */}
          <svg
            viewBox="0 0 120 120"
            className="hidden xl:block pointer-events-none absolute -end-6 top-1/2 -translate-y-1/2 h-44 w-44 text-[#CBD5E1]/55"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            aria-hidden="true"
          >
            <circle cx="60" cy="60" r="50" />
            <circle cx="60" cy="60" r="30" />
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i * 22.5 * Math.PI) / 180;
              return (
                <line
                  key={i}
                  x1={60 + 30 * Math.cos(a)}
                  y1={60 + 30 * Math.sin(a)}
                  x2={60 + 47 * Math.cos(a)}
                  y2={60 + 47 * Math.sin(a)}
                />
              );
            })}
          </svg>
        </div>
      </section>

      {/* Dark Navy Footer matching reference design */}
      <footer className="mt-auto bg-[#081833] text-white border-t border-[#162C52]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-3">
              <BrandMark darkBg />
            </div>

            <div className="lg:col-span-2 space-y-2 text-xs">
              <h3 className="font-bold text-white uppercase tracking-wider text-[11px]">
                Quick Links
              </h3>
              <ul className="space-y-1.5 text-slate-300">
                <li>
                  <a href="#top" className="hover:text-white transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#roadmap" className="hover:text-white transition-colors">
                    Roadmap
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-white transition-colors">
                    About
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-2 text-xs">
              <h3 className="font-bold text-white uppercase tracking-wider text-[11px]">
                Resources &amp; Downloads
              </h3>
              <ul className="space-y-1.5 text-slate-300">
                <li>
                  <a
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    GitHub Repository
                  </a>
                </li>
                <li>
                  <a
                    href={GITHUB_RELEASES_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Web, Desktop &amp; Android Releases
                  </a>
                </li>
                <li>
                  <a href="#roadmap" className="hover:text-white transition-colors">
                    Stator &amp; Pump Database (Coming Soon)
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-2.5 text-xs">
              <h3 className="font-bold text-white uppercase tracking-wider text-[11px]">
                Follow &amp; Contact
              </h3>
              <div className="flex items-center gap-2.5">
                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub Repository"
                  className="h-8 w-8 rounded-full bg-white text-[#081833] inline-flex items-center justify-center hover:bg-[#38BDF8] hover:text-white transition-colors"
                >
                  <Github className="h-4 w-4" />
                </a>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp Rachid Ali 0667068842"
                  className="h-8 w-8 rounded-full bg-[#22C55E] text-white inline-flex items-center justify-center hover:bg-[#16A34A] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              </div>
              <p className="text-[11px] text-slate-300 font-mono-tech">
                Rachid Ali • {WHATSAPP_NUMBER}
              </p>
            </div>

            <div className="lg:col-span-2 lg:text-right lg:border-s lg:border-slate-700/70 lg:ps-5">
              <p className="font-script-motto text-base font-bold text-slate-200 leading-snug">
                Build Knowledge.
                <br />
                Wind Better.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
            <div>© 2026 Stator Designer • Open Source (MIT License) • 100% Local</div>
            <div className="flex items-center gap-2">
              <span>Made with ❤️ in Algeria</span>
              <span>•</span>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="text-slate-300 hover:text-white"
              >
                WhatsApp: {WHATSAPP_NUMBER}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

function TrustItem({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center text-center gap-2 px-2">
      <div className="h-10 w-10 rounded-full bg-[#EAF2FE] flex items-center justify-center">
        {icon}
      </div>
      <span className="text-xs font-semibold text-[#334155] leading-snug">
        {label}
      </span>
    </div>
  );
}
