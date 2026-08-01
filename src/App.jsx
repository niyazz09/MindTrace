import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Sparkles, 
  MessageSquare, 
  Activity, 
  Key, 
  X,
  Sun,
  Moon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { seedData } from './data/seedData';
import { calculateStreak } from './data/patternEngine';
import Dashboard from './components/Dashboard';
import CheckIn from './components/CheckIn';
import ChatPanel from './components/ChatPanel';
import Pricing from './components/Pricing';
import { SafetyFooter, SafetyTakeoverModal } from './components/SafetyBanner';

export default function App() {
  // Shared state: 23 journal entries (initialized from seedData)
  const [entries, setEntries] = useState(seedData);
  
  // Active view: 'dashboard', 'checkin', 'chat', 'pricing'
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Cache state for Weekly Summary
  const [weeklySummary, setWeeklySummary] = useState('');

  // Authentication token for secure backend API communications
  const [token, setToken] = useState(() => localStorage.getItem('mindtrace_token') || '');

  // API Key state: check env variable first, then sessionStorage
  const [apiKey, setApiKey] = useState(() => {
    const envKey = import.meta.env.VITE_GROQ_API_KEY;
    if (envKey && envKey !== 'your_key_here' && envKey.trim() !== '') {
      return envKey.trim();
    }
    const sessionKey = sessionStorage.getItem('mindtrace_groq_key');
    return sessionKey ? sessionKey.trim() : '';
  });

  // Background auto-login for default demo seeker
  useEffect(() => {
    const initAuth = async () => {
      try {
        // 1. Try registering demo seeker
        await fetch('http://localhost:8000/api/v1/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'demo@mindtrace.com',
            username: 'demo_user',
            password: 'demopassword123'
          })
        });
      } catch (e) {
        // Ignored if already registered
      }

      try {
        // 2. Fetch JWT auth token
        const loginRes = await fetch('http://localhost:8000/api/v1/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'demo@mindtrace.com',
            password: 'demopassword123'
          })
        });
        if (loginRes.ok) {
          const data = await loginRes.json();
          localStorage.setItem('mindtrace_token', data.access_token);
          setToken(data.access_token);
        }
      } catch (e) {
        console.warn("FastAPI backend is offline. App running in offline local fallback mode.");
      }
    };
    initAuth();
  }, [token]);

  // Dark mode state: check local storage
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('mindtrace_dark_mode');
    return saved === 'true';
  });

  // Safety takeover modal state
  const [isSafetyOpen, setIsSafetyOpen] = useState(false);

  // Settings pane visibility
  const [showSettings, setShowSettings] = useState(false);

  // Sync dark mode class with DOM element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('mindtrace_dark_mode', darkMode);
  }, [darkMode]);

  // Update session storage whenever API key is changed manually
  const handleSetApiKey = (key) => {
    const trimmedKey = key.trim();
    setApiKey(trimmedKey);
    sessionStorage.setItem('mindtrace_groq_key', trimmedKey);
  };

  const triggerCrisisTakeover = () => {
    setIsSafetyOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] dark:bg-[#121618] flex flex-col selection:bg-[#7C9885]/20 selection:text-[#2f3e46] dark:selection:text-white overflow-x-hidden transition-colors duration-300">
      
      {/* Top Header */}
      <header className="sticky top-0 z-30 w-full bg-[#FAF9F5]/90 dark:bg-[#121618]/90 backdrop-blur-md border-b border-[#e8efe9] dark:border-[#2C383C] px-6 py-4 transition-colors duration-300">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          
          {/* Logo with Slow breathing glow behind it */}
          <div className="flex items-center gap-2.5 cursor-pointer relative" onClick={() => setActiveTab('dashboard')}>
            <div className="absolute -inset-2 bg-[#7C9885]/15 blur-lg rounded-full animate-glow-breath z-0"></div>
            <div className="relative bg-[#7C9885] p-2 rounded-xl text-white shadow-sm hover:scale-105 active:scale-95 transition-all z-10">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="relative z-10">
              <span className="font-extrabold text-lg text-[#2f3e46] dark:text-white tracking-tight">MindTrace</span>
              <span className="text-[10px] block font-semibold text-[#7C9885] tracking-wider uppercase -mt-0.5">Wellbeing Companion</span>
            </div>
          </div>

          {/* Navigation Tabs - Desktop LayoutId Pill Slider (4 tabs) */}
          <nav className="hidden md:flex bg-[#E8EFEA]/60 dark:bg-[#1E2528]/80 p-1 rounded-xl border border-[#e8efe9] dark:border-[#2C383C] relative transition-colors duration-300">
            {['dashboard', 'checkin', 'chat', 'pricing'].map((tab) => {
              const isActive = activeTab === tab;
              const icons = {
                dashboard: <Activity className="w-4 h-4 relative z-10" />,
                checkin: <Heart className="w-4 h-4 relative z-10" />,
                chat: <MessageSquare className="w-4 h-4 relative z-10" />,
                pricing: <Sparkles className="w-4 h-4 relative z-10" />
              };
              const labels = {
                dashboard: 'Dashboard',
                checkin: 'Daily Check-in',
                chat: 'AI Chat',
                pricing: 'Pricing'
              };

              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`relative flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors duration-250 focus:outline-none cursor-pointer ${
                    isActive ? 'text-[#2f3e46] dark:text-slate-900' : 'text-[#6a807c] dark:text-[#8AA3A0] hover:text-[#2f3e46] dark:hover:text-white'
                  }`}
                >
                  {icons[tab]}
                  <span className="relative z-10">{labels[tab]}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className="absolute inset-0 bg-white rounded-lg shadow-sm z-0"
                      transition={{ type: "spring", stiffness: 350, damping: 28 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Settings / API Key / Dark Mode / Streak Counters */}
          <div className="flex items-center gap-2 md:gap-3">
            
            {/* Streak Counter Badge */}
            {streak > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-xs px-2.5 py-1.5 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 font-bold rounded-full flex items-center gap-1.5 shadow-sm border border-amber-100/50 dark:border-amber-900/30"
                title={`${streak} consecutive days of self-reflection`}
              >
                <span>🔥</span>
                <span className="hidden sm:inline">{streak}-day streak</span>
                <span className="sm:hidden">{streak}d</span>
              </motion.div>
            )}

            {/* Dark Mode Toggle Button */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl border border-[#e8efe9] dark:border-[#2C383C] bg-white dark:bg-[#1A2022] hover:bg-[#FAF9F5] dark:hover:bg-[#222A2C] text-[#6a807c] dark:text-[#8AA3A0] hover:text-[#2f3e46] dark:hover:text-white transition-all cursor-pointer"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Settings Button */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2 rounded-xl border border-[#e8efe9] dark:border-[#2C383C] bg-white dark:bg-[#1A2022] hover:bg-[#FAF9F5] dark:hover:bg-[#222A2C] text-[#6a807c] dark:text-[#8AA3A0] hover:text-[#2f3e46] dark:hover:text-white transition-all relative cursor-pointer ${
                showSettings ? 'bg-[#FAF9F5] dark:bg-[#222A2C] text-[#2f3e46] dark:text-white' : ''
              }`}
              title="API Key Configuration"
            >
              <Key className="w-4.5 h-4.5" />
              {!apiKey && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400"></span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation (4 sub-tabs with responsive width formatting) */}
      <div className="md:hidden border-b border-[#e8efe9] dark:border-[#2C383C] bg-white dark:bg-[#1A2022] flex justify-around py-2 px-1 sticky top-[68px] z-20 transition-colors duration-300">
        {['dashboard', 'checkin', 'chat', 'pricing'].map((tab) => {
          const isActive = activeTab === tab;
          const icons = {
            dashboard: <Activity className="w-5 h-5 relative z-10" />,
            checkin: <Heart className="w-5 h-5 relative z-10" />,
            chat: <MessageSquare className="w-5 h-5 relative z-10" />,
            pricing: <Sparkles className="w-5 h-5 relative z-10" />
          };
          const labels = {
            dashboard: 'Dashboard',
            checkin: 'Check-in',
            chat: 'AI Chat',
            pricing: 'Pricing'
          };
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative flex flex-col items-center gap-0.5 py-1 px-2.5 text-[9px] font-bold rounded-lg transition-colors focus:outline-none cursor-pointer ${
                isActive ? 'text-[#7C9885]' : 'text-[#8aa3a0]'
              }`}
            >
              {icons[tab]}
              <span className="relative z-10">{labels[tab]}</span>
              {isActive && (
                <motion.div
                  layoutId="activeMobileTabIndicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#7C9885]"
                  transition={{ type: "spring", stiffness: 350, damping: 28 }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 py-8 relative">
        {/* Settings Panel Popover */}
        {showSettings && (
          <div className="absolute top-0 right-4 z-40 bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl shadow-soft-lg p-5 max-w-xs w-full animate-in fade-in slide-in-from-top-3 duration-250 text-[#2f3e46] dark:text-white">
            <div className="flex justify-between items-center mb-3">
              <span className="font-bold text-xs">Groq API Settings</span>
              <button onClick={() => setShowSettings(false)} className="text-[#8aa3a0] hover:text-[#2f3e46] dark:hover:text-white cursor-pointer">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <p className="text-[10px] text-[#6a807c] dark:text-[#8AA3A0] leading-relaxed mb-3">
              MindTrace communicates securely with our FastAPI server and Groq Cloud API for reflections and companion chat sessions.
            </p>
            <p className="text-[10px] leading-relaxed mb-4">
              🔑 Configured in backend `.env` variables. Use the input below to customize your local Groq client model connection key if needed.
            </p>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#6a807c] dark:text-[#8AA3A0] block mb-1">
                  Groq Cloud API Key
                </label>
                <input
                  type="password"
                  placeholder={apiKey ? "••••••••••••••••" : "gsk_..."}
                  value={apiKey}
                  onChange={(e) => handleSetApiKey(e.target.value)}
                  className="w-full text-xs border border-[#e8efe9] dark:border-[#2C383C] rounded-lg px-2.5 py-2 bg-white dark:bg-[#121618] text-[#2f3e46] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#7C9885] focus:border-[#7C9885]"
                />
              </div>
              <div className="text-[9px] text-[#8aa3a0] dark:text-[#8AA3A0] border-t border-[#f1f5f9] dark:border-[#2C383C] pt-2">
                Engine Status: <span className={token ? "text-emerald-500 font-bold" : "text-amber-500 font-bold"}>{token ? "Connected" : "Offline Fallback"}</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab views router wrapped with AnimatePresence */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18, ease: [0.25, 1, 0.5, 1] }}
          >
            {activeTab === 'dashboard' && (
              <Dashboard 
                entries={entries} 
                apiKey={apiKey} 
                token={token}
                weeklySummary={weeklySummary} 
                setWeeklySummary={setWeeklySummary} 
              />
            )}
            
            {activeTab === 'checkin' && (
              <CheckIn 
                entries={entries} 
                setEntries={setEntries} 
                apiKey={apiKey} 
                token={token}
                triggerCrisisTakeover={triggerCrisisTakeover} 
              />
            )}
            
            {activeTab === 'chat' && (
              <ChatPanel 
                entries={entries} 
                apiKey={apiKey} 
                token={token}
                setApiKey={handleSetApiKey} 
                triggerCrisisTakeover={triggerCrisisTakeover} 
              />
            )}

            {activeTab === 'pricing' && (
              <Pricing />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Persistent Safety Footer */}
      <SafetyFooter />

      {/* Safety Full-screen Takeover Modal */}
      <AnimatePresence>
        {isSafetyOpen && (
          <SafetyTakeoverModal 
            onClose={() => setIsSafetyOpen(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
