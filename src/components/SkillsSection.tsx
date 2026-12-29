import React, { useState, useEffect, useRef } from 'react';
import { HeartLogo } from './HeartLogo';
import { BorderTrail } from './BorderTrail';

const CARD_BACKGROUNDS = [
  'skills/skill-bg-1.jpg',
  'skills/skill-bg-2.jpg',
  'skills/skill-bg-3.jpg',
  'skills/skill-bg-4.jpg',
];

interface SkillCardCategory {
  number: string;
  title: string;
  skills: string[];
  code: string;
}

const SKILL_CATEGORIES: SkillCardCategory[] = [
  {
    number: '01',
    title: 'AI & Machine Learning',
    skills: [
      'Artificial Intelligence',
      'Machine Learning',
      'Deep Learning',
      'Generative AI Tools',
    ],
    code: '4100 8492 1044 0104',
  },
  {
    number: '02',
    title: 'Robotics',
    skills: [
      'Robotics Kinematics',
      'Autonomous Systems',
      'Intelligent Hardware Interfaces',
    ],
    code: '4100 8492 1044 0203',
  },
  {
    number: '03',
    title: 'Programming & Data',
    skills: ['Python', 'NumPy', 'Pandas', 'Matplotlib'],
    code: '4100 8492 1044 0304',
  },
  {
    number: '04',
    title: 'Databases',
    skills: ['MySQL', 'SQLite'],
    code: '4100 8492 1044 0402',
  },
  {
    number: '05',
    title: 'Developer Tools',
    skills: ['Git', 'GitHub', 'Docker'],
    code: '4100 8492 1044 0503',
  },
  {
    number: '06',
    title: 'Design & Editing',
    skills: ['Figma', 'Gamma', 'Editing'],
    code: '4100 8492 1044 0603',
  },
  {
    number: '07',
    title: 'Productivity',
    skills: ['Microsoft Excel', 'Microsoft Word', 'Microsoft PowerPoint', 'Google Sheets'],
    code: '4100 8492 1044 0704',
  },
];

