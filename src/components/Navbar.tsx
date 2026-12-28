import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ExternalLink, Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

export function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDataset = location.pathname.startsWith('/dataset');

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1680px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          className="flex items-center gap-3 text-[#0F172A] transition-opacity hover:opacity-85"
        >
          <img
            id="navbar-brand-logo"
            src="/mategraph-logo.svg"
            alt="MateGraph Logo"
            className="h-9 w-9 shrink-0"
          />
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-[#0F172A] sm:text-base">
              {SITE_CONFIG.brandName}
            </span>
            <span className="hidden font-mono text-[11px] text-slate-500 sm:block">
              Stage-5 Multi-Modal CAD &amp; Physics Benchmark
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-2.5 md:flex">
          <Link
            to="/dataset"
            className={`inline-flex h-9 items-center rounded-lg border px-3.5 text-sm font-medium transition-all ${
              isDataset
                ? 'border-[#2563EB]/30 bg-[#2563EB]/10 text-[#2563EB]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0F172A]'
            }`}
          >
            Dataset Explorer
          </Link>

          <div className="mx-0.5 h-5 w-px bg-slate-200" />

          <a
            href={SITE_CONFIG.huggingfaceUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Hugging Face Dataset"
            aria-label="Hugging Face Dataset"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 hover:shadow-xs"
          >
            <img src="/hf-logo.svg" alt="Hugging Face" className="h-5 w-5" />
          </a>
          <a
            href={SITE_CONFIG.datasetGithubUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Dataset GitHub Repository"
            aria-label="Dataset GitHub Repository"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 hover:shadow-xs"
          >
            <img src="/github-logo.svg" alt="GitHub" className="h-4.5 w-4.5" />
          </a>
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-5 py-3 md:hidden">
          <div className="flex flex-col gap-1.5">
            <Link
              to="/dataset"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                isDataset ? 'bg-[#2563EB]/10 text-[#2563EB]' : 'text-slate-600'
              }`}
            >
              Dataset Explorer
            </Link>
            <a
              href={SITE_CONFIG.huggingfaceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Hugging Face Dataset
              <ExternalLink className="h-4 w-4 text-slate-400" />
            </a>
            <a
              href={SITE_CONFIG.datasetGithubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Dataset GitHub
              <ExternalLink className="h-4 w-4 text-slate-400" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
