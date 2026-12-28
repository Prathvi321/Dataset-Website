import { Database } from 'lucide-react';
import type { NpzArraySummary, NpzFileSummary } from '../types/manifest';

interface NpzSummaryViewerProps {
  filePath: string;
  fileName: string;
  npzSummaries: Record<string, NpzArraySummary[] | NpzFileSummary>;
}

function formatStat(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  if (Math.abs(val) >= 10000 || (Math.abs(val) > 0 && Math.abs(val) < 0.001)) {
    return val.toExponential(3);
  }
  return Number.isInteger(val) ? String(val) : val.toFixed(4);
}

function formatSample(sample: unknown): string {
  if (sample === undefined || sample === null) return '—';
  try {
    const str = JSON.stringify(sample);
    return str.length > 90 ? `${str.slice(0, 87)}...` : str;
  } catch {
    return String(sample);
  }
}

export function NpzSummaryViewer({
  filePath,
  fileName,
  npzSummaries,
}: NpzSummaryViewerProps) {
  const cleanPath = filePath.replace(/^\/+/, '');
  const entry =
    npzSummaries[cleanPath] ??
    npzSummaries[filePath] ??
    Object.entries(npzSummaries).find(([k]) => k.endsWith(cleanPath))?.[1];

  const arrays: NpzArraySummary[] = (() => {
    if (!entry) return [];
    if (Array.isArray(entry)) return entry;
    if (Array.isArray(entry.arrays)) return entry.arrays;
    if (entry.arrays && typeof entry.arrays === 'object') {
      return Object.entries(entry.arrays).map(([key, meta]) => ({
        key,
        ...meta,
      }));
    }
    return [];
  })();

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-[#2563EB]" />
          <span className="font-mono text-xs font-semibold text-[#0F172A]">
            {fileName}
          </span>
          <span className="rounded-full bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-medium text-[#2563EB]">
            NumPy Archive Metadata
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          {arrays.length} {arrays.length === 1 ? 'array' : 'arrays'}
        </span>
      </div>

      <div className="border-b border-slate-100 bg-[#F8FAFC] px-4 py-2 text-xs text-slate-600">
        Pre-computed tensor shapes, dtypes, and statistical bounds from{' '}
        <span className="font-mono text-slate-700">dataset-manifest.json</span>{' '}
        for zero-download browser inspection.
      </div>

      {arrays.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500">
          No pre-computed array metadata found for{' '}
          <span className="font-mono text-slate-700">{cleanPath}</span>.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/70 font-mono text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Array Key</th>
                <th className="px-4 py-2.5 font-semibold">Shape</th>
                <th className="px-4 py-2.5 font-semibold">Dtype</th>
                <th className="px-4 py-2.5 font-semibold">Min</th>
                <th className="px-4 py-2.5 font-semibold">Max</th>
                <th className="px-4 py-2.5 font-semibold">Mean</th>
                <th className="px-4 py-2.5 font-semibold">Sample</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {arrays.map((arr) => (
                <tr key={arr.key} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-semibold text-[#0F172A]">
                    {arr.key}
                  </td>
                  <td className="px-4 py-2.5 text-[#2563EB]">
                    ({arr.shape.join(', ')})
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{arr.dtype}</td>
                  <td className="px-4 py-2.5 text-slate-700">
                    {formatStat(arr.min)}
                  </td>
                  <td className="px-4 py-2.5 text-slate-700">
                    {formatStat(arr.max)}
                  </td>
                  <td className="px-4 py-2.5 text-slate-700">
                    {formatStat(arr.mean)}
                  </td>
                  <td className="max-w-xs truncate px-4 py-2.5 text-slate-500">
                    {formatSample(arr.sample)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
