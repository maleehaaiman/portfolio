import React, { useEffect, useRef, useState } from 'react';
import { Award, BookOpen, LayoutGrid, Orbit, X } from 'lucide-react';
import { BorderTrail } from './BorderTrail';

interface MilestoneCard {
  id: string;
  count: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  highlights: string[];
  icon: 'award' | 'book';
}

const MILESTONES: MilestoneCard[] = [
  {
    id: 'hackathons',
    count: '10+',
    title: 'Hackathons Attended',
    subtitle: 'Competitive Sprints',
    category: '01 / RAPID PROTOTYPING',
    description:
      'Built working AI and software prototypes under tight sprint deadlines across 10+ competitive hackathons, collaborating across ML modeling, backend data, and UI delivery.',
    highlights: ['10+ Competitive Hackathons', 'Rapid End-to-End Prototyping', 'Team Engineering Delivery'],
    icon: 'award',
  },
  {
    id: 'workshops',
    count: '5+',
    title: 'Workshops Completed',
    subtitle: 'Technical Training',
    category: '02 / APPLIED TRAINING',
    description:
      'Completed intensive hands-on technical workshops strengthening applied Machine Learning, Deep Learning, and software engineering foundations.',
    highlights: ['5+ Workshops Completed', 'Applied ML & Deep Learning', 'Hands-On Engineering'],
    icon: 'book',
  },
];

