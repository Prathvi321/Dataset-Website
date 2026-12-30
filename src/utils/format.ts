export function formatBytes(bytes?: number): string {
  if (bytes === undefined || bytes === null || Number.isNaN(bytes)) return '—';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 10 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

export type InspectorKind = 'glb' | 'code' | 'image' | 'video' | 'pdf' | 'npz' | 'unsupported';

const CODE_EXTENSIONS = new Set([
  '.py',
  '.cpp',
  '.c',
  '.h',
  '.hpp',
  '.json',
  '.jsonl',
  '.csv',
  '.md',
  '.txt',
  '.step',
  '.stp',
  '.yaml',
  '.yml',
]);

const IMAGE_EXTENSIONS = new Set(['.png', '.svg', '.jpg', '.jpeg', '.webp']);

export function getExtension(pathOrName: string): string {
  const clean = pathOrName.split('?')[0];
  const lastDot = clean.lastIndexOf('.');
  if (lastDot === -1) return '';
  return clean.slice(lastDot).toLowerCase();
}

export function getInspectorKind(extOrPath: string): InspectorKind {
  const ext = extOrPath.startsWith('.') ? extOrPath.toLowerCase() : getExtension(extOrPath);
  if (ext === '.glb' || ext === '.gltf') return 'glb';
  if (ext === '.mp4' || ext === '.webm') return 'video';
  if (ext === '.pdf') return 'pdf';
  if (ext === '.npz') return 'npz';
  if (IMAGE_EXTENSIONS.has(ext)) return 'image';
  if (CODE_EXTENSIONS.has(ext)) return 'code';
  return 'unsupported';
}

export type MachineCode = 'BV100' | 'EGP20' | 'GD04-R2' | 'GD04-R3' | 'SC50' | 'TC60' | 'HD48' | 'RW24' | 'HT02';

export function matchesMachineFilter(filePath: string, machineCode: string): boolean {
  if (!machineCode || machineCode === 'ALL') return true;
  const upper = filePath.toUpperCase();
  const codeUpper = machineCode.toUpperCase();
  if (upper.includes(codeUpper)) return true;
  if (codeUpper === 'BV100' && upper.includes('MACHINE_001_BENCH_VISE')) return true;
  if (codeUpper === 'EGP20' && upper.includes('MACHINE_002_EXTERNAL_GEAR_PUMP')) return true;
  if (
    codeUpper === 'GD04-R2' &&
    (upper.includes('MACHINE_003_GENEVA_DRIVE/') ||
      upper.endsWith('MACHINE_003_GENEVA_DRIVE') ||
      upper.includes('GD04_R2_'))
  ) {
    return true;
  }
  if (
    codeUpper === 'GD04-R3' &&
    (upper.includes('MACHINE_003_GENEVA_DRIVE_R3') || upper.includes('GD04_R3_'))
  ) {
    return true;
  }
  if (codeUpper === 'SC50' && upper.includes('MACHINE_004_PISTON_CRANK')) return true;
  if (codeUpper === 'TC60' && upper.includes('MACHINE_005_TOGGLE_CLAMP')) return true;
  if (codeUpper === 'HD48' && upper.includes('MACHINE_006_HAND_DRILL')) return true;
  if (codeUpper === 'RW24' && (upper.includes('MACHINE_007_RATCHET_WRENCH_HEAD') || upper.includes('RW24_'))) return true;
  if (
    codeUpper === 'HT02' &&
    (upper.includes('MACHINES/HT02/') ||
      upper.includes('PARTS_LIBRARY/HT02_') ||
      upper.includes('RESEARCH/HT02/') ||
      upper.includes('TOOLS/HT02/') ||
      upper.includes('TRAINING/HT02/') ||
      upper.includes('VALIDATION/HT02/'))
  ) {
    return true;
  }
  return false;
}
