import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Play,
  Pause,
  Grid3X3,
  RotateCcw,
  Box,
  Layers,
  AlertCircle,
} from 'lucide-react';

export interface GlbStats {
  meshes: number;
  nodes: number;
  triangles: number;
  animations: number;
}

interface GlbViewerProps {
  url: string;
  fallbackUrl?: string;
  title?: string;
  heightClass?: string;
  autoRotate?: boolean;
  compact?: boolean;
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose();
      const materials = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const mat of materials) {
        if (!mat) continue;
        for (const key of Object.keys(mat)) {
          const value = (mat as unknown as Record<string, unknown>)[key];
          if (value && (value as THREE.Texture).isTexture) {
            (value as THREE.Texture).dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

export function GlbViewer({
  url,
  fallbackUrl,
  title,
  heightClass = 'h-[520px]',
  autoRotate = false,
  compact = false,
}: GlbViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [stats, setStats] = useState<GlbStats>({
    meshes: 0,
    nodes: 0,
    triangles: 0,
    animations: 0,
  });

  // Refs for imperative controls without re-creating the WebGL context
  const modelRootRef = useRef<THREE.Group | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const defaultCameraPosRef = useRef<THREE.Vector3>(new THREE.Vector3(2.4, 1.8, 2.6));
  const defaultTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const playingRef = useRef(playing);
  playingRef.current = playing;

  const handleResetCamera = useCallback(() => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.copy(defaultCameraPosRef.current);
    controlsRef.current.target.copy(defaultTargetRef.current);
    controlsRef.current.update();
  }, []);

  // Sync wireframe toggle
  useEffect(() => {
    const root = modelRootRef.current;
    if (!root) return;
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (m && 'wireframe' in m) {
            (m as THREE.MeshStandardMaterial).wireframe = wireframe;
          }
        }
      }
    });
  }, [wireframe]);

  // Sync grid visibility
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.visible = showGrid;
    }
  }, [showGrid]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setLoading(true);
    setError(null);

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F1F5F9');

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Subtle key & fill directional lights to complement RoomEnvironment
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight.position.set(5, 8, 6);
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.45);
    fillLight.position.set(-5, -2, -4);
    scene.add(fillLight);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.005, 500);
    camera.position.set(2.4, 1.8, 2.6);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.9;
    controlsRef.current = controls;

    const grid = new THREE.GridHelper(10, 20, 0xcbd5e1, 0xe2e8f0);
    grid.visible = showGrid;
    scene.add(grid);
    gridRef.current = grid;

    let mixer: THREE.AnimationMixer | null = null;
    let hasAnimations = false;
    let disposed = false;
    let isVisible = true;
    let needsRender = true;
    let animFrameId = 0;
    const clock = new THREE.Clock();

    const scheduleRender = () => {
      needsRender = true;
    };
    controls.addEventListener('change', scheduleRender);

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible) {
          clock.getDelta();
          needsRender = true;
        }
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    const loader = new GLTFLoader();

    const fitCameraToObject = (object: THREE.Object3D) => {
      const box = new THREE.Box3().setFromObject(object);
      if (box.isEmpty()) return;

      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      // Recenter model so its bottom rests on y=0 and XZ is centered
      object.position.x -= center.x;
      object.position.z -= center.z;
      object.position.y -= box.min.y;

      const maxDim = Math.max(size.x, size.y, size.z, 0.1);
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const dist = (maxDim / (2 * Math.tan(fovRad / 2))) * 1.55;

      const target = new THREE.Vector3(0, size.y * 0.45, 0);
      const camPos = new THREE.Vector3(dist * 0.85, dist * 0.62 + size.y * 0.35, dist * 0.95);

      camera.near = Math.max(maxDim * 0.002, 0.001);
      camera.far = Math.max(maxDim * 100, 100);
      camera.updateProjectionMatrix();

      camera.position.copy(camPos);
      controls.target.copy(target);
      controls.update();

      defaultCameraPosRef.current.copy(camPos);
      defaultTargetRef.current.copy(target);

      // Scale grid proportionally to object
      const gridScale = Math.max(maxDim * 2.5, 0.5);
      grid.scale.setScalar(gridScale / 10);
    };

    const loadModel = (targetUrl: string, allowFallback: boolean) => {
      loader.load(
        targetUrl,
        (gltf) => {
          if (disposed) {
            disposeObject3D(gltf.scene);
            return;
          }

          const root = new THREE.Group();
          root.add(gltf.scene);
          fitCameraToObject(root);
          scene.add(root);
          modelRootRef.current = root;

          let meshes = 0;
          let nodes = 0;
          let triangles = 0;
          root.traverse((obj) => {
            nodes += 1;
            if ((obj as THREE.Mesh).isMesh) {
              meshes += 1;
              const mesh = obj as THREE.Mesh;
              const geo = mesh.geometry;
              if (geo) {
                if (geo.index) {
                  triangles += geo.index.count / 3;
                } else if (geo.attributes.position) {
                  triangles += geo.attributes.position.count / 3;
                }
              }
              const mats = Array.isArray(mesh.material)
                ? mesh.material
                : [mesh.material];
              for (const m of mats) {
                if (m && 'wireframe' in m) {
                  (m as THREE.MeshStandardMaterial).wireframe = wireframe;
                }
              }
            }
          });

          const animCount = gltf.animations?.length ?? 0;
          hasAnimations = animCount > 0;
          if (animCount > 0) {
            mixer = new THREE.AnimationMixer(gltf.scene);
            for (const clip of gltf.animations) {
              mixer.clipAction(clip).play();
            }
          }
          needsRender = true;

          setStats({
            meshes,
            nodes,
            triangles: Math.round(triangles),
            animations: animCount,
          });
          setLoading(false);
        },
        undefined,
        (err) => {
          if (disposed) return;
          if (allowFallback && fallbackUrl && fallbackUrl !== targetUrl) {
            loadModel(fallbackUrl, false);
            return;
          }
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load 3D GLB model from dataset source.'
          );
          setLoading(false);
        }
      );
    };

    loadModel(url, true);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    const animate = () => {
      if (disposed) return;
      animFrameId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const delta = clock.getDelta();
      const isAnimating = Boolean(mixer && hasAnimations && playingRef.current);
      const controlsMoved = controls.update();

      if (isAnimating && mixer) {
        mixer.update(delta);
        needsRender = true;
      }
      if (autoRotate || controlsMoved) {
        needsRender = true;
      }

      if (needsRender) {
        renderer.render(scene, camera);
        needsRender = false;
      }
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(animFrameId);
      controls.removeEventListener('change', scheduleRender);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      controls.dispose();
      if (modelRootRef.current) {
        disposeObject3D(modelRootRef.current);
        modelRootRef.current = null;
      }
      grid.geometry.dispose();
      (grid.material as THREE.Material).dispose();
      envTarget.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, fallbackUrl, autoRotate]);

  return (
    <div className="relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Box className="h-4 w-4 text-[#2563EB]" />
          <span className="text-xs font-semibold text-[#0F172A]">
            {title ?? 'Interactive 3D CAD Viewport'}
          </span>
          {stats.animations > 0 && (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700">
              {stats.animations} anim
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {stats.animations > 0 && (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              title={playing ? 'Pause animation' : 'Play animation'}
            >
              {playing ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>Play</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setWireframe((w) => !w)}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              wireframe
                ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB]'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
            title="Toggle wireframe"
          >
            <Layers className="h-3.5 w-3.5" />
            <span className={compact ? 'hidden sm:inline' : ''}>Wireframe</span>
          </button>

          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              showGrid
                ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB]'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
            title="Toggle reference grid"
          >
            <Grid3X3 className="h-3.5 w-3.5" />
            <span className={compact ? 'hidden sm:inline' : ''}>Grid</span>
          </button>

          <button
            type="button"
            onClick={handleResetCamera}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            title="Reset camera"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className={compact ? 'hidden sm:inline' : ''}>Reset</span>
          </button>
        </div>
      </div>

      {/* WebGL Canvas Container */}
      <div className={`relative w-full bg-[#F1F5F9] ${heightClass}`}>
        <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#F1F5F9]/85 backdrop-blur-xs">
            <img
              src="/gear-spinner.svg"
              alt="Loading 3D model"
              className="h-11 w-11 select-none"
            />
            <span className="font-mono text-xs text-slate-600">
              Loading 3D GLB geometry...
            </span>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#F8FAFC] p-6 text-center">
            <AlertCircle className="h-7 w-7 text-amber-600" />
            <p className="text-sm font-medium text-[#0F172A]">
              3D Preview Unavailable
            </p>
            <p className="max-w-md font-mono text-xs text-slate-500">{error}</p>
          </div>
        )}

        {/* Bottom-left stats pill */}
        {!loading && !error && (
          <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200/90 bg-white/90 px-2.5 py-1 font-mono text-[11px] text-slate-600 shadow-xs backdrop-blur-xs">
            <span>{stats.meshes} meshes</span>
            <span className="text-slate-300">&bull;</span>
            <span>{stats.nodes} nodes</span>
            <span className="text-slate-300">&bull;</span>
            <span>{stats.triangles.toLocaleString()} tris</span>
          </div>
        )}

        <div className="pointer-events-none absolute right-3 bottom-3 hidden rounded-md bg-white/80 px-2 py-0.5 font-mono text-[10px] text-slate-500 sm:block">
          Drag to orbit &bull; Scroll to zoom &bull; Right-drag to pan
        </div>
      </div>
    </div>
  );
}
