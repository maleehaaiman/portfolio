import React, { useEffect, useRef, useState } from 'react';
import { initFacetGlassHero, type FacetBlockMetrics, type FacetHeroController } from '../lib/facetGlass';
import { HeartLogo } from './HeartLogo';

interface HeroProps {
  onNavigateSection?: (hash: string) => void;
}

const FIVE_PILLARS = [
  {
    term: 'Machine Learning',
    detail:
      'Predictive models, structured classification pipelines, and data-driven software systems built with scikit-learn, NumPy, and Pandas.',
  },
  {
    term: 'Deep Learning',
    detail:
      'Multi-layered neural network architectures and computer vision workflows developed in Python with PyTorch, TensorFlow, and OpenCV.',
  },
  {
    term: 'Applied Software',
    detail:
      'End-to-end integration connecting trained intelligence to well-managed MySQL and SQLite databases and responsive AI-powered mobile apps.',
  },
  {
    term: 'Robotics',
    detail:
      'Autonomous systems, spatial kinematics, and intelligent hardware interfaces where algorithmic control meets physical motion.',
  },
  {
    term: 'Rapid Iteration',
    detail:
      'Structured problem-solving and fast prototyping forged across 10+ hackathons attended and 5+ completed technical workshops.',
  },
];

export const Hero: React.FC<HeroProps> = ({ onNavigateSection }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<FacetHeroController | null>(null);
  const navOverlayRef = useRef<HTMLDivElement>(null);
  const panelOverlayRef = useRef<HTMLDivElement>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isShattered, setIsShattered] = useState(false);
  const [sliverHovered, setSliverHovered] = useState(false);
  const [readHovered, setReadHovered] = useState(false);
  const [metrics, setMetrics] = useState<FacetBlockMetrics>({
    blockW: 1200,
    blockH: 740,
    navH: 80,
    gapH: 14,
    panelW: 1200,
    panelH: 646,
    scale: 1200 / 1730,
    navCenterY: 330,
    panelCenterY: -47,
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctrl: FacetHeroController | null = null;
    try {
      ctrl = initFacetGlassHero(canvas, {
        onPhaseChange: (p) => {
          setIsShattered(p === 'shattered');
        },
        onHomographyUpdate: (navMatrix, panelMatrix, nextMetrics) => {
          if (navOverlayRef.current) {
            navOverlayRef.current.style.transform = navMatrix;
          }
          if (panelOverlayRef.current) {
            panelOverlayRef.current.style.transform = panelMatrix;
          }
          setMetrics((prev) =>
            prev.blockW === nextMetrics.blockW && prev.blockH === nextMetrics.blockH
              ? prev
              : nextMetrics
          );
        },
      });
      controllerRef.current = ctrl;
    } catch {
      setWebglFailed(true);
    }

    // Pause WebGL render loop cleanly when scrolled below the hero so lower sections run at 60fps
    const sectionNode = sectionRef.current;
    let obs: IntersectionObserver | null = null;
    if (sectionNode && ctrl) {
      obs = new IntersectionObserver(
        (entries) => {
          ctrl?.setPaused(!(entries[0]?.isIntersecting ?? true));
        },
        { threshold: 0.02 }
      );
      obs.observe(sectionNode);
    }

    return () => {
      obs?.disconnect();
      ctrl?.destroy();
      controllerRef.current = null;
    };
  }, [reducedMotion]);

  const navigate = (hash: string) => {
    if (onNavigateSection) {
      onNavigateSection(hash);
    } else {
      const target = document.querySelector(hash);
      target?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const triggerShatter = () => {
    if (reducedMotion || webglFailed) {
      setIsShattered(true);
      return;
    }
    controllerRef.current?.shatter();
  };

  const triggerBack = () => {
    if (reducedMotion || webglFailed) {
      setIsShattered(false);
      return;
    }
    controllerRef.current?.reassemble();
  };

  // Static fallback layout (for prefers-reduced-motion or no WebGL)
  if (reducedMotion || webglFailed) {
    return (
      <section
        id="home"
        ref={sectionRef}
        className="relative w-full min-h-screen flex items-center justify-center p-4 sm:p-[5.5%]"
        style={{ backgroundColor: '#050507', color: '#ffffff' }}
      >
        <div className="w-full max-w-6xl flex flex-col gap-[14px]">
          {!isShattered ? (
            <>
              <div className="rounded-2xl border border-white/15 bg-[#17171b]/95 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <HeartLogo className="w-7 h-5" fill="#ffffff" />
                  <span className="font-semibold text-base tracking-tight">Shaik Maleeha Aiman</span>
                </div>
                <div className="hidden md:flex items-center gap-6 text-sm text-white/60">
                  <button type="button" onClick={() => navigate('#about')} className="hover:text-white">About</button>
                  <button type="button" onClick={() => navigate('#skills')} className="hover:text-white">Skills</button>
                  <button type="button" onClick={() => navigate('#hackathons')} className="hover:text-white">Hackathons</button>
                  <button type="button" onClick={() => navigate('#projects')} className="hover:text-white">Projects</button>
                </div>
                <button type="button" onClick={() => navigate('#connect')} className="text-sm text-white/85 hover:text-white">
                  Contact
                </button>
              </div>

              <div className="rounded-2xl border border-white/15 bg-[#17171b]/95 p-8 sm:p-14 flex flex-col justify-between min-h-[520px]">
                <span className="text-[11px] uppercase tracking-[0.2em] text-white/40">
                  AI / ML ENGINEER &amp; ROBOTICS
                </span>
                <div className="my-8">
                  <h1 className="text-5xl sm:text-7xl font-medium tracking-tight leading-[0.97] text-[#dcdce0]">
                    Shaik Maleeha
                    <br />
                    Aiman.
                  </h1>
                  <p className="mt-5 text-base sm:text-lg text-white/55 max-w-xl">
                    I&apos;m an AI/ML Engineer who turns data into working, intelligent software across Machine Learning &amp; Deep Learning.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-6">
                    <button
                      type="button"
                      onClick={() => navigate('#projects')}
                      className="px-6 py-2.5 rounded-[6px] bg-[#ececf0] hover:bg-[#36d67e] text-[#0a0a0d] text-sm font-medium transition-colors"
                    >
                      View Projects
                    </button>
                    <button
                      type="button"
                      onClick={triggerShatter}
                      className="text-sm font-medium text-white/85 hover:underline"
                    >
                      Read overview →
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] text-white/35">
                  <span>© Shaik Maleeha Aiman</span>
                  <span>AI · Machine Learning · Robotics</span>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-white/15 bg-[#050507] p-8 sm:p-14 max-w-3xl mx-auto">
              <button
                type="button"
                onClick={triggerBack}
                className="mb-8 px-5 py-2.5 rounded-xl border border-white/20 bg-[#17171b] text-sm font-medium text-white hover:text-[#b9abff]"
              >
                ← Back
              </button>
              <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-6 tracking-tight">
                Engineering intelligence, in five pillars.
              </h2>
              <div className="space-y-4">
                {FIVE_PILLARS.map((item) => (
                  <p key={item.term} className="text-sm sm:text-base leading-relaxed text-white/60">
                    <strong className="text-white font-semibold">{item.term}</strong> — {item.detail}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  const S = metrics.scale;
  const isPortrait = metrics.panelH > metrics.panelW;
  const effectiveScale = isPortrait ? Math.max(0.55, S * 1.35) : Math.max(0.48, S);
  const padX = Math.max(24, 96 * S);
  const navPadX = Math.max(18, 36 * S);
  const eyebrowY = metrics.panelH * 0.135;
  const eyebrowSize = Math.max(9.5, 11 * effectiveScale);
  const headSize = Math.max(28, Math.min(metrics.panelW * 0.078, metrics.panelH * 0.175));
  const lineH = headSize * 0.97;
  const headY = eyebrowY + eyebrowSize + Math.max(18, 34 * effectiveScale);
  const subSize = metrics.panelW < 500 ? 11.5 : Math.max(12, 19 * effectiveScale);
  const subY = headY + lineH * 2 + Math.max(16, 28 * effectiveScale);
  const btnW = Math.max(114, 134 * effectiveScale);
  const btnH = Math.max(34, 40 * effectiveScale);
  const subRowCount = metrics.panelW < 500 ? 3 : 2;
  const btnY = subY + subRowCount * subSize * 1.45 + Math.max(14, 24 * effectiveScale);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative w-full h-screen min-h-[640px] overflow-hidden select-text"
      style={{ backgroundColor: '#050507', color: '#ffffff' }}
    >
      {/* Full-viewport Smoked Glass Three.js WebGL Stage */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block z-0"
        style={{ display: 'block' }}
      />

      {/* Homography-aligned Transparent Selectable DOM Overlay (Landing Phase) */}
      <div
        className="absolute inset-0 z-10 overflow-hidden"
        style={{
          pointerEvents: isShattered ? 'none' : 'auto',
          opacity: isShattered ? 0 : 1,
          transition: 'opacity 250ms ease',
        }}
      >
        {/* Nav Slab DOM Mirror mapped with matrix3d */}
        <div
          ref={navOverlayRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: `${metrics.blockW}px`,
            height: `${metrics.navH}px`,
            transformOrigin: '0 0',
          }}
        >
          <div
            className="w-full h-full flex items-center justify-between"
            style={{ paddingLeft: `${navPadX}px`, paddingRight: `${navPadX}px` }}
          >
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                navigate('#home');
              }}
              className="text-transparent selection:bg-[#64CEFB]/40 selection:text-white cursor-pointer"
              style={{ fontSize: `${Math.max(12, 18 * S)}px` }}
              aria-label="Shaik Maleeha Aiman Home"
            >
              Shaik Maleeha Aiman
            </a>

            {metrics.blockW > 560 && (
              <div className="flex items-center gap-6">
                {[
                  { label: 'About', href: '#about' },
                  { label: 'Skills', href: '#skills' },
                  { label: 'Hackathons', href: '#hackathons' },
                  { label: 'Projects', href: '#projects' },
                ].map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.href);
                    }}
                    className="text-transparent hover:underline decoration-white/60 cursor-pointer"
                    style={{ fontSize: `${Math.max(11, 14 * S)}px` }}
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            )}

            <a
              href="#connect"
              onClick={(e) => {
                e.preventDefault();
                navigate('#connect');
              }}
              className="text-transparent hover:underline decoration-white/75 cursor-pointer"
              style={{ fontSize: `${Math.max(11, 14 * S)}px` }}
            >
              Contact
            </a>
          </div>
        </div>

        {/* Main Shard Panel DOM Mirror mapped with matrix3d */}
        <div
          ref={panelOverlayRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: `${metrics.panelW}px`,
            height: `${metrics.panelH}px`,
            transformOrigin: '0 0',
          }}
        >
          {/* Eyebrow */}
          <span
            className="absolute text-transparent selection:bg-[#64CEFB]/40 selection:text-white uppercase tracking-[0.2em]"
            style={{
              left: `${padX}px`,
              top: `${eyebrowY}px`,
              fontSize: `${eyebrowSize}px`,
            }}
          >
            AI / ML ENGINEER &amp; ROBOTICS
          </span>

          {/* Selectable Headline */}
          <h1
            className="absolute text-transparent selection:bg-[#64CEFB]/40 selection:text-white font-medium tracking-[-0.045em]"
            style={{
              left: `${padX}px`,
              top: `${headY}px`,
              fontSize: `${headSize}px`,
              lineHeight: 0.97,
            }}
          >
            Shaik Maleeha
            <br />
            Aiman.
          </h1>

          {/* Selectable Subtitle */}
          <p
            className="absolute text-transparent selection:bg-[#64CEFB]/40 selection:text-white"
            style={{
              left: `${padX}px`,
              top: `${subY}px`,
              fontSize: `${subSize}px`,
              lineHeight: 1.45,
            }}
          >
            I&apos;m an AI/ML Engineer who turns data into working,
            <br />
            intelligent software across Machine Learning &amp; Deep Learning.
          </p>

          {/* Interactive Hit Area: "View Projects" (turns shard texture green #36d67e on hover) */}
          <button
            type="button"
            onMouseEnter={() => controllerRef.current?.setHoveredAction('view-projects')}
            onMouseLeave={() => controllerRef.current?.setHoveredAction(null)}
            onFocus={() => controllerRef.current?.setHoveredAction('view-projects')}
            onBlur={() => controllerRef.current?.setHoveredAction(null)}
            onClick={() => navigate('#projects')}
            aria-label="View Projects"
            className="absolute cursor-pointer focus:outline-none rounded-[6px]"
            style={{
              left: `${padX}px`,
              top: `${btnY}px`,
              width: `${btnW}px`,
              height: `${btnH}px`,
              background: 'transparent',
            }}
          />

          {/* Interactive Hit Area: "Read overview →" (triggers shatter!) */}
          <button
            type="button"
            onMouseEnter={() => {
              setReadHovered(true);
              controllerRef.current?.setHoveredAction('read-overview');
            }}
            onMouseLeave={() => {
              setReadHovered(false);
              controllerRef.current?.setHoveredAction(null);
            }}
            onFocus={() => {
              setReadHovered(true);
              controllerRef.current?.setHoveredAction('read-overview');
            }}
            onBlur={() => {
              setReadHovered(false);
              controllerRef.current?.setHoveredAction(null);
            }}
            onClick={triggerShatter}
            aria-label="Read overview"
            className="absolute cursor-pointer focus:outline-none flex items-center text-transparent"
            style={{
              left: `${padX + btnW + Math.max(18, 28 * effectiveScale)}px`,
              top: `${btnY}px`,
              height: `${btnH}px`,
              minWidth: `${Math.max(115, 130 * effectiveScale)}px`,
              background: 'transparent',
              textDecoration: readHovered ? 'underline' : 'none',
            }}
          >
            Read overview →
          </button>
        </div>
      </div>

      {/* Shattered Second View: Five Engineering Pillars Overlay + Back Sliver Hitbox */}
      <div
        className="absolute inset-0 z-20 flex items-center"
        style={{
          pointerEvents: isShattered ? 'auto' : 'none',
          opacity: isShattered ? 1 : 0,
          transition: isShattered ? 'opacity 400ms ease 280ms' : 'opacity 250ms ease 0ms',
        }}
      >
        {/* Hit Target aligned cleanly over the WebGL "← Back" smoked-glass sliver */}
        <button
          type="button"
          onMouseEnter={() => {
            setSliverHovered(true);
            controllerRef.current?.setSliverHover(true);
          }}
          onMouseLeave={() => {
            setSliverHovered(false);
            controllerRef.current?.setSliverHover(false);
          }}
          onFocus={() => {
            setSliverHovered(true);
            controllerRef.current?.setSliverHover(true);
          }}
          onBlur={() => {
            setSliverHovered(false);
            controllerRef.current?.setSliverHover(false);
          }}
          onClick={triggerBack}
          aria-label="Back to hero"
          className="hidden md:block absolute cursor-pointer focus:outline-none"
          style={{
            left: '14.5%',
            top: '16.5%',
            width: '14.5%',
            height: '11.5%',
            background: 'transparent',
            color: sliverHovered ? '#b9abff' : 'transparent',
          }}
        />

        {/* Mobile visible back button (desktop uses the 3D WebGL sliver directly) */}
        <button
          type="button"
          onClick={triggerBack}
          className="md:hidden absolute top-6 left-5 px-4 py-2 rounded-xl border border-white/20 bg-[#17171b]/90 text-xs font-medium text-white hover:text-[#b9abff]"
        >
          ← Back
        </button>

        {/* Five Pillars Text Column measured cleanly to Facet geometry on desktop & responsive on mobile */}
        <div
          className="px-6 md:px-0 w-full md:w-[34vw] md:ml-[32.4vw]"
          style={{ maxWidth: '580px' }}
        >
          <h2
            className="font-semibold text-white tracking-[-0.022em] mb-5 sm:mb-6"
            style={{ fontSize: 'clamp(20px, 1.45vw, 28px)' }}
          >
            Engineering intelligence, in five pillars.
          </h2>

          <div className="space-y-4">
            {FIVE_PILLARS.map((pillar) => (
              <p
                key={pillar.term}
                className="text-white/60 font-normal"
                style={{
                  fontSize: 'clamp(12px, 0.78vw, 15px)',
                  lineHeight: 1.72,
                }}
              >
                <strong className="text-white font-semibold">{pillar.term}</strong> — {pillar.detail}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
