import React from 'react';
import Iridescence from './Iridescence';

const AuraBackground = () => {
  return (
    <div className="fixed inset-0 -z-50 overflow-hidden">
      <Iridescence
        color={[1.0, 0.9, 0.75]}
        speed={0.6}
        amplitude={0.15}
        mouseReact={false}
      />

      {/* Soft dark veil to keep content legible */}
      <div className="absolute inset-0 bg-slate-950/60" />

      {/* Subtle gradient sheen */}
      <div className="absolute inset-0 bg-gradient-to-br from-amber-400/22 via-rose-300/14 to-blue-400/16 mix-blend-screen pointer-events-none" />

      {/* Noise texture */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' result='noise' /%3E%3C/filter%3E%3Crect width='400' height='400' filter='url(%23noiseFilter)' opacity='0.16'/%3E%3C/svg%3E")`,
          backgroundSize: '360px 360px',
          mixBlendMode: 'screen',
        }}
      />
    </div>
  );
};

export default AuraBackground;
