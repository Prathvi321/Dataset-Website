import { Link } from 'react-router-dom';
import { Box, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto w-full max-w-[1680px] px-5 py-10 sm:px-8 lg:px-12">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#2563EB] text-white">
                <Box className="h-4 w-4" />
              </span>
              <span className="text-sm font-semibold text-[#0F172A]">
                {SITE_CONFIG.brandName}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              {SITE_CONFIG.tagline}
            </p>
            <p className="rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-[11px] text-slate-600">
              View-only inspection portal. Dataset downloads and Git LFS cloning
              are hosted exclusively on Hugging Face and GitHub.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/" className="hover:text-[#2563EB]">
                  Dataset Overview
                </Link>
              </li>
              <li>
                <Link to="/dataset" className="hover:text-[#2563EB]">
                  Interactive File Explorer
                </Link>
              </li>
              <li>
                <Link to="/dataset?machine=BV100" className="hover:text-[#2563EB]">
                  BV100 Bench Vise
                </Link>
              </li>
              <li>
                <Link to="/dataset?machine=EGP20" className="hover:text-[#2563EB]">
                  EGP20 External Gear Pump
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Repositories &amp; Access
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <a
                  href={SITE_CONFIG.huggingfaceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#2563EB]"
                >
                  Hugging Face Dataset
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.datasetGithubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#2563EB]"
                >
                  Dataset GitHub Repository
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.websiteGithubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#2563EB]"
                >
                  Website Source Repository
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <span>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.brandName}.
          </span>
          <span className="font-mono text-[11px]">
            Stage-5 Relational Layout &bull; Zero-Download Web Inspector
          </span>
        </div>
      </div>
    </footer>
  );
}
