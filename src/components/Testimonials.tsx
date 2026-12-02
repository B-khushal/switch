import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';

interface ClientTestimonial {
  id: string;
  quote: string;
  author: string;
  attribution: string;
  initials: string;
  avatarStyle: string;
}

const testimonials: ClientTestimonial[] = [
  {
    id: 'cambridge-montessori',
    quote:
      'SwitchIt has done an incredible job with our social media reels and celebration edits. From beautifully capturing the spirit of every celebration to creating engaging, creative videos, their team consistently delivers content that makes our special moments stand out. Their creativity and attention to detail have made a real difference to our digital presence.',
    author: 'Maduri',
    attribution: 'Director, Cambridge Montessori, Gachibowli',
    initials: 'M',
    avatarStyle: 'bg-gradient-to-br from-[#FFF4E0] to-[#FFE2B0] text-[#B86E00] border-brand/25',
  },
  {
    id: 'celebrity-gym',
    quote:
      'SwitchIt transformed our social media presence into a much more professional and well-organized brand profile. They improved the overall presentation, optimized our page, and gave our brand a consistent identity that reflects the quality of our gym. Their understanding of professional digital branding and attention to detail made the entire experience excellent.',
    author: 'Shashank',
    attribution: 'Owner, Celebrity Gym',
    initials: 'S',
    avatarStyle: 'bg-gradient-to-br from-[#1A1A1A] to-[#2E2E2E] text-brand border-black/10',
  },
  {
    id: 'sri-karni-fertilizers',
    quote:
      'SwitchIt delivered a professional e-commerce website that transformed how we present our business online. From the overall website experience and product presentation to the shopping functionality, everything was thoughtfully developed to suit our business requirements. Their team understood our vision and translated it into a professional digital platform that supports our business growth.',
    author: 'Manish Kakani',
    attribution: 'Managing Director, Sri Karni Fertilizers',
    initials: 'MK',
    avatarStyle: 'bg-gradient-to-br from-[#FFF8EE] to-[#FDE7C2] text-[#111111] border-brand/30',
  },
];

export default function Testimonials() {
  const prefersReducedMotion = useReducedMotion();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToCard = (index: number) => {
    const clamped = Math.max(0, Math.min(testimonials.length - 1, index));
    setActiveIndex(clamped);
    const container = scrollContainerRef.current;
    if (!container) return;
    const targetCard = container.children[clamped] as HTMLElement | undefined;
    if (targetCard) {
      targetCard.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  };

  const handleMobileScroll = () => {
    const container = scrollContainerRef.current;
    if (!container || window.innerWidth >= 768) return;
    const containerCenter = container.scrollLeft + container.clientWidth / 2;
    let closestIdx = 0;
    let closestDist = Infinity;

    Array.from(container.children).forEach((child, idx) => {
      const el = child as HTMLElement;
      const cardCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(containerCenter - cardCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    if (closestIdx !== activeIndex) {
      setActiveIndex(closestIdx);
    }
  };

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="py-20 md:py-32 bg-transparent relative"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12 md:mb-20">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#FFF8EE] border border-brand/20 text-brand text-xs font-bold uppercase tracking-widest mb-4">
            Client Success
          </span>
          <h2
            id="testimonials-heading"
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#111111] tracking-tight"
          >
            Don't just take <br /> <span className="text-brand">our word for it.</span>
          </h2>
        </div>

        {/* Mobile: Swipeable Snap Carousel | Tablet: 2 + 1 Grid | Desktop/4K: 3-Column Row */}
        <div
          ref={scrollContainerRef}
          onScroll={handleMobileScroll}
          className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-4 pb-3 md:pb-0 md:overflow-visible md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 lg:gap-8 items-stretch"
        >
          {testimonials.map((item, index) => (
            <motion.article
              key={item.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.55, delay: prefersReducedMotion ? 0 : index * 0.12, ease: 'easeOut' }}
              className={`w-[88%] sm:w-[78%] shrink-0 snap-center md:w-full md:shrink flex flex-col justify-between bg-white p-6 sm:p-8 lg:p-10 rounded-[28px] md:rounded-[32px] border border-black/[0.06] shadow-[0_12px_36px_rgba(17,17,17,0.05)] hover:shadow-[0_24px_54px_rgba(249,160,0,0.12)] hover:border-brand/25 transition-all duration-300 ${
                prefersReducedMotion ? '' : 'hover:-translate-y-1.5'
              } relative group ${
                index === 2 ? 'md:col-span-2 md:max-w-[calc(50%-0.75rem)] md:mx-auto lg:col-span-1 lg:max-w-none lg:mx-0' : ''
              }`}
            >
              {/* Decorative Background Quote */}
              <Quote
                className="absolute top-6 right-6 sm:top-9 sm:right-9 text-black/[0.04] group-hover:text-brand/[0.09] transition-colors duration-300 w-12 h-12 sm:w-16 sm:h-16 transform -scale-x-100 pointer-events-none"
                aria-hidden="true"
              />

              <div>
                {/* 5 Golden Stars */}
                <div className="flex gap-1 mb-6" role="img" aria-label="Rated 5 out of 5 stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={18}
                      className="fill-brand text-brand"
                      aria-hidden="true"
                    />
                  ))}
                </div>

                {/* Testimonial Quote */}
                <blockquote className="text-[15px] sm:text-base lg:text-[17px] text-[#111111] font-medium mb-8 relative z-10 leading-[1.7]">
                  "{item.quote}"
                </blockquote>
              </div>

              {/* Client Attribution */}
              <footer className="flex items-center gap-3.5 sm:gap-4 pt-5 border-t border-black/[0.05] relative z-10">
                <div
                  aria-hidden="true"
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border flex items-center justify-center shrink-0 font-sans font-extrabold text-base sm:text-lg tracking-tight shadow-xs ${item.avatarStyle}`}
                >
                  {item.initials}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-[#111111] text-sm sm:text-base leading-snug">
                    {item.author}
                  </div>
                  <div className="text-xs sm:text-sm text-black/60 leading-snug mt-0.5">
                    {item.attribution}
                  </div>
                </div>
              </footer>
            </motion.article>
          ))}
        </div>

        {/* Mobile Carousel Controls (< md) */}
        <div className="flex md:hidden items-center justify-center gap-4 mt-6">
          <button
            type="button"
            onClick={() => scrollToCard(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous client testimonial"
            className="w-10 h-10 rounded-full bg-white border border-black/10 text-[#111111] flex items-center justify-center shadow-sm disabled:opacity-35 hover:border-brand/40 hover:text-brand transition-colors cursor-pointer"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="flex items-center gap-2" role="tablist" aria-label="Choose testimonial">
            {testimonials.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={activeIndex === idx}
                aria-label={`View testimonial from ${item.author}`}
                onClick={() => scrollToCard(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  activeIndex === idx ? 'w-7 bg-brand' : 'w-2 bg-black/20 hover:bg-black/40'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollToCard(activeIndex + 1)}
            disabled={activeIndex === testimonials.length - 1}
            aria-label="Next client testimonial"
            className="w-10 h-10 rounded-full bg-white border border-black/10 text-[#111111] flex items-center justify-center shadow-sm disabled:opacity-35 hover:border-brand/40 hover:text-brand transition-colors cursor-pointer"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
