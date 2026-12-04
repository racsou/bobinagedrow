import { useState } from 'react';
import { Github, Globe, Menu, X, Zap } from 'lucide-react';
import { GITHUB_REPO_URL, resolveStudioUrl } from '../constants.ts';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const studioUrl = resolveStudioUrl();

  return (
    <header className="sticky top-0 z-40 bg-[#081426] text-white border-b border-[#1E293B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-2.5 shrink-0">
          <div className="h-9 w-9 rounded-md bg-[#0CA3FF]/15 border border-[#0CA3FF]/40 flex items-center justify-center">
            <Zap className="h-5 w-5 text-[#0CA3FF]" strokeWidth={2.2} />
          </div>
          <span className="text-lg font-bold tracking-tight">
            Stator <span className="text-[#0CA3FF]">Designer</span>
          </span>
        </a>

        <nav
          className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300"
          aria-label="Primary Navigation"
        >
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

        <div className="hidden md:flex items-center gap-2">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors"
          >
            <Github className="h-4 w-4" />
            <span>GitHub Repo</span>
          </a>
          <a
            href={studioUrl}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0CA3FF] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0284C7] transition-colors"
          >
            <Globe className="h-4 w-4" />
            <span>Open Web App</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="md:hidden rounded-md p-2 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          aria-label="Toggle Menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#1E293B] bg-[#081426] px-4 py-4 space-y-2.5 text-sm">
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
              href={studioUrl}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0CA3FF] px-4 py-2.5 text-xs font-semibold text-white"
            >
              <Globe className="h-4 w-4" />
              <span>Open Web App</span>
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-200"
            >
              <Github className="h-4 w-4" />
              <span>GitHub Repository</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
