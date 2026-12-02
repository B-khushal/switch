import React, { useEffect, useState } from 'react';
import { Home, Sparkles, PlayCircle, Compass, CalendarCheck } from 'lucide-react';

interface MobileBottomNavProps {
  onOpenScheduler: () => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '#home', icon: Home },
  { id: 'services', label: 'Services', href: '#services', icon: Sparkles },
  { id: 'work', label: 'Work', href: '#work', icon: PlayCircle },
  { id: 'process', label: 'Process', href: '#process', icon: Compass },
] as const;

export default function MobileBottomNav({ onOpenScheduler }: MobileBottomNavProps) {
  const [activeId, setActiveId] = useState<string>('home');

  useEffect(() => {
    const ids = ['home', 'services', 'work', 'process'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
    );

    const observeAll = () => {
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    };

    observeAll();
    const timer = window.setTimeout(observeAll, 1200);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  const handleAnchorClick = (id: string) => {
    setActiveId(id);
  };

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/90 backdrop-blur-xl border-t border-black/10 shadow-[0_-8px_30px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto px-1.5 py-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              onClick={() => handleAnchorClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl transition-colors min-h-[48px] ${
                isActive ? 'text-brand' : 'text-black/55 hover:text-[#111111]'
              }`}
            >
              <Icon size={19} strokeWidth={isActive ? 2.4 : 2} aria-hidden="true" />
              <span className="text-[10px] font-bold leading-none tracking-tight">{item.label}</span>
            </a>
          );
        })}

        <button
          type="button"
          onClick={onOpenScheduler}
          className="flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl bg-brand text-white shadow-md shadow-brand/25 active:scale-95 transition-transform min-h-[48px] cursor-pointer"
          aria-label="Book Discovery Call"
        >
          <CalendarCheck size={19} strokeWidth={2.3} aria-hidden="true" />
          <span className="text-[10px] font-bold leading-none tracking-tight">Book</span>
        </button>
      </div>
    </nav>
  );
}
