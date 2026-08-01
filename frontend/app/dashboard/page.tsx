'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Activity, 
  BookOpen, 
  MessageSquare, 
  Settings, 
  LogOut, 
  FileText,
  Calendar
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { fetchDashboardData, DashboardData } from '@/lib/dashboard';
import { Logo } from '@/components/ui/logo';
import { StatCard, Card } from '@/components/ui/card';
import { Skeleton, ErrorState, EmptyState, LoadingSpinner } from '@/components/ui/states';
import { PageContainer } from '@/components/ui/layouts';

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();
  
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch dashboard stats from backend
  const loadDashboardStats = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const result = await fetchDashboardData();
      setData(result);
    } catch (err: any) {
      console.warn('Dashboard fetch error:', err);
      setErrorMsg(err.detail || err.message || 'Could not connect to the MindTrace API server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Auth Guard
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated) {
      loadDashboardStats();
    }
  }, [isAuthenticated, authLoading, router]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Convert average mood scale (1-5) to a score representation (1-10)
  const formatAverageMood = (avg: number) => {
    if (avg === 0) return 'N/A';
    return (avg * 2).toFixed(1);
  };

  const ease = [0.16, 1, 0.3, 1];

  if (authLoading || (!isAuthenticated && !authLoading)) {
    return (
      <div className="min-h-screen bg-[#090909] text-[#FAFAFA] flex items-center justify-center">
        <LoadingSpinner className="w-6 h-6 animate-spin text-[#16C47F]" />
      </div>
    );
  }

  return (
    <PageContainer glow={!loading && !errorMsg}>
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 w-full bg-[#090909]/92 backdrop-blur-md border-b border-[#1E1E1E] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Logo />
          
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#16C47F] animate-pulse" />
            <span className="text-xs text-[#A1A1AA]">Seeker Workspace</span>
            
            <Link
              href="/profile"
              className="w-7 h-7 rounded-full bg-[#16C47F]/10 border border-[#16C47F]/20 hover:border-[#16C47F]/40 flex items-center justify-center text-[#16C47F] text-xs font-bold transition-all ml-1"
              title="View Profile"
            >
              {user?.username ? user.username.charAt(0).toUpperCase() : 'S'}
            </Link>

            <button
              onClick={handleLogout}
              className="p-2 ml-1 rounded-lg border border-[#1E1E1E] bg-[#111111] hover:bg-[#1A1A1A] text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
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
        <aside className="hidden lg:flex flex-col w-52 shrink-0 border-r border-[#1E1E1E] py-8 px-4 gap-0.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] px-3 mb-3 text-[#525252]">
            Navigation
          </p>
          {[
            { label: 'Overview', icon: <Activity className="w-4 h-4" />, active: true, href: '/dashboard' },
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
                  ? 'bg-[#16C47F]/8 text-[#FAFAFA] border-l-2 border-[#16C47F]' 
                  : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#111111]'
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}

          {/* Active Streak Tracker Widget */}
          {data && data.streak > 0 && (
            <div className="mt-auto pt-6 border-t border-[#1E1E1E]">
              <div className="bg-[#111111] border border-[#1E1E1E] rounded-xl p-3.5">
                <p className="text-[9px] uppercase tracking-[0.12em] text-[#525252] font-semibold mb-1">Streak</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-[#FAFAFA]">{data.streak}</span>
                  <span className="text-xs text-[#A1A1AA]">days</span>
                </div>
                <div className="flex gap-0.5 mt-2">
                  {Array.from({ length: Math.min(data.streak, 14) }).map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 h-1 rounded-full bg-[#16C47F]"
                      style={{ opacity: 0.25 + (i / 14) * 0.75 }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Dashboard Content Area */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            {loading ? (
              /* pulsing loading skeletons */
              <motion.div
                key="loading-skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <Skeleton className="h-20" />
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-24" />
                  ))}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <Skeleton className="h-64" />
                  <Skeleton className="h-64" />
                </div>
              </motion.div>
            ) : errorMsg ? (
              /* Premium Offline State Alert */
              <div className="py-10">
                <ErrorState 
                  title="FastAPI Backend Offline"
                  description={`We could not connect to the MindTrace API server. Please verify that the backend is running and reachable at http://localhost:8000.`}
                  onRetry={loadDashboardStats}
                />
              </div>
            ) : data ? (
              /* Live Data Presentation */
              <motion.div
                key="dashboard-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease }}
                className="space-y-6"
              >
                {/* Active Insight discovery header banner */}
                <Card className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex gap-3.5 items-start">
                    <div className="bg-[#1A1A1A] p-2.5 rounded-xl text-[#16C47F] border border-[#1E1E1E]">
                      <Sparkles className="w-5 h-5 fill-current" />
                    </div>
                    <div>
                      <h4 className="text-[10px] font-semibold uppercase tracking-wider text-[#5EEAD4]">Active Insight</h4>
                      <p className="text-xs text-[#A1A1AA] mt-0.5 leading-relaxed">
                        {data.recent_entries.length > 0 && data.recent_entries[0].ai_reflection !== 'Reflection pending...'
                          ? `Your latest reflection shows active emotional awareness. Keep logging to discover deeper patterns.`
                          : 'Discover your mental patterns. Submit your daily check-in to generate Groq Llama 3 reflections.'}
                      </p>
                    </div>
                  </div>
                  <Link 
                    href="/journal" 
                    className="w-full sm:w-auto px-4 py-2 border border-[#1E1E1E] bg-[#1A1A1A] hover:bg-[#222] text-[#FAFAFA] font-semibold text-xs rounded-lg transition-all text-center whitespace-nowrap"
                  >
                    Open Check-in
                  </Link>
                </Card>

                {/* Stat cards grid row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard label="Mood scale (1-10)" value={formatAverageMood(data.average_mood)} sub="Average mood score" subtextColor="#16C47F" />
                  <StatCard label="Logs Count" value={String(data.recent_entries.length)} sub="Recent entries tracked" subtextColor="#5EEAD4" />
                  <StatCard label="Active Streak" value={`${data.streak}d`} sub={`Best: ${data.longest_streak}d`} subtextColor="#FAFAFA" />
                  <StatCard label="Tracked Tags" value={String(data.top_tags.length)} sub="Nuanced descriptors" subtextColor="#A1A1AA" />
                </div>

                {/* Weekly chart and reflection row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Mood Distribution */}
                  <Card>
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-sm font-semibold text-[#FAFAFA]">Mood Scale Frequency</h3>
                      <span className="text-[10px] text-[#A1A1AA]">Checked-in distribution</span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
                      {/* Left Side: SVG Donut */}
                      <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                          {/* Background Track Circle */}
                          <circle
                            cx="60"
                            cy="60"
                            r="50"
                            fill="transparent"
                            stroke="#1E1E1E"
                            strokeWidth="9"
                          />
                          {/* Segment Circles */}
                          {(() => {
                            const total = Object.values(data.mood_distribution).reduce((sum, v) => sum + v, 0);
                            const items = [
                              { label: 'Excellent 😄', count: data.mood_distribution.mood_5, color: '#16C47F' },
                              { label: 'Good 🙂', count: data.mood_distribution.mood_4, color: '#5EEAD4' },
                              { label: 'Okay 😐', count: data.mood_distribution.mood_3, color: '#A1A1AA' },
                              { label: 'Low 🙁', count: data.mood_distribution.mood_2, color: '#737373' },
                              { label: 'Struggling 😞', count: data.mood_distribution.mood_1, color: '#404040' },
                            ];
                            
                            const radius = 50;
                            const circumference = 2 * Math.PI * radius; // ~314.16
                            let accumulatedPercent = 0;
                            
                            if (total === 0) {
                              return (
                                <circle
                                  cx="60"
                                  cy="60"
                                  r="50"
                                  fill="transparent"
                                  stroke="#2A2A2A"
                                  strokeWidth="9"
                                  strokeDasharray={circumference}
                                  strokeDashoffset="0"
                                />
                              );
                            }

                            return items.map((item, idx) => {
                              const pct = (item.count / total) * 100;
                              if (pct === 0) return null;
                              
                              const strokeDash = (pct * circumference) / 100;
                              const strokeOffset = -((accumulatedPercent * circumference) / 100);
                              accumulatedPercent += pct;
                              
                              return (
                                <circle
                                  key={idx}
                                  cx="60"
                                  cy="60"
                                  r="50"
                                  fill="transparent"
                                  stroke={item.color}
                                  strokeWidth="9"
                                  strokeDasharray={`${strokeDash} ${circumference - strokeDash}`}
                                  strokeDashoffset={strokeOffset}
                                  strokeLinecap="round"
                                  className="transition-all duration-500 ease-out"
                                />
                              );
                            });
                          })()}
                        </svg>
                        
                        {/* Center Display: Average Mood Score */}
                        <div className="absolute flex flex-col items-center justify-center">
                          <span className="text-xl font-black text-[#FAFAFA] tracking-tight">
                            {data.average_mood ? data.average_mood.toFixed(1) : '0.0'}
                          </span>
                          <span className="text-[7px] uppercase tracking-widest text-[#525252] font-bold">
                            Avg Mood
                          </span>
                        </div>
                      </div>

                      {/* Right Side: Legend Indicator Items */}
                      <div className="flex-1 w-full space-y-2">
                        {[
                          { label: 'Excellent 😄', count: data.mood_distribution.mood_5, color: '#16C47F' },
                          { label: 'Good 🙂', count: data.mood_distribution.mood_4, color: '#5EEAD4' },
                          { label: 'Okay 😐', count: data.mood_distribution.mood_3, color: '#A1A1AA' },
                          { label: 'Low 🙁', count: data.mood_distribution.mood_2, color: '#737373' },
                          { label: 'Struggling 😞', count: data.mood_distribution.mood_1, color: '#404040' },
                        ].map((item, idx) => {
                          const total = Object.values(data.mood_distribution).reduce((sum, v) => sum + v, 0);
                          const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
                          return (
                            <div key={idx} className="flex items-center justify-between text-[11px]">
                              <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                                <span className="text-[#A1A1AA] font-medium">{item.label}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[#FAFAFA] font-bold">{item.count}</span>
                                <span className="text-[#525252] text-[9px]">({pct}%)</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </Card>

                  {/* AI reflection widget card */}
                  <Card className="flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-5 h-5 rounded-full flex items-center justify-center bg-[#16C47F]/10 border border-[#16C47F]/20">
                          <div className="w-2 h-2 rounded-full bg-[#16C47F]" />
                        </div>
                        <h3 className="text-sm font-semibold text-[#FAFAFA]">AI Companion Reflection</h3>
                        <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded bg-[#1A1A1A] text-[#A1A1AA] border border-[#1E1E1E]">
                          Latest Check-In
                        </span>
                      </div>

                      {data.recent_entries.length > 0 && data.recent_entries[0].ai_reflection ? (
                        <p className="text-xs text-[#A1A1AA] leading-relaxed italic">
                          "{data.recent_entries[0].ai_reflection}"
                        </p>
                      ) : (
                        <p className="text-xs text-[#525252] leading-relaxed italic">
                          No insights generated. Log your daily journal check-in to activate the companion reflection engine.
                        </p>
                      )}
                    </div>

                    <div className="flex gap-1.5 flex-wrap mt-4 pt-3 border-t border-[#1E1E1E]">
                      {data.top_tags.length > 0 ? (
                        data.top_tags.slice(0, 4).map((item, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] px-2 py-0.5 rounded-full bg-[#16C47F]/5 text-[#16C47F] border border-[#16C47F]/15 font-semibold"
                          >
                            #{item.tag} ({item.count})
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] text-[#525252] italic">No frequent tags logged yet</span>
                      )}
                    </div>
                  </Card>
                </div>

                {/* Timeline recent entries */}
                <Card>
                  <h3 className="text-sm font-semibold text-[#FAFAFA] mb-4">Recent entries</h3>
                  
                  {data.recent_entries.length === 0 ? (
                    <EmptyState 
                      message="Your wellbeing timeline is empty. Record your first log today." 
                      actionNode={
                        <Link 
                          href="/journal" 
                          className="px-4 py-2 mt-2 bg-[#16C47F] hover:bg-[#12B070] text-[#000000] font-semibold text-xs rounded-lg transition-all inline-block cursor-pointer"
                        >
                          Write Check-in
                        </Link>
                      }
                    />
                  ) : (
                    <div className="divide-y divide-[#1A1A1A]">
                      {data.recent_entries.map((entry) => (
                        <div key={entry.id} className="py-3 flex items-start gap-4 text-xs">
                          <div className="w-1.5 h-1.5 rounded-full bg-[#16C47F] mt-2 shrink-0 animate-pulse" />
                          <div className="flex-1 space-y-1">
                            <span className="font-semibold text-[#FAFAFA]">{entry.date}</span>
                            <p className="text-[#A1A1AA] leading-relaxed">{entry.note}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 mt-0.5">
                            <span className="px-2 py-0.5 rounded bg-[#1A1A1A] border border-[#1E1E1E] text-[10px] font-bold text-[#16C47F]">
                              Mood: {entry.mood}/5
                            </span>
                            {entry.emotion && (
                              <span className="px-2 py-0.5 rounded bg-[#1A1A1A] border border-[#1E1E1E] text-[10px] font-bold text-[#5EEAD4]">
                                {entry.emotion}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </main>
      </div>
    </PageContainer>
  );
}
