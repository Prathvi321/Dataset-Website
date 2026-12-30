import { ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto w-full max-w-[1680px] px-5 py-8 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-lg space-y-2">
            <div className="flex items-center gap-2.5">
              <img
                src="/mategraph-logo.svg"
                alt="MateGraph Logo"
                className="h-7 w-7 shrink-0"
              />
              <span className="text-sm font-semibold text-[#0F172A]">
                {SITE_CONFIG.brandName}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              {SITE_CONFIG.tagline}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 md:items-end">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Repositories &amp; Access
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={SITE_CONFIG.huggingfaceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:border-slate-300 hover:bg-slate-100"
              >
                <img src="/hf-logo.svg" alt="" className="h-4 w-4" />
                <span>Hugging Face Dataset</span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </a>
              <a
                href={SITE_CONFIG.datasetGithubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:border-slate-300 hover:bg-slate-100"
              >
                <img src="/github-logo.svg" alt="" className="h-3.5 w-3.5" />
                <span>Dataset GitHub Repository</span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </a>
              <a
                href={SITE_CONFIG.toolsHuggingfaceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:border-slate-300 hover:bg-slate-100"
              >
                <img src="/hf-logo.svg" alt="" className="h-4 w-4" />
                <span>Tools HF Dataset</span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </a>
              <a
                href={SITE_CONFIG.toolsDatasetGithubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:border-slate-300 hover:bg-slate-100"
              >
                <img src="/github-logo.svg" alt="" className="h-3.5 w-3.5" />
                <span>Tools GitHub</span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5 text-xs text-slate-500">
          <span>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.brandName}.
          </span>
        </div>
      </div>
    </footer>
  );
}
