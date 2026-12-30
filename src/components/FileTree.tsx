import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  FileCode2,
  Box,
  Image as ImageIcon,
  Film,
  FileText,
  Database,
  File,
  Search,
  X,
} from 'lucide-react';
import type { FileTreeNode } from '../types/manifest';
import {
  formatBytes,
  getExtension,
  getInspectorKind,
  matchesMachineFilter,
} from '../utils/format';

interface FileTreeProps {
  nodes: FileTreeNode[];
  selectedPath: string | null;
  onSelectFile: (node: FileTreeNode) => void;
  machineFilter: string;
  onMachineFilterChange: (machine: string) => void;
  extFilter: string;
  onExtFilterChange: (ext: string) => void;
  availableExtensions: string[];
  hideMachineFilters?: boolean;
}

const MACHINE_FILTERS = ['ALL', 'BV100', 'EGP20', 'GD04-R2', 'GD04-R3', 'SC50', 'TC60', 'HD48', 'RW24'];

function renderFileIcon(name: string) {
  const kind = getInspectorKind(name);
  switch (kind) {
    case 'glb':
      return <Box className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />;
    case 'image':
      return <ImageIcon className="h-3.5 w-3.5 shrink-0 text-emerald-600" />;
    case 'video':
      return <Film className="h-3.5 w-3.5 shrink-0 text-purple-600" />;
    case 'pdf':
      return <FileText className="h-3.5 w-3.5 shrink-0 text-rose-600" />;
    case 'npz':
      return <Database className="h-3.5 w-3.5 shrink-0 text-amber-600" />;
    case 'code':
      return <FileCode2 className="h-3.5 w-3.5 shrink-0 text-slate-600" />;
    default:
      return <File className="h-3.5 w-3.5 shrink-0 text-slate-400" />;
  }
}

function filterTree(
  nodes: FileTreeNode[],
  query: string,
  machine: string,
  ext: string
): FileTreeNode[] {
  const q = query.trim().toLowerCase();
  const hasFilter = q.length > 0 || machine !== 'ALL' || ext !== 'ALL';

  if (!hasFilter) return nodes;

  const result: FileTreeNode[] = [];
  for (const node of nodes) {
    if (node.type === 'directory') {
      const filteredChildren = filterTree(
        node.children ?? [],
        query,
        machine,
        ext
      );
      if (filteredChildren.length > 0) {
        result.push({ ...node, children: filteredChildren });
      }
    } else {
      const matchesQuery =
        !q ||
        node.name.toLowerCase().includes(q) ||
        node.path.toLowerCase().includes(q);
      const matchesMachine = matchesMachineFilter(node.path, machine);
      const nodeExt = node.ext || getExtension(node.name);
      const matchesExt = ext === 'ALL' || nodeExt === ext;

      if (matchesQuery && matchesMachine && matchesExt) {
        result.push(node);
      }
    }
  }
  return result;
}

interface TreeRowProps {
  node: FileTreeNode;
  depth: number;
  selectedPath: string | null;
  expandedDirs: Set<string>;
  forceExpand: boolean;
  onToggleDir: (path: string) => void;
  onSelectFile: (node: FileTreeNode) => void;
}

function TreeRow({
  node,
  depth,
  selectedPath,
  expandedDirs,
  forceExpand,
  onToggleDir,
  onSelectFile,
}: TreeRowProps) {
  const isDir = node.type === 'directory';
  const isExpanded = forceExpand || expandedDirs.has(node.path);
  const isSelected = !isDir && selectedPath === node.path;

  return (
    <div>
      <button
        type="button"
        onClick={() => (isDir ? onToggleDir(node.path) : onSelectFile(node))}
        style={{ paddingLeft: `${depth * 14 + 10}px` }}
        className={`flex w-full items-center justify-between gap-2 rounded-md py-1.5 pr-2.5 text-left text-xs transition-colors ${
          isSelected
            ? 'bg-[#2563EB]/10 font-medium text-[#2563EB]'
            : 'text-slate-700 hover:bg-slate-100/80'
        }`}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {isDir ? (
            <>
              {isExpanded ? (
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              )}
              {isExpanded ? (
                <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
              ) : (
                <Folder className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              )}
            </>
          ) : (
            <>
              <span className="w-3.5 shrink-0" />
              {renderFileIcon(node.name)}
            </>
          )}
          <span className="truncate font-mono text-[11.5px]">{node.name}</span>
        </div>

        {!isDir && node.size !== undefined && (
          <span className="shrink-0 font-mono text-[10px] text-slate-400">
            {formatBytes(node.size)}
          </span>
        )}
      </button>

      {isDir && isExpanded && node.children && (
        <div>
          {node.children.map((child) => (
            <TreeRow
              key={child.path}
              node={child}
              depth={depth + 1}
              selectedPath={selectedPath}
              expandedDirs={expandedDirs}
              forceExpand={forceExpand}
              onToggleDir={onToggleDir}
              onSelectFile={onSelectFile}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function FileTree({
  nodes,
  selectedPath,
  onSelectFile,
  machineFilter,
  onMachineFilterChange,
  extFilter,
  onExtFilterChange,
  availableExtensions,
  hideMachineFilters = false,
}: FileTreeProps) {
  const [search, setSearch] = useState('');
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(
    () => new Set(['machines', 'parts_library', 'research', 'training'])
  );

  const isFiltering =
    search.trim().length > 0 || machineFilter !== 'ALL' || extFilter !== 'ALL';

  const filteredNodes = useMemo(
    () => filterTree(nodes, search, machineFilter, extFilter),
    [nodes, search, machineFilter, extFilter]
  );

  const toggleDir = (dirPath: string) => {
    setExpandedDirs((prev) => {
      const next = new Set(prev);
      if (next.has(dirPath)) {
        next.delete(dirPath);
      } else {
        next.add(dirPath);
      }
      return next;
    });
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      {/* Search & Filters */}
      <div className="space-y-2.5 border-b border-slate-200 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files or paths..."
            className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] py-1.5 pr-8 pl-8 font-mono text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Machine filter pills */}
        {!hideMachineFilters && (
          <div className="flex flex-wrap gap-1">
            {MACHINE_FILTERS.map((code) => {
              const active = machineFilter === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onMachineFilterChange(code)}
                  className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-medium transition-colors ${
                    active
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-slate-200 bg-[#F8FAFC] text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {code}
                </button>
              );
            })}
          </div>
        )}

        {/* Extension dropdown */}
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="ext-filter"
            className="text-[11px] font-medium text-slate-500"
          >
            Format
          </label>
          <select
            id="ext-filter"
            value={extFilter}
            onChange={(e) => onExtFilterChange(e.target.value)}
            className="rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1 font-mono text-[11px] text-slate-700 focus:border-[#2563EB] focus:outline-none"
          >
            <option value="ALL">All Extensions</option>
            {availableExtensions.map((ext) => (
              <option key={ext} value={ext}>
                {ext}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tree List */}
      <div className="flex-1 overflow-y-auto p-2">
        {filteredNodes.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No files match the current filter.
          </div>
        ) : (
          filteredNodes.map((node) => (
            <TreeRow
              key={node.path}
              node={node}
              depth={0}
              selectedPath={selectedPath}
              expandedDirs={expandedDirs}
              forceExpand={isFiltering}
              onToggleDir={toggleDir}
              onSelectFile={onSelectFile}
            />
          ))
        )}
      </div>
    </div>
  );
}
