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

export function SectionDivider({className = 'mb-20'}: SectionDividerProps) {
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
  maxTilt?: number;
  onClick?: () => void;
}

export function TiltCard({children, className = '', maxTilt = 3.5, onClick}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  const canTilt = () => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || !canTilt()) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - y) * maxTilt * 2;
    el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -2px, 0)`;
    if (sheenRef.current) {
      sheenRef.current.style.background = `radial-gradient(420px circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, rgba(231, 184, 168, 0.12), transparent 55%)`;
    }
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`tilt-card ${className}`}
    >
      <div ref={sheenRef} aria-hidden="true" className="tilt-card-sheen" />
      {children}
    </div>
  );
}
