import { useEffect, useRef, useState } from 'react';

export function MeshCompareCard() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [sliderPct, setSliderPct] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [autoSweep, setAutoSweep] = useState(false);
  const sweepRef = useRef<{ rafId: number | null; phase: number }>({
    rafId: null,
    phase: 0,
  });

  useEffect(() => {
    if (!autoSweep) {
      if (sweepRef.current.rafId !== null) {
        cancelAnimationFrame(sweepRef.current.rafId);
        sweepRef.current.rafId = null;
      }
      return;
    }

    sweepRef.current.phase = Math.asin(
      Math.max(-1, Math.min(1, (sliderPct - 50) / 45))
    );

    const tick = () => {
      sweepRef.current.phase += 0.018;
      setSliderPct(50 + Math.sin(sweepRef.current.phase) * 45);
      sweepRef.current.rafId = requestAnimationFrame(tick);
    };

    sweepRef.current.rafId = requestAnimationFrame(tick);
    return () => {
      if (sweepRef.current.rafId !== null) {
        cancelAnimationFrame(sweepRef.current.rafId);
        sweepRef.current.rafId = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSweep]);

  const updateFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPct(Math.max(0, Math.min(100, pct)));
  };

  const meshVal = Math.round(sliderPct);
  const objVal = 100 - meshVal;

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-[#F8FAFC]">
      {/* Viewport */}
      <div
        ref={stageRef}
        role="slider"
        tabIndex={0}
        aria-label="3D Mesh to Object View Slider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={meshVal}
        onPointerDown={(e) => {
          setAutoSweep(false);
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            setAutoSweep(false);
            setSliderPct((p) => Math.max(0, p - 4));
          } else if (e.key === 'ArrowRight') {
            setAutoSweep(false);
            setSliderPct((p) => Math.min(100, p + 4));
          }
        }}
        className="relative aspect-video w-full cursor-ew-resize select-none overflow-hidden bg-[#F8FAFC] touch-none"
      >
        {/* Base Layer: CAD Object View */}
        <img
          src="/images/vise-solid.png"
          alt="CAD Solid Object View"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        />

        {/* Top Clipped Layer: Wireframe Mesh */}
        <div
          style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
          className="pointer-events-none absolute inset-0 overflow-hidden will-change-[clip-path]"
        >
          <img
            src="/images/vise-mesh.png"
            alt="3D Wireframe Mesh View"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
          />
        </div>

        {/* Vertical Divider & Handle */}
        <div
          style={{ left: `${sliderPct}%` }}
          className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 -translate-x-1/2 bg-[#2563EB] shadow-[0_0_10px_rgba(37,99,235,0.35)]"
        >
          <div
            className={`absolute top-1/2 left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#2563EB] shadow-md transition-transform ${
              dragging
                ? 'scale-110 bg-[#2563EB] text-white'
                : 'bg-white text-[#2563EB]'
            }`}
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 9l-4 3 4 3m8-6l4 3-4 3"
              />
            </svg>
          </div>
        </div>

        {/* Corner Badges */}
        <span className="pointer-events-none absolute top-2 left-2 rounded border border-slate-200 bg-white/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 backdrop-blur-xs">
          3D MESH
        </span>
        <span className="pointer-events-none absolute top-2 right-2 rounded border border-blue-200 bg-blue-50/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#2563EB] backdrop-blur-xs">
          OBJECT
        </span>
      </div>

      {/* Compact Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-200 bg-white px-3 py-2 text-[11px]">
        <span className="font-mono text-slate-500">
          MESH {meshVal}% | OBJ {objVal}%
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setAutoSweep(false);
              setSliderPct(100);
            }}
            className="rounded border border-slate-200 px-2 py-0.5 font-medium text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            Mesh
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoSweep(false);
              setSliderPct(50);
            }}
            className="rounded border border-slate-200 px-2 py-0.5 font-medium text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            50/50
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoSweep(false);
              setSliderPct(0);
            }}
            className="rounded border border-slate-200 px-2 py-0.5 font-medium text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            Object
          </button>
          <button
            type="button"
            onClick={() => setAutoSweep((s) => !s)}
            className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-medium transition-colors ${
              autoSweep
                ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                : 'border-slate-200 text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                autoSweep ? 'animate-pulse bg-[#2563EB]' : 'bg-slate-300'
              }`}
            />
            Sweep
          </button>
        </div>
      </div>
    </div>
  );
}
