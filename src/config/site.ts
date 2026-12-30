export interface MachineFallbackInfo {
  id: string;
  code: string;
  name: string;
  folder: string;
  category: string;
  summary: string;
  kinematics: string;
  materials: string;
  defaultGlbPath: string;
  animatedGlbPath: string;
}

const rawDatasetBase = (
  import.meta.env.VITE_DATASET_BASE_URL as string | undefined
)?.trim();

const rawHfUrl = (
  import.meta.env.VITE_HF_DATASET_URL as string | undefined
)?.trim();

const cleanDatasetBase =
  rawDatasetBase && !rawDatasetBase.includes('Prathvi892/CAD-Dataset')
    ? rawDatasetBase.replace(/\/+$/, '')
    : undefined;

const cleanHfUrl =
  rawHfUrl && !rawHfUrl.includes('Prathvi892/CAD-Dataset')
    ? rawHfUrl.replace(/\/+$/, '')
    : undefined;

export const SITE_CONFIG = {
  brandName: 'Mechanical Intelligence CAD Dataset',
  shortName: 'MechIntel CAD',
  tagline:
    'Multi-modal mechanical engineering dataset uniting B-Rep geometry, kinematic physics, and material science.',
  websiteGithubUrl: 'https://github.com/Prathvi321/Dataset-Website',
  datasetGithubUrl: 'https://github.com/Prathvi321/Dataset',
  huggingfaceUrl:
    cleanHfUrl && cleanHfUrl.length > 0
      ? cleanHfUrl
      : 'https://huggingface.co/datasets/Prathvi892/mechanical-cad-dataset',
  datasetBaseUrl:
    cleanDatasetBase && cleanDatasetBase.length > 0
      ? cleanDatasetBase
      : import.meta.env.PROD
        ? 'https://huggingface.co/datasets/Prathvi892/mechanical-cad-dataset/resolve/main'
        : '/dataset',
} as const;

/**
 * Resolve a dataset-relative path (e.g. "machines/machine_001_bench_vise/assembly.glb")
 * against VITE_DATASET_BASE_URL (defaulting to "/dataset" in local dev/preview).
 */
export function resolveAssetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  if (!clean) return SITE_CONFIG.datasetBaseUrl;
  const encoded = clean
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `${SITE_CONFIG.datasetBaseUrl}/${encoded}`;
}

