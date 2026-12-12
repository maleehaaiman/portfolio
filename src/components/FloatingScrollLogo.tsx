import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { HeartLogo } from './HeartLogo';

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export const FloatingScrollLogo: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;

    const updatePosition = () => {
      rafId = 0;
      const el = wrapperRef.current;
      const heroAnchor = document.getElementById('hero-logo-anchor');
      const aboutAnchor = document.getElementById('about-logo-anchor');
      if (!el || !heroAnchor || !aboutAnchor) return;

      const scrollY = window.scrollY || window.pageYOffset || 0;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;

      const heroRect = heroAnchor.getBoundingClientRect();
      const aboutRect = aboutAnchor.getBoundingClientRect();

      const heroCenterX = heroRect.left + heroRect.width / 2;
      const heroDocCenterY = heroRect.top + heroRect.height / 2 + scrollY;

      const aboutCenterX = aboutRect.left + aboutRect.width / 2;
      const aboutDocCenterY = aboutRect.top + aboutRect.height / 2 + scrollY;

      const targetScroll = Math.max(120, aboutDocCenterY - vh * 0.52);
      const rawProgress = Math.max(0, Math.min(1, scrollY / targetScroll));
      const eased = easeInOutCubic(rawProgress);

      const currentX = heroCenterX + (aboutCenterX - heroCenterX) * eased;
      const currentDocY = heroDocCenterY + (aboutDocCenterY - heroDocCenterY) * eased;
      const viewportY = currentDocY - scrollY;

      const heroBaseWidth = Math.max(140, heroRect.width);
      const aboutScaleRatio =
        aboutRect.width > 0 ? Math.min(1.15, Math.max(0.85, aboutRect.width / heroBaseWidth)) : 1.05;
      const scale = 1 + (aboutScaleRatio - 1) * eased;

      el.style.width = `${heroRect.width}px`;
      el.style.height = `${heroRect.height}px`;
      el.style.transform = `translate3d(${(currentX - heroRect.width / 2).toFixed(2)}px, ${(
        viewportY -
        heroRect.height / 2
      ).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updatePosition);
      }
    };

    updatePosition();
    const t1 = window.setTimeout(updatePosition, 80);
    const t2 = window.setTimeout(updatePosition, 300);

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    document.addEventListener('scroll', scheduleUpdate, { passive: true, capture: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      document.removeEventListener('scroll', scheduleUpdate, { capture: true });
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-20 pointer-events-none flex items-center justify-center"
      style={{ willChange: 'transform', transformOrigin: 'center center' }}
    >
      <motion.div
        className="w-full h-full flex items-center justify-center"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div
          className="w-full h-full flex items-center justify-center"
          style={{ filter: 'var(--logo-glow)' }}
        >
          <HeartLogo className="w-full h-full" />
        </div>
      </motion.div>
    </div>
  );
};

export default FloatingScrollLogo;
