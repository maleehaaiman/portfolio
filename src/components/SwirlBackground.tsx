import React, { useEffect, useRef } from 'react';
import { initAxonSimulation } from '../lib/axonSim';

interface SwirlBackgroundProps {
  zoomed?: boolean;
}

export const SwirlBackground: React.FC<SwirlBackgroundProps> = ({ zoomed = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cleanup = initAxonSimulation(canvas);
    return () => cleanup();
  }, []);

  return (
    <div
      className="fixed inset-0 w-full h-full z-0 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
      style={{ backgroundColor: 'var(--bg-page)' }}
    >
      {/* Camera zoom wrapper for smooth transitions */}
      <div
        className="w-full h-full transition-transform duration-[900ms] ease-smooth"
        style={{
          transform: zoomed ? 'scale(1.06)' : 'scale(1)',
        }}
      >
        <canvas
          id="bg"
          ref={canvasRef}
          className="w-full h-full block"
          style={{ display: 'block', width: '100%', height: '100%' }}
        />
      </div>

      {/* Theme-aware subtle overlay (transparent in dark mode so particles glow crisply, frosted white-blue wash in light mode) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'var(--bg-overlay)',
        }}
      />
    </div>
  );
};

export default SwirlBackground;
