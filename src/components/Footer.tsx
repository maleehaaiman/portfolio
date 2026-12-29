import React from 'react';
import { ArrowUp } from 'lucide-react';
import { HeartLogo } from './HeartLogo';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      className="w-full py-12 bg-black border-t border-white/[0.08] relative z-10 text-[#f4f2ef]"
      style={{
        backgroundColor: '#000000',
        borderColor: 'rgba(255, 255, 255, 0.08)',
        color: '#f4f2ef',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand Info with Heart Logo */}
          <div className="flex items-center gap-3">
            <HeartLogo
              className="w-7 h-7"
              style={{ filter: 'var(--logo-glow)' }}
            />
            <div>
              <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                Shaik Maleeha Aiman
              </p>
              <p className="text-xs font-mono text-[#f4f2ef]/65">
                AI/ML Engineer
              </p>
            </div>
          </div>

          {/* Copyright */}
          <div className="text-center md:text-left text-xs" style={{ color: 'var(--text-muted)' }}>
            <p>&copy; {new Date().getFullYear()} Shaik Maleeha Aiman. All rights reserved.</p>
          </div>

          {/* Back to top */}
          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-2 text-xs font-medium px-4 py-2 rounded-full border transition-transform duration-200 ease-smooth hover:scale-105 cursor-pointer"
            style={{
              color: 'var(--text-primary)',
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-card)',
            }}
            aria-label="Scroll to top"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5 text-[#f4f2ef]" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
