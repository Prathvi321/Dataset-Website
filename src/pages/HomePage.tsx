import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Atom,
  Bot,
  Box,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Factory,
  Layers,
  Minus,
  Sparkles,
} from 'lucide-react';
import { Hero3DShowcase } from '../components/Hero3DShowcase';
import { MACHINES_OVERVIEW, SITE_CONFIG } from '../config/site';
import { useManifest } from '../hooks/useManifest';
import { formatBytes } from '../utils/format';

const ENGINEERING_TRIAD = [
  {
    title: 'B-Rep & Mesh Geometry',
    icon: Box,
    description:
      'Watertight STEP B-Rep solids paired with PBR-ready GLB assemblies, part-level meshes, technical orthographics, and multi-view RGB/depth/segmentation masks.',
  },
  {
    title: 'Kinematics & Physics',
    icon: Atom,
    description:
      'Articulated joint constraints, DOF specifications, animated GLB kinematic cycles, and MP4 motion validations across screw, gear, indexing, and crank linkages.',
  },
  {
    title: 'Material Science & DFM',
    icon: Layers,
    description:
      'Per-part alloy & elastomer properties (Young’s modulus, yield strength, density, hardness), BOM tables, and manufacturing tolerances.',
  },
];

const COMPARISON_ROWS = [
  {
    feature: 'Articulated Multi-Part Assemblies',
    ours: true,
    abc: false,
    shapenet: false,
    fusion360: 'Partial',
  },
  {
    feature: 'Kinematic & Physics Motion (GLB / MP4)',
    ours: true,
    abc: false,
    shapenet: false,
    fusion360: false,
  },
  {
    feature: 'Material Science & Engineering BOM',
    ours: true,
    abc: false,
    shapenet: false,
    fusion360: false,
  },
  {
    feature: 'Programmatic CAD Scripts + STEP + GLB',
    ours: true,
    abc: 'STEP only',
    shapenet: 'Mesh only',
    fusion360: 'B-Rep + JSON',
  },
  {
    feature: 'Depth, Mask, NPZ Tensors & Research Reports',
    ours: true,
    abc: false,
    shapenet: false,
    fusion360: false,
  },
];

const TARGET_INDUSTRIES = [
  {
    title: 'Text-to-CAD & Parametric Synthesis',
    icon: Cpu,
    description:
      'Train and evaluate LLMs and multimodal transformers that generate executable CAD scripts, B-Rep constraints, and valid multi-part assemblies.',
  },
  {
    title: 'Robotics & Embodied AI',
    icon: Bot,
    description:
      'Articulated mechanisms with known joint axes, clearances, and mass properties for sim-to-real manipulation, tool use, and assembly planning.',
  },
  {
    title: '3D GenAI & World Models',
    icon: Sparkles,
    description:
      'High-precision PBR geometry, multi-view RGB/depth/segmentation renders, and temporal motion sequences for physically grounded 3D generation.',
  },
  {
    title: 'Manufacturing & DFM AI',
    icon: Factory,
    description:
      'Material-aware part libraries, BOM hierarchies, and tolerance-annotated engineering drawings for automated manufacturability and cost analysis.',
  },
];

function renderComparisonCell(val: boolean | string) {
  if (val === true) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Included
      </span>
    );
  }
  if (val === false) {
    return (
      <span className="inline-flex items-center gap-1 text-slate-400">
        <Minus className="h-3.5 w-3.5" />
      </span>
    );
  }
  return (
    <span className="font-mono text-xs text-slate-600">{val}</span>
  );
}

