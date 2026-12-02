import { useState, useEffect, useCallback } from 'react';

export function useNavigate() {
  return useCallback((to: string) => {
    if (window.location.pathname === to) return;
    window.history.pushState({}, '', to);
    window.dispatchEvent(new Event('popstate'));
    if (!to.includes('#')) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);
}

export function usePathname() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return pathname;
}
