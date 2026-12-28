import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { MACHINES_OVERVIEW, resolveAssetUrl } from '../config/site';
import type { ManifestMachine } from '../types/manifest';
import { GlbViewer } from './GlbViewer';

interface Hero3DShowcaseProps {
  manifestMachines?: ManifestMachine[];
}

export function Hero3DShowcase({ manifestMachines }: Hero3DShowcaseProps) {
  const [selectedCode, setSelectedCode] = useState<string>('EGP20');

  const activeMachine = useMemo(() => {
    return (
      MACHINES_OVERVIEW.find((m) => m.code === selectedCode) ??
      MACHINES_OVERVIEW[0]
    );
  }, [selectedCode]);

  const { primaryUrl, fallbackUrl } = useMemo(() => {
    const manifestMatch = manifestMachines?.find(
      (m) => m.code.toUpperCase() === activeMachine.code.toUpperCase()
    );
    const animPath =
      manifestMatch?.animated_glb_paths?.[0] ?? activeMachine.animatedGlbPath;
    const staticPath =
      manifestMatch?.glb_paths?.[0] ?? activeMachine.defaultGlbPath;

    return {
      primaryUrl: resolveAssetUrl(animPath),
      fallbackUrl: resolveAssetUrl(staticPath),
    };
  }, [activeMachine, manifestMachines]);

  return (
    <div className="flex flex-col gap-3">
      {/* Machine Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {MACHINES_OVERVIEW.map((machine) => {
            const active = machine.code === activeMachine.code;
            const hasAnim = machine.code !== 'BV100';
            return (
              <button
                key={machine.code}
                type="button"
                onClick={() => setSelectedCode(machine.code)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-all duration-200 active:scale-[0.97] ${
                  active
                    ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-slate-50 hover:shadow-xs'
                }`}
              >
                {hasAnim && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? 'bg-emerald-300' : 'bg-emerald-500'
                    }`}
                    title="Animated mechanism"
                  />
                )}
                {machine.code}
              </button>
            );
          })}
        </div>

        <Link
          to={`/dataset?machine=${encodeURIComponent(activeMachine.code)}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
        >
          Inspect {activeMachine.code} files
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 3D Canvas */}
      <GlbViewer
        url={primaryUrl}
        fallbackUrl={fallbackUrl}
        title={`${activeMachine.code} — ${activeMachine.name}`}
        heightClass="h-[380px] sm:h-[430px]"
        compact
      />

      {/* Machine Caption */}
      <div className="flex flex-col justify-between gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-600 sm:flex-row sm:items-center">
        <div>
          <span className="font-semibold text-[#0F172A]">
            {activeMachine.category}:
          </span>{' '}
          {activeMachine.kinematics}
        </div>
        <span className="shrink-0 font-mono text-[11px] text-slate-500">
          {activeMachine.materials.split(',')[0]}
        </span>
      </div>
    </div>
  );
}
