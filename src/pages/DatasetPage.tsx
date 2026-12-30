import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  FileQuestion,
  FolderTree,
} from 'lucide-react';
import { CodeViewer } from '../components/CodeViewer';
import { FileTree } from '../components/FileTree';
import { GlbViewer } from '../components/GlbViewer';
import { MediaViewer } from '../components/MediaViewer';
import { NpzSummaryViewer } from '../components/NpzSummaryViewer';
import { resolveAssetUrl } from '../config/site';
import { useManifest } from '../hooks/useManifest';
import type { FileTreeNode } from '../types/manifest';
import {
  formatBytes,
  getExtension,
  getInspectorKind,
  matchesMachineFilter,
} from '../utils/format';

function flattenFiles(nodes: FileTreeNode[]): FileTreeNode[] {
  const out: FileTreeNode[] = [];
  for (const node of nodes) {
    if (node.type === 'file') {
      out.push(node);
    } else if (node.children) {
      out.push(...flattenFiles(node.children));
    }
  }
  return out;
}

export function DatasetPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { manifest, loading, error } = useManifest();

  const initialMachine = searchParams.get('machine') || 'ALL';
  const initialFile = searchParams.get('file');

  const [machineFilter, setMachineFilter] = useState<string>(initialMachine);
  const [extFilter, setExtFilter] = useState<string>('ALL');
  const [selectedFile, setSelectedFile] = useState<FileTreeNode | null>(null);

  // Keep machine filter synced with URL ?machine=
  useEffect(() => {
    const paramMachine = searchParams.get('machine') || 'ALL';
    setMachineFilter(paramMachine);
  }, [searchParams]);

  // Dynamic page title for SEO & browser tabs
  useEffect(() => {
    const label =
      machineFilter && machineFilter !== 'ALL' ? `${machineFilter} · ` : '';
    document.title = `${label}Dataset Explorer | Mechanical Intelligence CAD Dataset`;
  }, [machineFilter]);

  const allFiles = useMemo(
    () => (manifest ? flattenFiles(manifest.file_tree) : []),
    [manifest]
  );

  const availableExtensions = useMemo(() => {
    const set = new Set<string>();
    for (const f of allFiles) {
      const ext = f.ext || getExtension(f.name);
      if (ext) set.add(ext);
    }
    return Array.from(set).sort();
  }, [allFiles]);

  // Select initial file from ?file= or pick a sensible default for the active machine
  useEffect(() => {
    if (!manifest || allFiles.length === 0) return;

    if (initialFile) {
      const match = allFiles.find(
        (f) => f.path === initialFile || f.path.endsWith(initialFile)
      );
      if (match) {
        setSelectedFile(match);
        return;
      }
    }

    // If current selectedFile already matches machineFilter, keep it
    if (selectedFile && matchesMachineFilter(selectedFile.path, machineFilter)) {
      return;
    }

    // Otherwise pick an animated .glb, static .glb, or README.md matching the filter
    const candidates = allFiles.filter((f) =>
      matchesMachineFilter(f.path, machineFilter)
    );
    const preferred =
      candidates.find((f) => f.name.toLowerCase().includes('animated') && f.name.endsWith('.glb')) ??
      candidates.find((f) => f.name.endsWith('.glb')) ??
      candidates.find((f) => f.name.toLowerCase() === 'readme.md') ??
      candidates[0] ??
      null;

    if (preferred) {
      setSelectedFile(preferred);
    }
  }, [manifest, allFiles, initialFile, machineFilter, selectedFile]);

  const handleMachineFilterChange = (code: string) => {
    setMachineFilter(code);
    const next = new URLSearchParams(searchParams);
    if (code === 'ALL') {
      next.delete('machine');
    } else {
      next.set('machine', code);
    }
    setSearchParams(next, { replace: true });
  };

  const handleSelectFile = (node: FileTreeNode) => {
    setSelectedFile(node);
    const next = new URLSearchParams(searchParams);
    next.set('file', node.path);
    setSearchParams(next, { replace: true });
  };

  const renderInspector = () => {
    if (!selectedFile) {
      return (
        <div className="flex h-[520px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <FolderTree className="mb-3 h-8 w-8 text-slate-400" />
          <h2 className="text-base font-semibold text-[#0F172A]">
            Select a file to inspect
          </h2>
          <p className="mt-1 max-w-md text-xs text-slate-500">
            Choose any 3D GLB assembly, CAD STEP source, Python/C++ script,
            render image, MP4 animation, PDF report, or NumPy archive from the
            Stage-5 file tree.
          </p>
        </div>
      );
    }

    const kind = getInspectorKind(selectedFile.ext || selectedFile.name);
    const assetUrl = resolveAssetUrl(selectedFile.path);

    switch (kind) {
      case 'glb':
        return (
          <GlbViewer
            key={selectedFile.path}
            url={assetUrl}
            title={selectedFile.name}
            heightClass="h-[540px]"
          />
        );
      case 'code':
        return (
          <CodeViewer
            key={selectedFile.path}
            url={assetUrl}
            fileName={selectedFile.name}
            fileSize={selectedFile.size}
          />
        );
      case 'image':
      case 'video':
      case 'pdf':
        return (
          <MediaViewer
            key={selectedFile.path}
            url={assetUrl}
            fileName={selectedFile.name}
            kind={kind}
          />
        );
      case 'npz':
        return (
          <NpzSummaryViewer
            key={selectedFile.path}
            filePath={selectedFile.path}
            fileName={selectedFile.name}
            npzSummaries={manifest?.npz_summaries ?? {}}
          />
        );
      default:
        return (
          <div className="flex h-[420px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center">
            <FileQuestion className="mb-3 h-8 w-8 text-slate-400" />
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Preview not supported for {selectedFile.ext || 'this file'}
            </h3>
            <p className="mt-1 max-w-md font-mono text-xs text-slate-500">
              {selectedFile.path} ({formatBytes(selectedFile.size)})
            </p>
          </div>
        );
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1680px] px-5 py-6 sm:px-8 lg:px-12">
      {/* Page Header */}
      <div className="mb-5 flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
            Dataset Explorer
          </h1>
          <p className="text-xs text-slate-600 sm:text-sm">
            Stage-5 relational layout &bull; Multi-format browser inspector
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {manifest && (
            <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-600">
              {manifest.summary.total_files.toLocaleString()} files &bull;{' '}
              {formatBytes(manifest.summary.total_size_bytes)}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-1.5 font-mono text-xs font-medium text-[#2563EB]">
            <Eye className="h-3.5 w-3.5" />
            View-Only Inspector
          </span>
        </div>
      </div>

      {loading ? (
        <div className="flex h-96 flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white">
          <img
            src="/gear-spinner.svg"
            alt="Loading dataset manifest"
            className="h-10 w-10 select-none"
          />
          <span className="font-mono text-xs text-slate-500">
            Loading /dataset-manifest.json...
          </span>
        </div>
      ) : error ? (
        <div className="flex h-80 flex-col items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50/50 p-6 text-center">
          <AlertCircle className="h-7 w-7 text-amber-600" />
          <h2 className="text-sm font-semibold text-[#0F172A]">
            Dataset Manifest Unavailable
          </h2>
          <p className="max-w-lg font-mono text-xs text-slate-600">{error}</p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left: File Tree */}
          <aside className="h-[520px] lg:col-span-4 lg:h-[680px]">
            <FileTree
              nodes={manifest?.file_tree ?? []}
              selectedPath={selectedFile?.path ?? null}
              onSelectFile={handleSelectFile}
              machineFilter={machineFilter}
              onMachineFilterChange={handleMachineFilterChange}
              extFilter={extFilter}
              onExtFilterChange={setExtFilter}
              availableExtensions={availableExtensions}
            />
          </aside>

          {/* Right: Multi-Format Inspector */}
          <section className="min-w-0 space-y-3 lg:col-span-8">
            {selectedFile && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs">
                <div className="min-w-0 truncate font-mono text-xs text-slate-700">
                  {selectedFile.path}
                </div>
                <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-slate-500">
                  <span className="rounded bg-slate-100 px-2 py-0.5 uppercase text-slate-700">
                    {(selectedFile.ext || getExtension(selectedFile.name)).replace('.', '') || 'file'}
                  </span>
                  <span>{formatBytes(selectedFile.size)}</span>
                </div>
              </div>
            )}

            {renderInspector()}
          </section>
        </div>
      )}
    </div>
  );
}
