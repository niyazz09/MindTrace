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
  TrendingUp,
  Download,
  ChevronDown,
  CheckCircle,
  AlertTriangle,
  Flame,
  Award,
  Zap,
  Calendar
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { 
  generateWeeklyReport, 
  fetchWeeklyReports, 
  WeeklyReport, 
  WeeklyReportInsight 
} from '@/lib/reports';
import { Logo } from '@/components/ui/logo';
import { Card, StatCard } from '@/components/ui/card';
import { Skeleton, ErrorState, EmptyState, LoadingSpinner } from '@/components/ui/states';
import { PageContainer } from '@/components/ui/layouts';

const MOOD_EMOJIS: Record<number, string> = {
  5: '😄',
  4: '🙂',
  3: '😐',
  2: '🙁',
  1: '😞',
};

export default function ReportsPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();

  // State Management
  const [reportsList, setReportsList] = useState<WeeklyReport[]>([]);
  const [activeReport, setActiveReport] = useState<WeeklyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Local cache to make transitions instant
  const [cachedReports, setCachedReports] = useState<Record<string, WeeklyReport>>({});
  
  // Chart Hover state
  const [hoveredDay, setHoveredDay] = useState<{ day: string; val: number } | null>(null);

  // 1. Initial Load: Check Auth and Fetch Historical Reports
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated) {
      loadReportsHistory();
    }
  }, [isAuthenticated, authLoading, router]);

  const loadReportsHistory = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const history = await fetchWeeklyReports();
      setReportsList(history);
      
      if (history.length > 0) {
        // Cache initially returned reports
        const initialCache: Record<string, WeeklyReport> = {};
        history.forEach(r => {
          initialCache[r.id] = r;
        });
        setCachedReports(initialCache);
        
        // Default to showing the most recent report
        setActiveReport(history[0]);
      } else {
        // If list is empty, trigger generation for current week target
        await handleGenerateCurrentReport();
      }
    } catch (err: any) {
      console.warn('Reports history fetch failed:', err);
      setErrorMsg(err.detail || err.message || 'Could not fetch wellbeing reports.');
    } finally {
      setLoading(false);
    }
  };

  // Generate current week's report
  const handleGenerateCurrentReport = async () => {
    setSubmitting(true);
    setErrorMsg('');
    try {
      const newReport = await generateWeeklyReport();
      setReportsList(prev => {
        const filtered = prev.filter(r => r.id !== newReport.id);
        return [newReport, ...filtered];
      });
      setCachedReports(prev => ({ ...prev, [newReport.id]: newReport }));
      setActiveReport(newReport);
    } catch (err: any) {
      console.warn('Current report generation failed:', err);
      setErrorMsg(err.detail || err.message || 'No journal reflections found this week. Create a check-in log to compile report.');
    } finally {
      setSubmitting(false);
    }
  };

  // History Dropdown selection change
  const handleSelectReport = (reportId: string) => {
    if (cachedReports[reportId]) {
      // Instant switch from cache
      setActiveReport(cachedReports[reportId]);
    } else {
      // Fallback loader if not cached
      const selected = reportsList.find(r => r.id === reportId);
      if (selected) setActiveReport(selected);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // 2. Export Weekly Report File Handler
  const handleExportReport = () => {
    if (!activeReport) return;
    
    const content = `==================================================
        MINDTRACE WEEKLY WELLBEING REPORT
==================================================
Week Period: ${activeReport.week_start} to ${activeReport.week_end}
Generated At: ${new Date().toLocaleDateString()}

--------------------------------------------------
NARRATIVE SUMMARY
--------------------------------------------------
${activeReport.narrative}

--------------------------------------------------
MOOD DISTRIBUTION
--------------------------------------------------
Excellent (😄): ${activeReport.mood_distribution.mood_5} day(s)
Good (🙂): ${activeReport.mood_distribution.mood_4} day(s)
Okay (😐): ${activeReport.mood_distribution.mood_3} day(s)
Low (🙁): ${activeReport.mood_distribution.mood_2} day(s)
Struggling (😞): ${activeReport.mood_distribution.mood_1} day(s)

--------------------------------------------------
OBSERVATIONS & INSIGHTS
--------------------------------------------------
${activeReport.insights && activeReport.insights.length > 0
  ? activeReport.insights.map((ins: any) => `- [${ins.type.toUpperCase()}] ${ins.text}`).join('\n')
  : 'No specific insights flagged for this week.'}

==================================================
            Empowered by MindTrace (Trace)
==================================================`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindtrace_weekly_report_${activeReport.week_start}_to_${activeReport.week_end}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const ease = [0.16, 1, 0.3, 1];

  if (authLoading || (!isAuthenticated && !authLoading)) {
    return (
      <div className="min-h-screen bg-[#090909] text-[#FAFAFA] flex items-center justify-center">
        <LoadingSpinner className="w-6 h-6 animate-spin text-[#16C47F]" />
      </div>
    );
  }

  // Visual Calculations: Draw SVG mood trend line coordinates
  const renderTrendChart = (moodByDay: Record<string, number | null>) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const width = 500;
    const height = 150;
    const padding = 25;
    
    // X coordinates
    const getX = (index: number) => padding + (index * (width - padding * 2)) / 6;
    
    // Y coordinates (Mood rating 1 to 5 maps to 125 to 25 px height)
    const getY = (val: number | null) => {
      if (val === null) return height - padding;
      return height - padding - ((val - 1) * (height - padding * 2)) / 4;
    };

    // Calculate points list
    const pts: Array<{ x: number; y: number; val: number; day: string }> = [];
    days.forEach((day, index) => {
      const val = moodByDay[day];
      if (val !== undefined && val !== null) {
        pts.push({ x: getX(index), y: getY(val), val, day });
      }
    });

    if (pts.length === 0) return null;

    // Line Path command string
    const linePath = pts.map((pt, index) => `${index === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');

    // Fill Area command string
    const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${height - padding} L ${pts[0].x} ${height - padding} Z`;

    // Highlight extreme values
    const validScores = pts.map(p => p.val);
    const highestVal = Math.max(...validScores);
    const lowestVal = Math.min(...validScores);

    return (
      <div className="relative w-full">
        {/* SVG Container */}
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none" role="img" aria-label="Weekly mood trend line chart">
          {/* Horizontal Grid lines */}
          {[1, 2, 3, 4, 5].map((lvl) => (
            <line
              key={lvl}
              x1={padding}
              y1={getY(lvl)}
              x2={width - padding}
              y2={getY(lvl)}
              stroke="#1E1E1E"
              strokeWidth="0.75"
              strokeDasharray="4 4"
            />
          ))}

          {/* Area under the line */}
          <path d={areaPath} fill="url(#chart-glow-gradient)" />

          {/* Connection Line */}
          <motion.path
            d={linePath}
            fill="none"
            stroke="#16C47F"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease }}
          />

          {/* Grid Labels (Days of week) */}
          {days.map((day, idx) => (
            <text
              key={day}
              x={getX(idx)}
              y={height - 6}
              textAnchor="middle"
              className="text-[9px] fill-[#525252] font-semibold"
            >
              {day}
            </text>
          ))}

          {/* Interactive node circles */}
          {pts.map((pt, idx) => {
            const isHighest = pt.val === highestVal;
            const isLowest = pt.val === lowestVal && !isHighest;
            
            let pointColor = '#3A3A3A';
            let outlineColor = '#1E1E1E';
            if (isHighest) {
              pointColor = '#16C47F';
              outlineColor = 'rgba(22, 196, 127, 0.2)';
            } else if (isLowest) {
              pointColor = '#F43F5E';
              outlineColor = 'rgba(244, 63, 94, 0.2)';
            }

            return (
              <g key={idx} className="cursor-pointer">
                {/* Outer Glow Ring for extremes */}
                {(isHighest || isLowest) && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="8"
                    fill={outlineColor}
                  />
                )}
                {/* Core Dot */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="3.5"
                  fill={pointColor}
                  stroke="#111"
                  strokeWidth="1"
                  onMouseEnter={() => setHoveredDay({ day: pt.day, val: pt.val })}
                  onMouseLeave={() => setHoveredDay(null)}
                />
              </g>
            );
          })}

          {/* Gradients definition */}
          <defs>
            <linearGradient id="chart-glow-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16C47F" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#16C47F" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        {/* Hover Tooltip display */}
        {hoveredDay && (
          <div 
            className="absolute top-1 left-1/2 -translate-x-1/2 bg-[#1A1A1A] border border-[#1E1E1E] px-2.5 py-1 rounded text-[10px] text-[#FAFAFA] shadow-md font-semibold pointer-events-none"
          >
            {hoveredDay.day}: Mood score {hoveredDay.val.toFixed(1)} / 5.0
          </div>
        )}
      </div>
    );
  };

  const getMoodIndexLabel = (avg: number) => {
    if (avg >= 4.5) return 'Excellent 😄';
    if (avg >= 3.5) return 'Good 🙂';
    if (avg >= 2.5) return 'Okay 😐';
    if (avg >= 1.5) return 'Low 🙁';
    return 'Struggling 😞';
  };

  return (
    <PageContainer glow={!loading && !errorMsg}>
      {/* CSS stylesheet print override settings */}
      <style jsx global>{`
        @media print {
          header, aside, .no-print, button, select {
            display: none !important;
          }
          main {
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
          }
          .print-full-width {
            max-width: 100% !important;
            width: 100% !important;
          }
          .card-print-solid {
            background: #ffffff !important;
            color: #000000 !important;
            border: 1px solid #e2e8f0 !important;
            box-shadow: none !important;
          }
          p, h1, h2, h3, h4, h5, span, text {
            color: #000000 !important;
            fill: #000000 !important;
          }
        }
      `}</style>

      {/* Top Navbar */}
      <header className="sticky top-0 z-30 w-full bg-[#090909]/92 backdrop-blur-md border-b border-[#1E1E1E] px-6 py-4 no-print">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Logo />
          
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#16C47F] animate-pulse" />
            <span className="text-xs text-[#A1A1AA]">Seeker Workspace</span>
            
            <Link
              href="/profile"
              className="w-7 h-7 rounded-full bg-[#16C47F]/10 border border-[#16C47F]/20 hover:border-[#16C47F]/40 flex items-center justify-center text-[#16C47F] text-xs font-bold transition-all ml-1 text-center"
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
        <aside className="hidden lg:flex flex-col w-52 shrink-0 border-r border-[#1E1E1E] py-8 px-4 gap-0.5 no-print">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] px-3 mb-3 text-[#525252]">
            Navigation
          </p>
          {[
            { label: 'Overview', icon: <Activity className="w-4 h-4" />, active: false, href: '/dashboard' },
            { label: 'Reflections', icon: <BookOpen className="w-4 h-4" />, active: false, href: '/journal' },
            { label: 'AI Companion', icon: <MessageSquare className="w-4 h-4" />, active: false, href: '/chat' },
            { label: 'Weekly Reports', icon: <FileText className="w-4 h-4" />, active: true, href: '/reports' },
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
        </aside>

        {/* Reports Content Area */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto print-full-width">
          {loading ? (
            <div className="space-y-6 max-w-2xl mx-auto">
              <Skeleton className="h-10 w-48" />
              <Skeleton className="h-64" />
            </div>
          ) : errorMsg && reportsList.length === 0 ? (
            /* Calming Empty State redirects when no logs exist in DB to build report */
            <div className="py-10 max-w-2xl mx-auto">
              <EmptyState 
                message="We don't have enough daily reflections to generate your Weekly Report yet. Log your mood and notes on the Reflections tab to compile stats."
                actionNode={
                  <Link 
                    href="/journal" 
                    className="px-4 py-2 mt-2 bg-[#16C47F] hover:bg-[#12B070] text-[#000000] font-bold text-xs rounded-lg transition-all inline-block cursor-pointer"
                  >
                    Start First Check-in
                  </Link>
                }
              />
            </div>
          ) : activeReport ? (
            /* Weekly Analytics Storytelling Presentation Layout */
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease }}
              className="max-w-2xl mx-auto space-y-6 print-full-width"
            >
              {/* Header card with history select drop and export PDF option */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E1E1E] pb-5 no-print">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#16C47F]">
                    <FileText className="w-4 h-4" />
                    <span>Weekly Reflection Report</span>
                  </div>
                  <h1 className="text-xl font-bold text-[#FAFAFA]">
                    {activeReport.week_start} — {activeReport.week_end}
                  </h1>
                </div>

                <div className="flex items-center gap-2">
                  {/* Select histories dropdown list */}
                  {reportsList.length > 1 && (
                    <div className="relative">
                      <select
                        onChange={(e) => handleSelectReport(e.target.value)}
                        value={activeReport.id}
                        className="appearance-none bg-[#111] border border-[#1E1E1E] rounded-lg pl-3 pr-8 py-2 text-xs font-semibold text-[#A1A1AA] hover:text-[#FAFAFA] focus:outline-none focus:ring-1 focus:ring-[#16C47F] transition-all cursor-pointer"
                      >
                        {reportsList.map(r => (
                          <option key={r.id} value={r.id}>
                            {r.week_start}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-[#525252] pointer-events-none" />
                    </div>
                  )}

                  {/* Export Report trigger button */}
                  <button
                    onClick={handleExportReport}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#1E1E1E] bg-[#111111] hover:bg-[#1A1A1A] text-xs font-semibold text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Report
                  </button>
                </div>
              </div>

              {/* PRINT-ONLY HEADER BANNER */}
              <div className="hidden print:block border-b border-gray-300 pb-4 mb-4">
                <h1 className="text-xl font-bold text-black">MindTrace Wellbeing Report</h1>
                <p className="text-xs text-gray-500">Week: {activeReport.week_start} to {activeReport.week_end}</p>
              </div>

              {/* 1. Calm Achievements Badges list */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 no-print">
                <div className="bg-[#111111]/80 border border-[#1E1E1E] rounded-xl p-3 flex items-center gap-2.5 shadow-sm">
                  <div className="bg-[#16C47F]/10 p-2 rounded-lg text-[#16C47F] border border-[#16C47F]/10">
                    <Flame className="w-4 h-4 fill-current" />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-wider font-bold text-[#525252] block">streak score</span>
                    <span className="text-xs font-semibold text-[#FAFAFA]">{activeReport.stats.entry_count}-Day Reflection Streak</span>
                  </div>
                </div>

                <div className="bg-[#111111]/80 border border-[#1E1E1E] rounded-xl p-3 flex items-center gap-2.5 shadow-sm">
                  <div className="bg-[#5EEAD4]/10 p-2 rounded-lg text-[#5EEAD4] border border-[#5EEAD4]/10">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-wider font-bold text-[#525252] block">mood pace</span>
                    <span className="text-xs font-semibold text-[#FAFAFA]">Positive Momentum</span>
                  </div>
                </div>

                <div className="bg-[#111111]/80 border border-[#1E1E1E] rounded-xl p-3 flex items-center gap-2.5 shadow-sm">
                  <div className="bg-amber-500/10 p-2 rounded-lg text-amber-500 border border-amber-500/10">
                    <Zap className="w-4 h-4 fill-current" />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-wider font-bold text-[#525252] block">consistency</span>
                    <span className="text-xs font-semibold text-[#FAFAFA]">Consistency Growing</span>
                  </div>
                </div>
              </div>

              {/* 2. Storytelling Llama 3 AI Narrative block */}
              <Card className="card-print-solid bg-gradient-to-br from-[#111] to-[#12241d]/10 border-[#1E1E1E] space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5EEAD4] no-print">
                  <Sparkles className="w-4 h-4" />
                  <span>AI Wellbeing Narrative</span>
                </div>
                <blockquote className="border-l-2 border-[#16C47F] pl-4 italic text-sm leading-relaxed text-[#FAFAFA] whitespace-pre-wrap select-text">
                  "{activeReport.narrative}"
                </blockquote>
              </Card>

              {/* 3. Metrics grid: Overall mood score + SVG line chart */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Average Mood Score */}
                <div className="bg-[#111111] border border-[#1E1E1E] rounded-2xl p-5 flex flex-col justify-between min-h-[160px] card-print-solid">
                  <span className="text-[10px] font-semibold text-[#525252] uppercase tracking-wide">Overall Mood Rating</span>
                  <div className="space-y-1 mt-2">
                    <p className="text-3xl font-extrabold text-[#FAFAFA] tracking-tight">
                      {activeReport.stats.avg_mood.toFixed(1)} <span className="text-sm font-normal text-[#A1A1AA]">/ 5.0</span>
                    </p>
                    <p className="text-xs font-semibold text-[#16C47F]">
                      {getMoodIndexLabel(activeReport.stats.avg_mood)}
                    </p>
                  </div>
                  <p className="text-[9px] text-[#A1A1AA] mt-2 pt-2 border-t border-[#1E1E1E]/50">
                    Aggregated across {activeReport.stats.entry_count} daily logs this week.
                  </p>
                </div>

                {/* SVG Mood Trend Line Chart */}
                <div className="bg-[#111111] border border-[#1E1E1E] rounded-2xl p-5 md:col-span-2 flex flex-col justify-between min-h-[160px] card-print-solid">
                  <div className="flex justify-between items-center mb-2 no-print">
                    <span className="text-[10px] font-semibold text-[#525252] uppercase tracking-wide">Daily Mood Trend</span>
                    <span className="text-[9px] text-[#A1A1AA]">Mon to Sun</span>
                  </div>
                  
                  {renderTrendChart(activeReport.stats.mood_by_day)}
                </div>
              </div>

              {/* 4. Insight and Watchpoint cards block */}
              {activeReport.insights && activeReport.insights.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-[#525252] no-print">Key Insights & Patterns</h3>
                  
                  <div className="grid grid-cols-1 gap-3">
                    {activeReport.insights.map((insight, idx) => {
                      const isSuccess = insight.type === 'success';
                      const isStress = insight.type === 'stress';
                      
                      let badgeColor = 'bg-[#16C47F]/10 border-[#16C47F]/20 text-[#16C47F]';
                      let label = 'Success highlight';
                      let icon = <CheckCircle className="w-4 h-4 shrink-0 text-[#16C47F] mt-0.5" />;

                      if (isStress || insight.type === 'warning') {
                        badgeColor = isStress ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-400';
                        label = isStress ? 'Stress Trigger' : 'Watchpoint pattern';
                        icon = <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${isStress ? 'text-rose-400' : 'text-amber-400'}`} />;
                      }

                      return (
                        <div 
                          key={idx}
                          className={`rounded-xl p-4 border flex gap-3 select-text card-print-solid ${badgeColor}`}
                        >
                          {icon}
                          <div className="space-y-0.5">
                            <span className="text-[9px] uppercase font-bold tracking-wider opacity-75">{label}</span>
                            <p className="text-xs leading-relaxed text-[#FAFAFA]/90">{insight.text}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 5. Frequently Logged Tags Chip list */}
              {activeReport.stats.top_tags && activeReport.stats.top_tags.length > 0 && (
                <Card className="card-print-solid space-y-3">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525252] block">Frequently Logged tags</span>
                  
                  <div className="flex flex-wrap gap-2">
                    {activeReport.stats.top_tags.map((item, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-3 py-1 rounded-lg bg-[#1A1A1A] border border-[#1E1E1E] text-[#FAFAFA] font-medium"
                      >
                        #{item.tag} <span className="text-[10px] font-bold text-[#A1A1AA] ml-1">({item.count}x)</span>
                      </span>
                    ))}
                  </div>
                </Card>
              )}

            </motion.div>
          ) : null}
        </main>
      </div>
    </PageContainer>
  );
}
