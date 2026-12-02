import React, { useState, useEffect } from 'react';
import { motion, useScroll, useMotionValueEvent } from 'motion/react';
import { Menu, X, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  onOpenScheduler?: () => void;
  onOpenAdmin?: () => void;
}

const NAV_LINKS = [
  { name: 'Home', href: '#home' },
  { name: 'Services', href: '#services' },
  { name: 'Work', href: '#work' },
  { name: 'Flywheel', href: '#flywheel' },
  { name: 'Process', href: '#process' },
  { name: 'About', href: '#about' },
  { name: 'Contact', href: '#contact' },
];

export default function Navbar({ onOpenScheduler, onOpenAdmin }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const scrolled = latest > 50;
    setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
  });

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        aria-label="Primary navigation"
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 border-b ${
          isScrolled
            ? 'bg-white/60 backdrop-blur-md border-black/5 shadow-sm py-3.5 sm:py-4'
            : 'bg-white/40 backdrop-blur-md border-black/5 py-4 sm:py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a
            href="#home"
            className="flex items-center gap-2 cursor-pointer shrink-0"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="SWITCH Home"
          >
            <picture>
              <source srcSet="/logo-light.webp" type="image/webp" />
              <img
                src="/image.png"
                alt="Switch Logo"
                width={153}
                height={44}
                fetchPriority="high"
                decoding="async"
                className="h-9 sm:h-10 lg:h-11 w-auto object-contain mix-blend-multiply scale-[1.05] transition-transform duration-300"
              />
            </picture>
          </a>

          {/* Desktop Navigation (lg+ = 1024px+ prevents crowding at 768px tablet) */}
          <div className="hidden lg:flex items-center space-x-6 xl:space-x-7">
            {NAV_LINKS.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-sm font-medium text-black/80 hover:text-brand transition-colors duration-300 relative group whitespace-nowrap"
              >
                {item.name}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand rounded-full transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </div>

          {/* Desktop Actions (lg+) */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="p-2.5 rounded-full bg-[#FAFAFA] border border-black/10 text-black/60 hover:text-brand hover:border-brand/30 transition-all cursor-pointer"
                title="Open Enterprise Admin Dashboard"
                aria-label="Open Enterprise Admin Dashboard"
              >
                <ShieldCheck size={18} />
              </button>
            )}

            <button
              type="button"
              onClick={onOpenScheduler}
              className="flex items-center justify-center bg-[#111111] text-white text-sm font-semibold px-6 py-2.5 rounded-full hover:bg-brand shadow-lg shadow-black/10 transition-all duration-300 cursor-pointer whitespace-nowrap"
            >
              Book Discovery Call
            </button>
          </div>

          {/* Tablet / Mobile Controls (< lg) */}
          <div className="flex lg:hidden items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenScheduler}
              className="hidden sm:inline-flex items-center justify-center bg-[#111111] text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-brand transition-colors cursor-pointer whitespace-nowrap"
            >
              Book Discovery Call
            </button>

            <button
              type="button"
              className="text-text-main hover:text-brand transition-colors p-1.5 rounded-xl cursor-pointer"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile & Tablet Navigation Drawer (< lg) */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: isMobileMenuOpen ? 1 : 0, y: isMobileMenuOpen ? 0 : -20 }}
        aria-hidden={!isMobileMenuOpen}
        className={`fixed inset-0 z-[45] bg-white pt-24 px-6 pb-8 overflow-y-auto lg:hidden ${
          isMobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div className="flex flex-col space-y-5 max-w-md mx-auto text-xl font-medium">
          {NAV_LINKS.map((item) => (
            <a
              key={item.name}
              href={item.href}
              tabIndex={isMobileMenuOpen ? 0 : -1}
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-text-main hover:text-brand transition-colors py-1"
            >
              {item.name}
            </a>
          ))}
          <button
            type="button"
            tabIndex={isMobileMenuOpen ? 0 : -1}
            onClick={() => {
              setIsMobileMenuOpen(false);
              if (onOpenScheduler) onOpenScheduler();
            }}
            className="bg-brand text-white font-bold px-6 py-4 rounded-full mt-4 w-full text-center cursor-pointer"
          >
            Book Discovery Call
          </button>
          {onOpenAdmin && (
            <button
              type="button"
              tabIndex={isMobileMenuOpen ? 0 : -1}
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="bg-black/5 text-[#111111] font-bold px-6 py-3.5 rounded-full text-sm text-center cursor-pointer"
            >
              Open Admin Portal
            </button>
          )}
        </div>
      </motion.div>
    </>
  );
}
