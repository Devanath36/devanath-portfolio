import gsap from 'gsap';
import {useCallback, useEffect, useId, useRef, useState} from 'react';
import {portfolioAudio} from '../lib/audioEngine';

export const INTRO_SESSION_KEY = 'portfolio_intro_seen_v1';

interface Point {
  x: number;
  y: number;
}

interface Shard {
  points: Point[]; // Relative to shard centroid
  cx: number;
  cy: number;
  vx: number;
  vy: number;
  vz: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  vrx: number;
  vry: number;
  vrz: number;
  alpha: number;
  shimmerPhase: number;
  tintAlpha: number;
  delay: number;
}

interface CrackBranch {
  segments: Array<{x1: number; y1: number; x2: number; y2: number; depth: number; order: number}>;
}

interface AmbientParticle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
}

function hasSeenIntro(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

function markIntroSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
  } catch {
    // Ignore storage privacy restrictions
  }
}

function buildShatterGeometry(width: number, height: number, isMobile: boolean) {
  const ox = width * 0.5;
  const oy = height * 0.46;
  const maxRadius = Math.hypot(Math.max(ox, width - ox), Math.max(oy, height - oy)) * 1.12;

  const spokeCount = isMobile ? 10 : 14;
  const ringCount = isMobile ? 3 : 4;
  const baseAngles: number[] = [];

  for (let i = 0; i < spokeCount; i++) {
    const jitter = (Math.random() - 0.5) * ((Math.PI * 2) / spokeCount) * 0.42;
    baseAngles.push((i / spokeCount) * Math.PI * 2 + jitter);
  }
  baseAngles.sort((a, b) => a - b);

  // Build radial mesh vertices with natural fracture jitter
  const rings: Point[][] = [];
  const ringRadii = isMobile
    ? [0.16, 0.46, 1.0]
    : [0.13, 0.31, 0.58, 1.0];

  for (let r = 0; r < ringCount; r++) {
    const ringPoints: Point[] = [];
    const baseDist = ringRadii[r] * maxRadius;
    for (let s = 0; s < spokeCount; s++) {
      const angle = baseAngles[s] + (Math.random() - 0.5) * 0.09;
      const distJitter = r === ringCount - 1 ? 1.08 : 0.86 + Math.random() * 0.28;
      ringPoints.push({
        x: ox + Math.cos(angle) * baseDist * distJitter,
        y: oy + Math.sin(angle) * baseDist * distJitter,
      });
    }
    rings.push(ringPoints);
  }

  // Build radial + concentric crack branches for the spreading crack phase
  const crackSegments: CrackBranch['segments'] = [];
  for (let s = 0; s < spokeCount; s++) {
    let prevX = ox;
    let prevY = oy;
    for (let r = 0; r < ringCount; r++) {
      const p = rings[r][s];
      crackSegments.push({
        x1: prevX,
        y1: prevY,
        x2: p.x,
        y2: p.y,
        depth: 0,
        order: r / ringCount,
      });
      prevX = p.x;
      prevY = p.y;
    }
  }

  for (let r = 0; r < ringCount - 1; r++) {
    for (let s = 0; s < spokeCount; s++) {
      const p1 = rings[r][s];
      const p2 = rings[r][(s + 1) % spokeCount];
      crackSegments.push({
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        depth: 1,
        order: (r + 0.55) / ringCount,
      });
      // Fine micro-branch cracks radiating off middle rings
      if (!isMobile && r >= 1 && Math.random() < 0.55) {
        const mx = (p1.x + p2.x) * 0.5;
        const my = (p1.y + p2.y) * 0.5;
        const ang = Math.atan2(my - oy, mx - ox) + (Math.random() - 0.5) * 0.7;
        const len = 36 + Math.random() * 75;
        crackSegments.push({
          x1: mx,
          y1: my,
          x2: mx + Math.cos(ang) * len,
          y2: my + Math.sin(ang) * len,
          depth: 2,
          order: (r + 0.8) / ringCount,
        });
      }
    }
  }

  // Convert radial cells into polygonal 3D shards
  const shards: Shard[] = [];
  const createShard = (poly: Point[], ringIdx: number) => {
    const cx = poly.reduce((acc, p) => acc + p.x, 0) / poly.length;
    const cy = poly.reduce((acc, p) => acc + p.y, 0) / poly.length;
    const dx = cx - ox;
    const dy = cy - oy;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist;
    const ny = dy / dist;
    const speedBase = isMobile ? 540 : 680;
    const speed = speedBase * (0.48 + (1 - ringIdx / ringCount) * 0.58 + Math.random() * 0.45);

    shards.push({
      points: poly.map((p) => ({x: p.x - cx, y: p.y - cy})),
      cx,
      cy,
      vx: nx * speed + (Math.random() - 0.5) * 140,
      vy: ny * speed + (Math.random() - 0.5) * 120 - 40,
      vz: 140 + Math.random() * 320,
      z: 0,
      rotX: 0,
      rotY: 0,
      rotZ: 0,
      vrx: (Math.random() - 0.5) * 4.2,
      vry: (Math.random() - 0.5) * 4.2,
      vrz: (Math.random() - 0.5) * 2.8,
      alpha: 1,
      shimmerPhase: Math.random() * Math.PI * 2,
      tintAlpha: 0.72 + Math.random() * 0.2,
      delay: (ringIdx / ringCount) * 0.08 + Math.random() * 0.05,
    });
  };

  for (let s = 0; s < spokeCount; s++) {
    const sNext = (s + 1) % spokeCount;
    // Inner triangular shard meeting the exact centre
    createShard([{x: ox, y: oy}, rings[0][s], rings[0][sNext]], 0);

    // Outer quadrilateral glass plates
    for (let r = 0; r < ringCount - 1; r++) {
      createShard(
        [rings[r][s], rings[r + 1][s], rings[r + 1][sNext], rings[r][sNext]],
        r + 1
      );
    }
  }

  return {shards, crackSegments, ox, oy};
}

