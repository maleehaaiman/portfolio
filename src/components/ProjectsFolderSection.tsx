import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, LayoutGrid, Orbit, X } from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/projects';
import { BorderTrail } from './BorderTrail';

function getFibonacciPoint(idx: number, total: number): [number, number, number] {
  const y = 1 - ((idx + 0.5) / total) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const theta = goldenAngle * idx + Math.PI * 0.25;
  return [Math.cos(theta) * r, y * 0.72, Math.sin(theta) * r];
}

export const ProjectsFolderSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [viewMode, setViewMode] = useState<'sphere' | 'grid'>('sphere');
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const rotRef = useRef({
    yaw: 0.15,
    pitch: -0.05,
    velYaw: 0.002,
    velPitch: 0,
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    touchLocked: null as 'drag' | 'scroll' | null,
  });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (viewMode !== 'sphere' || !isVisible) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;

    const animate = () => {
      const s = rotRef.current;
      if (!s.dragging) {
        if (Math.abs(s.velYaw) < 0.0016 && !prefersReduced) {
          s.velYaw += (0.0019 - s.velYaw) * 0.02;
        }
        s.yaw += prefersReduced ? 0 : s.velYaw;
        s.pitch += prefersReduced ? 0 : s.velPitch;
        s.velYaw *= 0.94;
        s.velPitch *= 0.94;
        const maxPitch = (32 * Math.PI) / 180;
        s.pitch = Math.max(-maxPitch, Math.min(maxPitch, s.pitch));
      }

      const vw = window.innerWidth;
      const radius = vw < 640 ? 155 : 265;

      const cosY = Math.cos(s.yaw);
      const sinY = Math.sin(s.yaw);
      const cosP = Math.cos(s.pitch);
      const sinP = Math.sin(s.pitch);

      PROJECTS.forEach((_, idx) => {
        const card = cardRefs.current[idx];
        if (!card) return;

        const [bx, by, bz] = getFibonacciPoint(idx, PROJECTS.length);
        // Rotate around Y (yaw)
        const x1 = bx * cosY - bz * sinY;
        const z1 = bx * sinY + bz * cosY;
        // Rotate around X (pitch)
        const y2 = by * cosP - z1 * sinP;
        const z2 = by * sinP + z1 * cosP;

        const px = x1 * radius;
        const py = y2 * radius * 0.78;
        const pz = z2 * radius;

        const depthNorm = (z2 + 1) * 0.5;
        const scale = 0.72 + depthNorm * 0.34;
        const opacity = 0.36 + depthNorm * 0.64;

        card.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, ${pz.toFixed(2)}px) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = `${Math.round(120 + pz)}`;
      });

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [viewMode, isVisible]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode !== 'sphere') return;
    const s = rotRef.current;
    s.dragging = true;
    s.moved = false;
    s.startX = e.clientX;
    s.startY = e.clientY;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.touchLocked = e.pointerType === 'touch' ? null : 'drag';
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = rotRef.current;
    if (!s.dragging || viewMode !== 'sphere') return;

    const totalDx = Math.abs(e.clientX - s.startX);
    const totalDy = Math.abs(e.clientY - s.startY);

    if (s.touchLocked === null && (totalDx > 6 || totalDy > 6)) {
      s.touchLocked = totalDx >= totalDy * 1.15 ? 'drag' : 'scroll';
    }
    if (s.touchLocked === 'scroll') return;

    const dx = e.clientX - s.lastX;
    const dy = e.clientY - s.lastY;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) s.moved = true;

    s.yaw += dx * 0.0065;
    s.pitch -= dy * 0.005;
    const maxPitch = (32 * Math.PI) / 180;
    s.pitch = Math.max(-maxPitch, Math.min(maxPitch, s.pitch));

    s.velYaw = dx * 0.004;
    s.velPitch = -dy * 0.003;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
  };

  const onPointerUp = () => {
    rotRef.current.dragging = false;
    rotRef.current.touchLocked = null;
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative w-full overflow-hidden border-t border-white/[0.08] bg-black py-24 text-[#f4f2ef] sm:py-32"
    >
      {/* Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 48%, rgba(0, 0, 0, 0.26) 80%, rgba(0, 0, 0, 0.72) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-6 sm:px-10">
        {/* Header bar */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.12] pb-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#f4f2ef]/55">
              Work
            </p>
            <h2
              className="mt-2 text-3xl font-normal tracking-tight text-[#f4f2ef] sm:text-5xl"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Projects
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'sphere' ? 'grid' : 'sphere'))}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#f4f2ef] transition-colors duration-200 hover:border-white/50 hover:bg-white/[0.1]"
            >
              {viewMode === 'sphere' ? (
                <>
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Grid
                </>
              ) : (
                <>
                  <Orbit className="h-3.5 w-3.5" />
                  3D Sphere
                </>
              )}
            </button>
          </div>
        </div>

        {viewMode === 'sphere' ? (
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="relative mx-auto mt-10 flex h-[520px] w-full select-none items-center justify-center overflow-hidden sm:h-[580px] cursor-grab active:cursor-grabbing"
            style={{ perspective: '1400px' }}
          >
            {/* Optical center Playfair headline inside sphere */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
            >
              <span
                className="text-5xl italic text-[#f4f2ef]/15 sm:text-8xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Projects
              </span>
              <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.26em] text-[#f4f2ef]/35">
                Drag to rotate · Click card
              </span>
            </div>

            <div
              className="relative flex items-center justify-center"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {PROJECTS.map((project, idx) => (
                <button
                  key={project.id}
                  type="button"
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  onClick={() => {
                    if (!rotRef.current.moved) setSelected(project);
                  }}
                  className="group absolute w-[225px] overflow-hidden rounded-xl border border-white/15 bg-[#0f1112]/95 text-left shadow-[0_24px_64px_rgba(0,0,0,0.9)] transition-[border-color] duration-200 hover:border-white/50 sm:w-[275px]"
                  style={{ backfaceVisibility: 'hidden', willChange: 'transform, opacity' }}
                >
                  <BorderTrail
                    size={90}
                    delay={idx * 0.7}
                    style={{
                      boxShadow:
                        '0px 0px 55px 25px rgb(255 255 255 / 48%), 0 0 90px 50px rgb(0 0 0 / 50%)',
                    }}
                  />
                  <div className="relative h-32 w-full overflow-hidden border-b border-white/10 bg-[#151718] sm:h-36">
                    {project.image ? (
                      <img
                        src={`${import.meta.env.BASE_URL}${project.image}`}
                        alt={project.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2">
                        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#f4f2ef]/30">
                          {project.number}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#f4f2ef]/45">
                          No project uploaded
                        </span>
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0f1112] via-transparent to-transparent" />
                  </div>

                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[#f4f2ef]/50">
                      <span>{project.number}</span>
                      <span>{project.isPlaceholder ? 'Empty Slot' : 'Live'}</span>
                    </div>
                    <h3
                      className="mt-1.5 text-lg font-normal text-[#f4f2ef] sm:text-xl"
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    >
                      {project.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#f4f2ef]/60">
                      {project.summary}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {PROJECTS.map((project, idx) => (
              <div
                key={project.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#0f1112] transition-colors duration-300 hover:border-white/40"
              >
                <BorderTrail
                  size={100}
                  delay={idx * 0.7}
                  style={{
                    boxShadow:
                      '0px 0px 60px 30px rgb(255 255 255 / 50%), 0 0 100px 60px rgb(0 0 0 / 50%), 0 0 140px 90px rgb(0 0 0 / 50%)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setSelected(project)}
                  className="text-left"
                >
                  <div className="relative h-52 w-full overflow-hidden border-b border-white/10 bg-[#151718]">
                    {project.image ? (
                      <img
                        src={`${import.meta.env.BASE_URL}${project.image}`}
                        alt={project.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2">
                        <span className="font-mono text-sm uppercase tracking-[0.22em] text-[#f4f2ef]/30">
                          {project.number}
                        </span>
                        <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#f4f2ef]/45">
                          No project uploaded
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-[#f4f2ef]/50">
                      <span>{project.number}</span>
                      <span>{project.isPlaceholder ? 'Empty Slot' : 'Featured'}</span>
                    </div>
                    <h3
                      className="mt-2 text-2xl font-normal text-[#f4f2ef]"
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    >
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#f4f2ef]/65">
                      {project.description}
                    </p>
                  </div>
                </button>

                <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
                  <button
                    type="button"
                    onClick={() => setSelected(project)}
                    className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#f4f2ef]/75 hover:text-white"
                  >
                    Inspect -&gt;
                  </button>
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#f4f2ef] hover:underline"
                    >
                      Live App
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/20 bg-[#0f1112] text-[#f4f2ef] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close project"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/70 text-[#f4f2ef] transition-colors hover:border-white/50"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative h-56 w-full border-b border-white/10 bg-[#151718] sm:h-64">
              {selected.image ? (
                <img
                  src={`${import.meta.env.BASE_URL}${selected.image}`}
                  alt={selected.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2">
                  <span className="font-mono text-sm uppercase tracking-[0.22em] text-[#f4f2ef]/30">
                    {selected.number}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#f4f2ef]/45">
                    No project uploaded
                  </span>
                </div>
              )}
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-[#f4f2ef]/50">
                <span>Project {selected.number}</span>
                <span>{selected.isPlaceholder ? 'Placeholder' : 'Deployed'}</span>
              </div>

              <h3
                className="mt-2 text-3xl font-normal text-white"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                {selected.title}
              </h3>

              <p className="mt-1 font-mono text-xs uppercase tracking-[0.14em] text-[#f4f2ef]/55">
                {selected.summary}
              </p>

              <p className="mt-5 text-sm leading-relaxed text-[#f4f2ef]/80">
                {selected.description}
              </p>

              {selected.techUsed.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {selected.techUsed.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/15 px-3 py-1 font-mono text-[11px] text-[#f4f2ef]/80"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              {(selected.demoUrl || selected.githubUrl) && (
                <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                  {selected.demoUrl && (
                    <a
                      href={selected.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#f4f2ef] px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-black transition-colors hover:bg-white"
                    >
                      Open Live Demo
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {selected.githubUrl && (
                    <a
                      href={selected.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#f4f2ef] transition-colors hover:border-white/50"
                    >
                      GitHub
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
