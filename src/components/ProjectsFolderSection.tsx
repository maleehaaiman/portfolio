import React, { useState } from 'react';
import { ArrowUpRight, FolderOpen } from 'lucide-react';
import { HeartLogo } from './HeartLogo';

interface ProjectsFolderSectionProps {
  onOpenProjects: () => void;
}

export const ProjectsFolderSection: React.FC<ProjectsFolderSectionProps> = ({
  onOpenProjects,
}) => {
  const [hovered, setHovered] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpenProjects();
    }
  };

  return (
    <section
      id="projects"
      className="relative w-full py-24 sm:py-32 border-t"
      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12 md:mb-16 text-center pop-up">
          <span
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.22em] mb-3"
            style={{ color: '#aa88ff' }}
          >
            <span className="w-6 h-[1px] bg-[#aa88ff]" />
            Work
            <span className="w-6 h-[1px] bg-[#aa88ff]" />
          </span>
          <h2
            className="text-3xl sm:text-5xl font-medium tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Projects
          </h2>
        </div>

        {/* Centered Frosted Translucent Folder */}
        <div className="flex justify-center items-center pop-up" data-delay="1">
          <button
            type="button"
            onClick={onOpenProjects}
            onKeyDown={handleKeyDown}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setHovered(true)}
            onBlur={() => setHovered(false)}
            aria-label="Open Projects Page"
            className="group relative w-[290px] sm:w-[360px] md:w-[410px] aspect-[4/4.85] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#aa88ff] rounded-3xl cursor-pointer select-none"
            style={{ perspective: '1600px' }}
          >
            {/* Ambient radial purple glow beneath folder */}
            <div
              aria-hidden="true"
              className="absolute -inset-6 rounded-[40px] blur-2xl pointer-events-none transition-opacity duration-500 ease-smooth"
              style={{
                opacity: hovered ? 0.9 : 0.5,
                background:
                  'radial-gradient(circle at 45% 50%, rgba(170, 136, 255, 0.32), transparent 76%)',
              }}
            />

            <div
              className="relative w-full h-full transition-transform duration-300 ease-smooth"
              style={{
                transformStyle: 'preserve-3d',
                transform: hovered
                  ? 'scale(1.02) translate3d(0, -6px, 0)'
                  : 'scale(1) translate3d(0, 0, 0)',
              }}
            >
              {/* Back Folder Base + Lower-Right Tab */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-2xl border backdrop-blur-md"
                style={{
                  background:
                    'linear-gradient(155deg, rgba(42, 24, 78, 0.82) 0%, rgba(8, 6, 22, 0.92) 100%)',
                  borderColor: 'rgba(170, 136, 255, 0.4)',
                  boxShadow: '0 28px 65px -15px rgba(0, 0, 0, 0.7), 0 0 38px -10px rgba(170, 136, 255, 0.28)',
                }}
              >
                <div
                  className="absolute -right-3 bottom-10 w-4 h-28 rounded-r-lg border border-l-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(170, 136, 255, 0.45) 0%, rgba(76, 29, 149, 0.72) 100%)',
                    borderColor: 'rgba(170, 136, 255, 0.45)',
                  }}
                />
              </div>

              {/* Clean Layered Paper Edges (slide slightly on hover) */}
              <div
                aria-hidden="true"
                className="absolute left-4 right-1 -top-3 bottom-1 rounded-xl border transition-transform duration-500 ease-smooth"
                style={{
                  background: 'linear-gradient(135deg, #ede9fe 0%, #c4b5fd 100%)',
                  borderColor: 'rgba(255, 255, 255, 0.65)',
                  transform: hovered
                    ? 'translate3d(12px, -14px, 0) rotate(2deg)'
                    : 'translate3d(4px, -4px, 0) rotate(1deg)',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute left-3 right-0 top-0 -bottom-2.5 rounded-xl border transition-transform duration-500 ease-smooth"
                style={{
                  background: 'linear-gradient(160deg, #f5f3ff 0%, #ddd6fe 100%)',
                  borderColor: 'rgba(255, 255, 255, 0.85)',
                  transform: hovered
                    ? 'translate3d(16px, -7px, 0) rotate(0.8deg)'
                    : 'translate3d(6px, 2px, 0) rotate(-0.5deg)',
                }}
              />

              {/* Frosted Translucent Front Cover */}
              <div
                className="absolute inset-0 rounded-2xl border backdrop-blur-xl transition-transform duration-500 ease-smooth overflow-visible"
                style={{
                  transformOrigin: 'left center',
                  transformStyle: 'preserve-3d',
                  transform: hovered
                    ? 'rotateY(-12deg) rotateX(2deg) translate3d(0, -3px, 10px)'
                    : 'rotateY(0deg) translateZ(0px)',
                  background:
                    'linear-gradient(145deg, rgba(170, 136, 255, 0.28) 0%, rgba(59, 28, 108, 0.62) 48%, rgba(14, 10, 32, 0.80) 100%)',
                  borderColor: 'rgba(216, 196, 255, 0.48)',
                  boxShadow:
                    'inset 0 1px 1px rgba(255, 255, 255, 0.45), inset -1px 0 14px rgba(170, 136, 255, 0.25), 0 24px 50px -12px rgba(0, 0, 0, 0.6)',
                }}
              >
                {/* Left Vertical Spine Ridges */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 left-0 w-9 sm:w-11 rounded-l-2xl border-r pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(255,255,255,0.22) 0%, rgba(170,136,255,0.14) 45%, rgba(10,6,24,0.35) 100%)',
                    borderColor: 'rgba(255, 255, 255, 0.16)',
                  }}
                >
                  <div className="absolute top-2 bottom-2 left-3.5 w-[1px] bg-white/25" />
                  <div className="absolute top-2 bottom-2 left-5 w-[1px] bg-black/25" />
                </div>

                {/* Diagonal Frosted Sheen */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-2xl pointer-events-none opacity-65"
                  style={{
                    background:
                      'linear-gradient(125deg, rgba(255,255,255,0.18) 0%, transparent 45%, rgba(170,136,255,0.10) 80%, transparent 100%)',
                  }}
                />

                {/* Silver Metallic Paper Clip at Top-Left */}
                <div
                  aria-hidden="true"
                  className="absolute -top-3.5 left-12 sm:left-14 w-6 h-16 pointer-events-none transition-transform duration-300 ease-smooth"
                  style={{
                    transform: hovered ? 'translate3d(0, -4px, 0)' : 'translate3d(0, 0, 0)',
                  }}
                >
                  <svg viewBox="0 0 28 74" className="w-full h-full drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]">
                    <path
                      d="M7 18 L7 55 A7 7 0 0 0 21 55 L21 12 A9.5 9.5 0 0 0 2 12 L2 58"
                      fill="none"
                      stroke="url(#paperClipMetal)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="paperClipMetal" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#f8fafc" />
                        <stop offset="50%" stopColor="#94a3b8" />
                        <stop offset="100%" stopColor="#e2e8f0" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>

                {/* Black Binder Clip on Right Edge */}
                <div
                  aria-hidden="true"
                  className="absolute top-[42%] -right-2.5 flex items-center pointer-events-none transition-transform duration-300 ease-smooth"
                  style={{
                    transform: hovered ? 'translate3d(4px, 0, 0)' : 'translate3d(0, 0, 0)',
                  }}
                >
                  <svg
                    viewBox="0 0 58 34"
                    className="w-12 sm:w-14 h-8 -mr-2.5 drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]"
                  >
                    <path
                      d="M54 10 L26 10 C12 3 4 9 4 17 C4 25 12 31 26 24 L54 24"
                      fill="none"
                      stroke="#cbd5e1"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div
                    className="w-7 sm:w-8 h-10 sm:h-11 rounded-sm border flex flex-col justify-between py-1"
                    style={{
                      background: 'linear-gradient(180deg, #1e293b 0%, #090d16 55%, #020617 100%)',
                      borderColor: 'rgba(148, 163, 184, 0.35)',
                      boxShadow: '-3px 4px 10px rgba(0, 0, 0, 0.55)',
                    }}
                  >
                    <div className="w-full h-[2px] bg-white/15" />
                    <div className="w-full h-[2px] bg-white/10" />
                  </div>
                </div>

                {/* Cover Text */}
                <div className="relative z-10 h-full flex flex-col justify-between pl-14 sm:pl-16 pr-8 py-12 sm:py-14">
                  <div className="mt-8 sm:mt-10">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="h-[2px] w-6 bg-[#aa88ff]" />
                    </div>
                    <h3 className="text-white text-xl sm:text-2xl font-semibold tracking-wider uppercase drop-shadow-sm">
                      PROJECTS
                    </h3>
                    <p className="mt-1.5 text-[#ddd6fe] text-xs sm:text-sm font-mono tracking-wide uppercase">
                      AI / ML Portfolio
                    </p>
                    <p className="mt-1 text-white/85 text-xs sm:text-sm font-medium tracking-wide">
                      Shaik Maleeha Aiman
                    </p>
                  </div>

                  {/* Bottom bar: Open hint + subtle HeartLogo emblem */}
                  <div className="flex items-end justify-between gap-4">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-white/90 px-3 py-1.5 rounded-full border border-white/25 bg-black/30 backdrop-blur-sm transition-transform duration-200 ease-smooth group-hover:translate-x-1">
                      <FolderOpen className="w-3.5 h-3.5 text-[#aa88ff]" />
                      <span>Open Projects</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#aa88ff]" />
                    </span>

                    <HeartLogo
                      className="w-10 h-7 opacity-85"
                      fill="#ffffff"
                      style={{ filter: 'drop-shadow(0 0 10px rgba(170, 136, 255, 0.55))' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};

export default ProjectsFolderSection;
