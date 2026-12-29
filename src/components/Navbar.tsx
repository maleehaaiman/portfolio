import React, { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { HeartLogo } from './HeartLogo';

interface NavbarProps {
  onNavigateSection?: (hash: string) => void;
  visible?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigateSection, visible = true }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Hackathons', href: '#hackathons' },
    { label: 'Projects', href: '#projects' },
    { label: 'Contact Me', href: '#connect', hasArrow: true },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileMenuOpen(false);
    if (onNavigateSection) {
      e.preventDefault();
      onNavigateSection(href);
    }
  };

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50 w-full"
      initial={false}
      animate={{
        y: visible ? 0 : -72,
        opacity: visible ? 1 : 0,
      }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{ pointerEvents: visible ? 'auto' : 'none' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
        <div className="flex items-center justify-between gap-4">
          {/* Logo with Heart part only before name */}
          <motion.a
            href="#home"
            onClick={(e) => handleNavClick(e, '#home')}
            className="flex items-center gap-3 group shrink-0"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-center transition-transform duration-200 ease-smooth group-hover:scale-105">
              <HeartLogo
                className="w-8 h-8"
                style={{ filter: 'var(--logo-glow)' }}
              />
            </div>
            <span className="font-medium text-base sm:text-lg tracking-tight text-white">
              Shaik Maleeha Aiman
            </span>
          </motion.a>

          {/* Desktop Nav - Rounded pill container */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center rounded-full border border-gray-700 bg-black/45 backdrop-blur-md px-6 py-2.5 shadow-lg"
          >
            <ul className="flex items-center space-x-6 xl:space-x-7">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className="text-[#f4f2ef]/75 hover:text-white transition-colors duration-200 ease-smooth text-sm font-normal flex items-center gap-1 group/link"
                  >
                    <span>{link.label}</span>
                    {link.hasArrow && (
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-80 group-hover/link:opacity-100 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform duration-200 ease-smooth" />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-full border border-gray-700/60 bg-black/50 backdrop-blur-md text-white/85 hover:text-white transition-colors duration-200 ease-smooth"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              className="lg:hidden mt-3 rounded-2xl border border-gray-700 bg-black/95 backdrop-blur-xl p-5 shadow-2xl"
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <ul className="flex flex-col space-y-3.5">
                {navLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => handleNavClick(e, link.href)}
                      className="text-white/85 hover:text-white text-sm font-medium flex items-center justify-between py-1 transition-colors duration-200"
                    >
                      <span>{link.label}</span>
                      {link.hasArrow ? <ArrowUpRight className="w-4 h-4 opacity-80" /> : null}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};

export default Navbar;
