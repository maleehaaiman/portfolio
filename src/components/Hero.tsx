import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { HeartLogo } from './HeartLogo';
import { ShinyText } from './ShinyText';

export const Hero: React.FC = () => {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <section
      id="home"
      className="relative w-full min-h-screen overflow-hidden flex flex-col justify-between pt-24 sm:pt-28 md:pt-32 pb-8 sm:pb-12 text-white"
    >
      <div className="relative z-10 w-full flex-1 flex flex-col justify-between max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="w-full pt-2" />

        {/* Center-Left & Right Balanced Head Section over Particle Cloud */}
        <div className="w-full my-auto py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Name + Subtitle + CTAs */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
            <h1 className="tracking-tighter leading-[0.9] flex flex-col items-center lg:items-start select-none mb-4">
              <span className="font-medium text-5xl sm:text-7xl md:text-8xl text-white">
                Shaik Maleeha
              </span>
              <ShinyText
                text="Aiman."
                className="font-medium text-5xl sm:text-7xl md:text-8xl mt-1 sm:mt-2"
              />
            </h1>

            {/* Subtitle */}
            <p className="mt-2 font-mono text-xs sm:text-sm uppercase tracking-[0.08em] max-w-lg mb-8 text-white/80">
              AI/ML Engineer &amp; Robotics
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <a
                href="#projects"
                className="group inline-flex items-center gap-3 rounded-full px-8 py-4 text-sm md:text-base font-medium border bg-black text-white transition-transform duration-200 ease-smooth hover:scale-105"
                style={{
                  borderColor: 'var(--border-strong)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <span>View Projects</span>
                <ArrowRight className="w-4 h-4 md:w-5 md:h-5 text-white transition-transform duration-200 ease-smooth group-hover:translate-x-1" />
              </a>

              <a
                href="#connect"
                className="group inline-flex items-center gap-3 rounded-full px-8 py-4 text-sm md:text-base font-medium border border-white/15 bg-black/60 text-white backdrop-blur-md transition-transform duration-200 ease-smooth hover:scale-105"
                style={{ boxShadow: 'var(--shadow-sm)' }}
              >
                <span>Contact Me</span>
                <ArrowRight className="w-4 h-4 md:w-5 md:h-5 text-white transition-transform duration-200 ease-smooth group-hover:translate-x-1" />
              </a>
            </div>
          </div>

          {/* Right: HeartLogo anchor (glides down beside About Me on scroll) */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div
              id="hero-logo-anchor"
              className="flex items-center justify-center w-44 h-32 sm:w-60 sm:h-44 md:w-72 md:h-52 lg:w-80 lg:h-56"
            >
              {reducedMotion && (
                <div className="w-full h-full flex items-center justify-center" style={{ filter: 'var(--logo-glow)' }}>
                  <HeartLogo className="w-full h-full" />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="w-full pb-2" />
      </div>
    </section>
  );
};

export default Hero;
