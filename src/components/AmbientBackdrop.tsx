import {useEffect, useRef} from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  depth: number;
  kind: 'dot' | 'diamond' | 'ring';
  tint: string;
  phase: number;
}

const PARTICLE_TINTS = [
  '231, 184, 168', // champagne
  '217, 160, 167', // rose-soft
  '183, 110, 121', // rose-gold
  '241, 229, 220', // ivory
];

function createParticles(count: number, width: number, height: number): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const roll = Math.random();
    const kind: Particle['kind'] = roll > 0.91 ? 'ring' : roll > 0.78 ? 'diamond' : 'dot';
    const depth = 0.35 + Math.random() * 0.85;
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.24 * depth,
      vy: (Math.random() - 0.5) * 0.22 * depth - 0.04,
      radius: kind === 'ring' ? 3.2 + Math.random() * 2.6 : kind === 'diamond' ? 2.2 + Math.random() * 1.4 : 1.1 + Math.random() * 1.9,
      alpha: (0.18 + Math.random() * 0.42) * Math.min(1, depth + 0.1),
      depth,
      kind,
      tint: PARTICLE_TINTS[i % PARTICLE_TINTS.length],
      phase: Math.random() * Math.PI * 2,
    });
  }
  return particles;
}

/**
 * Shared full-page ambient atmosphere:
 * - Slow-drifting deep burgundy & rose-gold radial gradient light fields
 * - Lightweight 2D canvas particle network with subtle links, geometric accents,
 *   scroll-driven parallax, and gentle fine-pointer response on desktop.
 * - Single RAF loop, pointer-events: none, respects prefers-reduced-motion.
 */
