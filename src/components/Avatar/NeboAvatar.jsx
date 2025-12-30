import React from 'react';

const NeboAvatar = ({ mood = 'neutral' }) => {
  // Simple visual representation of Nebo until 3D model is ready
  return (
    <div className="relative w-64 h-64 flex items-center justify-center">
      {/* Outer Glow Pulse */}
      <div className="absolute inset-0 bg-blue-400 rounded-full opacity-20 animate-pulse"></div>
      
      {/* The 'Avatar' Circle */}
      <div className="relative z-10 w-48 h-48 bg-gradient-to-b from-blue-100 to-white rounded-full shadow-2xl flex flex-col items-center justify-center border-4 border-white/50 backdrop-blur-md">
        
        {/* Eyes */}
        <div className="flex gap-4 mb-2">
          <div className="w-4 h-4 bg-slate-800 rounded-full animate-bounce"></div>
          <div className="w-4 h-4 bg-slate-800 rounded-full animate-bounce delay-75"></div>
        </div>

        {/* Mouth (Changes based on mood) */}
        <div className={`w-12 h-2 rounded-full bg-slate-800 transition-all duration-500 ${
          mood === 'happy' ? 'h-6 rounded-b-full' : 
          mood === 'sad' ? 'h-4 rounded-t-full mt-2' : 
          'w-8'
        }`}></div>
        
        <p className="absolute -bottom-12 text-white/80 font-bold tracking-widest text-sm">NEBO</p>
      </div>
    </div>
  );
};

export default NeboAvatar;