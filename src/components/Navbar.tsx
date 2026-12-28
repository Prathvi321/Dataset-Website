import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Box, ExternalLink, Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

export function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = location.pathname === '/';
  const isDataset = location.pathname.startsWith('/dataset');

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#0F172A] transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-xs">
            <Box className="h-5 w-5" />
          </span>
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
        <nav className="hidden items-center gap-1.5 md:flex">
          <Link
            to="/"
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              isHome
                ? 'bg-slate-100 text-[#0F172A]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-[#0F172A]'
            }`}
          >
            Overview
          </Link>
          <Link
            to="/dataset"
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              isDataset
                ? 'bg-[#2563EB]/10 text-[#2563EB]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-[#0F172A]'
            }`}
          >
            Dataset Explorer
          </Link>

          <div className="mx-2 h-4 w-px bg-slate-200" />

          <a
            href={SITE_CONFIG.huggingfaceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            Hugging Face
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </a>
          <a
            href={SITE_CONFIG.datasetGithubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800"
          >
            Dataset GitHub
            <ExternalLink className="h-3.5 w-3.5 text-slate-300" />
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
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1.5">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                isHome ? 'bg-slate-100 text-[#0F172A]' : 'text-slate-600'
              }`}
            >
              Overview
            </Link>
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