export const MACHINES_OVERVIEW: MachineFallbackInfo[] = [
  {
    id: 'machine_001_bench_vise',
    code: 'BV100',
    name: 'Precision Bench Vise',
    folder: 'machines/machine_001_bench_vise',
    category: 'Clamping & Leadscrew Mechanism',
    summary:
      'Heavy-duty cast-iron and hardened-steel bench vise with Acme leadscrew actuation, sliding jaw, and replaceable serrated jaw plates.',
    kinematics: '1-DOF rotational-to-linear screw translation (leadscrew pitch & jaw travel)',
    materials: 'Ductile Cast Iron, AISI 4140 Alloy Steel, SAE 660 Bronze',
    defaultGlbPath: 'machines/machine_001_bench_vise/assembly_full.glb',
    animatedGlbPath: 'machines/machine_001_bench_vise/assembly_exploded.glb',
  },
  {
    id: 'machine_002_external_gear_pump',
    code: 'EGP20',
    name: 'External Gear Pump',
    folder: 'machines/machine_002_external_gear_pump',
    category: 'Hydraulic Fluid Power',
    summary:
      'Positive-displacement external spur gear pump with precision housing, drive/idler shafts, involute gears, and elastomer seals.',
    kinematics: 'Coupled 1:1 counter-rotating involute gear mesh with shaft bearings',
    materials: '6061-T6 Aluminum, 20MnCr5 Case-Hardened Steel, Viton FKM',
    defaultGlbPath: 'machines/machine_002_external_gear_pump/assembly_full.glb',
    animatedGlbPath: 'machines/machine_002_external_gear_pump/gear_motion.glb',
  },
  {
    id: 'machine_003_geneva_drive',
    code: 'GD04-R2',
    name: '4-Slot Geneva Drive (Rev 2)',
    folder: 'machines/machine_003_geneva_drive',
    category: 'Intermittent Indexing Mechanism',
    summary:
      'Four-slot external Geneva intermittent indexing mechanism converting continuous crank rotation into precise 90-degree stepped motion.',
    kinematics: 'Intermittent 4:1 indexing dwell-motion cycle with locking crescent',
    materials: '4140 Pre-Hardened Steel, C93200 Bearing Bronze, 6061-T6 Frame',
    defaultGlbPath: 'machines/machine_003_geneva_drive/assembly_full.glb',
    animatedGlbPath: 'machines/machine_003_geneva_drive/GD04-Motion.glb',
  },
  {
    id: 'machine_003_geneva_drive_r3',
    code: 'GD04-R3',
    name: '4-Slot Geneva Drive (Rev 3)',
    folder: 'machines/machine_003_geneva_drive_r3',
    category: 'Intermittent Indexing Mechanism',
    summary:
      'Revision 3 of the four-slot external Geneva drive with updated off-centre tracking hole, refined mid-index 0-degree reference pose, and 12-second 4-turn cycle.',
    kinematics: '4-turn 12s intermittent 90-degree clockwise indexing cycle',
    materials: '4140 Pre-Hardened Steel, C93200 Bearing Bronze, 6061-T6 Frame',
    defaultGlbPath: 'machines/machine_003_geneva_drive_r3/GD04-Motion.glb',
    animatedGlbPath: 'machines/machine_003_geneva_drive_r3/GD04-Motion.glb',
  },
  {
    id: 'machine_004_piston_crank',
    code: 'SC50',
    name: 'Slider-Crank Piston Assembly',
    folder: 'machines/machine_004_piston_crank',
    category: 'Reciprocating Powertrain',
    summary:
      'Single-cylinder reciprocating slider-crank mechanism featuring crankshaft, connecting rod, wrist pin, piston rings, and cylinder block.',
    kinematics: 'Continuous crank rotation coupled to sinusoidal piston reciprocation',
    materials: '4340 Forged Steel, A356 Cast Aluminum, Cast Iron Rings',
    defaultGlbPath: 'machines/machine_004_piston_crank/assembly_full.glb',
    animatedGlbPath: 'machines/machine_004_piston_crank/SC50-Motion.glb',
  },
  {
    id: 'machine_005_toggle_clamp',
    code: 'TC60',
    name: 'Vertical Hold-Down Toggle Clamp',
    folder: 'machines/machine_005_toggle_clamp',
    category: 'Over-Center Linkage Mechanism',
    summary:
      '60 mm reach vertical hold-down toggle clamp with manual lever, dual toggle plates, adjustable clamping spindle, and physical closed stop.',
    kinematics: '4-bar over-center toggle locking linkage with mechanical stop',
    materials: '1045 Medium Carbon Steel, 4140 Pivot Pins, Neoprene Pad',
    defaultGlbPath: 'machines/machine_005_toggle_clamp/assembly_full.glb',
    animatedGlbPath: 'machines/machine_005_toggle_clamp/TC60-Motion.glb',
  },
  {
    id: 'machine_006_hand_drill',
    code: 'HD48',
    name: 'Manual Bevel-Gear Hand Drill',
    folder: 'machines/machine_006_hand_drill',
    category: 'Bevel-Gear Transmission & Chuck',
    summary:
      'Double-pinion manual hand drill with cast frame, bevel crown gear, dual pinions, three-jaw chuck, and ergonomic crank handle.',
    kinematics: 'Orthogonal bevel-gear speed-multiplying drive with chuck rotation',
    materials: 'Ductile Cast Iron, 20MnCr5 Gear Steel, Hardwood Handle',
    defaultGlbPath: 'machines/machine_006_hand_drill/HD48-Motion.glb',
    animatedGlbPath: 'machines/machine_006_hand_drill/HD48-Motion.glb',
  },
  {
    id: 'machine_007_ratchet_wrench_head',
    code: 'RW24',
    name: '24-Tooth Ratchet Wrench Head',
    folder: 'machines/machine_007_ratchet_wrench_head',
    category: 'Pawl-and-Ratchet Indexing Mechanism',
    summary:
      'Reversible 24-tooth ratchet wrench head with forged housing, spring-loaded pawl, square drive insert, and witness arrow indexing.',
    kinematics: '8-second cyclic pawl-and-ratchet indexing advancing 4 teeth per cycle',
    materials: '4140 Chrome-Moly Steel, 6150 Spring Steel, 1075 Carbon Steel',
    defaultGlbPath: 'machines/machine_007_ratchet_wrench_head/RW24-Motion.glb',
    animatedGlbPath: 'machines/machine_007_ratchet_wrench_head/RW24-Motion.glb',
  },
  {
    id: 'HT02',
    code: 'HT02',
    name: 'Manual Hand Tools & Fasteners Pack — 102 CAD Assemblies',
    folder: 'machines/HT02',
    category: '102 Hand Tool & Fastener Assemblies',
    summary:
      'Comprehensive 102-assembly collection of manual hand tools, pliers, spanners, ratchets, hammers, clamps, and precision fasteners (180 unique parts).',
    kinematics: 'Multi-axis articulated jaws, pivots, ratchets, and screw linkages',
    materials: 'Cr-V Tool Steel, 1045 Carbon Steel, Ductile Cast Iron, Elastomer Grips',
    defaultGlbPath: 'machines/HT02/machine_036_combination_pliers/assembly_full.glb',
    animatedGlbPath: 'machines/HT02/machine_036_combination_pliers/assembly_full.glb',
  },
];