export function HomePage() {
  const { manifest } = useManifest();

  const totalFiles = manifest?.summary.total_files;
  const totalSize = manifest?.summary.total_size_bytes;

  return (
    <div className="bg-[#F8FAFC]">
      {/* TOP: Hero + Engineering Triad + 3D Showcase */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            {/* Left Column: Description & Engineering Triad MVP */}
            <div className="space-y-7 lg:col-span-5">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/70 px-3 py-1 font-mono text-xs font-medium text-[#2563EB]">
                  <span>Stage-5 Relational CAD Benchmark</span>
                  {totalFiles ? (
                    <>
                      <span className="text-blue-300">&bull;</span>
                      <span>{totalFiles.toLocaleString()} files</span>
                    </>
                  ) : null}
                  {totalSize ? (
                    <>
                      <span className="text-blue-300">&bull;</span>
                      <span>{formatBytes(totalSize)}</span>
                    </>
                  ) : null}
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
                  {SITE_CONFIG.brandName}
                </h1>

                <p className="text-base leading-relaxed text-slate-600">
                  A production-grade, multi-modal engineering dataset bridging{' '}
                  <strong className="font-semibold text-[#0F172A]">
                    B-Rep geometry
                  </strong>
                  ,{' '}
                  <strong className="font-semibold text-[#0F172A]">
                    kinematic physics
                  </strong>
                  , and{' '}
                  <strong className="font-semibold text-[#0F172A]">
                    material science
                  </strong>{' '}
                  across four complete industrial mechanisms.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to="/dataset"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md active:scale-[0.98]"
                  >
                    Explore Dataset Files
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={SITE_CONFIG.huggingfaceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 hover:shadow-xs active:scale-[0.98]"
                  >
                    Hugging Face
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  </a>
                </div>
              </div>

              {/* Engineering Triad MVP Cards */}
              <div className="space-y-3 pt-2">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Engineering Triad MVP
                </h2>
                <div className="space-y-2.5">
                  {ENGINEERING_TRIAD.map((pillar) => {
                    const Icon = pillar.icon;
                    return (
                      <div
                        key={pillar.title}
                        className="group flex gap-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white hover:shadow-sm"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#2563EB] transition-colors duration-200 group-hover:border-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="space-y-0.5">
                          <h3 className="text-sm font-semibold text-[#0F172A]">
                            {pillar.title}
                          </h3>
                          <p className="text-xs leading-relaxed text-slate-600">
                            {pillar.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Three.js 3D Showcase */}
            <div className="lg:col-span-7">
              <Hero3DShowcase manifestMachines={manifest?.machines} />
            </div>
          </div>
        </div>
      </section>

      {/* MIDDLE: Comparison Table, Target AI Industries, 4 Included Machines */}
      <section className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        {/* Why Better Than Existing Datasets */}
        <div className="space-y-5">
          <div className="max-w-2xl space-y-1.5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Benchmark Comparison
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              Why Better Than Existing CAD Datasets
            </h2>
            <p className="text-sm text-slate-600">
              Existing repositories isolate static single-part meshes or B-Reps
              without physical context. This dataset unifies every engineering
              modality per assembly.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Capability</th>
                    <th className="px-5 py-3.5 text-[#2563EB]">
                      MechIntel CAD (Ours)
                    </th>
                    <th className="px-5 py-3.5">ABC Dataset</th>
                    <th className="px-5 py-3.5">ShapeNet / Thingi10K</th>
                    <th className="px-5 py-3.5">Fusion 360 Gallery</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-medium text-[#0F172A]">
                        {row.feature}
                      </td>
                      <td className="bg-blue-50/25 px-5 py-3.5">
                        {renderComparisonCell(row.ours)}
                      </td>
                      <td className="px-5 py-3.5">
                        {renderComparisonCell(row.abc)}
                      </td>
                      <td className="px-5 py-3.5">
                        {renderComparisonCell(row.shapenet)}
                      </td>
                      <td className="px-5 py-3.5">
                        {renderComparisonCell(row.fusion360)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Target AI Industries */}
        <div className="space-y-5">
          <div className="max-w-2xl space-y-1.5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Downstream Applications
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              Target AI Industries
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TARGET_INDUSTRIES.map((industry) => {
              const Icon = industry.icon;
              return (
                <div
                  key={industry.title}
                  className="group flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2563EB]/10 text-[#2563EB] transition-colors duration-200 group-hover:bg-[#2563EB] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[#0F172A]">
                    {industry.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {industry.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4 Included Machines */}
        <div className="space-y-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Stage-5 Assemblies
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                4 Included Mechanical Systems
              </h2>
            </div>
            <Link
              to="/dataset"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline"
            >
              Browse full file tree
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {MACHINES_OVERVIEW.map((machine) => {
              const manifestMatch = manifest?.machines.find(
                (m) => m.code.toUpperCase() === machine.code.toUpperCase()
              );
              return (
                <Link
                  key={machine.code}
                  to={`/dataset?machine=${encodeURIComponent(machine.code)}`}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#2563EB]/60 hover:shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-[#2563EB]/10 px-2.5 py-1 font-mono text-xs font-semibold text-[#2563EB]">
                        {machine.code}
                      </span>
                      <span className="font-mono text-xs text-slate-500">
                        {manifestMatch?.part_count
                          ? `${manifestMatch.part_count} parts`
                          : machine.category}
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold text-[#0F172A] group-hover:text-[#2563EB]">
                      {machine.name}
                    </h3>

                    <p className="text-sm leading-relaxed text-slate-600">
                      {manifestMatch?.description || machine.summary}
                    </p>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs">
                    <div className="flex items-start justify-between gap-4">
                      <span className="font-medium text-slate-500">
                        Kinematics
                      </span>
                      <span className="text-right text-slate-700">
                        {machine.kinematics}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <span className="font-medium text-slate-500">
                        Materials
                      </span>
                      <span className="text-right font-mono text-[11px] text-slate-700">
                        {machine.materials}
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-1 pt-1 font-medium text-[#2563EB]">
                      Inspect {machine.code} in Explorer
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* BELOW: Access & Repositories Section */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
            <div className="grid items-center gap-6 lg:grid-cols-12">
              <div className="space-y-2 lg:col-span-7">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  Access &amp; Repositories
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                  Clone or Stream from Official Repositories
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  This web application is a{' '}
                  <strong className="font-semibold text-[#0F172A]">
                    view-only inspection portal
                  </strong>
                  . All dataset downloads, bulk archives, and Git LFS cloning
                  happen directly through Hugging Face or the Dataset GitHub
                  repository—never on this website.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
                <a
                  href={SITE_CONFIG.huggingfaceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-700"
                >
                  Hugging Face Dataset
                  <ExternalLink className="h-4 w-4" />
                </a>
                <a
                  href={SITE_CONFIG.datasetGithubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50"
                >
                  GitHub Dataset Repo
                  <ExternalLink className="h-4 w-4 text-slate-500" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
