import React from 'react';
import { Trophy, Award, CheckCircle2 } from 'lucide-react';

export const HackathonsSection: React.FC = () => {
  const counters = [
    {
      id: 'hackathons',
      number: '01',
      count: '10+',
      label: 'Hackathons Attended',
      description:
        'Fast-paced competitive sprints engineering end-to-end AI/ML prototypes, predictive pipelines, and practical solutions under demanding timelines.',
      icon: <Trophy className="w-6 h-6 text-[#64CEFB]" />,
      badge: 'Competitive Sprints',
      accentColor: '#aa88ff',
      badgeBorder: 'rgba(170, 136, 255, 0.45)',
    },
    {
      id: 'workshops',
      number: '02',
      count: '5+',
      label: 'Workshops Completed',
      description:
        'Intensive hands-on technical training covering Deep Learning, Computer Vision, Machine Learning architectures, and development workflows (Codegnan, SRM University, etc.).',
      icon: <Award className="w-6 h-6 text-purple-400" />,
      badge: 'Technical Mastery',
      accentColor: '#c084fc',
      badgeBorder: 'rgba(192, 132, 252, 0.45)',
    },
  ];

  return (
    <section
      id="hackathons"
      className="relative w-full py-24 sm:py-32 border-t"
      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 md:mb-16 pop-up">
          <h2
            className="text-3xl sm:text-5xl font-medium tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Hackathons &amp; Workshops
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {counters.map((item, index) => (
            <div
              key={item.id}
              className="relative pop-up pop-up-card group cursor-default"
              data-delay={String(index + 1)}
            >
              {/* Tilted stacked glass backing frame inspired by attached card depth */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-3xl border transition-transform duration-200 ease-smooth group-hover:rotate-[-2.5deg] group-hover:scale-[1.015]"
                style={{
                  borderColor: item.badgeBorder,
                  backgroundColor: 'var(--bg-pill)',
                  transform: 'rotate(-1.5deg)',
                }}
              />

              <div
                className="relative rounded-3xl border backdrop-blur-xl p-8 sm:p-10 overflow-hidden"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-subtle)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div
                  className="absolute top-0 left-0 right-0 h-[2px]"
                  style={{
                    background: `linear-gradient(90deg, ${item.accentColor}, transparent)`,
                  }}
                />

                <div className="flex items-center justify-between mb-6">
                  <div
                    className="w-12 h-12 rounded-2xl border flex items-center justify-center transition-transform duration-200 ease-smooth group-hover:scale-105"
                    style={{
                      backgroundColor: 'var(--bg-card-strong)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    {item.icon}
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/25">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {item.badge}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <span
                    className="text-6xl sm:text-7xl font-bold tracking-tight transition-colors duration-200"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.count}
                  </span>
                  <span
                    className="text-xs font-mono tracking-widest opacity-55"
                    style={{ color: 'var(--accent-gold)' }}
                  >
                    {item.number}
                  </span>
                </div>

                <h3
                  className="text-xl sm:text-2xl font-medium tracking-tight mb-3"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.label}
                </h3>
                <p
                  className="text-sm sm:text-base leading-relaxed font-normal"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HackathonsSection;
