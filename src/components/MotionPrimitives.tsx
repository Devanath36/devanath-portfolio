import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

export type RevealVariant = 'up' | 'soft' | 'left' | 'right' | 'scale';

// Shared singleton IntersectionObserver so dozens of section elements stay lightweight
const revealCallbacks = new WeakMap<Element, () => void>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.94) {
            const cb = revealCallbacks.get(entry.target);
            if (cb) {
              cb();
              revealCallbacks.delete(entry.target);
            }
            observer.unobserve(entry.target);
          }
        }
      },
      {threshold: 0.06, rootMargin: '0px 0px -48px 0px'}
    );
  }
  return sharedObserver;
}

function observeRevealElement(node: Element, onReveal: () => void): () => void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const observer = getSharedObserver();

  if (prefersReduced || !observer) {
    onReveal();
    return () => {};
  }

  // Reveal immediately if element is already above or well inside the viewport (e.g., anchor jump / refresh)
  const rect = node.getBoundingClientRect();
  if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
    const raf = window.requestAnimationFrame(onReveal);
    return () => window.cancelAnimationFrame(raf);
  }

  revealCallbacks.set(node, onReveal);
  observer.observe(node);

  return () => {
    revealCallbacks.delete(node);
    observer.unobserve(node);
  };
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  durationMs?: number;
  variant?: RevealVariant;
}

