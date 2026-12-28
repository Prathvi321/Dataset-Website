export interface ManifestFormatStat {
  count: number;
  size: number;
}

export interface ManifestSummary {
  machines: number;
  total_files: number;
  total_size_bytes: number;
  formats: Record<string, number | ManifestFormatStat>;
}

export interface ManifestMachine {
  id: string;
  code: string;
  name: string;
  description?: string;
  part_count?: number;
  glb_paths?: string[];
  animated_glb_paths?: string[];
  research_files?: string[];
}

export interface FileTreeNode {
  path: string;
  name: string;
  type: 'file' | 'directory' | 'dir';
  size?: number;
  ext?: string;
  children?: FileTreeNode[];
}

export interface NpzArraySummary {
  key: string;
  shape: number[];
  dtype: string;
  min?: number | null;
  max?: number | null;
  mean?: number | null;
  sample?: unknown;
}

export interface NpzFileSummary {
  path?: string;
  keys?: string[];
  arrays: NpzArraySummary[] | Record<string, Omit<NpzArraySummary, 'key'>>;
}

export interface DatasetManifest {
  generated_at?: string;
  summary: ManifestSummary;
  machines: ManifestMachine[];
  file_tree: FileTreeNode[];
  npz_summaries: Record<string, NpzArraySummary[] | NpzFileSummary>;
}