export const HackathonsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardElsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const [viewMode, setViewMode] = useState<'orbit' | 'grid'>('orbit');
  const [selected, setSelected] = useState<MilestoneCard | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const rotRef = useRef({
    yaw: 0.32,
    pitch: -0.06,
    velYaw: 0.0024,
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
    if (viewMode !== 'orbit' || !isVisible) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;

    const animate = () => {
      const state = rotRef.current;
      if (!state.dragging) {
        if (Math.abs(state.velYaw) < 0.0018 && !prefersReduced) {
          state.velYaw += (0.0022 - state.velYaw) * 0.025;
        }
        state.yaw += prefersReduced ? 0 : state.velYaw;
        state.pitch += prefersReduced ? 0 : state.velPitch;
        state.velYaw *= 0.94;
        state.velPitch *= 0.94;
        const maxPitch = (32 * Math.PI) / 180;
        state.pitch = Math.max(-maxPitch, Math.min(maxPitch, state.pitch));
      }

      const vw = window.innerWidth;
      const radiusX = vw < 640 ? 118 : 225;
      const radiusZ = vw < 640 ? 105 : 190;
      const cosP = Math.cos(state.pitch);
      const sinP = Math.sin(state.pitch);

      MILESTONES.forEach((_, idx) => {
        const card = cardElsRef.current[idx];
        if (!card) return;

        const baseAngle = state.yaw + idx * Math.PI;
        const x = Math.sin(baseAngle) * radiusX;
        const zRaw = Math.cos(baseAngle) * radiusZ;
        const yRaw = idx === 0 ? -24 : 24;

        const y = yRaw * cosP - zRaw * sinP;
        const z = yRaw * sinP + zRaw * cosP;

        const depthNorm = (z + radiusZ) / (2 * radiusZ);
        const scale = 0.8 + depthNorm * 0.24;
        const opacity = 0.42 + depthNorm * 0.58;
        const rotY = Math.sin(baseAngle) * -16;

        card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = `${Math.round(100 + z)}`;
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
    if (viewMode !== 'orbit') return;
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
    if (!s.dragging || viewMode !== 'orbit') return;

    const totalDx = Math.abs(e.clientX - s.startX);
    const totalDy = Math.abs(e.clientY - s.startY);

    if (s.touchLocked === null && (totalDx > 6 || totalDy > 6)) {
      s.touchLocked = totalDx >= totalDy * 1.15 ? 'drag' : 'scroll';
    }
    if (s.touchLocked === 'scroll') return;

    const dx = e.clientX - s.lastX;
    const dy = e.clientY - s.lastY;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) s.moved = true;

    s.yaw += dx * 0.0075;
    s.pitch -= dy * 0.0055;
    const maxPitch = (32 * Math.PI) / 180;
    s.pitch = Math.max(-maxPitch, Math.min(maxPitch, s.pitch));

    s.velYaw = dx * 0.0045;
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
      id="hackathons"
      ref={sectionRef}
      className="relative w-full overflow-hidden border-t border-white/[0.08] bg-black py-24 text-[#f4f2ef] sm:py-32"
    >
      {/* Radial vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 48%, rgba(0, 0, 0, 0.28) 80%, rgba(0, 0, 0, 0.78) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-6 sm:px-10">
        {/* Top bar */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.12] pb-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#f4f2ef]/55">
              Track Record
            </p>
            <h2
              className="mt-2 text-3xl font-normal tracking-tight text-[#f4f2ef] sm:text-5xl"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Hackathons &amp; Workshops
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.16em] text-[#f4f2ef]/45 sm:inline">
              {viewMode === 'orbit' ? 'Drag to orbit' : 'Archive view'}
            </span>
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'orbit' ? 'grid' : 'orbit'))}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#f4f2ef] transition-colors duration-200 hover:border-white/50 hover:bg-white/[0.1]"
            >
              {viewMode === 'orbit' ? (
                <>
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Grid
                </>
              ) : (
                <>
                  <Orbit className="h-3.5 w-3.5" />
                  3D Orbit
                </>
              )}
            </button>
          </div>
        </div>

        {viewMode === 'orbit' ? (
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="relative mx-auto mt-10 flex h-[430px] w-full select-none items-center justify-center overflow-hidden sm:h-[490px] cursor-grab active:cursor-grabbing"
            style={{ perspective: '1400px' }}
          >
            {/* Optical center Playfair watermark behind orbital cards */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
            >
              <span
                className="text-4xl italic text-[#f4f2ef]/15 sm:text-7xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                10+ &amp; 5+
              </span>
              <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.28em] text-[#f4f2ef]/30">
                Click card to inspect
              </span>
            </div>

            <div
              className="relative flex items-center justify-center"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {MILESTONES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  ref={(el) => {
                    cardElsRef.current[idx] = el;
                  }}
                  onClick={() => {
                    if (!rotRef.current.moved) setSelected(item);
                  }}
                  className="group absolute w-[265px] overflow-hidden rounded-2xl border border-white/15 bg-[#0f1112]/95 p-6 text-left shadow-[0_24px_60px_rgba(0,0,0,0.85)] transition-[border-color] duration-200 hover:border-white/45 sm:w-[330px] sm:p-8"
                  style={{ backfaceVisibility: 'hidden', willChange: 'transform, opacity' }}
                >
                  <BorderTrail
                    size={100}
                    delay={idx * 1.1}
                    style={{
                      boxShadow:
                        '0px 0px 60px 30px rgb(255 255 255 / 50%), 0 0 100px 60px rgb(0 0 0 / 50%), 0 0 140px 90px rgb(0 0 0 / 50%)',
                    }}
                  />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#f4f2ef]/50">
                      {item.category}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#f4f2ef]/80">
                      {item.icon === 'award' ? (
                        <Award className="h-4 w-4" />
                      ) : (
                        <BookOpen className="h-4 w-4" />
                      )}
                    </span>
                  </div>

                  <div
                    className="mt-6 text-5xl font-normal tracking-tight text-white sm:text-6xl"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    {item.count}
                  </div>
                  <h3 className="mt-3 text-lg font-medium text-[#f4f2ef] sm:text-xl">
                    {item.title}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#f4f2ef]/50">
                    {item.subtitle}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f4f2ef]/65">
                    <span>Open details</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-1">
                      -&gt;
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {MILESTONES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className="group relative overflow-hidden rounded-2xl border border-white/15 bg-[#0f1112] p-8 text-left transition-all duration-300 hover:border-white/40 hover:bg-[#141618]"
              >
                <BorderTrail
                  size={100}
                  delay={idx * 1.1}
                  style={{
                    boxShadow:
                      '0px 0px 60px 30px rgb(255 255 255 / 50%), 0 0 100px 60px rgb(0 0 0 / 50%), 0 0 140px 90px rgb(0 0 0 / 50%)',
                  }}
                />
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#f4f2ef]/50">
                    {item.category}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#f4f2ef]/80">
                    {item.icon === 'award' ? (
                      <Award className="h-4 w-4" />
                    ) : (
                      <BookOpen className="h-4 w-4" />
                    )}
                  </span>
                </div>

                <div
                  className="mt-6 text-5xl font-normal text-white sm:text-6xl"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  {item.count}
                </div>
                <h3 className="mt-3 text-2xl font-medium text-[#f4f2ef]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#f4f2ef]/65">
                  {item.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {item.highlights.map((h) => (
                    <span
                      key={h}
                      className="rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#f4f2ef]/75"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </button>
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
            className="relative w-full max-w-lg rounded-2xl border border-white/20 bg-[#0f1112] p-8 text-[#f4f2ef] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close details"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#f4f2ef]/75 transition-colors hover:border-white/40 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#f4f2ef]/50">
              {selected.category}
            </p>
            <div
              className="mt-4 text-6xl font-normal text-white"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              {selected.count}
            </div>
            <h3 className="mt-2 text-2xl font-medium text-[#f4f2ef]">
              {selected.title}
            </h3>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.14em] text-[#f4f2ef]/50">
              {selected.subtitle}
            </p>
            <p className="mt-5 text-sm leading-relaxed text-[#f4f2ef]/75">
              {selected.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
              {selected.highlights.map((h) => (
                <span
                  key={h}
                  className="rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-[#f4f2ef]/80"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
