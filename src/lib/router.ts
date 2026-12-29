import {useCallback, useEffect, useState} from 'react';

export function normalizePath(rawPath: string): string {
  const cleaned = rawPath.split('?')[0].split('#')[0].replace(/\/+$/, '');
  return cleaned || '/';
}

export function isFreelancingPath(pathname: string): boolean {
  const normalized = normalizePath(pathname);
  return normalized === '/freelancing' || normalized.startsWith('/freelancing/');
}

export function navigateTo(to: string): void {
  if (typeof window === 'undefined') return;

  const [pathAndQuery, hash] = to.split('#');
  const targetPath = pathAndQuery || '/';
  const nextUrl = hash ? `${targetPath}#${hash}` : targetPath;

  const currentFull = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (currentFull !== nextUrl) {
    window.history.pushState({}, '', nextUrl);
  }

  window.dispatchEvent(new Event('app:navigate'));

  if (hash) {
    window.requestAnimationFrame(() => {
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
    });
  } else {
    window.scrollTo({top: 0, behavior: 'auto'});
  }
}

export function usePathname(): {
  pathname: string;
  navigate: (to: string) => void;
} {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );

  useEffect(() => {
    const sync = () => {
      setPathname(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('app:navigate', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('app:navigate', sync);
    };
  }, []);

  const navigate = useCallback((to: string) => {
    navigateTo(to);
  }, []);

  return {pathname, navigate};
}
