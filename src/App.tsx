import React, { useEffect, useState, useCallback } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { ProjectsFolderSection } from './components/ProjectsFolderSection';
import { ProjectsPage } from './components/ProjectsPage';
import { SkillsSection } from './components/SkillsSection';
import { HackathonsSection } from './components/HackathonsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { usePopUpAnimation } from './hooks/useScrollAnimation';

function isProjectsHash(hash: string): boolean {
  return hash.startsWith('#/projects');
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<'home' | 'projects'>(() =>
    typeof window !== 'undefined' && isProjectsHash(window.location.hash) ? 'projects' : 'home'
  );
  const [pastHero, setPastHero] = useState(false);

  usePopUpAnimation(route);

  useEffect(() => {
    const onScroll = () => {
      const vh = window.innerHeight || 800;
      setPastHero(window.scrollY > vh * 0.65);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = isProjectsHash(window.location.hash) ? 'projects' : 'home';
      setRoute(next);
      if (next === 'home') {
        const anchor = window.location.hash;
        if (anchor && !anchor.startsWith('#/')) {
          window.requestAnimationFrame(() => {
            const target = document.querySelector(anchor);
            if (target) {
              target.scrollIntoView({ behavior: 'smooth' });
            }
          });
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleBackHome = useCallback(() => {
    window.location.hash = '#projects';
    setRoute('home');
    window.setTimeout(() => {
      const target = document.querySelector('#projects');
      if (target) {
        target.scrollIntoView({ behavior: 'auto' });
      }
    }, 40);
  }, []);

  const handleNavigateSection = useCallback(
    (href: string) => {
      if (route !== 'home') {
        window.location.hash = href;
        setRoute('home');
        window.setTimeout(() => {
          const target = document.querySelector(href);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 60);
        return;
      }

      if (href === '#home') {
        window.history.replaceState(null, '', '#home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [route]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full min-h-screen bg-black font-sans antialiased text-[#f4f2ef]">

        {route === 'projects' ? (
          <ProjectsPage onBack={handleBackHome} />
        ) : (
          <>
            <Navbar onNavigateSection={handleNavigateSection} visible={pastHero} />

            <main className="relative z-10 w-full">
              <Hero onNavigateSection={handleNavigateSection} />
              <AboutSection />
              <SkillsSection />
              <HackathonsSection />
              <ProjectsFolderSection />
              <ContactSection />
            </main>

            <Footer />
          </>
        )}
      </div>
    </MotionConfig>
  );
};

export default App;
