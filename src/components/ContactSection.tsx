import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Linkedin,
  Github,
  Mail,
  ArrowUpRight,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface ContactChannel {
  id: 'linkedin' | 'github' | 'email';
  name: string;
  subtitle: string;
  handle: string;
  icon: React.ReactNode;
  href: string;
  copyValue?: string;
}

export const ContactSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [dragDeltaX, setDragDeltaX] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isNarrow, setIsNarrow] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => setIsNarrow(window.innerWidth < 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const dragStartRef = useRef<{ x: number } | null>(null);
  const didDragRef = useRef<boolean>(false);

  const channels: ContactChannel[] = [
    {
      id: 'linkedin',
      name: 'LinkedIn',
      subtitle: 'Professional Network & Updates',
      handle: 'maleeha-aiman-shaik',
      icon: <Linkedin className="w-8 h-8 text-[#0A66C2]" />,
      href: 'https://www.linkedin.com/in/maleeha-aiman-shaik-b77268386',
    },
    {
      id: 'github',
      name: 'GitHub',
      subtitle: 'Code & Open-Source Repositories',
      handle: '@maleehaaiman',
      icon: <Github className="w-8 h-8" style={{ color: 'var(--text-primary)' }} />,
      href: 'https://github.com/maleehaaiman',
    },
    {
      id: 'email',
      name: 'Email',
      subtitle: 'Direct Inquiry & Collaboration',
      handle: 'aimanmaleeha17@gmail.com',
      icon: <Mail className="w-8 h-8 text-[#64CEFB]" />,
      href: 'mailto:aimanmaleeha17@gmail.com',
      copyValue: 'aimanmaleeha17@gmail.com',
    },
  ];

  const count = channels.length;

  const rotateTo = useCallback(
    (index: number) => {
      setActiveIndex(((index % count) + count) % count);
    },
    [count]
  );

  const step = useCallback(
    (delta: number) => {
      setActiveIndex((prev) => (((prev + delta) % count) + count) % count);
    },
    [count]
  );

  const handleCopy = (e: React.MouseEvent, id: string, text: string) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    dragStartRef.current = { x: e.clientX };
    didDragRef.current = false;
    setIsDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    if (Math.abs(dx) > 6) {
      didDragRef.current = true;
    }
    setDragDeltaX(Math.max(-140, Math.min(140, dx)));
  };

  const onPointerEnd = () => {
    if (!dragStartRef.current) return;
    if (dragDeltaX > 48) {
      step(-1);
    } else if (dragDeltaX < -48) {
      step(1);
    }
    dragStartRef.current = null;
    setDragDeltaX(0);
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  };

  const getRelativeOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > 1) diff -= count;
    if (diff < -1) diff += count;
    return diff;
  };

  return (
    <section
      id="connect"
      className="relative w-full py-24 sm:py-32 border-t overflow-hidden"
      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 md:mb-14 text-center pop-up">
          <h2
            className="text-3xl sm:text-5xl font-medium tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Contact Me
          </h2>
        </div>

        {/* Rotating Large Circles Carousel (pure frosted glass over existing video) */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Contact channels rotating carousel. Use left and right arrow keys or drag to switch."
          onKeyDown={handleKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onPointerLeave={onPointerEnd}
          className="relative h-[340px] sm:h-[400px] w-full flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-[#aa88ff] rounded-3xl pop-up"
          data-delay="1"
        >
          {channels.map((channel, index) => {
            const offset = getRelativeOffset(index);
            const isCenter = offset === 0;
            const baseSpread = isNarrow ? 150 : 270;
            const translateX = offset * baseSpread + dragDeltaX * 0.55;
            const translateY = Math.abs(offset) * 26;
            const scale = isCenter ? 1 : 0.68;
            const opacity = isCenter ? 1 : 0.62;

            return (
              <div
                key={channel.id}
                onClick={() => {
                  if (!didDragRef.current && !isCenter) {
                    rotateTo(index);
                  }
                }}
                className="absolute flex items-center justify-center"
                style={{
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`,
                  opacity,
                  zIndex: isCenter ? 30 : 15,
                  transition: isDragging
                    ? 'none'
                    : 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1), opacity 600ms cubic-bezier(0.16, 1, 0.3, 1)',
                  cursor: isCenter ? 'default' : 'pointer',
                  willChange: 'transform, opacity',
                }}
              >
                {/* Circle Card */}
                <div
                  className="relative w-[264px] h-[264px] sm:w-[324px] sm:h-[324px] rounded-full border backdrop-blur-xl overflow-hidden flex flex-col items-center justify-center text-center p-6 sm:p-8"
                  style={{
                    backgroundColor: isCenter ? 'var(--bg-card-strong)' : 'var(--bg-card)',
                    borderColor: isCenter ? '#aa88ff' : 'var(--border-subtle)',
                    boxShadow: isCenter
                      ? '0 0 0 1px rgba(170, 136, 255, 0.5), 0 28px 65px -12px rgba(170, 136, 255, 0.34)'
                      : 'var(--shadow-card)',
                  }}
                >
                  {/* Subtle inner ring */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-2.5 rounded-full border pointer-events-none"
                    style={{
                      borderColor: isCenter ? 'var(--border-strong)' : 'var(--border-subtle)',
                      opacity: isCenter ? 0.65 : 0.3,
                    }}
                  />

                  <div className="relative z-10 flex flex-col items-center">
                    <div
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border flex items-center justify-center mb-3"
                      style={{
                        backgroundColor: 'var(--bg-card)',
                        borderColor: isCenter ? 'var(--border-strong)' : 'var(--border-subtle)',
                      }}
                    >
                      {channel.icon}
                    </div>

                    <h3
                      className="text-xl sm:text-2xl font-semibold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {channel.name}
                    </h3>
                    <p
                      className="text-xs sm:text-sm mt-1 max-w-[200px]"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {channel.handle}
                    </p>

                    {isCenter ? (
                      <div className="mt-4 flex items-center justify-center gap-2">
                        <a
                          href={channel.href}
                          target={channel.href.startsWith('mailto:') ? '_self' : '_blank'}
                          rel={channel.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                          className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs sm:text-sm font-medium border transition-transform duration-200 ease-smooth hover:scale-105"
                          style={{
                            backgroundColor: 'var(--bg-cta)',
                            color: '#ffffff',
                            borderColor: 'var(--border-strong)',
                          }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#aa88ff]" />
                          <span>Open</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-white" />
                        </a>

                        {channel.copyValue && (
                          <button
                            type="button"
                            onClick={(e) => handleCopy(e, channel.id, channel.copyValue!)}
                            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium border transition-transform duration-200 ease-smooth hover:scale-105 cursor-pointer"
                            style={{
                              backgroundColor: 'var(--bg-card)',
                              borderColor:
                                copiedId === channel.id ? '#34d399' : 'var(--border-subtle)',
                              color:
                                copiedId === channel.id
                                  ? 'var(--accent-emerald)'
                                  : 'var(--text-primary)',
                            }}
                            title="Copy email address"
                            aria-label="Copy email address"
                          >
                            {copiedId === channel.id ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-[#64CEFB]" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    ) : (
                      <span
                        className="mt-3 text-[11px] font-mono uppercase tracking-wider"
                        style={{ color: 'var(--accent-blue-text)' }}
                      >
                        Tap to focus
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Small Curved Dial of Buttons Below */}
        <div className="mt-4 flex flex-col items-center pop-up" data-delay="2">
          <div className="relative w-full max-w-[360px] h-[116px] flex items-center justify-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 360 110"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <path
                d="M 45 92 Q 180 4 315 92"
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />
            </svg>

            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Rotate contact carousel left"
              className="absolute left-3 bottom-2 w-10 h-10 rounded-full border flex items-center justify-center transition-transform duration-200 ease-smooth hover:scale-105 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {channels.map((channel, index) => {
              const isActive = index === activeIndex;
              const positions = [
                { x: -78, y: 18 },
                { x: 0, y: -16 },
                { x: 78, y: 18 },
              ];
              const pos = positions[index];

              return (
                <button
                  key={channel.id}
                  type="button"
                  onClick={() => rotateTo(index)}
                  aria-label={`Select ${channel.name}`}
                  aria-pressed={isActive}
                  className="absolute w-14 h-14 rounded-full border backdrop-blur-md flex flex-col items-center justify-center transition-transform duration-200 ease-smooth hover:scale-110 cursor-pointer"
                  style={{
                    transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
                    backgroundColor: isActive ? 'var(--bg-cta)' : 'var(--bg-card)',
                    borderColor: isActive ? '#aa88ff' : 'var(--border-subtle)',
                    boxShadow: isActive
                      ? '0 0 0 3px rgba(170, 136, 255, 0.28), 0 8px 20px rgba(170, 136, 255, 0.35)'
                      : 'var(--shadow-sm)',
                    color: isActive ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full mb-1"
                    style={{
                      backgroundColor: isActive ? '#aa88ff' : 'var(--text-muted)',
                    }}
                  />
                  <span className="text-[10px] font-medium tracking-tight">{channel.name}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Rotate contact carousel right"
              className="absolute right-3 bottom-2 w-10 h-10 rounded-full border flex items-center justify-center transition-transform duration-200 ease-smooth hover:scale-105 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
