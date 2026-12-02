import React, { Suspense, useEffect, useRef, useState } from 'react';

interface DeferredSectionProps {
  id?: string;
  minHeight: string;
  rootMargin?: string;
  children: React.ReactNode;
}

export default function DeferredSection({
  id,
  minHeight,
  rootMargin = '500px 0px',
  children,
}: DeferredSectionProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [shouldRender, setShouldRender] = useState(() => {
    if (typeof window === 'undefined') return true;
    return Boolean(window.location.hash);
  });

  useEffect(() => {
    if (shouldRender) return;

    const triggerRender = () => setShouldRender(true);

    // If the user clicks any in-page anchor link or changes hash, mount immediately
    const handleHashChange = () => triggerRender();
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]');
      if (anchor) {
        triggerRender();
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    document.addEventListener('click', handleAnchorClick, { capture: true });

    const el = sentinelRef.current;
    let observer: IntersectionObserver | null = null;
    if (el && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            triggerRender();
            observer?.disconnect();
          }
        },
        { rootMargin }
      );
      observer.observe(el);
    } else {
      triggerRender();
    }

    return () => {
      observer?.disconnect();
      window.removeEventListener('hashchange', handleHashChange);
      document.removeEventListener('click', handleAnchorClick, { capture: true });
    };
  }, [shouldRender, rootMargin]);

  if (!shouldRender) {
    return (
      <div
        ref={sentinelRef}
        id={id}
        style={{ minHeight }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div className="relative">
      <Suspense fallback={<div style={{ minHeight }} aria-hidden="true" />}>
        {children}
      </Suspense>
    </div>
  );
}
