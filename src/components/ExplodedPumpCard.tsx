import { useEffect, useRef, useState, useCallback } from 'react';

interface PartSpec {
  title: string;
  material: string;
  tol: string;
  color: string;
}

const ASSEMBLED_OFFSETS: Record<string, { dx: number; dy: number }> = {
  'part-bolts': { dx: 340, dy: 166 },
  'part-front-cover': { dx: 280, dy: 136 },
  'part-front-oring': { dx: 232, dy: 113 },
  'part-front-bearings': { dx: 178, dy: 87 },
  'part-gears': { dx: 105, dy: 51 },
  'part-housing': { dx: 0, dy: 0 },
  'part-rear-bearings': { dx: -118, dy: -58 },
  'part-rear-oring': { dx: -175, dy: -85 },
  'part-rear-cover': { dx: -215, dy: -105 },
  'part-fasteners': { dx: -268, dy: -131 },
};

const PART_SPECS: Record<string, PartSpec> = {
  bolts: {
    title: 'M6 Socket Head Bolts (×4)',
    material: 'A2-70 Stainless',
    tol: 'ISO 4762 M6×65',
    color: '#64748B',
  },
  'front-cover': {
    title: 'Front Cover Plate',
    material: 'AL 6061-T6',
    tol: 'Flatness 0.015 mm',
    color: '#94A3B8',
  },
  'front-oring': {
    title: 'Front O-Ring Seal',
    material: 'FKM 70A',
    tol: 'CS Ø2.62 ±0.08',
    color: '#0F172A',
  },
  'front-bearings': {
    title: 'Front Bronze Bearings (×2)',
    material: 'SAE 660 Bronze',
    tol: 'Ø16.0 H7',
    color: '#D97706',
  },
  gears: {
    title: 'Involute Spur Gears (×2)',
    material: '4140 Alloy Steel',
    tol: 'AGMA Q10 // 58 HRC',
    color: '#334155',
  },
  housing: {
    title: 'Main Pump Housing',
    material: 'AL 6061-T6 Billet',
    tol: '52.0 ±0.05 // Ra 0.8',
    color: '#2563EB',
  },
  'rear-bearings': {
    title: 'Rear Bronze Bearings (×2)',
    material: 'SAE 660 Bronze',
    tol: 'PRESS-FIT Ø16.0',
    color: '#D97706',
  },
  'rear-oring': {
    title: 'Rear O-Ring Seal',
    material: 'FKM 70A',
    tol: '-20°C to +200°C',
    color: '#0F172A',
  },
  'rear-cover': {
    title: 'Rear End Cover Plate',
    material: 'AL 6061-T6',
    tol: 'Parallelism 0.02 mm',
    color: '#94A3B8',
  },
  fasteners: {
    title: 'M6 Washers & Hex Nuts',
    material: 'Grade 8.8 Steel',
    tol: 'DIN 934 / 125',
    color: '#64748B',
  },
};

function populateSpurGearSvg(container: SVGGElement | null, teethCount: number) {
  if (!container) return;
  while (container.firstChild) container.removeChild(container.firstChild);
  const ns = 'http://www.w3.org/2000/svg';
  const rOut = 32;
  const rIn = 25;
  const step = (Math.PI * 2) / teethCount;

  const buildPoints = (ox: number, oy: number) => {
    let d = '';
    for (let i = 0; i < teethCount; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.22;
      const a2 = a0 + step * 0.48;
      const a3 = a0 + step * 0.72;
      const pt = (r: number, a: number) => [
        ox + Math.cos(a) * r * 0.72 - Math.sin(a) * r * 0.14,
        oy + Math.sin(a) * r * 0.98 + Math.cos(a) * r * 0.18,
      ];
      const [x0, y0] = pt(rIn, a0);
      const [x1, y1] = pt(rOut, a1);
      const [x2, y2] = pt(rOut, a2);
      const [x3, y3] = pt(rIn, a3);
      d += `${i === 0 ? 'M' : 'L'} ${x0.toFixed(1)} ${y0.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} `;
    }
    return d + 'Z';
  };

  const back = document.createElementNS(ns, 'path');
  back.setAttribute('d', buildPoints(-18, -9));
  back.setAttribute('fill', '#1E293B');
  back.setAttribute('stroke', '#0F172A');
  back.setAttribute('stroke-width', '1.2');
  container.appendChild(back);

  const mid = document.createElementNS(ns, 'path');
  mid.setAttribute('d', buildPoints(-9, -4.5));
  mid.setAttribute('fill', '#334155');
  mid.setAttribute('stroke', '#0F172A');
  mid.setAttribute('stroke-width', '1');
  container.appendChild(mid);

  const front = document.createElementNS(ns, 'path');
  front.setAttribute('d', buildPoints(0, 0));
  front.setAttribute('fill', 'url(#mg-steelBody)');
  front.setAttribute('stroke', '#0F172A');
  front.setAttribute('stroke-width', '1.3');
  container.appendChild(front);

  const hub = document.createElementNS(ns, 'ellipse');
  hub.setAttribute('cx', '0');
  hub.setAttribute('cy', '0');
  hub.setAttribute('rx', '11');
  hub.setAttribute('ry', '15');
  hub.setAttribute('transform', 'rotate(-12)');
  hub.setAttribute('fill', '#475569');
  hub.setAttribute('stroke', '#0F172A');
  hub.setAttribute('stroke-width', '1.2');
  container.appendChild(hub);
}

