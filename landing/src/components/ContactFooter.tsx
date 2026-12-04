import { Github, MessageCircle, Zap } from 'lucide-react';
import {
  GITHUB_REPO_URL,
  WHATSAPP_NUMBER,
  WHATSAPP_URL,
} from '../constants.ts';

export function ContactFooter() {
  return (
    <footer
      id="contact"
      className="mt-auto bg-[#081426] text-white border-t border-[#1E293B]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-xl border border-[#334155] bg-[#0D1E38] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0CA3FF]">
              Developer Support &amp; Feature Requests
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              Questions or Feature Ideas? Contact Rachid Ali
            </h2>
            <p className="text-sm text-slate-300">
              Reach out directly on WhatsApp at{' '}
              <strong className="font-mono-tech text-white">
                {WHATSAPP_NUMBER}
              </strong>{' '}
              for any questions about bobinage wiring study presets, stator support, or
              new features—or open an issue on the GitHub repository.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-[#25D366] px-5 py-2.5 text-sm font-bold text-[#052E16] hover:bg-[#22C55E] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp: {WHATSAPP_NUMBER}</span>
            </a>

            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-slate-600 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              <Github className="h-4 w-4" />
              <span>GitHub Repo</span>
            </a>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#1E293B] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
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
              Developer: Rachid Ali ({WHATSAPP_NUMBER})
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
