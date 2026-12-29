import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Github,
  ExternalLink,
  Brain,
  Cpu,
  Database,
  Sparkles,
  Play,
} from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/projects';
import { HeartLogo } from './HeartLogo';

interface ProjectsPageProps {
  onBack: () => void;
}

const WHEEL_ICONS = [Brain, Cpu, Database, Sparkles];

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ onBack }) => {
  const count = PROJECTS.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [wheelOffset, setWheelOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; startOffset: number } | null>(null);
  const didDragRef = useRef(false);
  const velocityRef = useRef(0);
  const lastPointerRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const wheelLockRef = useRef(0);

  const clampIndex = useCallback((idx: number) => ((idx % count) + count) % count, [count]);

  const selectProject = useCallback(
    (targetIdx: number) => {
      const normalized = clampIndex(targetIdx);
      setActiveIndex(normalized);
      setWheelOffset((prev) => {
        const currentMod = ((prev % count) + count) % count;
        let diff = normalized - currentMod;
        if (diff > count / 2) diff -= count;
        if (diff < -count / 2) diff += count;
        return Math.round(prev + diff);
      });
    },
    [clampIndex, count]
  );

  const stepProject = useCallback(
    (delta: number) => {
      setWheelOffset((prev) => {
        const next = Math.round(prev) + delta;
        setActiveIndex(clampIndex(next));
        return next;
      });
    },
    [clampIndex]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        stepProject(1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        stepProject(-1);
      } else if (e.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepProject, onBack]);

  // Scroll wheel rotation when hovering over the curved wheel
  const handleArcWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const now = performance.now();
    if (now - wheelLockRef.current < 160) return;
    const dominant = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(dominant) < 6) return;
    wheelLockRef.current = now;
    stepProject(dominant > 0 ? 1 : -1);
  };

  // Drag / Swipe with gentle inertia & snap
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY, startOffset: wheelOffset };
    didDragRef.current = false;
    lastPointerRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
    velocityRef.current = 0;
    setIsDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>, axis: 'vertical' | 'horizontal') => {
    if (!dragStartRef.current) return;
    const deltaPx =
      axis === 'vertical'
        ? dragStartRef.current.y - e.clientY
        : dragStartRef.current.x - e.clientX;
    if (Math.abs(deltaPx) > 6) {
      didDragRef.current = true;
    }

    const now = performance.now();
    if (lastPointerRef.current) {
      const dt = Math.max(8, now - lastPointerRef.current.time);
      const stepPx =
        axis === 'vertical'
          ? lastPointerRef.current.y - e.clientY
          : lastPointerRef.current.x - e.clientX;
      velocityRef.current = stepPx / dt;
    }
    lastPointerRef.current = { x: e.clientX, y: e.clientY, time: now };

    const nextOffset = dragStartRef.current.startOffset + deltaPx / 120;
    setWheelOffset(nextOffset);
    setActiveIndex(clampIndex(Math.round(nextOffset)));
  };

  const endDrag = () => {
    if (!dragStartRef.current) return;
    const inertiaShift = Math.max(-1, Math.min(1, Math.round(velocityRef.current * 1.4)));
    setWheelOffset((prev) => {
      const snapped = Math.round(prev + inertiaShift);
      setActiveIndex(clampIndex(snapped));
      return snapped;
    });
    dragStartRef.current = null;
    lastPointerRef.current = null;
    velocityRef.current = 0;
    setIsDragging(false);
  };

  const getSignedDistance = (index: number) => {
    const cur = ((wheelOffset % count) + count) % count;
    let d = index - cur;
    if (d > count / 2) d -= count;
    if (d < -count / 2) d += count;
    return d;
  };

  const activeProject: ProjectItem = PROJECTS[activeIndex];

  return (
    <div
      className="relative z-10 min-h-screen w-full flex flex-col bg-black animate-[pageEnter_600ms_cubic-bezier(0.16,1,0.3,1)_forwards]"
      style={{ color: 'var(--text-primary)' }}
    >
      {/* Top Header */}
      <header className="w-full pt-5 sm:pt-6 pb-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full border backdrop-blur-md px-4 py-2 text-sm font-medium transition-transform duration-200 ease-smooth hover:-translate-x-1 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-nav)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <ArrowLeft className="w-4 h-4 text-[#f4f2ef]" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2.5">
            <HeartLogo className="w-6 h-6" style={{ filter: 'var(--logo-glow)' }} />
            <span className="text-sm font-medium tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Shaik Maleeha Aiman
            </span>
            <span
              className="text-xs font-mono px-2.5 py-0.5 rounded-full border"
              style={{
                color: '#f4f2ef',
                borderColor: 'var(--border-strong)',
                backgroundColor: 'rgba(170, 136, 255, 0.14)',
              }}
            >
              Projects
            </span>
          </div>
        </div>
      </header>

      {/* Main Radial Wheel Stage + Project Details */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col justify-between gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center flex-1">
          {/* DESKTOP LEFT: Concentric Radial Curved Arc Wheel (inspired by attached reference pic, transparent glass over existing video) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col items-start justify-center relative h-[560px]">
            <div
              onWheel={handleArcWheel}
              onPointerDown={onPointerDown}
              onPointerMove={(e) => onPointerMove(e, 'vertical')}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onPointerLeave={endDrag}
              tabIndex={0}
              role="listbox"
              aria-label="Projects radial wheel. Drag, scroll, click, or use arrow keys."
              className="relative w-full h-full touch-none select-none cursor-grab active:cursor-grabbing focus:outline-none overflow-visible"
            >
              {/* Radial Spoke Lines & Concentric Curved Rails SVG */}
              <svg
                aria-hidden="true"
                viewBox="0 0 600 560"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                {/* Radial rays fanning outward from left pivot (-120, 280) */}
                {[-32, -16, 0, 16, 32].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  const x2 = -120 + Math.cos(rad) * 660;
                  const y2 = 280 + Math.sin(rad) * 660;
                  return (
                    <line
                      key={deg}
                      x1="60"
                      y1={280 + Math.sin(rad) * 180}
                      x2={x2}
                      y2={y2}
                      stroke={deg === 0 ? 'rgba(244,242,239,0.4)' : 'var(--border-subtle)'}
                      strokeWidth={deg === 0 ? '1.5' : '1'}
                    />
                  );
                })}

                {/* Inner dark rail curve */}
                <path
                  d="M 18 35 A 295 295 0 0 1 18 525"
                  fill="none"
                  stroke="var(--border-subtle)"
                  strokeWidth="44"
                  strokeOpacity="0.45"
                />
                {/* Outer curved wheel guide */}
                <path
                  d="M 92 22 A 375 375 0 0 1 92 538"
                  fill="none"
                  stroke="rgba(170, 136, 255, 0.30)"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Inner Rail Category Icons along left curve */}
              {PROJECTS.map((project, idx) => {
                const dist = getSignedDistance(idx);
                const angleRad = (dist * 24 * Math.PI) / 180;
                const radius = 215;
                const pivotX = -110;
                const pivotY = 280;
                const x = pivotX + Math.cos(angleRad) * radius;
                const y = pivotY + Math.sin(angleRad) * radius;
                const IconComp = WHEEL_ICONS[idx % WHEEL_ICONS.length];
                const isCentered = idx === activeIndex && Math.abs(dist) < 0.45;

                return (
                  <button
                    key={`icon-${project.id}`}
                    type="button"
                    onClick={() => {
                      if (!didDragRef.current) selectProject(idx);
                    }}
                    aria-label={`Focus ${project.title}`}
                    className="absolute -ml-5 -mt-5 w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer z-20"
                    style={{
                      left: `${x}px`,
                      top: `${y}px`,
                      transform: `rotate(${dist * 24}deg) scale(${isCentered ? 1.15 : 0.92})`,
                      backgroundColor: isCentered ? 'rgba(170, 136, 255, 0.22)' : 'transparent',
                      border: isCentered ? '1px solid #f4f2ef' : '1px solid transparent',
                      color: isCentered ? '#f4f2ef' : 'var(--text-muted)',
                      transition: isDragging
                        ? 'none'
                        : 'left 500ms cubic-bezier(0.16,1,0.3,1), top 500ms cubic-bezier(0.16,1,0.3,1), transform 500ms cubic-bezier(0.16,1,0.3,1)',
                    }}
                  >
                    <IconComp className="w-5 h-5" />
                  </button>
                );
              })}

              {/* Outer Curved Radial Slices */}
              {PROJECTS.map((project, idx) => {
                const dist = getSignedDistance(idx);
                const absDist = Math.abs(dist);
                const angleDeg = dist * 25;
                const angleRad = (angleDeg * Math.PI) / 180;
                const radius = 325;
                const pivotX = -110;
                const pivotY = 280;
                const x = pivotX + Math.cos(angleRad) * radius;
                const y = pivotY + Math.sin(angleRad) * radius;
                const isCentered = idx === activeIndex && absDist < 0.45;
                const opacity = Math.max(0.28, 1 - absDist * 0.34);

                return (
                  <div
                    key={project.id}
                    role="option"
                    aria-selected={isCentered}
                    onClick={() => {
                      if (!didDragRef.current) selectProject(idx);
                    }}
                    className="absolute left-0 top-0 cursor-pointer"
                    style={{
                      transform: `translate3d(${x - 68}px, ${y - 46}px, 0) rotate(${angleDeg}deg) scale(${isCentered ? 1.06 : 0.9})`,
                      opacity,
                      zIndex: isCentered ? 30 : Math.max(8, 22 - Math.round(absDist * 5)),
                      transition: isDragging
                        ? 'none'
                        : 'transform 520ms cubic-bezier(0.16,1,0.3,1), opacity 520ms cubic-bezier(0.16,1,0.3,1)',
                    }}
                  >
                    {/* Curved Radial Slice Card (pure translucent frosted glass — NO extra background image) */}
                    <div
                      className="w-[156px] h-[92px] rounded-xl border backdrop-blur-xl px-4 py-3 flex flex-col justify-between relative overflow-hidden"
                      style={{
                        backgroundColor: isCentered
                          ? 'var(--bg-card-strong)'
                          : 'var(--bg-card)',
                        borderColor: isCentered ? '#f4f2ef' : 'var(--border-subtle)',
                        boxShadow: isCentered
                          ? '0 0 0 1px rgba(170,136,255,0.55), 0 18px 40px -10px rgba(170,136,255,0.4)'
                          : 'var(--shadow-sm)',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[11px] font-mono font-semibold"
                          style={{ color: isCentered ? '#f4f2ef' : 'var(--text-muted)' }}
                        >
                          {project.number}
                        </span>
                        {isCentered && (
                          <span className="w-2 h-2 rounded-full bg-[#f4f2ef] shadow-[0_0_8px_#f4f2ef]" />
                        )}
                      </div>
                      <p
                        className="text-xs font-medium truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {project.title}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Center Horizontal Callout Strip + Purple Action Button */}
              <div
                className="absolute left-[315px] top-1/2 -translate-y-1/2 z-40 hidden xl:flex items-center gap-3 pointer-events-auto"
              >
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#f4f2ef]" />
                  <span className="w-4 h-[1px] bg-[#f4f2ef]/60" />
                </div>

                <div
                  className="rounded-xl border backdrop-blur-xl px-4 py-3 flex items-center gap-4 min-w-[215px]"
                  style={{
                    backgroundColor: 'var(--bg-card-strong)',
                    borderColor: 'var(--border-strong)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-[11px] font-mono uppercase tracking-wider"
                      style={{ color: '#f4f2ef' }}
                    >
                      Project {activeProject.number}
                    </p>
                    <p
                      className="text-xs font-medium truncate max-w-[140px]"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {activeProject.title}
                    </p>
                  </div>

                  {!activeProject.isPlaceholder && (activeProject.demoUrl || activeProject.githubUrl) && (
                    <a
                      href={activeProject.demoUrl || activeProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open project link"
                      className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#f4f2ef] text-slate-950 hover:scale-105 transition-transform duration-200 ease-smooth shrink-0"
                    >
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Wheel Controls Footer */}
            <div className="flex items-center gap-3 pl-24 mt-1 z-20">
              <button
                type="button"
                onClick={() => stepProject(-1)}
                aria-label="Previous project"
                className="w-9 h-9 rounded-full border flex items-center justify-center transition-transform duration-200 ease-smooth hover:scale-105 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                Drag, scroll or press ↑ ↓
              </span>
              <button
                type="button"
                onClick={() => stepProject(1)}
                aria-label="Next project"
                className="w-9 h-9 rounded-full border flex items-center justify-center transition-transform duration-200 ease-smooth hover:scale-105 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* RIGHT (AND MOBILE TOP): Clean Project Details Card */}
          <div className="lg:col-span-6">
            <article
              key={activeProject.id}
              className="rounded-3xl border backdrop-blur-xl p-6 sm:p-10 relative overflow-hidden"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-strong)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div
                className="absolute top-0 left-0 right-0 h-[2px]"
                style={{
                  background: 'linear-gradient(90deg, #f4f2ef 0%, transparent 100%)',
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <span
                  className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em]"
                  style={{ color: '#f4f2ef' }}
                >
                  <span className="w-5 h-[1px] bg-[#f4f2ef]" />
                  Project {activeProject.number} of 0{count}
                </span>
              </div>

              {activeProject.image && (
                <div
                  className="mb-6 rounded-2xl overflow-hidden border"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <img
                    src={`${import.meta.env.BASE_URL}${activeProject.image}`}
                    alt={activeProject.title}
                    className="w-full h-48 sm:h-56 object-cover block"
                  />
                </div>
              )}

              <h1
                className="text-2xl sm:text-4xl font-medium tracking-tight mb-4"
                style={{ color: 'var(--text-primary)' }}
              >
                {activeProject.title}
              </h1>

              <p
                className="text-sm sm:text-base leading-relaxed mb-7"
                style={{ color: 'var(--text-secondary)' }}
              >
                {activeProject.description}
              </p>

              {/* Tech Used (shown when provided) */}
              {activeProject.techUsed.length > 0 && (
                <div className="mb-8">
                  <h2
                    className="text-xs font-mono uppercase tracking-widest mb-3"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Tech Used
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {activeProject.techUsed.map((tech) => (
                      <span
                        key={tech}
                        className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm border"
                        style={{
                          backgroundColor: 'var(--bg-pill)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Links */}
              {(activeProject.demoUrl || activeProject.githubUrl) && (
                <div
                  className="flex flex-wrap items-center gap-3 pt-5 border-t"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  {activeProject.demoUrl && (
                    <a
                      href={activeProject.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium border transition-transform duration-200 ease-smooth hover:scale-105"
                      style={{
                        backgroundColor: 'rgba(244, 242, 239, 0.12)',
                        color: 'var(--text-primary)',
                        borderColor: 'var(--border-strong)',
                      }}
                    >
                      <ExternalLink className="w-4 h-4 text-[#f4f2ef]" />
                      <span>Live Demo</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}

                  {activeProject.githubUrl && (
                    <a
                      href={activeProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium border transition-transform duration-200 ease-smooth hover:scale-105"
                      style={{
                        backgroundColor: 'var(--bg-cta)',
                        color: '#ffffff',
                        borderColor: 'var(--border-strong)',
                      }}
                    >
                      <Github className="w-4 h-4 text-[#f4f2ef]" />
                      <span>GitHub Link</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                </div>
              )}
            </article>
          </div>
        </div>

        {/* MOBILE BOTTOM: Curved Horizontal Radial Arc */}
        <div className="lg:hidden pt-2 pb-4">
          <div className="flex items-center justify-between mb-2 px-2">
            <button
              type="button"
              onClick={() => stepProject(-1)}
              aria-label="Previous project"
              className="w-9 h-9 rounded-full border flex items-center justify-center"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
              Swipe or tap arc
            </span>
            <button
              type="button"
              onClick={() => stepProject(1)}
              aria-label="Next project"
              className="w-9 h-9 rounded-full border flex items-center justify-center"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div
            onPointerDown={onPointerDown}
            onPointerMove={(e) => onPointerMove(e, 'horizontal')}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={endDrag}
            className="relative h-32 w-full overflow-hidden touch-none select-none"
          >
            {PROJECTS.map((project, idx) => {
              const dist = getSignedDistance(idx);
              const absDist = Math.abs(dist);
              const isCentered = idx === activeIndex && absDist < 0.45;
              const arcX = dist * 138;
              const arcY = absDist * absDist * 18;
              const scale = Math.max(0.78, 1 - absDist * 0.14);
              const opacity = Math.max(0.32, 1 - absDist * 0.35);

              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    if (!didDragRef.current) selectProject(idx);
                  }}
                  className="absolute left-1/2 top-2 -ml-[72px] w-[144px] rounded-2xl border backdrop-blur-xl p-3 text-left"
                  style={{
                    transform: `translate3d(${arcX}px, ${arcY}px, 0) scale(${scale})`,
                    opacity,
                    zIndex: isCentered ? 20 : 10,
                    backgroundColor: isCentered ? 'var(--bg-card-strong)' : 'var(--bg-card)',
                    borderColor: isCentered ? '#f4f2ef' : 'var(--border-subtle)',
                    boxShadow: isCentered
                      ? '0 0 0 1px rgba(170,136,255,0.5), 0 10px 25px -8px rgba(170,136,255,0.38)'
                      : 'var(--shadow-sm)',
                    transition: isDragging
                      ? 'none'
                      : 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1), opacity 500ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span style={{ color: '#f4f2ef' }}>{project.number}</span>
                    {isCentered && <span className="text-[#f4f2ef]">●</span>}
                  </div>
                  <p
                    className="text-xs font-medium truncate mt-1"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {project.title}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProjectsPage;
