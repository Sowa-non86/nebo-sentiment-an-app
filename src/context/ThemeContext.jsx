import React, { createContext, useContext, useState } from 'react';
import { moodThemes } from '../utils/moodThemeMap';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const [mood, setMood] = useState('neutral');

  const currentTheme = moodThemes[mood] || moodThemes['neutral'];

  const changeMood = (newMood) => {
    if (moodThemes[newMood]) {
      setMood(newMood);
    }
  };

  return (
    <ThemeContext.Provider value={{ mood, currentTheme, changeMood }}>
      {children}
    </ThemeContext.Provider>
  );
};