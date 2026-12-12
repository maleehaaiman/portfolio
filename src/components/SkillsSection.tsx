import React, { useEffect, useRef, useState } from 'react';
import {
  Brain,
  Code2,
  Database,
  Terminal,
  Figma,
  FileSpreadsheet,
  Bot,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface SkillCategory {
  number: string;
  title: string;
  icon: React.ReactNode;
  skills: string[];
  staggerUp: boolean;
}

export const SkillsSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [userInteracted, setUserInteracted] = useState<boolean>(false);
  const [mobileVisible, setMobileVisible] = useState<boolean>(false);

  const mobileSectionRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const mobilePanelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const categories: SkillCategory[] = [
    {
      number: '01',
      title: 'AI & Machine Learning',
      icon: <Brain className="w-5 h-5 text-indigo-400" />,
      skills: [
        'Artificial Intelligence',
        'Machine Learning',
        'Deep Learning',
        'Generative AI Tools',
      ],
      staggerUp: true,
    },
    {
      number: '02',
      title: 'Robotics',
      icon: <Bot className="w-5 h-5 text-rose-400" />,
      skills: [
        'Robotics Kinematics',
        'Autonomous Systems',
        'Intelligent Hardware Interfaces',
      ],
      staggerUp: false,
    },
    {
      number: '03',
      title: 'Programming & Data',
      icon: <Code2 className="w-5 h-5 text-[#64CEFB]" />,
      skills: ['Python', 'NumPy', 'Pandas', 'Matplotlib'],
      staggerUp: true,
    },
    {
      number: '04',
      title: 'Databases',
      icon: <Database className="w-5 h-5 text-emerald-400" />,
      skills: ['MySQL', 'SQLite'],
      staggerUp: false,
    },
    {
      number: '05',
      title: 'Developer Tools',
      icon: <Terminal className="w-5 h-5 text-cyan-400" />,
      skills: ['Git', 'GitHub', 'Docker'],
      staggerUp: true,
    },
    {
      number: '06',
      title: 'Design & Editing',
      icon: <Figma className="w-5 h-5 text-pink-400" />,
      skills: ['Figma', 'Gamma', 'Editing'],
      staggerUp: false,
    },
    {
      number: '07',
      title: 'Productivity',
      icon: <FileSpreadsheet className="w-5 h-5 text-amber-400" />,
      skills: ['Microsoft Excel', 'Microsoft Word', 'Microsoft PowerPoint', 'Google Sheets'],
      staggerUp: true,
    },
  ];

  // Observe when mobile skills container is visible so auto-cycle animates smoothly on phone
  useEffect(() => {
    const node = mobileSectionRef.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      (entries) => {
        setMobileVisible(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.25 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  // Auto-cycle slanted panels smoothly on mobile until user taps/interacts
  useEffect(() => {
    if (!mobileVisible || userInteracted) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % categories.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [mobileVisible, userInteracted, categories.length]);

  // Center active slanted panel inside horizontal mobile track (never triggers vertical page scroll)
  useEffect(() => {
    const track = mobileTrackRef.current;
    const panel = mobilePanelRefs.current[activeIndex];
    if (!track || !panel || !mobileVisible || window.innerWidth >= 1024) return;

    const targetLeft =
      panel.offsetLeft - track.clientWidth / 2 + panel.clientWidth / 2;
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeIndex, mobileVisible]);

  const selectMobilePanel = (idx: number) => {
    setUserInteracted(true);
    setActiveIndex(((idx % categories.length) + categories.length) % categories.length);
  };

  return (
    <section
      id="skills"
      className="relative w-full py-24 sm:py-32 border-t"
      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12 md:mb-16 pop-up">
          <h2
            className="text-3xl sm:text-5xl font-medium tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Technical Skills
          </h2>
        </div>

        {/* DESKTOP: Seven slanted parallelogram panels staggered up & down */}
        <div
          className="hidden lg:flex items-center gap-2.5 min-h-[450px] pt-6 pb-10 pop-up"
          data-delay="1"
          onMouseLeave={() => setActiveIndex(0)}
        >
          {categories.map((cat, index) => {
            const isActive = activeIndex === index;
            const staggerOffset = cat.staggerUp ? -18 : 22;

            return (
              <div
                key={cat.number}
                role="button"
                tabIndex={0}
                aria-expanded={isActive}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveIndex(index);
                  }
                }}
                className="relative h-[390px] overflow-hidden cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#aa88ff] backdrop-blur-xl"
                style={{
                  flex: isActive ? '3.1 1 0%' : '0.95 1 0%',
                  clipPath: 'polygon(24px 0%, 100% 0%, calc(100% - 24px) 100%, 0% 100%)',
                  transform: `translate3d(0, ${isActive ? staggerOffset - 8 : staggerOffset}px, 0)`,
                  transition:
                    'flex 600ms cubic-bezier(0.16, 1, 0.3, 1), transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
                  background: isActive
                    ? 'linear-gradient(155deg, rgba(170, 136, 255, 0.36) 0%, rgba(109, 40, 217, 0.56) 55%, rgba(0, 0, 0, 0.80) 100%)'
                    : 'var(--bg-card)',
                  boxShadow: isActive ? '0 0 36px -8px rgba(170, 136, 255, 0.45)' : 'none',
                  willChange: 'transform',
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    borderTop: isActive ? '2px solid #aa88ff' : '1px solid var(--border-subtle)',
                    borderBottom: isActive ? '2px solid #aa88ff' : '1px solid var(--border-subtle)',
                  }}
                />

                <div className="relative z-10 h-full px-8 py-7 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-mono font-semibold tracking-widest"
                      style={{ color: isActive ? '#ffffff' : '#aa88ff' }}
                    >
                      {cat.number}
                    </span>
                    <div
                      className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 ease-smooth"
                      style={{
                        borderColor: isActive ? 'rgba(255, 255, 255, 0.45)' : 'var(--border-subtle)',
                        backgroundColor: 'rgba(0, 0, 0, 0.55)',
                        transform: isActive ? 'scale(1.06)' : 'scale(1)',
                      }}
                    >
                      {cat.icon}
                    </div>
                  </div>

                  <div
                    className="my-auto pt-4 overflow-hidden transition-all duration-500 ease-smooth"
                    style={{
                      opacity: isActive ? 1 : 0,
                      transform: isActive ? 'translate3d(0, 0, 0)' : 'translate3d(0, 16px, 0)',
                      pointerEvents: isActive ? 'auto' : 'none',
                    }}
                  >
                    <div className="flex flex-wrap gap-2">
                      {cat.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 rounded-full text-xs font-medium border backdrop-blur-md"
                          style={{
                            backgroundColor: 'rgba(0, 0, 0, 0.62)',
                            borderColor: 'rgba(255, 255, 255, 0.25)',
                            color: '#ffffff',
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3
                      className="font-semibold tracking-tight leading-snug transition-all duration-200 ease-smooth"
                      style={{
                        fontSize: isActive ? '1.3rem' : '0.98rem',
                        color: isActive ? '#ffffff' : 'var(--text-primary)',
                      }}
                    >
                      {cat.title}
                    </h3>
                    <p
                      className="text-[11px] font-mono mt-1.5 uppercase tracking-wider transition-opacity duration-200"
                      style={{
                        color: isActive ? '#e0f2fe' : 'var(--text-muted)',
                        opacity: isActive ? 0.95 : 0.8,
                      }}
                    >
                      {isActive ? `${cat.skills.length} Skills` : 'Hover to expand'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* MOBILE & TABLET: Same Slanted Staggered Parallelogram Panels + Smooth Auto/Tap Widening */}
        <div ref={mobileSectionRef} className="lg:hidden pop-up" data-delay="1">
          <div
            ref={mobileTrackRef}
            onTouchStart={() => setUserInteracted(true)}
            className="flex items-center gap-3 overflow-x-auto pt-6 pb-8 px-6 -mx-4 select-none"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {categories.map((cat, index) => {
              const isActive = activeIndex === index;
              const staggerY = cat.staggerUp ? -12 : 14;

              return (
                <div
                  key={cat.number}
                  ref={(el) => {
                    mobilePanelRefs.current[index] = el;
                  }}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isActive}
                  onClick={() => selectMobilePanel(index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectMobilePanel(index);
                    }
                  }}
                  className="relative shrink-0 h-[320px] rounded-2xl border overflow-hidden cursor-pointer"
                  style={{
                    width: isActive ? '248px' : '78px',
                    transform: `translate3d(0, ${isActive ? staggerY - 6 : staggerY}px, 0) skewX(-6deg)`,
                    background: isActive
                      ? 'linear-gradient(155deg, rgba(170, 136, 255, 0.36) 0%, rgba(109, 40, 217, 0.56) 55%, rgba(6, 6, 16, 0.92) 100%)'
                      : 'rgba(8, 8, 16, 0.86)',
                    borderColor: isActive ? '#aa88ff' : 'rgba(170, 136, 255, 0.22)',
                    boxShadow: isActive
                      ? '0 0 28px -6px rgba(170, 136, 255, 0.55)'
                      : '0 8px 20px -6px rgba(0, 0, 0, 0.6)',
                    transition:
                      'width 550ms cubic-bezier(0.16, 1, 0.3, 1), transform 550ms cubic-bezier(0.16, 1, 0.3, 1), border-color 250ms ease, box-shadow 350ms ease',
                  }}
                >
                  {/* Un-skew inner content so icons and text stay crisp and upright */}
                  <div
                    className="h-full w-full p-4 flex flex-col justify-between"
                    style={{ transform: 'skewX(6deg)' }}
                  >
                    {/* Top: Number + Icon */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-xs font-mono font-semibold"
                        style={{ color: isActive ? '#ffffff' : '#aa88ff' }}
                      >
                        {cat.number}
                      </span>
                      <div
                        className="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0"
                        style={{
                          borderColor: isActive
                            ? 'rgba(255, 255, 255, 0.45)'
                            : 'rgba(170, 136, 255, 0.25)',
                          backgroundColor: 'rgba(0, 0, 0, 0.6)',
                        }}
                      >
                        {cat.icon}
                      </div>
                    </div>

                    {/* Middle: Vertical title when collapsed, Skill pills when widened */}
                    {isActive ? (
                      <div className="my-auto pt-2 flex flex-wrap gap-1.5">
                        {cat.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2.5 py-1 rounded-full text-[11px] font-medium border"
                            style={{
                              backgroundColor: 'rgba(0, 0, 0, 0.65)',
                              borderColor: 'rgba(255, 255, 255, 0.25)',
                              color: '#ffffff',
                            }}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="my-auto flex items-center justify-center">
                        <span
                          className="text-xs font-medium tracking-wide text-white/80 whitespace-nowrap"
                          style={{
                            writingMode: 'vertical-rl',
                            transform: 'rotate(180deg)',
                          }}
                        >
                          {cat.title}
                        </span>
                      </div>
                    )}

                    {/* Bottom */}
                    <div>
                      {isActive ? (
                        <>
                          <h3 className="text-base font-semibold text-white leading-tight">
                            {cat.title}
                          </h3>
                          <p className="text-[10px] font-mono text-purple-200 uppercase mt-1">
                            {cat.skills.length} Skills
                          </p>
                        </>
                      ) : (
                        <div className="w-1.5 h-1.5 rounded-full bg-[#aa88ff]/70 mx-auto" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile Controls & Panel Dots */}
          <div className="mt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => selectMobilePanel(activeIndex - 1)}
              aria-label="Previous skill panel"
              className="w-8 h-8 rounded-full border border-white/15 bg-black/60 flex items-center justify-center text-white"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {categories.map((cat, idx) => (
                <button
                  key={cat.number}
                  type="button"
                  onClick={() => selectMobilePanel(idx)}
                  aria-label={`Show ${cat.title}`}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: activeIndex === idx ? '20px' : '6px',
                    backgroundColor: activeIndex === idx ? '#aa88ff' : 'rgba(255, 255, 255, 0.25)',
                  }}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => selectMobilePanel(activeIndex + 1)}
              aria-label="Next skill panel"
              className="w-8 h-8 rounded-full border border-white/15 bg-black/60 flex items-center justify-center text-white"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
