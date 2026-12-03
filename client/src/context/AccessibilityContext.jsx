import React, { createContext, useContext, useState, useEffect } from 'react';
import { localAdapter } from '../services/dataAdapter/localAdapter';

const AccessibilityContext = createContext();

export function AccessibilityProvider({ children }) {
  const initialPrefs = localAdapter.getPreferences();
  const [fontSize, setFontSize] = useState(initialPrefs.fontSize || 'A'); // 'A' | 'A+' | 'A++'
  const [highContrast, setHighContrast] = useState(Boolean(initialPrefs.highContrast));
  const [voiceSpeed, setVoiceSpeed] = useState(initialPrefs.voiceSpeed || 'normal'); // 'normal' | 'slow'
  const [autoRead, setAutoRead] = useState(
    initialPrefs.autoRead !== undefined ? Boolean(initialPrefs.autoRead) : true
  );

  useEffect(() => {
    localAdapter.savePreferences({ fontSize, highContrast, voiceSpeed, autoRead });

    // Apply classes on body for global scaling & contrast
    const root = document.documentElement;
    root.classList.remove('font-size-A', 'font-size-APlus', 'font-size-APlusPlus');
    if (fontSize === 'A') root.classList.add('font-size-A');
    else if (fontSize === 'A+') root.classList.add('font-size-APlus');
    else if (fontSize === 'A++') root.classList.add('font-size-APlusPlus');

    if (highContrast) {
      root.classList.add('theme-high-contrast');
    } else {
      root.classList.remove('theme-high-contrast');
    }
  }, [fontSize, highContrast, voiceSpeed, autoRead]);

  const toggleHighContrast = () => setHighContrast(prev => !prev);

  const cycleFontSize = () => {
    setFontSize(prev => {
      if (prev === 'A') return 'A+';
      if (prev === 'A+') return 'A++';
      return 'A';
    });
  };

  const toggleVoiceSpeed = () => {
    setVoiceSpeed(prev => prev === 'slow' ? 'normal' : 'slow');
  };

  const toggleAutoRead = () => {
    setAutoRead(prev => !prev);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        fontSize,
        setFontSize,
        cycleFontSize,
        highContrast,
        setHighContrast,
        toggleHighContrast,
        voiceSpeed,
        setVoiceSpeed,
        toggleVoiceSpeed,
        autoRead,
        setAutoRead,
        toggleAutoRead,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
}
