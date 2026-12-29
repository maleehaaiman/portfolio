import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react';

interface ChannelItem {
  id: string;
  label: string;
  handle: string;
  href: string;
  actionLabel: string;
  external: boolean;
}

const CHANNELS: ChannelItem[] = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'maleeha-aiman-shaik',
    href: 'https://www.linkedin.com/in/maleeha-aiman-shaik-b77268386',
    actionLabel: 'Connect',
    external: true,
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: 'github.com/maleehaaiman',
    href: 'https://github.com/maleehaaiman',
    actionLabel: 'Explore Code',
    external: true,
  },
  {
    id: 'email',
    label: 'Email',
    handle: 'aimanmaleeha17@gmail.com',
    href: 'mailto:aimanmaleeha17@gmail.com',
    actionLabel: 'Send Mail',
    external: false,
  },
];

export const ContactSection: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('aimanmaleeha17@gmail.com');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard is restricted
    }
  };

  const renderIcon = (id: string) => {
    if (id === 'linkedin') return <Linkedin className="h-4 w-4" />;
    if (id === 'github') return <Github className="h-4 w-4" />;
    return <Mail className="h-4 w-4" />;
  };

  return (
    <section
      id="connect"
      className="relative w-full border-t border-white/[0.08] bg-black py-24 text-[#f4f2ef] sm:py-32"
    >
      <div className="mx-auto max-w-5xl px-6 sm:px-10">
        <div className="border-b border-white/[0.18] pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#f4f2ef]/55">
            Contact
          </p>
          <h2
            className="mt-3 text-4xl font-normal tracking-tight text-[#f4f2ef] sm:text-6xl"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Get in Touch
          </h2>
        </div>

        <div className="divide-y divide-white/[0.18] border-b border-white/[0.18]">
          {CHANNELS.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col justify-between gap-4 py-7 transition-colors duration-200 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-[#f4f2ef]/80 transition-colors duration-200 group-hover:border-white/50 group-hover:text-white">
                  {renderIcon(item.id)}
                </span>
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#f4f2ef]/50">
                    {item.label}
                  </span>
                  <span
                    className="mt-0.5 block text-xl font-normal text-[#f4f2ef] sm:text-2xl"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    {item.handle}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {item.id === 'email' && (
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#f4f2ef]/80 transition-colors duration-200 hover:border-white/50 hover:text-white"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Email
                      </>
                    )}
                  </button>
                )}

                <a
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-2 rounded-full bg-[#f4f2ef] px-5 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-black transition-all duration-200 hover:bg-white group-hover:tracking-[0.19em]"
                >
                  {item.actionLabel}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
