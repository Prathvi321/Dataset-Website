import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ExternalLink, Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

function HuggingFaceIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.477 2 12c0 1.82.487 3.526 1.338 4.996-.244.748-.375 1.547-.375 2.378 0 1.45.887 2.626 2.187 2.626.647 0 1.24-.274 1.678-.725A9.95 9.95 0 0 0 12 22a9.95 9.95 0 0 0 5.172-.725c.438.451 1.031.725 1.678.725 1.3 0 2.187-1.176 2.187-2.626 0-.831-.131-1.63-.375-2.378A9.956 9.956 0 0 0 22 12c0-5.523-4.477-10-10-10Zm-3.25 7.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Zm6.5 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Zm-6.56 5.25a.75.75 0 0 1 .99.37c.42.9 1.31 1.38 2.32 1.38s1.9-.48 2.32-1.38a.75.75 0 1 1 1.36.64C15.02 17.16 13.62 18 12 18s-3.02-.84-3.68-2.24a.75.75 0 0 1 .37-1.01Z" />
    </svg>
  );
}

function GitHubIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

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
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-amber-500 transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 hover:shadow-xs"
          >
            <HuggingFaceIcon className="h-4.5 w-4.5" />
          </a>
          <a
            href={SITE_CONFIG.datasetGithubUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Dataset GitHub Repository"
            aria-label="Dataset GitHub Repository"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F172A] text-white transition-all hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-xs"
          >
            <GitHubIcon className="h-4 w-4" />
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