interface IntroPortalProps {
  onComplete?: () => void;
  forceShow?: boolean;
}

export function IntroPortal({onComplete, forceShow = false}: IntroPortalProps) {
  const [visible, setVisible] = useState<boolean>(() => forceShow || !hasSeenIntro());
  const [phase, setPhase] = useState<'idle' | 'cracking' | 'shattering'>('idle');

  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const ringOuterRef = useRef<HTMLDivElement>(null);
  const ringInnerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const rafRef = useRef<number>(0);
  const particleRafRef = useRef<number>(0);
  const phaseRef = useRef<'idle' | 'cracking' | 'shattering'>('idle');
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const finishingRef = useRef<boolean>(false);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const uid = useId().replace(/:/g, '');
  const discGradId = `intro-disc-${uid}`;
  const metalGradId = `intro-metal-${uid}`;
  const ringGradId = `intro-ring-${uid}`;
  const orbitGradId = `intro-orbit-${uid}`;

  const cleanupAll = useCallback(() => {
    window.cancelAnimationFrame(rafRef.current);
    window.cancelAnimationFrame(particleRafRef.current);
    tlRef.current?.kill();
    tlRef.current = null;
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }, []);

  const finishIntro = useCallback(() => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    markIntroSeen();
    cleanupAll();
    setVisible(false);
    onComplete?.();
  }, [cleanupAll, onComplete]);

  // Lock page scroll while intro is active, preload glass-break sound & ensure cleanup on unmount
  useEffect(() => {
    if (!visible) return;
    void portfolioAudio.preloadGlassBreak();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
      cleanupAll();
    };
  }, [visible, cleanupAll]);

  // Ambient entrance choreography with GSAP + subtle particle canvas
  useEffect(() => {
    if (!visible) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set([logoWrapRef.current, contentRef.current], {opacity: 1, y: 0, scale: 1});
        return;
      }

      const introTl = gsap.timeline({defaults: {ease: 'power3.out'}});
      introTl
        .fromTo(
          logoWrapRef.current,
          {opacity: 0, scale: 0.82},
          {opacity: 1, scale: 1, duration: 1.05}
        )
        .fromTo(
          contentRef.current?.querySelectorAll('[data-intro-item]') ?? [],
          {opacity: 0, y: 20},
          {opacity: 1, y: 0, duration: 0.72, stagger: 0.12},
          '-=0.52'
        );

      // Continuous subtle orbital ring rotation
      if (ringOuterRef.current) {
        gsap.to(ringOuterRef.current, {
          rotation: 360,
          duration: 28,
          repeat: -1,
          ease: 'none',
        });
      }
      if (ringInnerRef.current) {
        gsap.to(ringInnerRef.current, {
          rotation: -360,
          duration: 20,
          repeat: -1,
          ease: 'none',
        });
      }
    }, rootRef);

    // Lightweight drifting rose-gold ambient particles
    const canvas = canvasRef.current;
    if (!prefersReduced && canvas) {
      const ctx2d = canvas.getContext('2d');
      if (ctx2d) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const resize = () => {
          const w = window.innerWidth;
          const h = window.innerHeight;
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
          canvas.style.width = `${w}px`;
          canvas.style.height = `${h}px`;
          ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        window.addEventListener('resize', resize);

        const isMobile = window.innerWidth < 768;
        const count = isMobile ? 16 : 32;
        const particles: AmbientParticle[] = Array.from({length: count}, () => ({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          r: 0.9 + Math.random() * 1.9,
          vy: -(0.12 + Math.random() * 0.28),
          vx: (Math.random() - 0.5) * 0.18,
          alpha: 0.16 + Math.random() * 0.42,
          phase: Math.random() * Math.PI * 2,
        }));

        const tickParticles = (now: number) => {
          if (phaseRef.current !== 'idle') return;
          const w = window.innerWidth;
          const h = window.innerHeight;
          ctx2d.clearRect(0, 0, w, h);

          for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -8) p.y = h + 8;
            if (p.x < -8) p.x = w + 8;
            if (p.x > w + 8) p.x = -8;
            const twinkle = 0.65 + 0.35 * Math.sin(now * 0.0016 + p.phase);
            const grad = ctx2d.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
            grad.addColorStop(0, `rgba(248, 238, 231, ${(p.alpha * twinkle).toFixed(3)})`);
            grad.addColorStop(0.5, `rgba(231, 184, 168, ${(p.alpha * twinkle * 0.55).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(183, 110, 121, 0)');
            ctx2d.fillStyle = grad;
            ctx2d.beginPath();
            ctx2d.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
            ctx2d.fill();
          }

          particleRafRef.current = window.requestAnimationFrame(tickParticles);
        };
        particleRafRef.current = window.requestAnimationFrame(tickParticles);

        return () => {
          window.removeEventListener('resize', resize);
          window.cancelAnimationFrame(particleRafRef.current);
          ctx.revert();
        };
      }
    }

    return () => {
      ctx.revert();
    };
  }, [visible]);

  // Allow Escape key to skip intro immediately
  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        finishIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, finishIntro]);

  const handleEnter = useCallback(() => {
    if (phaseRef.current !== 'idle' || phase !== 'idle' || finishingRef.current) return;
    phaseRef.current = 'cracking';

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Synchronize the sharp 1.0s glass-shattering impact directly to the 0.12s visual shatter frame.
    const SHATTER_AT_SEC = 0.12;
    portfolioAudio.playGlassBreak(prefersReduced ? 0 : SHATTER_AT_SEC, 0.65);

    if (prefersReduced) {
      if (rootRef.current) {
        gsap.to(rootRef.current, {
          opacity: 0,
          duration: 0.35,
          ease: 'power2.out',
          onComplete: finishIntro,
        });
      } else {
        finishIntro();
      }
      return;
    }

    window.cancelAnimationFrame(particleRafRef.current);
    setPhase('cracking');

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      finishIntro();
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const isMobile = w < 768;

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const {shards, crackSegments, ox, oy} = buildShatterGeometry(w, h, isMobile);

    const tl = gsap.timeline();
    tlRef.current = tl;

    // Step 1: Brief sharp illumination & clean text fade right into the impact
    tl.to(logoWrapRef.current, {
      scale: 1.12,
      filter: 'brightness(1.75) drop-shadow(0 0 46px rgba(248, 238, 231, 0.9))',
      duration: 0.12,
      ease: 'power2.out',
    });
    tl.to(
      contentRef.current,
      {
        opacity: 0,
        y: -10,
        duration: 0.12,
        ease: 'power2.in',
      },
      0
    );
    if (flashRef.current) {
      tl.fromTo(
        flashRef.current,
        {opacity: 0, scale: 0.35},
        {opacity: 0.92, scale: 1.5, duration: 0.13, ease: 'power2.out'},
        0.04
      );
      tl.to(
        flashRef.current,
        {opacity: 0, scale: 2.3, duration: 0.3, ease: 'power2.in'},
        0.17
      );
    }

    // Step 2: Razor-sharp cracks snap outward instantaneously right as impact hits
    const crackProgress = {value: 0};
    tl.to(
      crackProgress,
      {
        value: 1,
        duration: 0.11,
        ease: 'power3.out',
        onUpdate: () => {
          ctx.clearRect(0, 0, w, h);
          const p = crackProgress.value;
          for (const seg of crackSegments) {
            if (p < seg.order * 0.55) continue;
            const localT = Math.min(1, (p - seg.order * 0.55) / 0.45);
            const ex = seg.x1 + (seg.x2 - seg.x1) * localT;
            const ey = seg.y1 + (seg.y2 - seg.y1) * localT;

            // Soft rose-gold fracture glow
            ctx.beginPath();
            ctx.moveTo(seg.x1, seg.y1);
            ctx.lineTo(ex, ey);
            ctx.strokeStyle =
              seg.depth === 0
                ? 'rgba(231, 184, 168, 0.55)'
                : 'rgba(217, 160, 167, 0.32)';
            ctx.lineWidth = seg.depth === 0 ? 4 : seg.depth === 1 ? 2.4 : 1.4;
            ctx.stroke();

            // Razor-sharp glass highlight edge
            ctx.beginPath();
            ctx.moveTo(seg.x1, seg.y1);
            ctx.lineTo(ex, ey);
            ctx.strokeStyle =
              seg.depth === 0
                ? 'rgba(255, 248, 242, 0.96)'
                : 'rgba(255, 240, 232, 0.78)';
            ctx.lineWidth = seg.depth === 0 ? 1.4 : 0.9;
            ctx.stroke();
          }
        },
      },
      0.01
    );

    // Step 3: Shatter into 3D perspective glass fragments & reveal homepage (~1.0s total)
    tl.add(() => {
      setPhase('shattering');
      if (backdropRef.current) {
        backdropRef.current.style.opacity = '0';
      }
      if (logoWrapRef.current) {
        gsap.to(logoWrapRef.current, {
          opacity: 0,
          scale: 1.55,
          duration: 0.24,
          ease: 'power2.in',
        });
      }
      // Restore page scrolling immediately so transition never feels locked
      document.body.style.overflow = '';

      const startTime = performance.now();
      let lastTime = startTime;
      const totalMs = isMobile ? 860 : 880;
      const gravity = isMobile ? 640 : 720;

      const drawShards = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.04);
        lastTime = now;
        const elapsed = (now - startTime) / 1000;
        const globalT = Math.min(1, (now - startTime) / totalMs);

        ctx.clearRect(0, 0, w, h);

        for (const shard of shards) {
          if (elapsed > shard.delay) {
            shard.vy += gravity * dt;
            shard.cx += shard.vx * dt;
            shard.cy += shard.vy * dt;
            shard.z += shard.vz * dt;
            shard.rotX += shard.vrx * dt;
            shard.rotY += shard.vry * dt;
            shard.rotZ += shard.vrz * dt;
            const fadeT = Math.max(0, (elapsed - shard.delay - 0.14) / (totalMs / 1000 - 0.24));
            shard.alpha = Math.max(0, 1 - Math.pow(fadeT, 1.55));
          }

          if (shard.alpha <= 0.01) continue;

          // Lightweight 3D perspective foreshortening using trig rotations
          const perspectiveScale = 900 / Math.max(220, 900 - shard.z * 0.65);
          const sx = Math.cos(shard.rotY) * perspectiveScale;
          const sy = Math.cos(shard.rotX) * perspectiveScale;
          const cz = Math.cos(shard.rotZ);
          const sz = Math.sin(shard.rotZ);

          ctx.save();
          ctx.translate(shard.cx, shard.cy);
          ctx.transform(cz * sx, sz * sy, -sz * sx, cz * sy, 0, 0);

          ctx.beginPath();
          shard.points.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.closePath();

          // Smoked burgundy glass body
          const reflect = Math.abs(Math.sin(shard.rotX + shard.rotY + shard.shimmerPhase));
          const grad = ctx.createLinearGradient(-45, -45, 55, 55);
          grad.addColorStop(
            0,
            `rgba(${Math.round(52 + reflect * 85)}, ${Math.round(16 + reflect * 54)}, ${Math.round(32 + reflect * 58)}, ${(shard.tintAlpha * shard.alpha).toFixed(3)})`
          );
          grad.addColorStop(
            0.55,
            `rgba(22, 6, 14, ${(shard.tintAlpha * shard.alpha * 0.96).toFixed(3)})`
          );
          grad.addColorStop(
            1,
            `rgba(10, 4, 9, ${(shard.tintAlpha * shard.alpha).toFixed(3)})`
          );
          ctx.fillStyle = grad;
          ctx.fill();

          // Crisp reflective rose-gold specular edge glint
          ctx.strokeStyle = `rgba(248, 224, 212, ${((0.36 + reflect * 0.56) * shard.alpha).toFixed(3)})`;
          ctx.lineWidth = isMobile ? 1.15 : 1.35;
          ctx.stroke();

          ctx.restore();
        }

        // Faint receding central radial bloom on initial break
        if (globalT < 0.35) {
          const bloomAlpha = (1 - globalT / 0.35) * 0.24;
          const bloom = ctx.createRadialGradient(ox, oy, 0, ox, oy, Math.max(w, h) * 0.38);
          bloom.addColorStop(0, `rgba(255, 240, 232, ${bloomAlpha.toFixed(3)})`);
          bloom.addColorStop(0.5, `rgba(217, 160, 167, ${(bloomAlpha * 0.5).toFixed(3)})`);
          bloom.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = bloom;
          ctx.fillRect(0, 0, w, h);
        }

        if (globalT < 1) {
          rafRef.current = window.requestAnimationFrame(drawShards);
        } else {
          finishIntro();
        }
      };

      rafRef.current = window.requestAnimationFrame(drawShards);
    }, SHATTER_AT_SEC);
  }, [phase, finishIntro]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Introduction"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none"
    >
      {/* Solid deep burgundy & obsidian smoked-glass backdrop (fades out exactly on shatter) */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          background:
            'radial-gradient(ellipse 78% 68% at 50% 44%, #3B0D22 0%, #1B0610 48%, #090306 100%)',
        }}
      >
        {/* Subtle diagonal frosted glass specular reflection */}
        <div
          className="absolute inset-0 opacity-35"
          style={{
            background:
              'linear-gradient(125deg, transparent 22%, rgba(248,238,231,0.06) 44%, rgba(231,184,168,0.03) 52%, transparent 72%)',
          }}
        />
      </div>

      {/* Shared High-DPI Canvas for Ambient Particles, Spreading Cracks & 3D Glass Shards */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      />

      {/* Illumination pulse ring behind DN monogram */}
      <div
        ref={flashRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-[46%] z-20 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 blur-2xl sm:h-96 sm:w-96"
        style={{
          background:
            'radial-gradient(circle, rgba(255,248,242,0.92) 0%, rgba(231,184,168,0.58) 42%, rgba(183,110,121,0.22) 66%, transparent 80%)',
        }}
      />

      {/* Visible Skip Intro control */}
      {phase === 'idle' && (
        <button
          type="button"
          onClick={finishIntro}
          className="fixed right-5 top-5 z-40 cursor-pointer rounded-full border border-[#D9A0A7]/32 bg-[#1B0710]/65 px-4 py-2 text-[12.5px] font-medium tracking-[0.06em] text-[#DFCFD5] backdrop-blur-md transition-all duration-200 hover:border-[#E7B8A8]/70 hover:bg-[#320E1F]/85 hover:text-[#F8EEE7] focus-visible:outline-offset-2 sm:right-7 sm:top-6"
        >
          Skip Intro
        </button>
      )}

      {/* Centre Portal Composition */}
      <div className="relative z-30 flex flex-col items-center px-6 text-center">
        {/* Metallic Rose Gold DN Monogram inside Soft Glowing Circular Portal Rings */}
        <div
          ref={logoWrapRef}
          className="relative flex h-40 w-40 items-center justify-center sm:h-48 sm:w-48 md:h-52 md:w-52"
        >
          {/* Ambient radial portal halo */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-8 rounded-full opacity-75 blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(231,184,168,0.4) 0%, rgba(183,110,121,0.22) 45%, transparent 74%)',
            }}
          />

          {/* Outer slowly orbiting dashed arc ring */}
          <div
            ref={ringOuterRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border border-[#E7B8A8]/26"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(248,238,231,0.5) 0deg 34deg, transparent 34deg 180deg, rgba(217,160,167,0.42) 180deg 220deg, transparent 220deg 360deg)',
              WebkitMask:
                'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))',
              mask:
                'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))',
            }}
          />

          {/* Inner counter-rotating fine ring */}
          <div
            ref={ringInnerRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-[#D9A0A7]/32"
          />

          {/* Core DN Monogram matching BrandLogo.tsx identity */}
          <svg
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="DN monogram"
            className="relative h-28 w-28 drop-shadow-[0_10px_28px_rgba(0,0,0,0.68)] sm:h-34 sm:w-34 md:h-36 md:w-36"
          >
            <defs>
              <radialGradient id={discGradId} cx="35%" cy="28%" r="74%">
                <stop offset="0%" stopColor="#561630" />
                <stop offset="56%" stopColor="#240814" />
                <stop offset="100%" stopColor="#0D0409" />
              </radialGradient>
              <linearGradient id={metalGradId} x1="14" y1="16" x2="50" y2="48" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFF6EE" />
                <stop offset="35%" stopColor="#E7B8A8" />
                <stop offset="72%" stopColor="#C9818C" />
                <stop offset="100%" stopColor="#A65A66" />
              </linearGradient>
              <linearGradient id={ringGradId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F8EEE7" stopOpacity="0.82" />
                <stop offset="48%" stopColor="#D9A0A7" stopOpacity="0.58" />
                <stop offset="100%" stopColor="#641A36" stopOpacity="0.78" />
              </linearGradient>
              <linearGradient id={orbitGradId} x1="4" y1="44" x2="60" y2="20" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#B76E79" stopOpacity="0.22" />
                <stop offset="48%" stopColor="#E7B8A8" stopOpacity="0.95" />
                <stop offset="82%" stopColor="#FFF6EE" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#B76E79" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            <circle cx="32" cy="32" r="26" fill={`url(#${discGradId})`} />
            <circle cx="32" cy="32" r="26" stroke={`url(#${ringGradId})`} strokeWidth="1.35" />
            <circle cx="32" cy="32" r="21.5" stroke="#E7B8A8" strokeOpacity="0.2" strokeWidth="0.75" />
            <ellipse
              cx="32"
              cy="32"
              rx="29"
              ry="10.2"
              transform="rotate(-28 32 32)"
              stroke={`url(#${orbitGradId})`}
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <circle cx="53.2" cy="20.4" r="2" fill="#FFF6EE" />
            <circle cx="53.2" cy="20.4" r="4.2" fill="#E7B8A8" fillOpacity="0.32" />
            <g
              stroke={`url(#${metalGradId})`}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16.5 42V22H22.2C27.9 22 31.6 26 31.6 32C31.6 38 27.9 42 22.2 42H16.5Z" />
              <path d="M35.4 42V22L47.5 42V22" />
            </g>
            <g stroke="#FFF6EE" strokeOpacity="0.52" strokeWidth="1" strokeLinecap="round">
              <line x1="32" y1="3.5" x2="32" y2="6.2" />
              <line x1="32" y1="57.8" x2="32" y2="60.5" />
            </g>
          </svg>
        </div>

        {/* Typography & Enter Portal CTA */}
        <div ref={contentRef} className="mt-7 flex flex-col items-center">
          <h1
            data-intro-item
            className="font-editorial text-[clamp(2rem,5.2vw,3.35rem)] font-semibold tracking-[0.22em] text-rose-metallic pl-[0.22em]"
          >
            DEVANATH N
          </h1>
          <p
            data-intro-item
            className="mt-2.5 font-editorial text-[19px] italic tracking-[0.02em] text-[#DFCFD5] sm:text-[22px]"
          >
            Your next experience begins here.
          </p>

          <button
            data-intro-item
            type="button"
            onClick={handleEnter}
            disabled={phase !== 'idle'}
            className="group relative mt-9 inline-flex min-h-[50px] cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[#F8EEE7]/45 bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-8 py-3 text-[13.5px] font-semibold tracking-[0.14em] text-[#1A060F] shadow-[0_14px_38px_-10px_rgba(183,110,121,0.58),0_0_28px_-6px_rgba(231,184,168,0.42)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_18px_46px_-10px_rgba(231,184,168,0.68)] active:translate-y-0 active:scale-[0.98] disabled:cursor-default disabled:opacity-70"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full"
            />
            <span className="relative">ENTER MY PORTFOLIO →</span>
          </button>
        </div>
      </div>
    </div>
  );
}
