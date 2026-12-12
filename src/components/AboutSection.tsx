import React, { useEffect, useState } from 'react';
import { HeartLogo } from './HeartLogo';

export const AboutSection: React.FC = () => {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <section
      id="about"
      className="relative w-full py-24 sm:py-32 overflow-hidden border-t"
      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12 md:mb-16 pop-up">
          <h2
            className="text-3xl sm:text-5xl font-medium tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            About Me
          </h2>
        </div>

        {/* Two-column layout: Left = About Me frosted glass card, Right = HeartLogo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Frosted Glass Card */}
          <div
            className="lg:col-span-7 rounded-3xl border backdrop-blur-xl p-8 sm:p-11 md:p-12 relative overflow-hidden pop-up pop-up-card hover:border-[#aa88ff]/60"
            data-delay="1"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div
              className="absolute top-0 left-0 right-0 h-[1.5px]"
              style={{
                background: 'linear-gradient(90deg, transparent 0%, #aa88ff 50%, transparent 100%)',
              }}
            />

            <div className="space-y-6">
              {/* First sentence large as headline */}
              <h3
                className="text-2xl sm:text-3xl md:text-[34px] font-medium tracking-tight leading-snug pop-up"
                data-delay="1"
                style={{ color: 'var(--text-primary)' }}
              >
                I&apos;m an AI/ML Engineer who turns data into working, intelligent software.
              </h3>

              {/* Paragraphs revealed one after another on scroll */}
              <p
                className="text-base sm:text-lg leading-relaxed font-normal pop-up"
                data-delay="2"
                style={{ color: 'var(--text-secondary)' }}
              >
                I work across{' '}
                <span className="font-semibold" style={{ color: 'var(--accent-blue-text)' }}>
                  Machine Learning
                </span>{' '}
                and{' '}
                <span className="font-semibold" style={{ color: 'var(--accent-blue-text)' }}>
                  Deep Learning
                </span>
                , building predictive models, neural networks and computer vision systems.
              </p>

              <p
                className="text-base sm:text-lg leading-relaxed font-normal pop-up"
                data-delay="3"
                style={{ color: 'var(--text-secondary)' }}
              >
                I care about what happens after the model is trained: connecting it to real
                applications, backing it with well-managed databases and giving it an interface
                people find easy to use, including AI-powered mobile experiences.
              </p>

              <p
                className="text-base sm:text-lg leading-relaxed font-normal pop-up"
                data-delay="4"
                style={{ color: 'var(--text-secondary)' }}
              >
                I enjoy structured problem-solving and fast iteration, and I&apos;m curious about
                where AI meets robotics.
              </p>
            </div>
          </div>

          {/* Right: HeartLogo Landing Anchor beside About Me (no circle around logo) */}
          <div className="lg:col-span-5 flex items-center justify-center py-6 lg:py-0">
            <div
              id="about-logo-anchor"
              className="relative w-44 h-32 sm:w-60 sm:h-44 md:w-72 md:h-52 flex items-center justify-center"
            >
              {reducedMotion && (
                <div className="w-full h-full flex items-center justify-center" style={{ filter: 'var(--logo-glow)' }}>
                  <HeartLogo className="w-full h-full" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