export function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let particles: Particle[] = [];

    const getTargetCount = (w: number) => {
      if (w < 640) return 42;
      if (w < 1024) return 78;
      return 118;
    };

    const getLinkDistance = (w: number) => {
      if (w < 640) return 108;
      if (w < 1024) return 128;
      return 144;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, width < 640 ? 1 : 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = getTargetCount(width);
      if (particles.length === 0) {
        particles = createParticles(targetCount, width, height);
      } else if (particles.length > targetCount) {
        particles = particles.slice(0, targetCount);
      } else {
        while (particles.length < targetCount) {
          particles.push(...createParticles(1, width, height));
        }
      }
    };

    resize();

    let scrollY = window.scrollY;
    let smoothScrollY = scrollY;
    let pointerX = -9999;
    let pointerY = -9999;
    let smoothPointerX = -9999;
    let smoothPointerY = -9999;
    let pointerActive = false;
    let pointerGlow = 0;

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!isFinePointer || prefersReducedMotion) return;
      if (!pointerActive) {
        smoothPointerX = event.clientX;
        smoothPointerY = event.clientY;
      }
      pointerX = event.clientX;
      pointerY = event.clientY;
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (prefersReducedMotion) drawFrame(0);
      }, 120);
    };

    const drawOrbitalArcs = (timeSec: number, parallaxOffset: number) => {
      const centerX = width * 0.78;
      const centerY = height * 0.24 - parallaxOffset * 0.08;
      const baseRadius = Math.min(width, height) * 0.44;

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(timeSec * 0.025);

      ctx.strokeStyle = 'rgba(217, 160, 167, 0.065)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, baseRadius, baseRadius * 0.62, -0.35, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([4, 14]);
      ctx.strokeStyle = 'rgba(231, 184, 168, 0.055)';
      ctx.beginPath();
      ctx.ellipse(0, 0, baseRadius * 1.24, baseRadius * 0.8, 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Secondary distant orbital arc tied to lower scroll depth
      const lowerX = width * 0.14;
      const lowerY = height * 0.78 - ((parallaxOffset * 0.045) % (height * 0.65));
      const lowerRadius = Math.min(width, height) * 0.3;

      ctx.save();
      ctx.translate(lowerX, lowerY);
      ctx.rotate(-timeSec * 0.02);
      ctx.strokeStyle = 'rgba(183, 110, 121, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, lowerRadius, 0.2, Math.PI * 1.45);
      ctx.stroke();
      ctx.restore();
    };

    const drawFrame = (timeMs: number) => {
      const timeSec = timeMs * 0.001;
      smoothScrollY += (scrollY - smoothScrollY) * 0.09;

      if (pointerActive && isFinePointer && !prefersReducedMotion) {
        smoothPointerX += (pointerX - smoothPointerX) * 0.18;
        smoothPointerY += (pointerY - smoothPointerY) * 0.18;
        pointerGlow += (1 - pointerGlow) * 0.12;
      } else {
        pointerGlow += (0 - pointerGlow) * 0.08;
      }

      ctx.clearRect(0, 0, width, height);

      // Delicate background orbital hairlines synced with scroll parallax
      drawOrbitalArcs(timeSec, smoothScrollY);

      // Soft ambient cursor glow halo across the entire page on desktop
      if (pointerGlow > 0.02 && isFinePointer && !prefersReducedMotion) {
        const cursorGrad = ctx.createRadialGradient(
          smoothPointerX,
          smoothPointerY,
          0,
          smoothPointerX,
          smoothPointerY,
          240
        );
        cursorGrad.addColorStop(0, `rgba(231, 184, 168, ${(0.095 * pointerGlow).toFixed(3)})`);
        cursorGrad.addColorStop(0.42, `rgba(183, 110, 121, ${(0.06 * pointerGlow).toFixed(3)})`);
        cursorGrad.addColorStop(1, 'rgba(16, 11, 16, 0)');
        ctx.fillStyle = cursorGrad;
        ctx.beginPath();
        ctx.arc(smoothPointerX, smoothPointerY, 240, 0, Math.PI * 2);
        ctx.fill();
      }

      const linkDist = getLinkDistance(width);
      const linkDistSq = linkDist * linkDist;
      const mouseRadius = 235;
      const mouseRadiusSq = mouseRadius * mouseRadius;
      const repelRadius = 195;
      const repelRadiusSq = repelRadius * repelRadius;

      const renderedX = new Float32Array(particles.length);
      const renderedY = new Float32Array(particles.length);
      const proximityBoost = new Float32Array(particles.length);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -24) p.x = width + 24;
          else if (p.x > width + 24) p.x = -24;
          if (p.y < -24) p.y = height + 24;
          else if (p.y > height + 24) p.y = -24;
        }

        // Scroll parallax wrapped seamlessly across viewport height
        const parallaxShift = smoothScrollY * 0.16 * p.depth;
        let rx = p.x;
        let ry = (((p.y - parallaxShift) % (height + 48)) + (height + 48)) % (height + 48) - 24;

        // Screen-space interactive pointer ripple + subtle permanent drift deflection
        if (pointerGlow > 0.02 && isFinePointer && !prefersReducedMotion) {
          const dx = rx - smoothPointerX;
          const dy = ry - smoothPointerY;
          const dSq = dx * dx + dy * dy;

          if (dSq < mouseRadiusSq) {
            proximityBoost[i] = (1 - Math.sqrt(dSq) / mouseRadius) * pointerGlow;
          }

          if (dSq > 1 && dSq < repelRadiusSq) {
            const dist = Math.sqrt(dSq);
            const falloff = 1 - dist / repelRadius;
            const push = falloff * falloff * 26 * p.depth * pointerGlow;
            const nx = dx / dist;
            const ny = dy / dist;
            rx += nx * push;
            ry += ny * push;
            // Subtle momentum nudge so motion flows smoothly across cursor trails
            p.x += nx * falloff * 0.42 * p.depth * pointerGlow;
            p.y += ny * falloff * 0.36 * p.depth * pointerGlow;
          }
        }

        renderedX[i] = rx;
        renderedY[i] = ry;
      }

      // Draw fine rose-gold network lines between nearby particles
      ctx.lineWidth = 0.78;
      for (let i = 0; i < particles.length; i++) {
        const ax = renderedX[i];
        const ay = renderedY[i];
        const boostA = proximityBoost[i];
        for (let j = i + 1; j < particles.length; j++) {
          const dx = ax - renderedX[j];
          const dy = ay - renderedY[j];
          const dSq = dx * dx + dy * dy;
          if (dSq < linkDistSq) {
            const ratio = 1 - Math.sqrt(dSq) / linkDist;
            const boost = Math.max(boostA, proximityBoost[j]) * 0.18;
            const alpha = ratio * ratio * (0.21 + boost);
            ctx.strokeStyle = `rgba(217, 160, 167, ${Math.min(0.42, alpha).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(renderedX[j], renderedY[j]);
            ctx.stroke();
          }
        }
      }

      // Enhanced mouse-linked constellation hairlines on desktop
      if (pointerGlow > 0.02 && isFinePointer && !prefersReducedMotion) {
        ctx.lineWidth = 0.9;
        for (let i = 0; i < particles.length; i++) {
          const boost = proximityBoost[i];
          if (boost > 0.01) {
            ctx.strokeStyle = `rgba(231, 184, 168, ${(boost * 0.34).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(smoothPointerX, smoothPointerY);
            ctx.lineTo(renderedX[i], renderedY[i]);
            ctx.stroke();
          }
        }
      }

      // Draw particles & delicate geometric accents with proximity brightening
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const x = renderedX[i];
        const y = renderedY[i];
        const boost = proximityBoost[i];
        const pulse = prefersReducedMotion ? 1 : 0.82 + Math.sin(timeSec * 1.2 + p.phase) * 0.18;
        const alpha = Math.min(0.95, p.alpha * pulse + boost * 0.38);
        const radius = p.radius * (1 + boost * 0.42);

        if (p.kind === 'ring') {
          ctx.strokeStyle = `rgba(${p.tint}, ${(alpha * 0.78).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === 'diamond') {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.PI / 4 + (prefersReducedMotion ? 0 : timeSec * 0.14 * p.depth));
          ctx.strokeStyle = `rgba(${p.tint}, ${(alpha * 0.82).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.strokeRect(-radius, -radius, radius * 2, radius * 2);
          ctx.restore();
        } else {
          ctx.fillStyle = `rgba(${p.tint}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();

          // Soft luminous halo on foreground specks or particles illuminated by cursor
          if (p.radius > 2.05 || boost > 0.25) {
            ctx.fillStyle = `rgba(${p.tint}, ${Math.min(0.32, alpha * (0.18 + boost * 0.16)).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, radius * (3 + boost * 1.2), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    let rafId = 0;
    let running = false;

    const loop = (time: number) => {
      if (!running) return;
      drawFrame(time);
      rafId = window.requestAnimationFrame(loop);
    };

    const start = () => {
      if (prefersReducedMotion || running || document.hidden) return;
      running = true;
      rafId = window.requestAnimationFrame(loop);
    };

    const stop = () => {
      running = false;
      window.cancelAnimationFrame(rafId);
    };

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };

    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onResize, {passive: true});
    document.addEventListener('visibilitychange', onVisibilityChange);
    if (isFinePointer && !prefersReducedMotion) {
      window.addEventListener('pointermove', onPointerMove, {passive: true});
      document.addEventListener('pointerleave', onPointerLeave);
    }

    if (prefersReducedMotion) {
      drawFrame(0);
    } else {
      start();
    }

    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#100b10]"
    >
      {/* Slow-moving GPU-composited Burgundy & Rose Gold gradient atmosphere */}
      <div className="ambient-glow-primary absolute -left-[12%] -top-[16%] h-[68vh] w-[72vw] max-w-[980px] rounded-full opacity-75" />
      <div className="ambient-glow-secondary absolute -right-[14%] top-[24%] h-[64vh] w-[62vw] max-w-[860px] rounded-full opacity-60" />
      <div className="ambient-glow-tertiary absolute bottom-[-18%] left-[18%] h-[62vh] w-[68vw] max-w-[920px] rounded-full opacity-55" />

      {/* Subtle architectural vignette framing the viewport edges */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 50% 45%, transparent 30%, rgba(12, 5, 9, 0.58) 100%)',
        }}
      />

      {/* Shared ambient particle network & delicate orbital lines */}
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
