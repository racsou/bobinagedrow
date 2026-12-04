import { useState } from 'react';
import {
  BookOpen,
  Github,
  Home,
  Info,
  Layers,
  Mail,
  Map,
  Menu,
  Rocket,
  X,
} from 'lucide-react';
import { GITHUB_REPO_URL, resolveStudioUrl } from '../constants.ts';
import { BrandMark } from './BrandMark.tsx';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const studioUrl = resolveStudioUrl();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DCE6F2] shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <a href="#top" aria-label="Stator Designer Home">
          <BrandMark />
        </a>

        <nav
          className="hidden lg:flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
          aria-label="Primary Navigation"
        >
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#146EF5] px-3.5 py-2 text-white shadow-xs"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </a>
          <a
            href="#features"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-[#EEF3FA] hover:text-[#0D2548] transition-colors"
          >
            <Layers className="h-3.5 w-3.5 text-[#146EF5]" />
            <span>Features</span>
          </a>
          <a
            href="#roadmap"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-[#EEF3FA] hover:text-[#0D2548] transition-colors"
          >
            <Map className="h-3.5 w-3.5 text-[#146EF5]" />
            <span>Roadmap</span>
          </a>
          <a
            href="#about"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-[#EEF3FA] hover:text-[#0D2548] transition-colors"
          >
            <Info className="h-3.5 w-3.5 text-[#146EF5]" />
            <span>About</span>
          </a>
          <a
            href="#platforms"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-[#EEF3FA] hover:text-[#0D2548] transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#146EF5]" />
            <span>Downloads</span>
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-[#EEF3FA] hover:text-[#0D2548] transition-colors"
          >
            <Mail className="h-3.5 w-3.5 text-[#146EF5]" />
            <span>Contact</span>
          </a>
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#EEF3FA] transition-colors"
          >
            <Github className="h-4 w-4" />
            <span>GitHub</span>
          </a>
          <a
            href={studioUrl}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#146EF5] px-4 py-2 text-xs font-bold text-white hover:bg-[#0E58CC] transition-colors shadow-sm"
          >
            <Rocket className="h-3.5 w-3.5" />
            <span>Launch App</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="lg:hidden rounded-lg border border-[#DCE6F2] p-2 text-[#0D2548] hover:bg-[#EEF3FA] cursor-pointer"
          aria-label="Toggle Menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#DCE6F2] bg-white px-4 py-4 space-y-2 text-sm font-medium text-[#334155]">
          <a
            href="#top"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-lg bg-[#EAF2FE] px-3 py-2 font-bold text-[#146EF5]"
          >
            Home
          </a>
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-lg px-3 py-2 hover:bg-[#EEF3FA]"
          >
            Features
          </a>
          <a
            href="#about"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-lg px-3 py-2 hover:bg-[#EEF3FA]"
          >
            About
          </a>
          <a
            href="#platforms"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-lg px-3 py-2 hover:bg-[#EEF3FA]"
          >
            Web, Desktop &amp; Android Downloads
          </a>
          <a
            href="#roadmap"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-lg px-3 py-2 hover:bg-[#EEF3FA]"
          >
            Roadmap
          </a>
          <a
            href="#contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-lg px-3 py-2 hover:bg-[#EEF3FA]"
          >
            Contact Rachid Ali
          </a>
          <div className="pt-2 grid grid-cols-2 gap-2">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-xs font-semibold text-[#0F172A]"
            >
              <Github className="h-4 w-4" />
              <span>GitHub</span>
            </a>
            <a
              href={studioUrl}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#146EF5] px-3 py-2.5 text-xs font-bold text-white"
            >
              <Rocket className="h-3.5 w-3.5" />
              <span>Launch App</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
