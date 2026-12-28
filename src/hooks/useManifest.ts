import { useEffect, useState } from 'react';
import type { DatasetManifest, FileTreeNode } from '../types/manifest';

interface UseManifestResult {
  manifest: DatasetManifest | null;
  loading: boolean;
  error: string | null;
}

let cachedManifest: DatasetManifest | null = null;

function normalizeTreeNodes(nodes: FileTreeNode[]): FileTreeNode[] {
  return nodes.map((node) => {
    const isDir = node.type === 'directory' || node.type === 'dir' || Array.isArray(node.children);
    return {
      ...node,
      type: isDir ? 'directory' : 'file',
      ext: node.ext ? node.ext.toLowerCase() : undefined,
      children: node.children ? normalizeTreeNodes(node.children) : undefined,
    };
  });
}

function normalizeManifest(raw: Record<string, unknown>): DatasetManifest {
  const rawTree = (raw.file_tree ?? raw.tree ?? []) as FileTreeNode[];
  const rawSummary = (raw.summary ?? {}) as Record<string, unknown>;
  const rawMachines = (raw.machines ?? []) as DatasetManifest['machines'];
  const rawNpz = (raw.npz_summaries ?? raw.npz ?? {}) as DatasetManifest['npz_summaries'];

  return {
    generated_at: typeof raw.generated_at === 'string' ? raw.generated_at : undefined,
    summary: {
      machines: Number(rawSummary.machines ?? rawMachines.length ?? 4),
      total_files: Number(rawSummary.total_files ?? 0),
      total_size_bytes: Number(rawSummary.total_size_bytes ?? rawSummary.total_size ?? 0),
      formats: (rawSummary.formats ?? {}) as Record<string, number>,
    },
    machines: rawMachines,
    file_tree: normalizeTreeNodes(Array.isArray(rawTree) ? rawTree : []),
    npz_summaries: rawNpz,
  };
}

export function useManifest(): UseManifestResult {
  const [manifest, setManifest] = useState<DatasetManifest | null>(cachedManifest);
  const [loading, setLoading] = useState<boolean>(!cachedManifest);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cachedManifest) {
      setManifest(cachedManifest);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        const res = await fetch('/dataset-manifest.json', {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`Manifest request failed (${res.status} ${res.statusText})`);
        }
        const raw = (await res.json()) as Record<string, unknown>;
        const normalized = normalizeManifest(raw);
        cachedManifest = normalized;
        if (!cancelled) {
          setManifest(normalized);
          setError(null);
        }
      } catch (err) {
        if (!cancelled && (err as Error).name !== 'AbortError') {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load /dataset-manifest.json'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  return { manifest, loading, error };
}
