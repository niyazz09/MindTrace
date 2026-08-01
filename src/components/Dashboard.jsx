import React, { useState, useEffect } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Calendar, 
  TrendingDown, 
  Tag, 
  Download, 
  BookOpen, 
  Loader2, 
  Trophy, 
  Search, 
  Lock, 
  CheckCircle2,
  CalendarDays
} from 'lucide-react';
import { 
  getTopInsight, 
  getMoodByDayOfWeek, 
  getMemoryInsights, 
  detectEmotion, 
  calculateStreak 
} from '../data/patternEngine';

const parseDateString = (dateStr) => {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export default function Dashboard({ entries, apiKey, token, weeklySummary, setWeeklySummary }) {
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const [isCalculating, setIsCalculating] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSearchEntry, setSelectedSearchEntry] = useState(null);

  // Simulate analysis computation shimmer on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsCalculating(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  if (!entries || entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl p-8 shadow-soft">
        <span className="text-5xl">💭</span>
        <h3 className="text-lg font-bold text-[#2f3e46] dark:text-white">Your Dashboard is empty</h3>
        <p className="text-xs text-[#6a807c] dark:text-[#8AA3A0] max-w-sm leading-relaxed">
          Complete your first daily check-in to start mapping your mood history and identifying long-term emotional patterns.
        </p>
      </div>
    );
  }

  const sortedEntries = [...entries].sort(
    (a, b) => parseDateString(a.date) - parseDateString(b.date)
  );

  const chartData = sortedEntries.map(e => {
    const d = parseDateString(e.date);
    return {
      ...e,
      formattedDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      rawTimestamp: d.getTime()
    };
  });

  const topInsight = getTopInsight(entries);
  const weekdayAverages = getMoodByDayOfWeek(entries);
  const memoryInsights = getMemoryInsights(entries);

  // Compute emotion distribution dynamically from entries
  const getEmotionDistribution = () => {
    const emotionCounts = {};
    entries.forEach(e => {
      const detected = e.emotion || detectEmotion(e.note, e.tags).emotion;
      emotionCounts[detected] = (emotionCounts[detected] || 0) + 1;
    });

    const colors = {
      Happy: '#7C9885',
      Excited: '#5b8e7d',
      Sad: '#4a6b82',
      Anxious: '#818cf8',
      Stress: '#fb923c',
      Burnout: '#f43f5e',
      Motivated: '#34d399',
      Angry: '#f87171',
      Neutral: '#94a3b8'
    };

    return Object.entries(emotionCounts).map(([name, value]) => ({
      name,
      value,
      color: colors[name] || '#94a3b8'
    }));
  };

  const emotionData = getEmotionDistribution();

  // Compute milestones/achievements state
  const getAchievements = () => {
    const currentStreak = calculateStreak(entries);
    const edCount = entries.filter(e => e.tags && (e.tags.includes('exams') || e.tags.includes('deadline'))).length;
    const socialCount = entries.filter(e => e.tags && e.tags.includes('social')).length;

    return [
      {
        id: 'beginner',
        name: 'Reflective Mind',
        desc: 'Log a 3-day reflection streak.',
        unlocked: currentStreak >= 3,
        metric: `${Math.min(currentStreak, 3)}/3 days`
      },
      {
        id: 'consistent',
        name: 'Consistent Soul',
        desc: 'Log a 7-day reflection streak.',
        unlocked: currentStreak >= 7,
        metric: `${Math.min(currentStreak, 7)}/7 days`
      },
      {
        id: 'champion',
        name: 'Mindfulness Champion',
        desc: 'Reach a 23-day milestone streak.',
        unlocked: currentStreak >= 23,
        metric: `${Math.min(currentStreak, 23)}/23 days`
      },
      {
        id: 'navigator',
        name: 'Stress Navigator',
        desc: 'Reflect 3+ times under study pressure.',
        unlocked: edCount >= 3,
        metric: `${Math.min(edCount, 3)}/3 exams/deadlines`
      },
      {
        id: 'social',
        name: 'Social Connection',
        desc: 'Log 5+ entries tagged as social.',
        unlocked: socialCount >= 5,
        metric: `${Math.min(socialCount, 5)}/5 social logs`
      }
    ];
  };

  const achievements = getAchievements();

  // Filter entries based on archive search term
  const filteredEntries = searchTerm.trim() === ''
    ? []
    : entries.filter(e => e.note.toLowerCase().includes(searchTerm.toLowerCase()));

  const getWeeklyThemes = () => {
    if (sortedEntries.length === 0) return [];
    
    const latestDate = parseDateString(sortedEntries[sortedEntries.length - 1].date);
    const sevenDaysAgo = new Date(latestDate);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const weeklyEntries = sortedEntries.filter(e => {
      const d = parseDateString(e.date);
      return d >= sevenDaysAgo && d <= latestDate;
    });

    const tagCounts = {};
    weeklyEntries.forEach(entry => {
      if (entry.tags) {
        entry.tags.forEach(tag => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
      }
    });

    return Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([tag, count]) => ({ name: tag, count }));
  };

  const weeklyThemes = getWeeklyThemes();

  const handleGenerateSummary = async () => {
    if (!token) {
      // Local offline fallback
      setIsLoadingSummary(true);
      setTimeout(() => {
        setWeeklySummary("This is an offline placeholder weekly summary. Start the MindTrace FastAPI server on port 8000 to enable real-time weekly reports using Groq and Llama 3!");
        setIsLoadingSummary(false);
      }, 700);
      return;
    }
    
    setIsLoadingSummary(true);
    setSummaryError('');

    try {
      const response = await fetch('http://localhost:8000/api/v1/reports/weekly', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data = await response.json();
      if (data.narrative) {
        setWeeklySummary(data.narrative);
      } else {
        throw new Error("Invalid response format received from reports server.");
      }
    } catch (err) {
      console.warn("Failed to retrieve weekly report from backend server: ", err);
      setWeeklySummary("MindTrace could not establish connection with FastAPI backend server on port 8000. Launch backend to generate Groq wellness summaries.");
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(entries, null, 2));
    const downloadAnchorElement = document.createElement('a');
    downloadAnchorElement.setAttribute("href", dataStr);
    downloadAnchorElement.setAttribute("download", "mindtrace_wellbeing_data.json");
    document.body.appendChild(downloadAnchorElement);
    downloadAnchorElement.click();
    downloadAnchorElement.remove();
  };

  const moodLabels = {
    1: 'Struggling 😞',
    2: 'Low 🙁',
    3: 'Okay 😐',
    4: 'Good 🙂',
    5: 'Excellent 😄'
  };

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-6">
      {/* Insight Section */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }}
        className="bg-[#FAF9F5] dark:bg-[#1E2528] border border-[#7C9885]/20 dark:border-[#2C383C] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
      >
        <div className="flex gap-4 items-start">
          <div className="bg-white dark:bg-[#222A2D] p-3 rounded-xl shadow-sm text-[#7C9885] mt-1 md:mt-0">
            <Sparkles className="w-6 h-6 fill-current animate-pulse-slow" />
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-wider text-[#6a807c] dark:text-[#8AA3A0] font-semibold">Primary Pattern Discovery</h4>
            <p className="text-base text-[#2f3e46] dark:text-white font-medium leading-relaxed mt-1">
              {topInsight}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns (Charts and Weekly Summary) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Charts Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Mood Chart Container */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl p-5 shadow-soft flex flex-col min-h-[360px] justify-between"
            >
              {isCalculating ? (
                <div className="flex-grow flex items-center justify-center animate-pulse">
                  <div className="text-xs text-[#8aa3a0] font-semibold flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#7C9885]" />
                    Analyzing timeline...
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-[#2f3e46] dark:text-white text-base">Mood Timeline</h3>
                      <p className="text-[11px] text-[#6a807c] dark:text-[#8AA3A0]">Visualizing your mood over time</p>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 bg-[#FAF9F5] dark:bg-[#222A2C] border border-[#e8efe9] dark:border-[#2C383C] rounded-full text-[#7C9885] font-bold">
                      {entries.length} Logs
                    </span>
                  </div>

                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={chartData}
                        margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
                        <XAxis 
                          dataKey="formattedDate" 
                          tick={{ fill: '#8aa3a0', fontSize: 10 }}
                          axisLine={{ stroke: '#e8efe9' }}
                          tickLine={{ stroke: '#e8efe9' }}
                        />
                        <YAxis 
                          domain={[1, 5]}
                          tickCount={5}
                          tick={{ fill: '#8aa3a0', fontSize: 10 }}
                          axisLine={{ stroke: '#e8efe9' }}
                          tickLine={{ stroke: '#e8efe9' }}
                          tickFormatter={(val) => {
                            const emojis = { 1: '😞', 2: '🙁', 3: '😐', 4: '🙂', 5: '😄' };
                            return emojis[val] || val;
                          }}
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0].payload;
                              return (
                                <div className="bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] p-3 rounded-xl shadow-md text-[11px] space-y-1 max-w-xs text-[#2f3e46] dark:text-white">
                                  <p className="font-bold">{data.date}</p>
                                  <p className="font-semibold text-[#7C9885]">
                                    Mood: {moodLabels[data.mood]}
                                  </p>
                                  {data.tags && data.tags.length > 0 && (
                                    <p className="text-[#6a807c] dark:text-[#8AA3A0]">
                                      Tags: <span className="italic">{data.tags.join(', ')}</span>
                                    </p>
                                  )}
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="mood"
                          stroke="#7C9885"
                          strokeWidth={2.5}
                          dot={{ r: 3, stroke: '#7C9885', strokeWidth: 1, fill: '#fff' }}
                          activeDot={{ r: 5, fill: '#7C9885' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}
            </motion.div>

            {/* New Feature: Emotion Distribution PieChart */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl p-5 shadow-soft flex flex-col min-h-[360px] justify-between"
            >
              {isCalculating ? (
                <div className="flex-grow flex items-center justify-center animate-pulse">
                  <div className="text-xs text-[#8aa3a0] font-semibold flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#7C9885]" />
                    Analyzing emotions...
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <h3 className="font-bold text-[#2f3e46] dark:text-white text-base">Emotion Distribution</h3>
                    <p className="text-[11px] text-[#6a807c] dark:text-[#8AA3A0]">Classification of journal notes</p>
                  </div>

                  <div className="h-48 w-full relative mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={emotionData}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={65}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {emotionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] p-2 rounded-lg shadow-sm text-[11px] font-semibold text-[#2f3e46] dark:text-white">
                                  {payload[0].name}: {payload[0].value} reflections
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  {/* Legend Chips grid */}
                  <div className="flex flex-wrap gap-1.5 justify-center mt-2 border-t border-[#e8efe9] dark:border-[#2C383C] pt-3 max-h-12 overflow-y-auto">
                    {emotionData.map((e) => (
                      <span key={e.name} className="inline-flex items-center gap-1 text-[9px] font-semibold text-[#6a807c] dark:text-[#8AA3A0]">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: e.color }}></span>
                        {e.name} ({e.value})
                      </span>
                    ))}
                  </div>
                </>
              )}
            </motion.div>
          </div>

          {/* Weekly AI-Generated Summary */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl p-6 shadow-soft"
          >
            <div className="flex justify-between items-start gap-4 mb-4">
              <div className="flex gap-2.5 items-center">
                <div className="bg-[#FAF9F5] dark:bg-[#222A2C] p-2 rounded-xl text-[#7C9885]">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#2f3e46] dark:text-white text-sm">Weekly AI Reflection</h3>
                  <p className="text-[11px] text-[#6a807c] dark:text-[#8AA3A0]">Empathic emotional arc narrative</p>
                </div>
              </div>
              
              <button
                onClick={handleGenerateSummary}
                disabled={isLoadingSummary}
                className="text-xs font-semibold px-4 py-2 bg-[#7C9885] hover:bg-[#688271] text-white rounded-xl shadow-sm cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                {isLoadingSummary ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  'Generate Summary'
                )}
              </button>
            </div>

            <AnimatePresence mode="wait">
              {weeklySummary ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-[#FAF9F5] dark:bg-[#222A2C] border border-[#e8efe9] dark:border-[#2C383C] rounded-xl p-4 text-xs md:text-sm text-[#2f3e46] dark:text-[#FAF9F5] leading-relaxed italic"
                >
                  "{weeklySummary}"
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs text-[#8aa3a0] italic py-3 text-center border border-dashed border-[#e8efe9] dark:border-[#2C383C] rounded-xl bg-slate-50/30 dark:bg-slate-900/5"
                >
                  Click "Generate Summary" to compile your emotional narrative for the last 7 days.
                </motion.div>
              )}
            </AnimatePresence>

            {summaryError && (
              <div className="mt-3 text-xs text-amber-700 bg-amber-50 dark:bg-amber-950/15 border border-amber-100 dark:border-amber-900/30 rounded-lg p-2.5">
                {summaryError}
              </div>
            )}
          </motion.div>
        </div>

        {/* Right Sidebar Analytics */}
        <div className="space-y-6">
          
          {/* New Feature: Achievements Tracker Grid */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12 }}
            className="bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl p-6 shadow-soft space-y-4"
          >
            <div className="flex gap-2 items-center">
              <Trophy className="w-5 h-5 text-amber-500" />
              <div>
                <h4 className="font-bold text-[#2f3e46] dark:text-white text-sm">Reflection Milestones</h4>
                <p className="text-[10px] text-[#6a807c] dark:text-[#8AA3A0]">Gamified self-care achievements</p>
              </div>
            </div>

            <div className="space-y-3">
              {achievements.map((ach) => (
                <div 
                  key={ach.id} 
                  className={`flex gap-3 items-start p-3 border rounded-xl transition-all duration-200 ${
                    ach.unlocked 
                      ? 'bg-emerald-50/45 dark:bg-emerald-950/10 border-emerald-100 dark:border-[#7C9885]/30' 
                      : 'bg-slate-50/40 dark:bg-[#222A2D]/20 border-[#e8efe9] dark:border-[#2C383C]/70 opacity-60'
                  }`}
                >
                  {ach.unlocked ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-[#7C9885] mt-0.5 flex-shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 mt-1 flex-shrink-0 ml-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <span className="font-bold text-xs text-[#2f3e46] dark:text-white flex items-center gap-1.5">
                      {ach.name}
                      {ach.unlocked && (
                        <span className="text-[9px] bg-emerald-100 dark:bg-[#E8EFEA] text-[#7C9885] px-1.5 py-0.5 rounded-full font-bold">
                          Unlocked
                        </span>
                      )}
                    </span>
                    <p className="text-[10px] text-[#6a807c] dark:text-[#BAC7C5] leading-snug">{ach.desc}</p>
                    <p className="text-[9px] font-bold text-slate-400 dark:text-[#8AA3A0] mt-1 italic">Progress: {ach.metric}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* New Feature: Memory Archive Search */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14 }}
            className="bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl p-6 shadow-soft space-y-4"
          >
            <div className="flex gap-2 items-center">
              <Search className="w-4.5 h-4.5 text-[#7C9885]" />
              <div>
                <h4 className="font-bold text-[#2f3e46] dark:text-white text-sm">Memory Archive Search</h4>
                <p className="text-[10px] text-[#6a807c] dark:text-[#8AA3A0]">Query your past reflection notes</p>
              </div>
            </div>

            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setSelectedSearchEntry(null);
                }}
                placeholder="Search keywords e.g. Sarah, exams..."
                className="w-full text-xs border border-[#e8efe9] dark:border-[#2C383C] rounded-xl px-3 py-2.5 bg-white dark:bg-[#121618] text-[#2f3e46] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#7C9885]"
              />
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {searchTerm.trim() !== '' && filteredEntries.length === 0 && (
                <p className="text-[10px] text-[#8aa3a0] italic py-2 text-center">No matching memories found.</p>
              )}
              {filteredEntries.map((e) => (
                <button
                  key={e.id}
                  onClick={() => setSelectedSearchEntry(e)}
                  className="w-full text-left p-2.5 bg-[#FAF9F5] dark:bg-[#222A2C] border border-[#e8efe9] dark:border-[#2C383C] rounded-xl hover:bg-[#e8efe9] dark:hover:bg-[#1E2528] transition-colors flex items-start justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5">
                    <span className="font-bold text-[#2f3e46] dark:text-white">{e.date}</span>
                    <p className="text-[10px] text-[#6a807c] dark:text-[#8AA3A0] line-clamp-1 italic">"{e.note}"</p>
                  </div>
                  <span className="text-[10px] whitespace-nowrap bg-white dark:bg-[#1A2022] border px-1.5 py-0.5 rounded-md">
                    Mood: {e.mood}
                  </span>
                </button>
              ))}
            </div>

            {/* Selected Search Entry Modal/Detail Overlay */}
            {selectedSearchEntry && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-3.5 bg-[#FAF9F5] dark:bg-[#222A2C] border border-[#7C9885]/20 dark:border-[#2C383C] rounded-xl space-y-2.5 text-xs text-[#2f3e46] dark:text-[#BAC7C5] animate-in zoom-in-95 duration-150"
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold flex items-center gap-1">
                    <CalendarDays className="w-3.5 h-3.5 text-[#7C9885]" />
                    {selectedSearchEntry.date}
                  </span>
                  <button 
                    onClick={() => setSelectedSearchEntry(null)} 
                    className="text-[#8aa3a0] hover:text-[#2f3e46] font-bold text-xs"
                  >
                    Close
                  </button>
                </div>
                <p className="italic leading-relaxed border-t dark:border-slate-800 pt-2 bg-white/40 dark:bg-[#1A2022]/45 p-2 rounded-lg">
                  "{selectedSearchEntry.note}"
                </p>
                <div className="flex flex-wrap gap-1">
                  {selectedSearchEntry.tags.map(t => (
                    <span key={t} className="text-[9px] px-1.5 py-0.5 bg-[#E8EFEA] dark:bg-[#1A2022] text-[#7C9885] rounded-md font-semibold">
                      #{t}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* What MindTrace Remembers */}
          {memoryInsights.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl p-6 shadow-soft space-y-4"
            >
              <div>
                <h4 className="font-bold text-[#2f3e46] dark:text-white text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#7C9885]" />
                  What MindTrace Remembers
                </h4>
                <p className="text-[11px] text-[#6a807c] dark:text-[#8AA3A0]">Accumulated observations from your reflections</p>
              </div>

              <div className="space-y-3">
                {memoryInsights.map((insight) => {
                  let alertCls = 'border-amber-100 bg-amber-50/50 dark:bg-amber-900/10 dark:border-amber-900/30 text-[#854d0e] dark:text-amber-300';
                  let emoji = '📉';
                  
                  if (insight.type === 'success') {
                    alertCls = 'border-emerald-100 bg-emerald-50/50 dark:bg-emerald-900/10 dark:border-[#7C9885]/30 text-emerald-800 dark:text-emerald-300';
                    emoji = '✨';
                  } else if (insight.type === 'warning') {
                    alertCls = 'border-rose-100 bg-rose-50/50 dark:bg-rose-900/10 dark:border-rose-900/30 text-rose-800 dark:text-rose-300';
                    emoji = '⚠️';
                  }

                  return (
                    <div 
                      key={insight.id} 
                      className={`flex gap-2.5 items-start p-3 border rounded-xl text-xs leading-normal ${alertCls}`}
                    >
                      <span className="text-base flex-shrink-0 select-none mt-0.5">{emoji}</span>
                      <p>{insight.text}</p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Weekday Mood Index */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl p-6 shadow-soft"
          >
            <h4 className="font-bold text-[#2f3e46] dark:text-white text-sm mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#7C9885]" />
              Weekday Mood Index
            </h4>
            <div className="space-y-3.5">
              {daysOfWeek.map((day) => {
                const avg = weekdayAverages[day] || 0;
                const percent = (avg / 5) * 100;
                
                let barColor = 'bg-[#7C9885]';
                if (avg <= 2.2) barColor = 'bg-rose-400';
                else if (avg <= 3.2) barColor = 'bg-amber-400';

                return (
                  <div key={day} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-[#2f3e46] dark:text-white">
                      <span>{day}</span>
                      <span className="text-[#6a807c] dark:text-[#8AA3A0]">{avg.toFixed(1)} / 5.0</span>
                    </div>
                    <div className="w-full h-2 bg-[#FAF9F5] dark:bg-[#222A2C] border border-[#e8efe9] dark:border-[#2C383C] rounded-full overflow-hidden">
                      <motion.div 
                        className={`h-full ${barColor} rounded-full`}
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            {weekdayAverages['Sun'] <= 2.2 && (
              <div className="mt-4 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-950/30 rounded-xl flex gap-2 items-start text-xs text-rose-800 dark:text-rose-300">
                <TrendingDown className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>Noticeable weekly dip on Sundays. Pre-work dread or sleep cycles may play a role.</span>
              </div>
            )}
          </motion.div>

          {/* Weekly Themes */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl p-6 shadow-soft"
          >
            <h4 className="font-bold text-[#2f3e46] dark:text-white text-sm mb-3 flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#7C9885]" />
              Themes this Week
            </h4>
            <p className="text-xs text-[#6a807c] dark:text-[#8AA3A0] mb-4">Most frequent tags in the last 7 days</p>
            {weeklyThemes.length > 0 ? (
              <motion.div 
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: { staggerChildren: 0.06 }
                  }
                }}
                initial="hidden"
                animate="show"
                className="flex flex-wrap gap-2"
              >
                {weeklyThemes.map(({ name, count }) => (
                  <motion.span
                    key={name}
                    variants={{
                      hidden: { opacity: 0, scale: 0.9, y: 6 },
                      show: { opacity: 1, scale: 1, y: 0 }
                    }}
                    transition={{ type: "spring", stiffness: 350, damping: 25 }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF9F5] dark:bg-[#222A2C] border border-[#e8efe9] dark:border-[#2C383C] rounded-full text-xs font-semibold text-[#2f3e46] dark:text-white hover-lift"
                  >
                    #{name}
                    <span className="bg-[#E8EFEA] dark:bg-[#1A2022] text-[#7C9885] w-5 h-5 rounded-full flex items-center justify-center text-[10px]">
                      {count}
                    </span>
                  </motion.span>
                ))}
              </motion.div>
            ) : (
              <p className="text-xs text-[#8aa3a0] italic">No check-ins logged in the last 7 days.</p>
            )}
          </motion.div>

          {/* Privacy & Control */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl p-6 shadow-soft space-y-3"
          >
            <h4 className="font-bold text-[#2f3e46] dark:text-white text-sm">Privacy & Data Control</h4>
            <p className="text-xs text-[#6a807c] dark:text-[#8AA3A0] leading-relaxed">
              MindTrace entries are saved locally in browser memory. You have full ownership and can export your reflections at any time.
            </p>
            <button
              onClick={handleExportData}
              className="w-full py-2.5 px-4 bg-[#2f3e46] dark:bg-white text-[#FAF9F5] dark:text-[#2f3e46] font-semibold text-xs rounded-xl hover:bg-[#202c32] dark:hover:bg-slate-100 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download My Data (JSON)
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
