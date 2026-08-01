'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Activity, 
  BookOpen, 
  MessageSquare, 
  Settings, 
  LogOut, 
  FileText,
  Calendar,
  Sparkles,
  Shield,
  Trash2,
  RefreshCw,
  Download,
  Info,
  CheckCircle,
  Eye,
  Sliders,
  Bell,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useSettings, UserSettings, getTransition } from '@/lib/settings-context';
import { pingBackendHealth } from '@/lib/settings';
import { fetchJournals } from '@/lib/journals';
import { fetchWeeklyReports } from '@/lib/reports';
import { Logo } from '@/components/ui/logo';
import { Card } from '@/components/ui/card';
import { Skeleton, LoadingSpinner } from '@/components/ui/states';
import { PageContainer } from '@/components/ui/layouts';

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();
  const { settings, updateSettings, resetSettings } = useSettings();

  // Status Indicators
  const [backendHealth, setBackendHealth] = useState<'Connected' | 'Offline' | 'Checking'>('Checking');
  const [lastCheckedText, setLastCheckedText] = useState('just now');
  const [lastCheckedTime, setLastCheckedTime] = useState<Date>(new Date());
  
  // Action Feedback
  const [isExporting, setIsExporting] = useState(false);
  const [exportComplete, setExportComplete] = useState(false);

  // 1. Initial Load: Check Auth and Backend Health
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated) {
      checkHealth();
    }
  }, [isAuthenticated, authLoading, router]);

  // Update "last checked" text label interval
  useEffect(() => {
    const interval = setInterval(() => {
      const diffMs = new Date().getTime() - lastCheckedTime.getTime();
      const diffSec = Math.floor(diffMs / 1000);
      if (diffSec < 5) {
        setLastCheckedText('just now');
      } else if (diffSec < 60) {
        setLastCheckedText(`${diffSec} seconds ago`);
      } else {
        const diffMin = Math.floor(diffSec / 60);
        setLastCheckedText(`${diffMin} min ago`);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [lastCheckedTime]);

  const checkHealth = async () => {
    setBackendHealth('Checking');
    try {
      const state = await pingBackendHealth();
      setBackendHealth(state);
      setLastCheckedTime(new Date());
      setLastCheckedText('just now');
    } catch {
      setBackendHealth('Offline');
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // 2. Export Wellbeing Complete Dataset Backup handler
  const handleExportData = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportComplete(false);
    
    try {
      // Pull history details in parallel
      const [reflections, reports] = await Promise.all([
        fetchJournals(0, 1000).catch(() => []),
        fetchWeeklyReports().catch(() => [])
      ]);

      const completeDataset = {
        meta: {
          app: 'MindTrace',
          version: '1.0.0',
          exported_at: new Date().toISOString(),
        },
        user: {
          username: user?.username || 'anonymous_seeker',
          email: user?.email || '',
          streak: user?.streak_cache || {},
          preferences: settings,
        },
        reflections,
        reports
      };

      // Serialize and download
      const jsonStr = JSON.stringify(completeDataset, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `mindtrace_wellbeing_data_export_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setExportComplete(true);
      setTimeout(() => setExportComplete(false), 3000);
    } catch (err) {
      console.warn('Dataset export failed:', err);
      alert('Could not compile complete backup export.');
    } finally {
      setIsExporting(false);
    }
  };

  // 3. Clear Local cache preferences
  const handleResetCache = () => {
    if (!confirm('Wipe local settings preferences and cache? This won\'t delete database records.')) {
      return;
    }
    resetSettings();
    alert('Local workspace cache successfully cleared.');
  };

  const ease = [0.16, 1, 0.3, 1];

  if (authLoading || (!isAuthenticated && !authLoading)) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <LoadingSpinner className="w-6 h-6 animate-spin text-[#16C47F]" />
      </div>
    );
  }

  return (
    <PageContainer glow>
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 w-full bg-background/92 backdrop-blur-md border-b border-border px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Logo />
          
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#16C47F] animate-pulse" />
            <span className="text-xs text-muted-foreground">Seeker Workspace</span>
            <button
              onClick={handleLogout}
              className="p-2 ml-2 rounded-lg border border-border bg-card hover:bg-secondary text-muted-foreground hover:text-foreground transition-all cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 w-full max-w-6xl mx-auto flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-52 shrink-0 border-r border-border py-8 px-4 gap-0.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] px-3 mb-3 text-muted-foreground/60">
            Navigation
          </p>
          {[
            { label: 'Overview', icon: <Activity className="w-4 h-4" />, active: false, href: '/dashboard' },
            { label: 'Reflections', icon: <BookOpen className="w-4 h-4" />, active: false, href: '/journal' },
            { label: 'AI Companion', icon: <MessageSquare className="w-4 h-4" />, active: false, href: '/chat' },
            { label: 'Weekly Reports', icon: <FileText className="w-4 h-4" />, active: false, href: '/reports' },
            { label: 'History', icon: <Calendar className="w-4 h-4" />, active: false, href: '/history' },
          ].map((item, idx) => (
            <Link
              key={idx}
              href={item.href}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[13px] transition-all ${
                item.active 
                  ? 'bg-brand/10 text-foreground border-l-2 border-brand' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40'
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </aside>


        {/* Settings Workspace Main Panel */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: settings.reduceMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={getTransition(settings, 0.45)}
            className="max-w-2xl mx-auto space-y-6"
          >
            <div>
              <h1 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#16C47F]" />
                Application Settings
              </h1>
              <p className="text-xs text-muted-foreground">Manage preferences, customize AI companions, and back up data.</p>
            </div>

            {/* 1. Backend health check indicator banner */}
            <div className="bg-card border border-border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="space-y-1">
                <span className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground/60 block">FastAPI Server Health</span>
                <div className="flex items-center gap-2 mt-0.5">
                  {backendHealth === 'Checking' ? (
                    <>
                      <LoadingSpinner className="w-3.5 h-3.5 animate-spin text-[#16C47F]" />
                      <span className="text-xs text-muted-foreground">Querying server connection...</span>
                    </>
                  ) : backendHealth === 'Connected' ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-[#16C47F]" />
                      <span className="text-xs text-foreground font-bold">🟢 Connected</span>
                      <span className="text-[10px] text-muted-foreground">(Last checked: {lastCheckedText})</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                      <span className="text-xs text-rose-400 font-bold">🔴 Server Offline</span>
                      <span className="text-[10px] text-muted-foreground">(Last checked: {lastCheckedText})</span>
                    </>
                  )}
                </div>
              </div>

              <button
                onClick={checkHealth}
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-secondary hover:bg-secondary/80 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh Status
              </button>
            </div>

            {/* 2. Appearance preferences */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground/60 flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-muted-foreground" />
                Appearance & Accessibility
              </h3>
              
              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-foreground block">Theme Preferences</span>
                    <span className="text-[10px] text-muted-foreground">Select light or dark layouts.</span>
                  </div>
                  <div className="relative w-40">
                    <select
                      value={settings.theme}
                      onChange={(e) => updateSettings({ theme: e.target.value as 'dark' | 'light' })}
                      className="appearance-none w-full bg-secondary border border-border rounded-lg pl-3 pr-8 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-[#16C47F] cursor-pointer transition-all"
                    >
                      <option value="dark" className="bg-card text-foreground">Dark Theme</option>
                      <option value="light" className="bg-card text-foreground">Light Theme</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border/50 pt-4">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-foreground block">Reduce Motion</span>
                    <span className="text-[10px] text-muted-foreground">Disable animated transition scopes.</span>

                  </div>
                  <button
                    onClick={() => updateSettings({ reduceMotion: !settings.reduceMotion })}
                    className={`w-10 h-5 rounded-full p-0.5 transition-all duration-300 ${
                      settings.reduceMotion ? 'bg-[#16C47F]' : 'bg-zinc-800'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-[#000] transition-all duration-300 ${
                      settings.reduceMotion ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between border-t border-border/50 pt-4">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-foreground block">Font Size</span>
                    <span className="text-[10px] text-muted-foreground">Configure display text scale sizes.</span>
                  </div>
                  <div className="relative w-40">
                    <select
                      value={settings.fontSize}
                      onChange={(e) => updateSettings({ fontSize: e.target.value as 'sm' | 'base' | 'lg' })}
                      className="appearance-none w-full bg-secondary border border-border rounded-lg pl-3 pr-8 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-[#16C47F] cursor-pointer transition-all"
                    >
                      <option value="sm" className="bg-card text-foreground">Small text</option>
                      <option value="base" className="bg-card text-foreground">Standard</option>
                      <option value="lg" className="bg-card text-foreground">Large text</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border/50 pt-4">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-foreground block">Primary Timezone</span>
                    <span className="text-[10px] text-muted-foreground">Configure your calendar reference.</span>
                  </div>
                  <div className="relative w-40">
                    <select
                      value={settings.timezone}
                      onChange={(e) => updateSettings({ timezone: e.target.value })}
                      className="appearance-none w-full bg-secondary border border-border rounded-lg pl-3 pr-8 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-[#16C47F] cursor-pointer transition-all"
                    >
                      <option value="UTC" className="bg-card text-foreground">UTC (GMT+0)</option>
                      <option value="EST" className="bg-card text-foreground">EST (GMT-5)</option>
                      <option value="PST" className="bg-card text-foreground">PST (GMT-8)</option>
                      <option value="GMT" className="bg-card text-foreground">GMT (GMT+0)</option>
                      <option value="IST" className="bg-card text-foreground">IST (GMT+5:30)</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                </div>
              </Card>
            </div>

            {/* 3. AI Companion Parameter slider */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground/60 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-muted-foreground" />
                AI Companion Preferences
              </h3>

              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-foreground block">Dialogue Style</span>
                    <span className="text-[10px] text-muted-foreground">Configure the companion style depth.</span>
                  </div>
                  <div className="relative w-40">
                    <select
                      value={settings.aiStyle}
                      onChange={(e) => updateSettings({ aiStyle: e.target.value as 'empathetic' | 'structured' | 'direct' })}
                      className="appearance-none w-full bg-secondary border border-border rounded-lg pl-3 pr-8 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-[#16C47F] cursor-pointer transition-all"
                    >
                      <option value="empathetic" className="bg-card text-foreground">Empathetic & Warm</option>
                      <option value="structured" className="bg-card text-foreground">Bullet Highlights</option>
                      <option value="direct" className="bg-card text-foreground">Direct & Objective</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border/50 pt-4">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-foreground block">Response Length</span>
                    <span className="text-[10px] text-muted-foreground">Configure target prompt token sizes.</span>
                  </div>
                  <div className="relative w-40">
                    <select
                      value={settings.aiLength}
                      onChange={(e) => updateSettings({ aiLength: e.target.value as 'short' | 'medium' | 'detailed' })}
                      className="appearance-none w-full bg-secondary border border-border rounded-lg pl-3 pr-8 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-[#16C47F] cursor-pointer transition-all"
                    >
                      <option value="short" className="bg-card text-foreground">Short (1-2 sentences)</option>
                      <option value="medium" className="bg-card text-foreground">Medium paragraph</option>
                      <option value="detailed" className="bg-card text-foreground">Detailed Analysis</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border/50 pt-4">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-foreground block">Reflection Tone</span>
                    <span className="text-[10px] text-muted-foreground">Select companion emotional target.</span>
                  </div>
                  <div className="relative w-40">
                    <select
                      value={settings.aiTone}
                      onChange={(e) => updateSettings({ aiTone: e.target.value as 'gentle' | 'objective' | 'motivational' })}
                      className="appearance-none w-full bg-secondary border border-border rounded-lg pl-3 pr-8 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-[#16C47F] cursor-pointer transition-all"
                    >
                      <option value="gentle" className="bg-card text-foreground">Gentle Guidance</option>
                      <option value="objective" className="bg-card text-foreground">Objective Analytics</option>
                      <option value="motivational" className="bg-card text-foreground">Encouraging Motivation</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

              </Card>
            </div>

            {/* 4. Notifications Reminder controls */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground/60 flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-muted-foreground" />
                Reminder Notifications
              </h3>

              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-foreground block">Daily Journal Check-in</span>
                    <span className="text-[10px] text-muted-foreground">Trigger reminders if you miss logging.</span>
                  </div>
                  <button
                    onClick={() => updateSettings({ dailyReminder: !settings.dailyReminder })}
                    className={`w-10 h-5 rounded-full p-0.5 transition-all duration-300 ${
                      settings.dailyReminder ? 'bg-[#16C47F]' : 'bg-secondary'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-background transition-all duration-300 ${
                      settings.dailyReminder ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between border-t border-border/50 pt-4">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-foreground block">Weekly Wellbeing Report</span>
                    <span className="text-[10px] text-muted-foreground">Notify when weekly narratives build.</span>
                  </div>
                  <button
                    onClick={() => updateSettings({ weeklyReminder: !settings.weeklyReminder })}
                    className={`w-10 h-5 rounded-full p-0.5 transition-all duration-300 ${
                      settings.weeklyReminder ? 'bg-[#16C47F]' : 'bg-secondary'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-background transition-all duration-300 ${
                      settings.weeklyReminder ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
              </Card>
            </div>

            {/* 5. Complete JSON Dataset Export */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground/60 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-muted-foreground" />
                Privacy & Data Backup
              </h3>

              <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 max-w-md">
                  <span className="text-xs font-bold text-foreground block">Export Complete Wellbeing Dataset</span>
                  <p className="text-[10px] leading-relaxed text-muted-foreground">
                    Download a complete structured JSON archive containing your user profile, entire reflections logs timeline, and AI Weekly Report histories.
                  </p>
                </div>

                <button
                  onClick={handleExportData}
                  disabled={isExporting}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#16C47F] hover:bg-[#12B070] text-primary-foreground text-xs font-bold rounded-lg transition-all cursor-pointer disabled:opacity-50"
                >
                  {isExporting ? (
                    <>
                      <LoadingSpinner className="w-3.5 h-3.5 animate-spin" />
                      Exporting...
                    </>
                  ) : exportComplete ? (
                    <>
                      <CheckCircle className="w-3.5 h-3.5" />
                      Backup Downloaded
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      Export Data (.json)
                    </>
                  )}
                </button>
              </Card>
            </div>

            {/* 6. Danger Zone */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground/60">
                Danger Zone
              </h3>

              <Card className="space-y-4 border-rose-500/20 bg-rose-500/5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-foreground block">Reset Application Cache</span>
                    <span className="text-[10px] text-muted-foreground leading-relaxed">Clear settings preferences, draft cache, and local chat messages history.</span>
                  </div>
                  
                  <button
                    onClick={handleResetCache}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 border border-rose-500/20 bg-card hover:bg-rose-500/10 text-xs font-semibold text-rose-400 hover:text-rose-300 rounded-lg transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Reset Cache
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-rose-500/10 pt-4">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-rose-400 block">Delete Seeker Account</span>
                    <span className="text-[10px] text-muted-foreground leading-relaxed">Permanently delete your profile and reflections dataset.</span>
                  </div>
                  
                  <button
                    disabled
                    className="flex items-center justify-center gap-1.5 px-4 py-2 bg-rose-500/10 border border-rose-500/10 text-xs font-semibold text-rose-500/40 rounded-lg cursor-not-allowed"
                    title="Account deletion disabled in guest demo workspace"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Delete Account
                  </button>
                </div>
              </Card>
            </div>

            {/* About / version logs details */}
            <div className="text-center text-[10px] text-muted-foreground/60 pt-4">
              MindTrace Companion • v1.0.0-Beta • Locally Private Encrypted Storage
            </div>


          </motion.div>
        </main>
      </div>
    </PageContainer>
  );
}
