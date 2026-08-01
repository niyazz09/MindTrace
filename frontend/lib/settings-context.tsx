'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface UserSettings {
  theme: 'dark' | 'light';
  reduceMotion: boolean;
  fontSize: 'sm' | 'base' | 'lg';
  timezone: string;
  aiStyle: 'empathetic' | 'structured' | 'direct';
  aiLength: 'short' | 'medium' | 'detailed';
  aiTone: 'gentle' | 'objective' | 'motivational';
  dailyReminder: boolean;
  weeklyReminder: boolean;
}

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  reduceMotion: false,
  fontSize: 'base',
  timezone: 'UTC',
  aiStyle: 'empathetic',
  aiLength: 'medium',
  aiTone: 'gentle',
  dailyReminder: true,
  weeklyReminder: true,
};

interface SettingsContextType {
  settings: UserSettings;
  updateSettings: (updates: Partial<UserSettings>) => void;
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

/**
 * Return animated transition curves complying with Reduce Motion configuration settings.
 */
export function getTransition(settings: UserSettings, duration = 0.35) {
  if (settings.reduceMotion) {
    return { type: 'tween', duration: 0 };
  }
  return { type: 'tween', duration, ease: [0.16, 1, 0.3, 1] };
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  // Load settings from localStorage on client-side mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('mindtrace_user_settings');
      if (stored) {
        try {
          setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(stored) });
        } catch {
          // Clear corrupted configuration
          localStorage.removeItem('mindtrace_user_settings');
        }
      }
    }
  }, []);

  // Synchronize CSS theme, font scaling, and motion preferences with document root
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const root = window.document.documentElement;
      
      // Update theme classes
      if (settings.theme === 'light') {
        root.classList.add('light');
        root.classList.remove('dark');
      } else {
        root.classList.add('dark');
        root.classList.remove('light');
      }

      // Update font scale classes
      root.classList.remove('text-sm-custom', 'text-base-custom', 'text-lg-custom');
      root.classList.add(`text-${settings.fontSize}-custom`);

      // Update reduce motion class mapping
      if (settings.reduceMotion) {
        root.classList.add('reduce-motion');
      } else {
        root.classList.remove('reduce-motion');
      }
    }
  }, [settings.theme, settings.fontSize, settings.reduceMotion]);

  // Update configuration parameters
  const updateSettings = (updates: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };
      if (typeof window !== 'undefined') {
        localStorage.setItem('mindtrace_user_settings', JSON.stringify(next));
      }
      return next;
    });
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    if (typeof window !== 'undefined') {
      localStorage.setItem('mindtrace_user_settings', JSON.stringify(DEFAULT_SETTINGS));
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