export function Reveal({
  children,
  className = '',
  delayMs = 0,
  durationMs,
  variant = 'up',
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    return observeRevealElement(node, () => setVisible(true));
  }, []);

  const clampedDelay = Math.min(Math.max(delayMs, 0), 560);
  const style: CSSProperties = {
    ...(clampedDelay ? {transitionDelay: `${clampedDelay}ms`} : {}),
    ...(durationMs ? ({'--reveal-duration': `${durationMs}ms`} as CSSProperties) : {}),
  };

  return (
    <div
      ref={ref}
      style={style}
      className={`reveal-base reveal-${variant} ${visible ? 'reveal-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

interface SectionDividerProps {
  className?: string;
}

export function SectionDivider({className = 'mb-10 md:mb-12'}: SectionDividerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    return observeRevealElement(node, () => setVisible(true));
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`divider-rose ${visible ? 'divider-visible' : ''} ${className}`}
    />
  );
}

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  maxTilt?: number;
  liftPx?: number;
  scaleHover?: number;
  perspective?: number;
  borderGlow?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

interface TiltPhysicsState {
  hovering: boolean;
  rafId: number;
  lastTime: number;
  targetRotX: number;
  targetRotY: number;
  currentRotX: number;
  currentRotY: number;
  targetLift: number;
  currentLift: number;
  targetScale: number;
  currentScale: number;
  targetPx: number;
  targetPy: number;
  currentPx: number;
  currentPy: number;
  width: number;
  height: number;
}

export function TiltCard({
  children,
  className = '',
  innerClassName = '',
  maxTilt = 3.5,
  liftPx = 3,
  scaleHover = 1.008,
  perspective = 960,
  borderGlow = false,
  disabled = false,
  onClick,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<TiltPhysicsState>({
    hovering: false,
    rafId: 0,
    lastTime: 0,
    targetRotX: 0,
    targetRotY: 0,
    currentRotX: 0,
    currentRotY: 0,
    targetLift: 0,
    currentLift: 0,
    targetScale: 1,
    currentScale: 1,
    targetPx: 0,
    targetPy: 0,
    currentPx: 0,
    currentPy: 0,
    width: 1,
    height: 1,
  });

  const canUseFinePointer = () => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  };

  const canTilt = () => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return canUseFinePointer();
  };

  const startLoop = () => {
    const s = stateRef.current;
    if (s.rafId) return;
    s.lastTime = performance.now();
    cardRef.current?.classList.add('is-tilting');

    const step = (now: number) => {
      const el = cardRef.current;
      if (!el) {
        s.rafId = 0;
        return;
      }

      const dt = Math.min(Math.max((now - s.lastTime) / 1000, 0.001), 0.05);
      s.lastTime = now;

      // Frame-rate independent exponential smoothing:
      // responsive follow while hovering, velvety settle when returning to rest
      const tiltEase = 1 - Math.exp(-(s.hovering ? 12.5 : 7.2) * dt);
      const glowEase = 1 - Math.exp(-16 * dt);

      s.currentRotX += (s.targetRotX - s.currentRotX) * tiltEase;
      s.currentRotY += (s.targetRotY - s.currentRotY) * tiltEase;
      s.currentLift += (s.targetLift - s.currentLift) * tiltEase;
      s.currentScale += (s.targetScale - s.currentScale) * tiltEase;
      s.currentPx += (s.targetPx - s.currentPx) * glowEase;
      s.currentPy += (s.targetPy - s.currentPy) * glowEase;

      el.style.transform = `perspective(${perspective}px) rotateX(${s.currentRotX.toFixed(3)}deg) rotateY(${s.currentRotY.toFixed(3)}deg) translate3d(0, ${s.currentLift.toFixed(2)}px, 0) scale3d(${s.currentScale.toFixed(4)}, ${s.currentScale.toFixed(4)}, 1)`;

      if (borderGlow) {
        el.style.setProperty('--glow-x', `${s.currentPx.toFixed(1)}px`);
        el.style.setProperty('--glow-y', `${s.currentPy.toFixed(1)}px`);
        const normX = s.width > 0 ? s.currentPx / s.width - 0.5 : 0;
        const normY = s.height > 0 ? s.currentPy / s.height - 0.5 : 0;
        el.style.setProperty('--parallax-x', `${(normX * 14).toFixed(2)}px`);
        el.style.setProperty('--parallax-y', `${(normY * 14).toFixed(2)}px`);
      }

      if (sheenRef.current) {
        sheenRef.current.style.background = borderGlow
          ? `radial-gradient(240px circle at ${s.currentPx.toFixed(1)}px ${s.currentPy.toFixed(1)}px, rgba(248, 238, 231, 0.2), rgba(231, 184, 168, 0.1) 42%, transparent 72%), radial-gradient(560px circle at ${s.currentPx.toFixed(1)}px ${s.currentPy.toFixed(1)}px, rgba(183, 110, 121, 0.18), rgba(100, 26, 54, 0.08) 44%, transparent 74%)`
          : `radial-gradient(380px circle at ${s.currentPx.toFixed(1)}px ${s.currentPy.toFixed(1)}px, rgba(241, 229, 220, 0.14), rgba(217, 160, 167, 0.06) 36%, transparent 62%)`;
      }

      const settled =
        Math.abs(s.targetRotX - s.currentRotX) < 0.008 &&
        Math.abs(s.targetRotY - s.currentRotY) < 0.008 &&
        Math.abs(s.targetLift - s.currentLift) < 0.02 &&
        Math.abs(s.targetScale - s.currentScale) < 0.0004 &&
        Math.abs(s.targetPx - s.currentPx) < 0.25 &&
        Math.abs(s.targetPy - s.currentPy) < 0.25;

      if (settled) {
        s.currentRotX = s.targetRotX;
        s.currentRotY = s.targetRotY;
        s.currentLift = s.targetLift;
        s.currentScale = s.targetScale;
        s.currentPx = s.targetPx;
        s.currentPy = s.targetPy;
        if (!s.hovering) {
          el.style.transform = '';
          el.style.setProperty('--parallax-x', '0px');
          el.style.setProperty('--parallax-y', '0px');
          el.classList.remove('is-tilting');
        }
        s.rafId = 0;
        return;
      }

      s.rafId = window.requestAnimationFrame(step);
    };

    s.rafId = window.requestAnimationFrame(step);
  };

  // Smoothly return cards to flat when interaction is disabled (e.g. during carousel drag)
  useEffect(() => {
    if (!disabled) return;
    const s = stateRef.current;
    s.hovering = false;
    s.targetRotX = 0;
    s.targetRotY = 0;
    s.targetLift = 0;
    s.targetScale = 1;
    if (s.rafId || s.currentRotX !== 0 || s.currentRotY !== 0 || s.currentLift !== 0) {
      startLoop();
    }
  }, [disabled]);

  useEffect(() => {
    const s = stateRef.current;
    return () => {
      if (s.rafId) {
        window.cancelAnimationFrame(s.rafId);
        s.rafId = 0;
      }
    };
  }, []);

  const updateTargets = (event: ReactPointerEvent<HTMLDivElement>, snapGlow: boolean) => {
    const el = cardRef.current;
    if (!el || disabled || !canUseFinePointer()) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const nx = Math.max(-0.5, Math.min(0.5, px / rect.width - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, py / rect.height - 0.5));

    const s = stateRef.current;
    s.width = rect.width;
    s.height = rect.height;
    s.hovering = true;
    s.targetPx = px;
    s.targetPy = py;

    if (snapGlow) {
      s.currentPx = px;
      s.currentPy = py;
      if (borderGlow) {
        el.style.setProperty('--glow-x', `${px.toFixed(1)}px`);
        el.style.setProperty('--glow-y', `${py.toFixed(1)}px`);
      }
    }

    if (canTilt()) {
      // Softly curve the edge deflection so corners feel poised and fluid
      const easeX = nx * 2;
      const easeY = ny * 2;
      s.targetRotY = easeX * maxTilt;
      s.targetRotX = -easeY * maxTilt;
      s.targetLift = -liftPx;
      s.targetScale = scaleHover;
      startLoop();
    } else if (sheenRef.current) {
      sheenRef.current.style.background = `radial-gradient(380px circle at ${px.toFixed(1)}px ${py.toFixed(1)}px, rgba(231, 184, 168, 0.12), transparent 60%)`;
    }
  };

  const handlePointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    updateTargets(event, true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    updateTargets(event, false);
  };

  const handlePointerLeave = () => {
    const s = stateRef.current;
    s.hovering = false;
    s.targetRotX = 0;
    s.targetRotY = 0;
    s.targetLift = 0;
    s.targetScale = 1;
    if (canTilt()) {
      startLoop();
    }
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`tilt-card ${borderGlow ? 'tilt-card-glow' : ''} ${className}`}
    >
      {borderGlow ? (
        <>
          <div aria-hidden="true" className="tilt-card-border-halo" />
          <div className={`relative z-10 flex h-full flex-col overflow-hidden rounded-[inherit] ${innerClassName}`}>
            <div ref={sheenRef} aria-hidden="true" className="tilt-card-sheen" />
            {children}
          </div>
          <div aria-hidden="true" className="tilt-card-border-glow" />
        </>
      ) : (
        <>
          <div ref={sheenRef} aria-hidden="true" className="tilt-card-sheen" />
          {children}
        </>
      )}
    </div>
  );
}
