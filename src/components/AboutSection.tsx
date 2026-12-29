import React from 'react';
import { ArrowRight } from 'lucide-react';
import { BorderTrail } from './BorderTrail';

export const AboutSection: React.FC = () => {
  const scrollTo = (id: string) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="about"
      className="relative w-full py-24 sm:py-32 bg-black text-white border-t border-white/[0.08]"
    >
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Serif Headline */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16 pop-up">
          <p
            className="text-[11px] uppercase tracking-[0.22em] text-white/50 mb-3"
            style={{ fontFamily: 'var(--mono)' }}
          >
            Shaik Maleeha Aiman
          </p>
          <h2
            className="text-4xl sm:text-6xl font-normal tracking-tight leading-[1.06] text-white"
            style={{ fontFamily: 'var(--serif-atlas)' }}
          >
            About Me
          </h2>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => scrollTo('#skills')}
              className="px-5 py-2.5 rounded-md text-[11px] uppercase tracking-[0.14em] font-medium bg-white text-black hover:bg-[#E9E9E9] transition-colors duration-200 cursor-pointer inline-flex items-center gap-2"
              style={{ fontFamily: 'var(--mono)' }}
            >
              <span>Explore Skills</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => scrollTo('#projects')}
              className="px-5 py-2.5 rounded-md text-[11px] uppercase tracking-[0.14em] font-medium border border-white/15 bg-transparent text-white/90 hover:bg-white/[0.08] transition-colors duration-200 cursor-pointer"
              style={{ fontFamily: 'var(--mono)' }}
            >
              View Projects
            </button>
          </div>
        </div>

        {/* Starting Full-Width Bento Box (panel left, copy right on >=1164px; stacked below) */}
        <div
          className="atlas-card rounded-2xl p-5 sm:p-8 lg:p-10 pop-up hover:border-white/20 transition-colors duration-300"
          data-delay="1"
        >
          <BorderTrail
            size={120}
            style={{
              boxShadow:
                '0px 0px 60px 30px rgb(255 255 255 / 50%), 0 0 100px 60px rgb(0 0 0 / 50%), 0 0 140px 90px rgb(0 0 0 / 50%)',
            }}
          />
          <div className="relative z-10 grid grid-cols-1 min-[1164px]:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Inner Technical Panel with Drifting Highlight & Diamond SVG Loop */}
            <div className="min-[1164px]:col-span-6 relative rounded-xl border border-white/[0.1] bg-black overflow-hidden aspect-[4/3] min-h-[260px] flex items-center justify-center p-6">
              <BorderTrail
                size={90}
                delay={1.2}
                style={{
                  boxShadow:
                    '0px 0px 45px 20px rgb(255 255 255 / 45%), 0 0 90px 45px rgb(0 0 0 / 50%)',
                }}
              />
              {/* Slow drifting radial glow */}
              <div
                aria-hidden="true"
                className="atlas-panel-glow absolute -inset-10 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 42% 38%, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 45%, transparent 72%)',
                }}
              />

              {/* Fine lab dot/line grid */}
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-25 pointer-events-none"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                }}
              />

              {/* Diamond Technical Loop Diagram: DATA -> MODEL -> DEPLOY -> ITERATE */}
              <svg
                viewBox="0 0 420 300"
                className="relative z-10 w-full h-full max-w-[390px]"
                fill="none"
                aria-label="Engineering workflow loop"
              >
                {/* Diamond connecting lines */}
                <path
                  d="M210 46 L346 150 L210 254 L74 150 Z"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="1.25"
                  className="atlas-svg-draw"
                />
                {/* Crosshair diagonals + center X */}
                <line
                  x1="210"
                  y1="78"
                  x2="210"
                  y2="222"
                  stroke="rgba(255,255,255,0.10)"
                  strokeDasharray="4 4"
                />
                <line
                  x1="108"
                  y1="150"
                  x2="312"
                  y2="150"
                  stroke="rgba(255,255,255,0.10)"
                  strokeDasharray="4 4"
                />
                <path
                  d="M204 144 L216 156 M216 144 L204 156"
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="1.2"
                />

                {/* Top Node: DATA */}
                <g transform="translate(154, 18)">
                  <rect width="112" height="36" rx="6" fill="#080808" stroke="rgba(255,255,255,0.22)" />
                  <text x="56" y="16" textAnchor="middle" fill="#ffffff" fontSize="10" fontFamily="JetBrains Mono, monospace" letterSpacing="1.5">
                    01 · DATA
                  </text>
                  <text x="56" y="28" textAnchor="middle" fill="rgba(255,255,255,0.48)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                    numpy · pandas · sql
                  </text>
                </g>

                {/* Right Node: MODEL */}
                <g transform="translate(284, 132)">
                  <rect width="118" height="36" rx="6" fill="#080808" stroke="rgba(255,255,255,0.22)" />
                  <text x="59" y="16" textAnchor="middle" fill="#ffffff" fontSize="10" fontFamily="JetBrains Mono, monospace" letterSpacing="1.5">
                    02 · TRAIN
                  </text>
                  <text x="59" y="28" textAnchor="middle" fill="rgba(255,255,255,0.48)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                    pytorch · tensorflow
                  </text>
                </g>

                {/* Bottom Node: DEPLOY */}
                <g transform="translate(154, 242)">
                  <rect width="112" height="36" rx="6" fill="#080808" stroke="rgba(255,255,255,0.22)" />
                  <text x="56" y="16" textAnchor="middle" fill="#ffffff" fontSize="10" fontFamily="JetBrains Mono, monospace" letterSpacing="1.5">
                    03 · SHIP
                  </text>
                  <text x="56" y="28" textAnchor="middle" fill="rgba(255,255,255,0.48)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                    apps · mobile · ui
                  </text>
                </g>

                {/* Left Node: ROBOTICS / CV */}
                <g transform="translate(18, 132)">
                  <rect width="118" height="36" rx="6" fill="#080808" stroke="rgba(255,255,255,0.22)" />
                  <text x="59" y="16" textAnchor="middle" fill="#ffffff" fontSize="10" fontFamily="JetBrains Mono, monospace" letterSpacing="1.5">
                    04 · ITERATE
                  </text>
                  <text x="59" y="28" textAnchor="middle" fill="rgba(255,255,255,0.48)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                    vision · robotics
                  </text>
                </g>
              </svg>
            </div>

            {/* Right Copy */}
            <div className="min-[1164px]:col-span-6 flex flex-col justify-between">
              <div className="space-y-4 mb-7">
                <p className="text-base sm:text-lg leading-relaxed text-white font-normal">
                  I&apos;m an AI/ML Engineer who turns data into working, intelligent software. I
                  work across Machine Learning and Deep Learning, building predictive models, neural
                  networks and computer vision systems.
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-white/[0.68]">
                  I care about what happens after the model is trained: connecting it to real
                  applications, backing it with well-managed databases and giving it an interface
                  people find easy to use, including AI-powered mobile experiences.
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-white/[0.68]">
                  I enjoy structured problem-solving and fast iteration, and I&apos;m curious about
                  where AI meets robotics.
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => scrollTo('#skills')}
                  className="px-4 py-2.5 rounded-md text-[11px] uppercase tracking-[0.14em] font-medium border border-white/15 bg-transparent text-white hover:bg-white/[0.08] transition-colors duration-200 cursor-pointer inline-flex items-center gap-2"
                  style={{ fontFamily: 'var(--mono)' }}
                >
                  <span>Technical Stack</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