export function ExplodedPumpCard() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const driveGearRef = useRef<SVGGElement | null>(null);
  const idlerGearRef = useRef<SVGGElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const hasAnimatedRef = useRef(false);

  const [labelsVisible, setLabelsVisible] = useState(true);
  const [activePart, setActivePart] = useState<string | null>(null);
  const labelsVisibleRef = useRef(labelsVisible);
  labelsVisibleRef.current = labelsVisible;

  const applyExplosionProgress = useCallback((t: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    for (const [id, off] of Object.entries(ASSEMBLED_OFFSETS)) {
      const el = svg.querySelector(`#${id}`);
      if (!el) continue;
      const curX = off.dx * (1 - t);
      const curY = off.dy * (1 - t);
      el.setAttribute('transform', `translate(${curX.toFixed(2)}, ${curY.toFixed(2)})`);
    }
    const axes = svg.querySelector('#mg-assemblyAxes');
    if (axes) {
      axes.setAttribute('opacity', Math.max(0, (t - 0.15) / 0.85).toFixed(2));
    }
  }, []);

  const setCalloutsShown = useCallback((shown: boolean, showLabels: boolean) => {
    const svg = svgRef.current;
    if (!svg) return;
    const lines = svg.querySelectorAll<SVGGeometryElement>('.callout-line');
    const texts = svg.querySelectorAll<SVGElement>('.callout-text');
    lines.forEach((el, idx) => {
      const len = el.dataset.len || '160';
      el.style.transitionDelay = shown ? `${idx * 45}ms` : '0ms';
      el.style.strokeDashoffset = shown ? '0' : len;
      el.style.opacity = shown && showLabels ? '1' : '0';
    });
    texts.forEach((t, idx) => {
      t.style.transitionDelay = shown ? `${160 + idx * 28}ms` : '0ms';
      t.style.opacity = shown && showLabels ? '1' : '0';
    });
  }, []);

  const runExplodeOnce = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    hasAnimatedRef.current = true;
    setCalloutsShown(false, labelsVisibleRef.current);
    applyExplosionProgress(0);

    const duration = 1650;
    const start = performance.now();

    const step = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - raw, 3);
      applyExplosionProgress(eased);
      if (raw < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        setCalloutsShown(true, labelsVisibleRef.current);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, [applyExplosionProgress, setCalloutsShown]);

  useEffect(() => {
    populateSpurGearSvg(driveGearRef.current, 14);
    populateSpurGearSvg(idlerGearRef.current, 14);

    const svg = svgRef.current;
    if (svg) {
      svg.querySelectorAll<SVGGeometryElement>('.callout-line').forEach((el) => {
        const len =
          typeof el.getTotalLength === 'function' ? el.getTotalLength() : 160;
        el.dataset.len = String(Math.ceil(len));
        el.style.strokeDasharray = `${Math.ceil(len)}`;
        el.style.strokeDashoffset = `${Math.ceil(len)}`;
        el.style.opacity = '0';
      });
      svg.querySelectorAll<SVGElement>('.callout-text').forEach((t) => {
        t.style.opacity = '0';
      });
    }

    applyExplosionProgress(0);

    if (!svg || !('IntersectionObserver' in window)) {
      const t = window.setTimeout(runExplodeOnce, 500);
      return () => window.clearTimeout(t);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimatedRef.current) {
          runExplodeOnce();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(svg);

    return () => {
      observer.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [applyExplosionProgress, runExplodeOnce]);

  const currentSpec = activePart ? PART_SPECS[activePart] : null;

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-[#F8FAFC]">
      <div className="relative aspect-video w-full overflow-hidden bg-[#F8FAFC]">
        <svg
          ref={svgRef}
          viewBox="0 0 1120 720"
          className="h-full w-full select-none object-contain"
          role="img"
          aria-label="Exploded isometric view of an external spur gear pump with engineering callouts"
        >
          <defs>
            <linearGradient id="mg-aluTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="50%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <linearGradient id="mg-aluSide" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <linearGradient id="mg-aluDark" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="mg-steelBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#64748B" />
              <stop offset="45%" stopColor="#334155" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
            <linearGradient id="mg-bronzeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="45%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
            <linearGradient id="mg-bronzeInner" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#78350F" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <marker
              id="mg-blueArrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#2563EB" />
            </marker>
            <filter id="mg-softShadow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow
                dx="0"
                dy="8"
                stdDeviation="6"
                floodColor="#0F172A"
                floodOpacity="0.10"
              />
            </filter>
          </defs>

          <g
            id="mg-assemblyAxes"
            opacity="0"
            stroke="#64748B"
            strokeWidth="1.2"
            strokeDasharray="10 5 2 5"
            fill="none"
          >
            <line x1="120" y1="150" x2="980" y2="570" />
            <line x1="120" y1="265" x2="980" y2="685" />
            <line x1="185" y1="115" x2="1030" y2="528" opacity="0.55" />
          </g>

          {/* 1. M6 Socket Head Bolts */}
          <g
            id="part-bolts"
            className={`pump-part ${activePart === 'bolts' ? 'is-active' : ''}`}
            filter="url(#mg-softShadow)"
            onMouseEnter={() => setActivePart('bolts')}
            onMouseLeave={() => setActivePart(null)}
            onClick={() => setActivePart('bolts')}
          >
            <g transform="translate(175, 130)">
              <path d="M 0 0 L 42 21 L 37 31 L -5 10 Z" fill="url(#mg-aluSide)" stroke="#1E293B" strokeWidth="1.3" />
              <ellipse cx="-2" cy="5" rx="7" ry="10" transform="rotate(-26 -2 5)" fill="url(#mg-aluTop)" stroke="#1E293B" strokeWidth="1.3" />
              <ellipse cx="-3" cy="5" rx="3.2" ry="4.8" transform="rotate(-26 -3 5)" fill="#334155" />
            </g>
            <g transform="translate(115, 178)">
              <path d="M 0 0 L 42 21 L 37 31 L -5 10 Z" fill="url(#mg-aluSide)" stroke="#1E293B" strokeWidth="1.3" />
              <ellipse cx="-2" cy="5" rx="7" ry="10" transform="rotate(-26 -2 5)" fill="url(#mg-aluTop)" stroke="#1E293B" strokeWidth="1.3" />
              <ellipse cx="-3" cy="5" rx="3.2" ry="4.8" transform="rotate(-26 -3 5)" fill="#334155" />
            </g>
            <g transform="translate(115, 305)">
              <path d="M 0 0 L 42 21 L 37 31 L -5 10 Z" fill="url(#mg-aluSide)" stroke="#1E293B" strokeWidth="1.3" />
              <ellipse cx="-2" cy="5" rx="7" ry="10" transform="rotate(-26 -2 5)" fill="url(#mg-aluTop)" stroke="#1E293B" strokeWidth="1.3" />
              <ellipse cx="-3" cy="5" rx="3.2" ry="4.8" transform="rotate(-26 -3 5)" fill="#334155" />
            </g>
          </g>

          {/* 2. Front Cover Plate */}
          <g
            id="part-front-cover"
            className={`pump-part ${activePart === 'front-cover' ? 'is-active' : ''}`}
            filter="url(#mg-softShadow)"
            onMouseEnter={() => setActivePart('front-cover')}
            onMouseLeave={() => setActivePart(null)}
            onClick={() => setActivePart('front-cover')}
          >
            <path d="M 218 192 L 285 154 C 294 149 305 154 305 166 L 305 288 C 305 300 296 312 285 318 L 218 356 C 208 361 198 356 198 344 L 198 222 C 198 210 207 198 218 192 Z" fill="url(#mg-aluDark)" stroke="#0F172A" strokeWidth="1.6" />
            <path d="M 206 186 L 273 148 C 282 143 293 148 293 160 L 293 282 C 293 294 284 306 273 312 L 206 350 C 196 355 186 350 186 338 L 186 216 C 186 204 195 192 206 186 Z" fill="url(#mg-aluTop)" stroke="#0F172A" strokeWidth="1.6" />
            <path d="M 216 204 L 264 176 C 272 172 279 177 279 187 L 279 273 C 279 283 272 293 264 297 L 216 325 C 208 329 201 324 201 314 L 201 228 C 201 218 208 208 216 204 Z" fill="url(#mg-aluSide)" stroke="#334155" strokeWidth="1.2" />
            <ellipse cx="242" cy="226" rx="18" ry="26" transform="rotate(14 242 226)" fill="#64748B" stroke="#1E293B" strokeWidth="1.3" />
            <ellipse cx="244" cy="226" rx="11" ry="16" transform="rotate(14 244 226)" fill="#334155" stroke="#0F172A" strokeWidth="1" />
            <ellipse cx="242" cy="284" rx="18" ry="26" transform="rotate(14 242 284)" fill="#64748B" stroke="#1E293B" strokeWidth="1.3" />
            <ellipse cx="244" cy="284" rx="11" ry="16" transform="rotate(14 244 284)" fill="#334155" stroke="#0F172A" strokeWidth="1" />
            <circle cx="202" cy="205" r="4.5" fill="#475569" stroke="#0F172A" strokeWidth="1" />
            <circle cx="277" cy="162" r="4.5" fill="#475569" stroke="#0F172A" strokeWidth="1" />
            <circle cx="202" cy="332" r="4.5" fill="#475569" stroke="#0F172A" strokeWidth="1" />
            <circle cx="277" cy="289" r="4.5" fill="#475569" stroke="#0F172A" strokeWidth="1" />
          </g>

          {/* 3. Front Elastomer O-Ring */}
          <g
            id="part-front-oring"
            className={`pump-part ${activePart === 'front-oring' ? 'is-active' : ''}`}
            filter="url(#mg-softShadow)"
            onMouseEnter={() => setActivePart('front-oring')}
            onMouseLeave={() => setActivePart(null)}
            onClick={() => setActivePart('front-oring')}
          >
            <path d="M 284 218 C 284 190 328 178 338 212 L 338 308 C 338 340 284 356 284 322 Z" fill="none" stroke="#0F172A" strokeWidth="9" strokeLinejoin="round" />
            <path d="M 284 218 C 284 190 328 178 338 212 L 338 308 C 338 340 284 356 284 322 Z" fill="none" stroke="#475569" strokeWidth="2" strokeDasharray="14 22" opacity="0.55" />
          </g>

          {/* 4. Front Bronze Sleeve Bearings */}
          <g
            id="part-front-bearings"
            className={`pump-part ${activePart === 'front-bearings' ? 'is-active' : ''}`}
            filter="url(#mg-softShadow)"
            onMouseEnter={() => setActivePart('front-bearings')}
            onMouseLeave={() => setActivePart(null)}
            onClick={() => setActivePart('front-bearings')}
          >
            <g transform="translate(352, 232)">
              <path d="M 0 0 L 28 14 C 35 18 35 34 26 42 C 19 48 11 49 6 46 L -22 32 Z" fill="url(#mg-bronzeGrad)" stroke="#78350F" strokeWidth="1.4" />
              <ellipse cx="-11" cy="16" rx="14" ry="20" transform="rotate(24 -11 16)" fill="url(#mg-bronzeGrad)" stroke="#78350F" strokeWidth="1.4" />
              <ellipse cx="18" cy="30" rx="12" ry="17" transform="rotate(24 18 30)" fill="url(#mg-bronzeGrad)" stroke="#78350F" strokeWidth="1.4" />
              <ellipse cx="19" cy="30" rx="7" ry="10" transform="rotate(24 19 30)" fill="url(#mg-bronzeInner)" stroke="#451A03" strokeWidth="1" />
            </g>
            <g transform="translate(352, 304)">
              <path d="M 0 0 L 28 14 C 35 18 35 34 26 42 C 19 48 11 49 6 46 L -22 32 Z" fill="url(#mg-bronzeGrad)" stroke="#78350F" strokeWidth="1.4" />
              <ellipse cx="-11" cy="16" rx="14" ry="20" transform="rotate(24 -11 16)" fill="url(#mg-bronzeGrad)" stroke="#78350F" strokeWidth="1.4" />
              <ellipse cx="18" cy="30" rx="12" ry="17" transform="rotate(24 18 30)" fill="url(#mg-bronzeGrad)" stroke="#78350F" strokeWidth="1.4" />
              <ellipse cx="19" cy="30" rx="7" ry="10" transform="rotate(24 19 30)" fill="url(#mg-bronzeInner)" stroke="#451A03" strokeWidth="1" />
            </g>
          </g>

          {/* 5. Drive & Idler Involute Spur Gears */}
          <g
            id="part-gears"
            className={`pump-part ${activePart === 'gears' ? 'is-active' : ''}`}
            filter="url(#mg-softShadow)"
            onMouseEnter={() => setActivePart('gears')}
            onMouseLeave={() => setActivePart(null)}
            onClick={() => setActivePart('gears')}
          >
            <g transform="translate(454, 344)">
              <path d="M -46 -22 L -16 -7 L -22 7 L -52 -8 Z" fill="url(#mg-steelBody)" stroke="#0F172A" strokeWidth="1.3" />
              <g ref={idlerGearRef} />
              <path d="M 20 8 L 54 25 L 46 41 L 12 24 Z" fill="url(#mg-steelBody)" stroke="#0F172A" strokeWidth="1.3" />
              <ellipse cx="50" cy="33" rx="6.5" ry="9.5" transform="rotate(25 50 33)" fill="#94A3B8" stroke="#0F172A" strokeWidth="1.3" />
            </g>
            <g transform="translate(454, 270)">
              <path d="M -46 -22 L -16 -7 L -22 7 L -52 -8 Z" fill="url(#mg-steelBody)" stroke="#0F172A" strokeWidth="1.3" />
              <g ref={driveGearRef} />
              <path d="M 20 8 L 62 29 L 54 45 L 12 24 Z" fill="url(#mg-steelBody)" stroke="#0F172A" strokeWidth="1.3" />
              <path d="M 32 14 L 50 23 L 48 27 L 30 18 Z" fill="#0F172A" />
              <ellipse cx="58" cy="37" rx="6.5" ry="9.5" transform="rotate(25 58 37)" fill="#94A3B8" stroke="#0F172A" strokeWidth="1.3" />
            </g>
          </g>

          {/* 6. Main Pump Housing */}
          <g
            id="part-housing"
            className={`pump-part ${activePart === 'housing' ? 'is-active' : ''}`}
            filter="url(#mg-softShadow)"
            onMouseEnter={() => setActivePart('housing')}
            onMouseLeave={() => setActivePart(null)}
            onClick={() => setActivePart('housing')}
          >
            <path d="M 556 304 L 626 264 C 636 258 646 259 656 264 L 716 294 C 724 298 728 304 728 314 L 642 362 L 556 318 Z" fill="url(#mg-aluTop)" stroke="#0F172A" strokeWidth="1.6" />
            <path d="M 642 362 L 728 314 L 728 456 C 728 466 723 474 714 479 L 642 520 Z" fill="url(#mg-aluSide)" stroke="#0F172A" strokeWidth="1.6" />
            <path d="M 664 388 L 712 360 C 718 357 723 361 723 369 L 723 434 C 723 441 718 449 712 453 L 664 480 C 658 483 653 479 653 471 L 653 406 C 653 399 658 391 664 388 Z" fill="url(#mg-aluTop)" stroke="#1E293B" strokeWidth="1.3" />
            <ellipse cx="688" cy="420" rx="16" ry="23" transform="rotate(14 688 420)" fill="#475569" stroke="#0F172A" strokeWidth="1.4" />
            <ellipse cx="690" cy="420" rx="10" ry="15" transform="rotate(14 690 420)" fill="#1E293B" />
            <path d="M 556 318 C 556 308 564 302 574 307 L 632 336 C 642 341 648 352 648 364 L 648 504 C 648 516 639 522 628 517 L 570 488 C 561 483 556 472 556 460 Z" fill="url(#mg-aluTop)" stroke="#0F172A" strokeWidth="1.6" />
            <path d="M 568 350 C 568 320 632 336 632 376 L 632 468 C 632 504 568 488 568 450 Z" fill="none" stroke="#334155" strokeWidth="3.5" />
            <ellipse cx="600" cy="382" rx="24" ry="34" transform="rotate(-18 600 382)" fill="url(#mg-aluDark)" stroke="#1E293B" strokeWidth="1.4" />
            <ellipse cx="600" cy="442" rx="24" ry="34" transform="rotate(-18 600 442)" fill="url(#mg-aluDark)" stroke="#1E293B" strokeWidth="1.4" />
            <path d="M 580 398 L 620 416 L 620 434 L 580 416 Z" fill="url(#mg-aluDark)" />
            <ellipse cx="606" cy="384" rx="16" ry="25" transform="rotate(-18 606 384)" fill="#64748B" opacity="0.55" />
            <ellipse cx="606" cy="444" rx="16" ry="25" transform="rotate(-18 606 444)" fill="#64748B" opacity="0.55" />
            <circle cx="570" cy="322" r="4.5" fill="#475569" stroke="#0F172A" strokeWidth="1" />
            <circle cx="634" cy="354" r="4.5" fill="#475569" stroke="#0F172A" strokeWidth="1" />
            <circle cx="570" cy="472" r="4.5" fill="#475569" stroke="#0F172A" strokeWidth="1" />
            <circle cx="634" cy="504" r="4.5" fill="#475569" stroke="#0F172A" strokeWidth="1" />
          </g>

          {/* 7. Rear Bronze Sleeve Bearings */}
          <g
            id="part-rear-bearings"
            className={`pump-part ${activePart === 'rear-bearings' ? 'is-active' : ''}`}
            filter="url(#mg-softShadow)"
            onMouseEnter={() => setActivePart('rear-bearings')}
            onMouseLeave={() => setActivePart(null)}
            onClick={() => setActivePart('rear-bearings')}
          >
            <g transform="translate(766, 434)">
              <path d="M 0 0 L 28 14 C 35 18 35 34 26 42 C 19 48 11 49 6 46 L -22 32 Z" fill="url(#mg-bronzeGrad)" stroke="#78350F" strokeWidth="1.4" />
              <ellipse cx="-11" cy="16" rx="14" ry="20" transform="rotate(24 -11 16)" fill="url(#mg-bronzeGrad)" stroke="#78350F" strokeWidth="1.4" />
              <ellipse cx="18" cy="30" rx="12" ry="17" transform="rotate(24 18 30)" fill="url(#mg-bronzeGrad)" stroke="#78350F" strokeWidth="1.4" />
              <ellipse cx="19" cy="30" rx="7" ry="10" transform="rotate(24 19 30)" fill="url(#mg-bronzeInner)" stroke="#451A03" strokeWidth="1" />
            </g>
            <g transform="translate(766, 506)">
              <path d="M 0 0 L 28 14 C 35 18 35 34 26 42 C 19 48 11 49 6 46 L -22 32 Z" fill="url(#mg-bronzeGrad)" stroke="#78350F" strokeWidth="1.4" />
              <ellipse cx="-11" cy="16" rx="14" ry="20" transform="rotate(24 -11 16)" fill="url(#mg-bronzeGrad)" stroke="#78350F" strokeWidth="1.4" />
              <ellipse cx="18" cy="30" rx="12" ry="17" transform="rotate(24 18 30)" fill="url(#mg-bronzeGrad)" stroke="#78350F" strokeWidth="1.4" />
              <ellipse cx="19" cy="30" rx="7" ry="10" transform="rotate(24 19 30)" fill="url(#mg-bronzeInner)" stroke="#451A03" strokeWidth="1" />
            </g>
          </g>

          {/* 8. Rear Elastomer O-Ring Seal */}
          <g
            id="part-rear-oring"
            className={`pump-part ${activePart === 'rear-oring' ? 'is-active' : ''}`}
            filter="url(#mg-softShadow)"
            onMouseEnter={() => setActivePart('rear-oring')}
            onMouseLeave={() => setActivePart(null)}
            onClick={() => setActivePart('rear-oring')}
          >
            <path d="M 818 470 C 818 442 862 430 872 464 L 872 560 C 872 592 818 608 818 574 Z" fill="none" stroke="#0F172A" strokeWidth="9" strokeLinejoin="round" />
            <path d="M 818 470 C 818 442 862 430 872 464 L 872 560 C 872 592 818 608 818 574 Z" fill="none" stroke="#475569" strokeWidth="2" strokeDasharray="14 22" opacity="0.55" />
          </g>

          {/* 9. Rear Cover Plate */}
          <g
            id="part-rear-cover"
            className={`pump-part ${activePart === 'rear-cover' ? 'is-active' : ''}`}
            filter="url(#mg-softShadow)"
            onMouseEnter={() => setActivePart('rear-cover')}
            onMouseLeave={() => setActivePart(null)}
            onClick={() => setActivePart('rear-cover')}
          >
            <path d="M 874 480 L 941 442 C 950 437 961 442 961 454 L 961 576 C 961 588 952 600 941 606 L 874 644 C 864 649 854 644 854 632 L 854 510 C 854 498 863 486 874 480 Z" fill="url(#mg-aluDark)" stroke="#0F172A" strokeWidth="1.6" />
            <path d="M 862 474 L 929 436 C 938 431 949 436 949 448 L 949 570 C 949 582 940 594 929 600 L 862 638 C 852 643 842 638 842 626 L 842 504 C 842 492 851 480 862 474 Z" fill="url(#mg-aluTop)" stroke="#0F172A" strokeWidth="1.6" />
            <circle cx="858" cy="493" r="4.5" fill="#475569" stroke="#0F172A" strokeWidth="1" />
            <circle cx="933" cy="450" r="4.5" fill="#475569" stroke="#0F172A" strokeWidth="1" />
            <circle cx="858" cy="620" r="4.5" fill="#475569" stroke="#0F172A" strokeWidth="1" />
            <circle cx="933" cy="577" r="4.5" fill="#475569" stroke="#0F172A" strokeWidth="1" />
          </g>

          {/* 10. M6 Washers & Hex Nuts */}
          <g
            id="part-fasteners"
            className={`pump-part ${activePart === 'fasteners' ? 'is-active' : ''}`}
            filter="url(#mg-softShadow)"
            onMouseEnter={() => setActivePart('fasteners')}
            onMouseLeave={() => setActivePart(null)}
            onClick={() => setActivePart('fasteners')}
          >
            <g transform="translate(976, 476)">
              <ellipse cx="0" cy="0" rx="8" ry="11" transform="rotate(20)" fill="none" stroke="#475569" strokeWidth="3.5" />
              <polygon points="24,-10 34,-5 36,8 28,16 18,11 16,-2" fill="url(#mg-aluSide)" stroke="#0F172A" strokeWidth="1.4" />
              <circle cx="26" cy="3" r="4" fill="#334155" />
            </g>
            <g transform="translate(976, 588)">
              <ellipse cx="0" cy="0" rx="8" ry="11" transform="rotate(20)" fill="none" stroke="#475569" strokeWidth="3.5" />
              <polygon points="24,-10 34,-5 36,8 28,16 18,11 16,-2" fill="url(#mg-aluSide)" stroke="#0F172A" strokeWidth="1.4" />
              <circle cx="26" cy="3" r="4" fill="#334155" />
            </g>
            <g transform="translate(918, 636)">
              <ellipse cx="0" cy="0" rx="8" ry="11" transform="rotate(20)" fill="none" stroke="#475569" strokeWidth="3.5" />
              <polygon points="24,-10 34,-5 36,8 28,16 18,11 16,-2" fill="url(#mg-aluSide)" stroke="#0F172A" strokeWidth="1.4" />
              <circle cx="26" cy="3" r="4" fill="#334155" />
            </g>
          </g>

          {/* Engineering Callouts */}
          <g
            fontFamily="'JetBrains Mono', monospace"
            fontSize="12"
            fontWeight="600"
            fill="#0F172A"
            style={{ opacity: labelsVisible ? 1 : 0 }}
          >
            {[
              {
                key: 'front-cover',
                content: (
                  <>
                    <polyline className="callout-line" points="282,152 320,104 344,104" fill="none" stroke="#2563EB" strokeWidth="1.4" markerStart="url(#mg-blueArrow)" />
                    <text className="callout-text" x="350" y="101">FRONT COVER</text>
                    <text className="callout-text" x="350" y="116" fill="#475569" fontSize="11" fontWeight="500">(AL 6061-T6)</text>
                  </>
                ),
              },
              {
                key: 'front-oring',
                content: (
                  <>
                    <polyline className="callout-line" points="326,196 364,154 388,154" fill="none" stroke="#2563EB" strokeWidth="1.4" markerStart="url(#mg-blueArrow)" />
                    <text className="callout-text" x="394" y="151">ELASTOMER O-RING</text>
                    <text className="callout-text" x="394" y="166" fill="#475569" fontSize="11" fontWeight="500">(FKM 70A)</text>
                  </>
                ),
              },
              {
                key: 'front-bearings',
                content: (
                  <>
                    <polyline className="callout-line" points="376,244 416,198 440,198" fill="none" stroke="#2563EB" strokeWidth="1.4" markerStart="url(#mg-blueArrow)" />
                    <text className="callout-text" x="446" y="195">BRONZE BEARING</text>
                    <text className="callout-text" x="446" y="210" fill="#475569" fontSize="11" fontWeight="500">(SAE 660)</text>
                    <polyline className="callout-line" points="354,344 316,406 296,406" fill="none" stroke="#2563EB" strokeWidth="1.4" markerStart="url(#mg-blueArrow)" />
                    <text className="callout-text" x="290" y="403" textAnchor="end">Ø16.0 H7</text>
                    <text className="callout-text" x="290" y="418" textAnchor="end" fill="#475569" fontSize="11" fontWeight="500">BUSHING</text>
                  </>
                ),
              },
              {
                key: 'gears',
                content: (
                  <>
                    <polyline className="callout-line" points="482,258 518,214 540,214" fill="none" stroke="#2563EB" strokeWidth="1.4" markerStart="url(#mg-blueArrow)" />
                    <text className="callout-text" x="546" y="211">DRIVE GEAR</text>
                    <text className="callout-text" x="546" y="226" fill="#475569" fontSize="11" fontWeight="500">(4140 STEEL)</text>
                    <polyline className="callout-line" points="438,392 396,458 374,458" fill="none" stroke="#2563EB" strokeWidth="1.4" markerStart="url(#mg-blueArrow)" />
                    <text className="callout-text" x="368" y="455" textAnchor="end">IDLER GEAR</text>
                    <text className="callout-text" x="368" y="470" textAnchor="end" fill="#475569" fontSize="11" fontWeight="500">(4140 STEEL)</text>
                  </>
                ),
              },
              {
                key: 'housing',
                content: (
                  <>
                    <polyline className="callout-line" points="642,292 642,164 662,164" fill="none" stroke="#2563EB" strokeWidth="1.4" />
                    <circle cx="642" cy="292" r="3" fill="#2563EB" />
                    <text className="callout-text" x="668" y="161">PUMP HOUSING</text>
                    <text className="callout-text" x="668" y="176" fill="#475569" fontSize="11" fontWeight="500">(AL 6061-T6)</text>
                    <line className="callout-line" x1="558" y1="296" x2="634" y2="252" stroke="#2563EB" strokeWidth="1.2" markerStart="url(#mg-blueArrow)" markerEnd="url(#mg-blueArrow)" />
                    <text className="callout-text" x="588" y="264" fill="#2563EB" fontSize="11" transform="rotate(-30 588 264)">52.0 ±0.05</text>
                    <line className="callout-line" x1="650" y1="252" x2="726" y2="290" stroke="#2563EB" strokeWidth="1.2" markerStart="url(#mg-blueArrow)" markerEnd="url(#mg-blueArrow)" />
                    <text className="callout-text" x="668" y="256" fill="#2563EB" fontSize="11" transform="rotate(26 668 256)">40.0 ±0.05</text>
                    <line className="callout-line" x1="744" y1="316" x2="744" y2="462" stroke="#2563EB" strokeWidth="1.2" markerStart="url(#mg-blueArrow)" markerEnd="url(#mg-blueArrow)" />
                    <text className="callout-text" x="756" y="420" fill="#2563EB" fontSize="11" transform="rotate(-90 756 420)">76.0 ±0.10</text>
                    <line className="callout-line" x1="556" y1="510" x2="646" y2="554" stroke="#2563EB" strokeWidth="1.2" markerStart="url(#mg-blueArrow)" markerEnd="url(#mg-blueArrow)" />
                    <text className="callout-text" x="576" y="514" fill="#2563EB" fontSize="11" transform="rotate(26 576 514)">38.0 ±0.05</text>
                  </>
                ),
              },
              {
                key: 'rear-bearings',
                content: (
                  <>
                    <polyline className="callout-line" points="784,432 824,376 846,376" fill="none" stroke="#2563EB" strokeWidth="1.4" markerStart="url(#mg-blueArrow)" />
                    <text className="callout-text" x="852" y="373">SLEEVE BEARING</text>
                    <text className="callout-text" x="852" y="388" fill="#475569" fontSize="11" fontWeight="500">(SAE 660 BRONZE)</text>
                    <polyline className="callout-line" points="762,554 714,616 692,616" fill="none" stroke="#2563EB" strokeWidth="1.4" markerStart="url(#mg-blueArrow)" />
                    <text className="callout-text" x="686" y="620" textAnchor="end">PRESS-FIT Ø16.0</text>
                  </>
                ),
              },
              {
                key: 'rear-oring',
                content: (
                  <>
                    <polyline className="callout-line" points="826,584 780,652 756,652" fill="none" stroke="#2563EB" strokeWidth="1.4" markerStart="url(#mg-blueArrow)" />
                    <text className="callout-text" x="750" y="656" textAnchor="end">REAR O-RING SEAL</text>
                  </>
                ),
              },
              {
                key: 'fasteners',
                content: (
                  <>
                    <polyline className="callout-line" points="914,650 886,690 862,690" fill="none" stroke="#2563EB" strokeWidth="1.4" markerStart="url(#mg-blueArrow)" />
                    <text className="callout-text" x="856" y="694" textAnchor="end">M6 WASHER &amp; HEX NUT</text>
                  </>
                ),
              },
            ].map((grp) => {
              const cls = activePart
                ? activePart === grp.key
                  ? 'callout-group callout-highlighted'
                  : 'callout-group callout-dimmed'
                : 'callout-group';
              return (
                <g key={grp.key} className={cls}>
                  {grp.content}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Compact Spec & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2 text-[11px]">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: currentSpec?.color ?? '#2563EB' }}
          />
          <span className="truncate font-semibold text-[#0F172A]">
            {currentSpec ? currentSpec.title : 'Hover a part for specs'}
          </span>
          {currentSpec && (
            <span className="hidden rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 sm:inline">
              {currentSpec.tol}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={runExplodeOnce}
            className="rounded border border-slate-200 px-2 py-0.5 font-medium text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            Replay
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !labelsVisible;
              setLabelsVisible(next);
              if (hasAnimatedRef.current) setCalloutsShown(next, next);
            }}
            className={`rounded border px-2 py-0.5 font-medium ${
              labelsVisible
                ? 'border-[#2563EB]/40 bg-blue-50 text-[#2563EB]'
                : 'border-slate-200 text-slate-600'
            }`}
          >
            Labels
          </button>
        </div>
      </div>
    </div>
  );
}
