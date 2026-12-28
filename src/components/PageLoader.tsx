import { useEffect, useState } from 'react';

export function PageLoader() {
  const [phase, setPhase] = useState<'reveal' | 'merge' | 'done'>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return 'done';
    }
    return 'reveal';
  });

  const [mergeStyle, setMergeStyle] = useState<React.CSSProperties>({});

  useEffect(() => {
    if (phase === 'done') return;

    const revealTimer = window.setTimeout(() => {
      const targetEl = document.getElementById('navbar-brand-logo');
      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        const targetCenterX = rect.left + rect.width / 2;
        const targetCenterY = rect.top + rect.height / 2;
        const dx = targetCenterX - centerX;
        const dy = targetCenterY - centerY;
        const scale = rect.width / 128;

        setMergeStyle({
          transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
        });
      } else {
        setMergeStyle({ transform: 'scale(0.3)', opacity: 0 });
      }
      setPhase('merge');
    }, 1500);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, 2550);

    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-1000 ${
        phase === 'merge' ? 'pointer-events-none bg-white/0' : 'bg-white'
      }`}
    >
      <div
        style={phase === 'merge' ? mergeStyle : undefined}
        className={`flex h-32 w-32 items-center justify-center transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          phase === 'merge' ? 'opacity-15' : 'opacity-100'
        }`}
      >
        <img
          src="/mategraph-loader.svg"
          alt=""
          className="h-32 w-32 select-none"
        />
      </div>
    </div>
  );
}
