import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BGPattern } from './ui/bg-pattern';

export default function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let rafId = 0;
    let targetX = 50;
    let targetY = 50;

    const updateGlow = () => {
      rafId = 0;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${targetX}vw, ${targetY}vh, 0) translate(-50%, -50%)`;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth) * 100;
      targetY = (e.clientY / window.innerHeight) * 100;
      if (!rafId) {
        rafId = requestAnimationFrame(updateGlow);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  return (
    <section id="home" className="relative min-h-screen pt-32 pb-24 overflow-hidden flex items-center bg-transparent">
      {/* Background Gradients & Patterns */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <BGPattern
          variant="grid"
          size={48}
          mask="fade-bottom"
          className="opacity-70 text-[#111111]/20 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F9F8F5]/60 via-[#F7F3EC]/40 to-transparent" />

        {/* Subtle radial center glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand/5 blur-[120px] rounded-full mix-blend-multiply" />

        {/* Animated Background blobs */}
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  scale: [1, 1.1, 1],
                  opacity: [0.3, 0.4, 0.3],
                }
          }
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-0 right-0 w-[600px] h-[600px] bg-orange-100/40 rounded-full blur-[100px] will-change-transform"
        />
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  scale: [1, 1.2, 1],
                  opacity: [0.2, 0.3, 0.2],
                }
          }
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-pink-100/40 rounded-full blur-[100px] will-change-transform"
        />

        {/* Mouse follow glow (GPU-composited, zero React re-renders) */}
        <div
          ref={glowRef}
          className="hidden md:block absolute top-0 left-0 w-[600px] h-[600px] rounded-full blur-[100px] bg-brand/10 mix-blend-multiply transition-transform duration-700 ease-out will-change-transform"
          style={{
            transform: 'translate3d(50vw, 50vh, 0) translate(-50%, -50%)',
          }}
        />
      </div>

      <div className="max-w-5xl mx-auto px-6 lg:px-8 w-full relative z-10 flex flex-col items-center text-center">
        {/* Center Content */}
        <div className="flex flex-col items-center space-y-6 w-full pt-10 md:pt-0">
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 1, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-[#111111] leading-tight tracking-tight max-w-5xl"
          >
            <span className="sm:whitespace-nowrap">What Your Business Needs</span> <br />
            <span className="text-brand">Is a SWITCH.</span>
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0.9, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut', delay: 0.1 }}
            className="text-lg md:text-xl text-black/70 max-w-2xl leading-relaxed font-body"
          >
            We help businesses grow through branding, content creation, websites, social media, and digital marketing—everything you need to build a stronger brand.
          </motion.p>
        </div>
      </div>
    </section>
  );
}
