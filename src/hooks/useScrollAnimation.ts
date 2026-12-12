import { useEffect } from 'react';

export function usePopUpAnimation(routeKey?: string) {
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      document.querySelectorAll<HTMLElement>('.pop-up').forEach((el) => {
        el.classList.add('in-view');
      });
      return;
    }

    let ticking = false;

    const check = () => {
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;
      const elements = document.querySelectorAll<HTMLElement>('.pop-up');

      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const inView = rect.top < windowHeight - 25 && rect.bottom > 25;
        if (inView) {
          el.classList.add('in-view');
        } else {
          el.classList.remove('in-view');
        }
      });
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(check);
        ticking = true;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          } else {
            entry.target.classList.remove('in-view');
          }
        });
      },
      { threshold: 0.04 }
    );

    document.querySelectorAll<HTMLElement>('.pop-up').forEach((el) => observer.observe(el));

    check();
    const t1 = window.setTimeout(check, 80);
    const t2 = window.setTimeout(check, 320);

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('touchmove', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('touchmove', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [routeKey]);
}
