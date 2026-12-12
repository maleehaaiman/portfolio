import React, { useState } from 'react';
import {
  Brain,
  Code2,
  Database,
  Terminal,
  Figma,
  FileSpreadsheet,
  Bot,
} from 'lucide-react';

interface SkillCategory {
  number: string;
  title: string;
  icon: React.ReactNode;
  skills: string[];
  staggerUp: boolean;
}

export const SkillsSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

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
                onClick={() => setActiveIndex(isActive ? null : index)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveIndex(isActive ? null : index);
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
                {/* Slanted Glowing Edge Accent */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    borderTop: isActive ? '2px solid #aa88ff' : '1px solid var(--border-subtle)',
                    borderBottom: isActive ? '2px solid #aa88ff' : '1px solid var(--border-subtle)',
                  }}
                />

                {/* Panel Content */}
                <div className="relative z-10 h-full px-8 py-7 flex flex-col justify-between">
                  {/* Top row: Index + Icon */}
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

                  {/* Middle: Skills Reveal when Active */}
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

                  {/* Bottom: Category Title */}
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

        {/* MOBILE & TABLET: Stacked Cards with skills always visible */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:hidden gap-5">
          {categories.map((cat, index) => (
            <div
              key={cat.number}
              className="rounded-3xl border backdrop-blur-xl p-6 pop-up pop-up-card"
              data-delay={String((index % 3) + 1)}
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="p-2.5 rounded-2xl border flex items-center justify-center"
                    style={{
                      backgroundColor: 'var(--bg-card-strong)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    {cat.icon}
                  </div>
                  <div>
                    <span className="text-[10px] font-mono" style={{ color: '#aa88ff' }}>
                      {cat.number}
                    </span>
                    <h3
                      className="text-base font-semibold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {cat.title}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {cat.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 rounded-full text-xs font-normal border"
                    style={{
                      backgroundColor: 'var(--bg-pill)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
