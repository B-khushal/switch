import React from 'react';

const brands = [
  'TATA',
  'Hyundai',
  'Cambridge Montessori',
  'Celebrity Fitness',
  'Collabfluenz',
  'Karni',
  'Clairlens',
];

// Two sets per track half guarantee full coverage even on 4K displays
const trackItems = [...brands, ...brands];

export default function TrustMarquee() {
  return (
    <section
      aria-label="Client brands"
      className="py-8 bg-white/60 border-t border-black/5 backdrop-blur-sm overflow-hidden relative"
    >
      <div className="absolute inset-y-0 left-0 w-20 sm:w-32 bg-gradient-to-r from-[#FAFAFA] to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-20 sm:w-32 bg-gradient-to-l from-[#FAFAFA] to-transparent z-10 pointer-events-none" />

      <div className="flex overflow-hidden select-none">
        <div className="flex w-max marquee-track">
          <div className="flex items-center shrink-0">
            {trackItems.map((brand, index) => (
              <div
                key={`a-${index}`}
                className="flex-shrink-0 pr-14 sm:pr-20 md:pr-24 text-xl sm:text-2xl font-black uppercase whitespace-nowrap text-black/30 tracking-tighter hover:text-black/60 transition-colors duration-500 cursor-default"
              >
                {brand}
              </div>
            ))}
          </div>

          <div className="flex items-center shrink-0" aria-hidden="true">
            {trackItems.map((brand, index) => (
              <div
                key={`b-${index}`}
                className="flex-shrink-0 pr-14 sm:pr-20 md:pr-24 text-xl sm:text-2xl font-black uppercase whitespace-nowrap text-black/30 tracking-tighter hover:text-black/60 transition-colors duration-500 cursor-default"
              >
                {brand}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
