import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ExternalLink,
  Eye,
  FileQuestion,
  FolderTree,
  Loader2,
  Wrench,
} from 'lucide-react';
import { CodeViewer } from '../components/CodeViewer';
import { FileTree } from '../components/FileTree';
import { GlbViewer } from '../components/GlbViewer';
import { MediaViewer } from '../components/MediaViewer';
import { NpzSummaryViewer } from '../components/NpzSummaryViewer';
import { SITE_CONFIG, resolveToolsAssetUrl } from '../config/site';
import { useManifest } from '../hooks/useManifest';
import type { FileTreeNode } from '../types/manifest';
import { formatBytes, getExtension, getInspectorKind } from '../utils/format';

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

export function ToolsDatasetPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { manifest, loading, error } = useManifest('/tools-manifest.json');

  const initialFile = searchParams.get('file');
  const [extFilter, setExtFilter] = useState<string>('ALL');
  const [selectedFile, setSelectedFile] = useState<FileTreeNode | null>(null);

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

    if (selectedFile) return;

    const preferred =
      allFiles.find(
        (f) => f.path === 'machines/machine_036_combination_pliers/assembly_full.glb'
      ) ??
      allFiles.find((f) => f.name.endsWith('.glb')) ??
      allFiles.find((f) => f.name.toLowerCase() === 'readme.md') ??
      allFiles[0] ??
      null;

    if (preferred) {
      setSelectedFile(preferred);
    }
  }, [manifest, allFiles, initialFile, selectedFile]);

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
            Select a tool or fastener file to inspect
          </h2>
          <p className="mt-1 max-w-md text-xs text-slate-500">
            Browse 102 CAD hand tool and fastener assemblies, B-Rep STEP files,
            GLB models, renders, and engineering metadata.
          </p>
        </div>
      );
    }

    const kind = getInspectorKind(selectedFile.ext || selectedFile.name);
    const assetUrl = resolveToolsAssetUrl(selectedFile.path);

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
      <div className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <Wrench className="h-3.5 w-3.5" />
            HT02 Hand Tools &amp; Fasteners Collection
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
            Tools &amp; Fasteners CAD Explorer
          </h1>
          <p className="text-xs text-slate-600 sm:text-sm">
            102 CAD tool &amp; fastener assemblies &bull; Stage-5 relational layout &bull; View-only browser inspector
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {manifest && (
            <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-600">
              {manifest.summary.machines} assemblies &bull;{' '}
              {manifest.summary.total_files.toLocaleString()} files &bull;{' '}
              {formatBytes(manifest.summary.total_size_bytes)}
            </span>
          )}
          <a
            href={SITE_CONFIG.toolsHuggingfaceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] transition-colors hover:bg-slate-50"
          >
            <img src="/hf-logo.svg" alt="" className="h-3.5 w-3.5" />
            Hugging Face
            <ExternalLink className="h-3 w-3 text-slate-400" />
          </a>
          <a
            href={SITE_CONFIG.toolsDatasetGithubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] transition-colors hover:bg-slate-50"
          >
            <img src="/github-logo.svg" alt="" className="h-3.5 w-3.5" />
            Tools GitHub
            <ExternalLink className="h-3 w-3 text-slate-400" />
          </a>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-1.5 font-mono text-xs font-medium text-[#2563EB]">
            <Eye className="h-3.5 w-3.5" />
            View-Only
          </span>
        </div>
      </div>

      {loading ? (
        <div className="flex h-96 flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white">
          <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
          <span className="font-mono text-xs text-slate-500">
            Loading /tools-manifest.json...
          </span>
        </div>
      ) : error ? (
        <div className="flex h-80 flex-col items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50/50 p-6 text-center">
          <AlertCircle className="h-7 w-7 text-amber-600" />
          <h2 className="text-sm font-semibold text-[#0F172A]">
            Tools Manifest Unavailable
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
              machineFilter="ALL"
              onMachineFilterChange={() => {}}
              extFilter={extFilter}
              onExtFilterChange={setExtFilter}
              availableExtensions={availableExtensions}
              hideMachineFilters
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