export const SkillsSection: React.FC = () => {
  const cardCount = SKILL_CATEGORIES.length;
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frameId = useRef<number>(0);
  const isVisibleRef = useRef<boolean>(false);

  // Continuous cylinder rotation progress
  const progress = useRef<number>(0);
  const mouse = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  const [metrics, setMetrics] = useState({
    cardW: 336,
    cardH: 211,
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const rx = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      const ry = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
      mouse.current.targetX = Math.max(-1, Math.min(1, rx));
      mouse.current.targetY = Math.max(-1, Math.min(1, ry));
    };

    const handleMouseLeave = () => {
      mouse.current.targetX = 0;
      mouse.current.targetY = 0;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      let cardW = Math.round(w * 0.16 + 160);
      const heightFactor = Math.min(1.0, Math.max(0.72, h / 820));
      cardW = Math.round(cardW * heightFactor);
      cardW = Math.min(368, Math.max(230, cardW));
      const cardH = Math.round(cardW / 1.5925);
      setMetrics({ cardW, cardH });
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.05 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderLoop = () => {
      if (!isVisibleRef.current) {
        frameId.current = requestAnimationFrame(renderLoop);
        return;
      }

      if (!prefersReduced) {
        progress.current += 0.0016;
      }

      mouse.current.x += (mouse.current.targetX - mouse.current.x) * 0.08;
      mouse.current.y += (mouse.current.targetY - mouse.current.y) * 0.08;

      const cards = cardsRefs.current;
      const stageH = sectionRef.current?.clientHeight || window.innerHeight;
      const { cardH } = metrics;

      const continuousProgress = progress.current;
      const roundedIndex = Math.round(continuousProgress);
      const diffFromRound = continuousProgress - roundedIndex;
      const easedDiff =
        (Math.sign(diffFromRound) * Math.pow(Math.abs(diffFromRound) * 2, 4.2)) / 2;
      const virtualActiveIndex = roundedIndex + easedDiff;

      for (let i = 0; i < cardCount; i++) {
        const card = cards[i];
        if (!card) continue;

        let offset = i - virtualActiveIndex;
        const halfCount = cardCount / 2;
        while (offset > halfCount) offset -= cardCount;
        while (offset < -halfCount) offset += cardCount;

        const absOffset = Math.abs(offset);
        const sign = Math.sign(offset);

        if (absOffset > 3.0) {
          card.style.visibility = 'hidden';
          continue;
        }
        card.style.visibility = 'visible';

        const gap = 36;
        const peekAmount = -55;
        const D = 1350;

        let y = 0;
        let z = 0;
        let rot = 0;

        if (absOffset <= 1) {
          const t = absOffset;
          const easedT = t * t * (3 - 2 * t);
          const targetY = cardH + gap;
          y = -sign * (easedT * targetY);
          z = 400 + easedT * (220 - 400);
          rot = easedT * 132;
        } else if (absOffset <= 2) {
          const t = absOffset - 1;
          const easedT = t * t * (3 - 2 * t);
          const yStart = cardH + gap;
          const zStart = 220;
          const rotStart = 132;
          const zEnd = -60;
          const rotEnd = 175;
          const sEnd = D / (D - zEnd);
          const yEnd = (stageH / 2 - peekAmount) / sEnd - cardH / 2;
          const currentY = yStart + easedT * (yEnd - yStart);
          y = -sign * currentY;
          z = zStart + easedT * (zEnd - zStart);
          rot = rotStart + easedT * (rotEnd - rotStart);
        } else {
          const t = Math.min(absOffset - 2, 1);
          const easedT = t * t * (3 - 2 * t);
          const zStart = -60;
          const rotStart = 175;
          const zEnd3 = -250;
          const rotEnd3 = 195;
          const sEnd2 = D / (D - zStart);
          const yEnd2 = (stageH / 2 - peekAmount) / sEnd2 - cardH / 2;
          const sEnd3 = D / (D - zEnd3);
          const yEnd3 = (stageH / 2 + 100) / sEnd3 + cardH / 2;
          const currentY = yEnd2 + easedT * (yEnd3 - yEnd2);
          y = -sign * currentY;
          z = zStart + easedT * (zEnd3 - zStart);
          rot = rotStart + easedT * (rotEnd3 - rotStart);
        }

        const localCardRotation = -sign * rot;
        const centerFactor = Math.max(0, 1 - absOffset);
        const maxTiltY = 15;
        const maxTiltX = 12;
        const activeTiltX = -mouse.current.y * maxTiltX * centerFactor;
        const activeTiltY = mouse.current.x * maxTiltY * centerFactor;

        const totalRotX = localCardRotation + activeTiltX;
        const totalRotY = activeTiltY;

        card.style.zIndex = Math.round(z).toString();
        card.style.opacity = '1';
        card.style.transform = `translateY(${y.toFixed(2)}px) translateZ(${z.toFixed(
          2
        )}px) rotateX(${totalRotX.toFixed(2)}deg) rotateY(${totalRotY.toFixed(2)}deg) rotateZ(-3deg)`;
      }

      frameId.current = requestAnimationFrame(renderLoop);
    };

    frameId.current = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(frameId.current);
  }, [cardCount, metrics]);

  // Volumetric 3D thickness layers
  const thicknessLayers = [-1.47, -0.73, 0, 0.73, 1.47];

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-label="Technical Skills"
      className="relative w-full h-[92vh] min-h-[680px] bg-[#000000] text-white flex items-center justify-center overflow-hidden select-none border-t border-white/[0.08]"
    >
      {/* 3D Perspective Cylinder Space */}
      <div
        className="relative w-full h-full flex items-center justify-center pointer-events-none"
        style={{ perspective: '1350px' }}
      >
        <div
          className="relative"
          style={{
            width: `${metrics.cardW}px`,
            height: `${metrics.cardH}px`,
            transformStyle: 'preserve-3d',
          }}
        >
          {SKILL_CATEGORIES.map((category, i) => (
            <div
              key={category.number}
              ref={(el) => {
                cardsRefs.current[i] = el;
              }}
              onClick={() => {
                progress.current = i;
              }}
              className="absolute inset-0 pointer-events-auto cursor-pointer"
              style={{
                width: `${metrics.cardW}px`,
                height: `${metrics.cardH}px`,
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'visible',
              }}
            >
              {thicknessLayers.map((zOffset, layerIdx) => {
                const isFrontFace = layerIdx === thicknessLayers.length - 1;
                const isBackFace = layerIdx === 0;
                const bgSrc = `${import.meta.env.BASE_URL}${CARD_BACKGROUNDS[i % CARD_BACKGROUNDS.length]}`;

                // Middle structural thickness slices
                if (!isFrontFace && !isBackFace) {
                  return (
                    <div
                      key={layerIdx}
                      className="absolute inset-0 rounded-[16px] pointer-events-none overflow-hidden border border-white/15 bg-[#121214]"
                      style={{
                        transform: `translateZ(${zOffset}px)`,
                      }}
                    />
                  );
                }

                // Front Face: Black Card + Monochrome Artwork + White BorderTrail Glow
                if (isFrontFace) {
                  return (
                    <div
                      key={layerIdx}
                      className="absolute inset-0 rounded-[16px] pointer-events-none overflow-hidden border border-white/15 bg-black"
                      style={{
                        transform: `translateZ(${zOffset}px)`,
                        backfaceVisibility: 'hidden',
                        boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.18), 0 18px 40px rgba(0,0,0,0.85)',
                      }}
                    >
                      <img
                        src={bgSrc}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover rounded-[15px] opacity-65"
                      />
                      <BorderTrail
                        size={100}
                        delay={i * 0.45}
                        style={{
                          boxShadow:
                            '0px 0px 60px 30px rgb(255 255 255 / 50%), 0 0 100px 60px rgb(0 0 0 / 50%), 0 0 140px 90px rgb(0 0 0 / 50%)',
                        }}
                      />

                      <div className="absolute inset-0 p-4 sm:p-5 text-white h-full w-full font-sans z-10 flex flex-col justify-between bg-black/50">
                        {/* Top row: Category title + HeartLogo */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span
                              className="block text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-white/65"
                              style={{ fontFamily: 'var(--mono)' }}
                            >
                              SKILL // {category.number}
                            </span>
                            <h3 className="text-sm sm:text-base font-semibold tracking-tight text-white mt-0.5">
                              {category.title}
                            </h3>
                          </div>
                          <HeartLogo className="w-7 h-5 opacity-90 shrink-0" fill="#ffffff" />
                        </div>

                        {/* Middle row: Silver Metallic Contact Chip + Skill Tags */}
                        <div className="flex items-center gap-3 my-auto">
                          <svg
                            className="w-6 h-6 sm:w-[27px] sm:h-[27px] shrink-0"
                            viewBox="0 0 60 60"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              fillRule="evenodd"
                              clipRule="evenodd"
                              d="M20 8H40V14C40.0016 14.5299 40.2128 15.0377 40.5875 15.4125C40.9623 15.7872 41.4701 15.9984 42 16H59V24H42C41.4701 24.0016 40.9623 24.2128 40.5875 24.5875C40.2128 24.9623 40.0016 25.4701 40 26V52H20V8ZM18 8H8.00039C4.47435 8 1.56576 10.6083 1.08 14H18V8ZM1 16V24V26V34V36V44H18V36H1V34H18V26H1V24H18V16H1ZM1.08 46C1.56576 49.3917 4.47435 52 8.00039 52H18V46H1.08ZM42 14V8H52.0004C55.5264 8 58.4342 10.6084 58.92 14H42ZM59 26H42V34H59V26ZM59 36H42V44H59V36ZM52.0004 52H42V46H58.92C58.4342 49.3916 55.5264 52 52.0004 52Z"
                              fill={`url(#skillChipGrad_${i})`}
                            />
                            <defs>
                              <linearGradient
                                id={`skillChipGrad_${i}`}
                                x1="30"
                                y1="8"
                                x2="30"
                                y2="52"
                                gradientUnits="userSpaceOnUse"
                              >
                                <stop stopColor="white" />
                                <stop offset="1" stopColor="#999999" />
                              </linearGradient>
                            </defs>
                          </svg>

                          <div className="flex flex-wrap gap-1">
                            {category.skills.map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-medium bg-black/45 border border-white/30 text-white backdrop-blur-sm"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Bottom row: Holder Name + Double Intersecting Circles */}
                        <div className="flex items-end justify-between">
                          <span
                            className="text-[9px] uppercase tracking-[0.16em] text-white/85"
                            style={{ fontFamily: 'var(--mono)' }}
                          >
                            SHAIK MALEEHA AIMAN
                          </span>
                          <div className="flex -space-x-2.5 items-center opacity-90">
                            <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full border border-white/25 bg-white/15" />
                            <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full border border-white/25 bg-white/30" />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }

                // Back Face: Black Card + Blurred Artwork + White BorderTrail Glow + Dark Magnetic Stripe
                if (isBackFace) {
                  return (
                    <div
                      key={layerIdx}
                      className="absolute inset-0 rounded-[16px] pointer-events-none overflow-hidden border border-white/15 bg-black"
                      style={{
                        transform: `translateZ(${zOffset}px) rotateX(180deg)`,
                        backfaceVisibility: 'hidden',
                        boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.16), 0 18px 40px rgba(0,0,0,0.85)',
                      }}
                    >
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{ filter: 'blur(14px)', transform: 'scale(1.15)' }}
                      >
                        <img
                          src={bgSrc}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover opacity-55"
                        />
                      </div>

                      <div className="absolute inset-0 pointer-events-none bg-black/60" />
                      <BorderTrail
                        size={100}
                        delay={i * 0.45}
                        style={{
                          boxShadow:
                            '0px 0px 60px 30px rgb(255 255 255 / 50%), 0 0 100px 60px rgb(0 0 0 / 50%), 0 0 140px 90px rgb(0 0 0 / 50%)',
                        }}
                      />

                      {/* Magnetic stripe */}
                      <div className="absolute left-0 right-0 top-4 sm:top-5 h-7 sm:h-9 bg-black/85 backdrop-blur-md z-10" />

                      {/* Bottom-left JetBrains Mono Details */}
                      <div
                        className="absolute left-4 sm:left-5 bottom-4 sm:bottom-5 z-20 flex flex-col gap-0.5 text-left"
                        style={{ fontFamily: 'var(--mono)' }}
                      >
                        <div className="text-[10px] sm:text-[11px] font-medium tracking-[0.14em] text-white">
                          {category.code}
                        </div>
                        <div className="text-[8px] sm:text-[9px] font-medium text-white/75 tracking-wide flex items-center gap-2">
                          <span className="uppercase">{category.title}</span>
                          <span className="text-white/40">•</span>
                          <span>{category.skills.length} SKILLS</span>
                        </div>
                      </div>
                    </div>
                  );
                }

                return null;
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
