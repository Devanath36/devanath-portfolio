import {useEffect, useRef} from 'react';

export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const bar = barRef.current;
      if (!bar) return;

      const docEl = document.documentElement;
      const scrollable = Math.max(docEl.scrollHeight - window.innerHeight, 0);
      const progress = scrollable > 0 ? Math.min(Math.max(window.scrollY / scrollable, 0), 1) : 0;

      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
      bar.style.opacity = progress > 0.002 ? '1' : '0';

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${(progress * 100).toFixed(3)}vw, 0, 0)`;
        glowRef.current.style.opacity = progress > 0.005 ? '1' : '0';
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', scheduleUpdate, {passive: true});
    window.addEventListener('resize', scheduleUpdate, {passive: true});

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] overflow-hidden bg-[#1A060F]/45"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-[#8E4352] via-[#D9A0A7] via-60% to-[#F4EAE3] opacity-0 shadow-[0_0_12px_rgba(231,184,168,0.58)] will-change-transform"
        style={{transform: 'scaleX(0)'}}
      />
      <div
        ref={glowRef}
        className="pointer-events-none absolute top-0 left-0 -ml-8 h-full w-16 bg-gradient-to-r from-transparent via-[#F8EEE7]/90 to-transparent opacity-0 blur-[1px] will-change-transform"
        style={{transform: 'translate3d(0vw, 0, 0)'}}
      />
    </div>
  );
}
