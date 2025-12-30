import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const AmbientBackground = ({ children }) => {
  const { currentTheme } = useTheme();

  return (
    <>
      {/* 1. Fixed Background Layer */}
      <div 
        className={`fixed inset-0 w-full h-full -z-10 transition-colors duration-1000 ease-in-out ${currentTheme.bg} ${currentTheme.animation}`}
      />
      
      {/* 2. Scrollable Content Layer */}
      <div className={`relative min-h-screen w-full flex flex-col ${currentTheme.text}`}>
        {children}
      </div>
    </>
  );
};

export default AmbientBackground;