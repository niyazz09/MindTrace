'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  BookOpen, 
  MessageSquare, 
  Settings, 
  LogOut, 
  FileText,
  Calendar,
  Search,
  ChevronDown,
  ChevronUp,
  Edit2,
  Trash2,
  Smile,
  Tag,
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  Sparkles,
  CheckCircle,
  Plus
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { 
  fetchJournals, 
  updateJournalEntry, 
  deleteJournalEntry, 
  JournalEntry 
} from '@/lib/journals';
import { WELLBEING_TAGS } from '@/lib/constants';
import { Logo } from '@/components/ui/logo';
import { Card } from '@/components/ui/card';
import { Skeleton, ErrorState, EmptyState, LoadingSpinner } from '@/components/ui/states';
import { PageContainer } from '@/components/ui/layouts';

const MOOD_EMOJIS: Record<number, string> = {
  5: '😄',
  4: '🙂',
  3: '😐',
  2: '🙁',
  1: '😞',
};

const MOOD_LABELS: Record<number, string> = {
  5: 'Vibrant',
  4: 'Good',
  3: 'Neutral',
  2: 'Low',
  1: 'Struggling',
};

function HistoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();

  // Primary Reflection log collections
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [skip, setSkip] = useState(0);
  const limit = 20;

  // Filter conditions
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedMood, setSelectedMood] = useState(searchParams.get('mood') || 'all');
  const [selectedTag, setSelectedTag] = useState(searchParams.get('tag') || 'all');

  // Expanded ID & Edit Modal trigger details
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  
  // Edit Form Fields State
  const [editMood, setEditMood] = useState<number>(3);
  const [editNote, setEditNote] = useState('');
  const [editTags, setEditTags] = useState<string[]>([]);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  // 1. Initial Load: Load logs from Backend
  useEffect(() => {
    if (isAuthenticated) {
      loadInitialEntries();
    }
  }, [isAuthenticated]);

  // Sync URL state variables on search filters modification
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (selectedMood !== 'all') params.set('mood', selectedMood);
    if (selectedTag !== 'all') params.set('tag', selectedTag);
    
    const str = params.toString();
    router.replace(`/history${str ? `?${str}` : ''}`);
  }, [searchQuery, selectedMood, selectedTag, router]);

  const loadInitialEntries = async () => {
    setLoading(true);
    try {
      const data = await fetchJournals(0, limit);
      setEntries(data);
      setSkip(limit);
      setHasMore(data.length === limit);
    } catch (err) {
      console.warn('Initial entries fetch failed:', err);
    } finally {
      setLoading(false);
    }
  };

  // 2. Pagination: Load More reflections
  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const data = await fetchJournals(skip, limit);
      setEntries(prev => [...prev, ...data]);
      setSkip(prev => prev + limit);
      setHasMore(data.length === limit);
    } catch (err) {
      console.warn('Load more journals failed:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  // 3. Edit Form Modals controls
  const openEditModal = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setEditMood(entry.mood);
    setEditNote(entry.note);
    setEditTags(entry.tags);
    setEditError('');
  };

  const handleSaveEdit = async () => {
    if (!editingEntry) return;
    if (!editNote.trim()) {
      setEditError('Reflection note cannot be empty.');
      return;
    }
    
    setIsSavingEdit(true);
    setEditError('');
    try {
      const updated = await updateJournalEntry(editingEntry.id, {
        mood: editMood,
        note: editNote.trim(),
        tags: editTags
      });

      // Update state locally immediately
      setEntries(prev => prev.map(e => e.id === editingEntry.id ? updated : e));
      setEditingEntry(null);
    } catch (err: any) {
      console.error('Update journal failure:', err);
      setEditError(err.detail || err.message || 'Failed to update reflection.');
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Check box tags toggle
  const toggleEditTag = (tag: string) => {
    setEditTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  // 4. Delete Entry Action
  const handleDeleteEntry = async (entryId: string) => {
    if (!confirm('Are you sure you want to delete this reflection? This action cannot be undone.')) {
      return;
    }

    // Optimistic UI updates
    const backupEntries = [...entries];
    setEntries(prev => prev.filter(e => e.id !== entryId));
    if (expandedId === entryId) setExpandedId(null);

    try {
      await deleteJournalEntry(entryId);
    } catch (err) {
      console.error('Delete reflection failure:', err);
      alert('Could not delete reflection. Synchronizing list...');
      setEntries(backupEntries);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // 5. Group entries by month-year
  const getGroupedEntries = (filtered: JournalEntry[]) => {
    const groups: Record<string, JournalEntry[]> = {};
    filtered.forEach(entry => {
      // Parse YYYY-MM-DD
      const dateObj = new Date(entry.date);
      const monthYear = dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      if (!groups[monthYear]) {
        groups[monthYear] = [];
      }
      groups[monthYear].push(entry);
    });
    return groups;
  };

  // 6. Client side filters matching Search/Mood/Tags
  const getFilteredEntries = () => {
    return entries.filter(e => {
      const noteMatch = e.note.toLowerCase().includes(searchQuery.toLowerCase());
      const moodMatch = selectedMood === 'all' || e.mood.toString() === selectedMood;
      const tagMatch = selectedTag === 'all' || e.tags.includes(selectedTag);
      return noteMatch && moodMatch && tagMatch;
    });
  };

  // Group unique months keys list for Jump Bar navigation
  const getUniqueMonths = (filtered: JournalEntry[]) => {
    const monthsSet = new Set<string>();
    filtered.forEach(e => {
      const dateObj = new Date(e.date);
      const monthYear = dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      monthsSet.add(monthYear);
    });
    return Array.from(monthsSet);
  };

  const handleJumpToMonth = (monthKey: string) => {
    const el = document.getElementById(monthKey);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Date styling helper: e.g. "Mon, Aug 3"
  const formatCardDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayMonth = d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    return { weekday, dayMonth };
  };

  const filteredData = getFilteredEntries();
  const groupedData = getGroupedEntries(filteredData);
  const uniqueMonths = getUniqueMonths(filteredData);

  const ease = [0.16, 1, 0.3, 1];

  return (
    <PageContainer glow={!loading}>
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 w-full bg-[#090909]/92 backdrop-blur-md border-b border-[#1E1E1E] px-6 py-4">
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
      <div className="flex-1 w-full max-w-6xl mx-auto flex h-[calc(100vh-69px)] overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-52 shrink-0 border-r border-[#1E1E1E] py-8 px-4 gap-0.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] px-3 mb-3 text-[#525252]">
            Navigation
          </p>
          {[
            { label: 'Overview', icon: <Activity className="w-4 h-4" />, active: false, href: '/dashboard' },
            { label: 'Reflections', icon: <BookOpen className="w-4 h-4" />, active: false, href: '/journal' },
            { label: 'AI Companion', icon: <MessageSquare className="w-4 h-4" />, active: false, href: '/chat' },
            { label: 'Weekly Reports', icon: <FileText className="w-4 h-4" />, active: false, href: '/reports' },
            { label: 'History', icon: <Calendar className="w-4 h-4" />, active: true, href: '/history' },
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

        {/* History Workspace Panel */}
        <section className="flex-1 flex flex-col h-full overflow-hidden bg-[#090909]">
          
          {/* Filters and search banner header */}
          <div className="px-6 py-5 border-b border-[#1E1E1E] bg-[#090909]/60 backdrop-blur space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-lg font-bold text-[#FAFAFA] flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#16C47F]" />
                  Reflection History
                </h1>
                <p className="text-xs text-[#A1A1AA]">Browse and search your past check-in logs.</p>
              </div>

              {/* Jump to month bar shortcuts */}
              {uniqueMonths.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-xs md:max-w-md select-none scrollbar-none">
                  <span className="text-[9px] uppercase font-bold text-[#525252] shrink-0 mr-1">Jump to:</span>
                  {uniqueMonths.map(month => (
                    <button
                      key={month}
                      onClick={() => handleJumpToMonth(month)}
                      className="px-2.5 py-1 rounded bg-[#111] hover:bg-[#1A1A1A] border border-[#1E1E1E] text-[10px] font-semibold text-[#A1A1AA] hover:text-[#FAFAFA] transition-all shrink-0 cursor-pointer"
                    >
                      {month.split(' ')[0]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Filter controls row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Search text */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search reflection notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs bg-[#111] border border-[#1E1E1E] rounded-lg pl-9 pr-4 py-2 text-[#FAFAFA] placeholder-[#525252] focus:outline-none focus:ring-1 focus:ring-[#16C47F] focus:border-[#16C47F] transition-all"
                />
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#525252]" />
              </div>

              {/* Mood drop */}
              <div className="relative">
                <select
                  value={selectedMood}
                  onChange={(e) => setSelectedMood(e.target.value)}
                  className="appearance-none w-full text-xs bg-[#111] border border-[#1E1E1E] rounded-lg pl-3 pr-8 py-2 text-[#FAFAFA] focus:outline-none focus:ring-1 focus:ring-[#16C47F] transition-all cursor-pointer"
                >
                  <option value="all">All Moods</option>
                  <option value="5">😄 Vibrant (5/5)</option>
                  <option value="4">🙂 Good (4/5)</option>
                  <option value="3">😐 Neutral (3/5)</option>
                  <option value="2">🙁 Low (2/5)</option>
                  <option value="1">😞 Struggling (1/5)</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-[#525252] pointer-events-none" />
              </div>

              {/* Tag drop */}
              <div className="relative">
                <select
                  value={selectedTag}
                  onChange={(e) => setSelectedTag(e.target.value)}
                  className="appearance-none w-full text-xs bg-[#111] border border-[#1E1E1E] rounded-lg pl-3 pr-8 py-2 text-[#FAFAFA] focus:outline-none focus:ring-1 focus:ring-[#16C47F] transition-all cursor-pointer"
                >
                  <option value="all">All Tags</option>
                  {WELLBEING_TAGS.map(tag => (
                    <option key={tag} value={tag}>#{tag}</option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-[#525252] pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Timeline scroll main list area */}
          <div className="flex-1 overflow-y-auto px-6 py-6 scroll-smooth">
            <div className="max-w-2xl mx-auto space-y-8">
              
              {loading ? (
                /* Skeleton Loaders */
                <div className="space-y-4">
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-28 w-full" />
                  <Skeleton className="h-28 w-full" />
                </div>
              ) : filteredData.length === 0 ? (
                /* No matching filters found empty state */
                <EmptyState 
                  message="No reflections match your selected filters. Try searching different keywords or select 'All Moods'."
                  actionNode={
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedMood('all');
                        setSelectedTag('all');
                      }}
                      className="px-4 py-2 bg-[#1A1A1A] border border-[#1E1E1E] hover:bg-[#222] text-[#FAFAFA] text-xs font-semibold rounded-lg transition-all cursor-pointer"
                    >
                      Clear All Filters
                    </button>
                  }
                />
              ) : (
                /* Aggregated Timeline elements grouped by month */
                <div className="space-y-8 relative">
                  {/* Left timeline vertical bar line */}
                  <div className="absolute left-[17px] top-6 bottom-6 w-0.5 bg-[#1E1E1E] z-0 no-print" />

                  {Object.keys(groupedData).map(monthKey => (
                    <div key={monthKey} id={monthKey} className="space-y-4 relative scroll-mt-28">
                      {/* Section heading grouped by month */}
                      <div className="sticky top-0 bg-[#090909]/90 backdrop-blur-sm z-10 py-1.5 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#16C47F]/8 border border-[#16C47F]/20 flex items-center justify-center text-[#16C47F] z-10">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <h2 className="text-xs font-bold uppercase tracking-wider text-[#FAFAFA]">
                          {monthKey}
                        </h2>
                      </div>

                      {/* Entries within month */}
                      <div className="pl-9 space-y-4">
                        {groupedData[monthKey].map(entry => {
                          const isExpanded = expandedId === entry.id;
                          const { weekday, dayMonth } = formatCardDate(entry.date);
                          const moodLabel = MOOD_LABELS[entry.mood] || 'Neutral';

                          return (
                            <motion.div
                              key={entry.id}
                              layout="position"
                              transition={{ duration: 0.25 }}
                              className="relative"
                            >
                              {/* Apple Journal Premium collapsed/expanded card surface */}
                              <div 
                                className={`w-full rounded-2xl border transition-all duration-300 ${
                                  isExpanded
                                    ? 'bg-[#111] border-[#16C47F]/30 shadow-[0_0_25px_rgba(22,196,127,0.03)]'
                                    : 'bg-[#111111]/70 border-[#1E1E1E] hover:bg-[#111111] hover:border-[#1E1E1E]/80 shadow-sm'
                                }`}
                              >
                                {/* Collapsed / Title Header details */}
                                <div 
                                  onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                                  className="p-5 flex items-start justify-between gap-4 cursor-pointer select-none"
                                >
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] font-bold text-[#525252] uppercase tracking-wider">
                                        {weekday} • {dayMonth}
                                      </span>
                                      <span className="text-xs flex items-center gap-1 font-semibold text-[#FAFAFA]">
                                        <span>{MOOD_EMOJIS[entry.mood]}</span>
                                        <span className="text-[11px] text-[#A1A1AA]">{moodLabel}</span>
                                      </span>
                                    </div>
                                    
                                    {/* Preview note text snippet truncated */}
                                    <p className={`text-xs text-[#FAFAFA]/90 leading-relaxed ${isExpanded ? '' : 'line-clamp-2'}`}>
                                      {entry.note}
                                    </p>

                                    {/* Tags chip list */}
                                    {entry.tags.length > 0 && (
                                      <div className="flex flex-wrap gap-1.5 pt-1">
                                        {entry.tags.map(t => (
                                          <span 
                                            key={t}
                                            className="text-[9px] px-2 py-0.5 rounded-md bg-[#1A1A1A] border border-[#1E1E1E] text-[#A1A1AA] font-medium"
                                          >
                                            #{t}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>

                                  <button className="text-[#525252] hover:text-[#FAFAFA] transition-colors p-1.5 cursor-pointer">
                                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                  </button>
                                </div>

                                {/* Expanded Frame details */}
                                <AnimatePresence initial={false}>
                                  {isExpanded && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: 'auto', opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      transition={{ duration: 0.3, ease }}
                                      className="overflow-hidden border-t border-[#1E1E1E]/50"
                                    >
                                      <div className="p-5 pt-0 space-y-5 mt-5">
                                        
                                        {/* AI analysis container details */}
                                        {entry.ai_reflection ? (
                                          <div className="space-y-4">
                                            {/* Reflection banner title */}
                                            <div className="flex items-center justify-between border-b border-[#1E1E1E]/40 pb-2">
                                              <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider text-[#5EEAD4]">
                                                <Sparkles className="w-3.5 h-3.5" />
                                                <span>AI reflection insights</span>
                                              </div>
                                              
                                              {entry.ai_analysis?.emotion && (
                                                <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#16C47F]/10 border border-[#16C47F]/20 text-[#16C47F]">
                                                  {entry.ai_analysis.emotion}
                                                </span>
                                              )}
                                            </div>

                                            {/* AI advice text */}
                                            <blockquote className="border-l-2 border-[#16C47F] pl-3.5 italic text-xs leading-relaxed text-[#FAFAFA] bg-[#1A1A1A]/30 p-3 rounded-r-xl border border-y-[#1E1E1E]/30 border-r-[#1E1E1E]/30">
                                              "{entry.ai_reflection}"
                                            </blockquote>

                                            {/* Stress and energy level progress bars */}
                                            {entry.ai_analysis && (
                                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                                                {/* Stress Level */}
                                                <div className="space-y-1">
                                                  <div className="flex justify-between text-[10px] font-semibold text-[#A1A1AA]">
                                                    <span>Stress Level</span>
                                                    <span className="text-[#FAFAFA]">{entry.ai_analysis.stress_level}/10</span>
                                                  </div>
                                                  <div className="w-full h-1.5 bg-[#090909] border border-[#1E1E1E] rounded-full overflow-hidden">
                                                    <div 
                                                      className="h-full rounded-full bg-rose-500" 
                                                      style={{ width: `${(entry.ai_analysis.stress_level / 10) * 100}%` }}
                                                    />
                                                  </div>
                                                </div>

                                                {/* Energy Level */}
                                                <div className="space-y-1">
                                                  <div className="flex justify-between text-[10px] font-semibold text-[#A1A1AA]">
                                                    <span>Energy Level</span>
                                                    <span className="text-[#FAFAFA]">{entry.ai_analysis.energy_level}/10</span>
                                                  </div>
                                                  <div className="w-full h-1.5 bg-[#090909] border border-[#1E1E1E] rounded-full overflow-hidden">
                                                    <div 
                                                      className="h-full rounded-full bg-teal-500" 
                                                      style={{ width: `${(entry.ai_analysis.energy_level / 10) * 100}%` }}
                                                    />
                                                  </div>
                                                </div>
                                              </div>
                                            )}

                                            {/* Positive, Concerns and Advice suggestions layout */}
                                            {entry.ai_analysis && entry.ai_analysis.recommendations?.length > 0 && (
                                              <div className="bg-[#111] border border-[#1E1E1E] rounded-xl p-3.5 space-y-2.5">
                                                <span className="text-[9px] uppercase font-bold tracking-wider text-[#A1A1AA] block">Wellbeing Actions</span>
                                                <ul className="list-disc pl-4 space-y-1.5 text-xs text-[#FAFAFA]/90">
                                                  {entry.ai_analysis.recommendations.map((rec, rIdx) => (
                                                    <li key={rIdx}>{rec}</li>
                                                  ))}
                                                </ul>
                                              </div>
                                            )}
                                          </div>
                                        ) : (
                                          <div className="flex items-center gap-2 text-[10px] text-amber-500 font-semibold bg-amber-500/5 border border-amber-500/10 rounded-xl p-3.5">
                                            <AlertTriangle className="w-4 h-4 shrink-0" />
                                            <span>AI reflection analysis is still generating in the background. Check back shortly.</span>
                                          </div>
                                        )}

                                        {/* Action Bar Triggers (Edit / Delete) */}
                                        <div className="flex items-center justify-end gap-2 pt-3.5 border-t border-[#1E1E1E]/50">
                                          <button
                                            onClick={() => openEditModal(entry)}
                                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#1E1E1E] bg-[#111] hover:bg-[#1A1A1A] text-[11px] font-semibold text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
                                          >
                                            <Edit2 className="w-3 h-3" />
                                            Edit Log
                                          </button>
                                          
                                          <button
                                            onClick={() => handleDeleteEntry(entry.id)}
                                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-500/20 bg-[#111] hover:bg-rose-950/10 text-[11px] font-semibold text-rose-400 hover:text-rose-300 transition-all cursor-pointer"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                            Delete Log
                                          </button>
                                        </div>

                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {/* Load More Button pagination */}
                  {hasMore && (
                    <div className="pl-9 pt-4 flex justify-center no-print">
                      <button
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                        className="flex items-center gap-2 px-5 py-2.5 border border-[#1E1E1E] bg-[#111111] hover:bg-[#1A1A1A] rounded-xl text-xs font-semibold text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer disabled:opacity-50"
                      >
                        {loadingMore ? (
                          <>
                            <LoadingSpinner className="w-3.5 h-3.5 animate-spin" />
                            Loading older entries...
                          </>
                        ) : (
                          <>
                            Load More reflections
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  )}

                </div>
              )}

            </div>
          </div>
        </section>
      </div>

      {/* Edit Entry Modal Popup Form Overlay */}
      <AnimatePresence>
        {editingEntry && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm select-text">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#111] border border-[#1E1E1E] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              {/* Modal header */}
              <div className="px-6 py-4 border-b border-[#1E1E1E] flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#FAFAFA]">Edit Daily Reflection</h3>
                  <p className="text-[10px] text-[#A1A1AA] mt-0.5">
                    Log date: {new Date(editingEntry.date).toLocaleDateString('en-US', { dateStyle: 'medium' })}
                  </p>
                </div>
                <button
                  onClick={() => setEditingEntry(null)}
                  className="text-xs text-[#525252] hover:text-[#FAFAFA] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              {/* Modal scroll body */}
              <div className="p-6 overflow-y-auto space-y-5 flex-1 text-left">
                {editError && (
                  <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-400 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{editError}</span>
                  </div>
                )}

                {/* Mood Selector Row */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A1A1AA]">
                    How are you feeling?
                  </label>
                  <div className="flex justify-between gap-1 pt-1">
                    {[1, 2, 3, 4, 5].map((level) => {
                      const isSelected = editMood === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setEditMood(level)}
                          className={`flex-1 py-2 text-center rounded-xl border text-base transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-[#16C47F]/10 border-[#16C47F] shadow-[0_0_12px_rgba(22,196,127,0.1)]' 
                              : 'bg-[#1A1A1A] border-[#1E1E1E] hover:border-[#333]'
                          }`}
                        >
                          {MOOD_EMOJIS[level]}
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-center text-[11px] font-medium text-[#16C47F]">
                    {MOOD_LABELS[editMood]}
                  </div>
                </div>

                {/* Note Textbox */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A1A1AA]">
                    Reflection Note
                  </label>
                  <textarea
                    rows={4}
                    maxLength={1000}
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="Reflect on your day..."
                    className="w-full text-xs bg-[#1A1A1A] border border-[#1E1E1E] rounded-xl p-3.5 text-[#FAFAFA] placeholder-[#525252] focus:outline-none focus:ring-1 focus:ring-[#16C47F] focus:border-[#16C47F] transition-all resize-none"
                  />
                  <div className="flex justify-end text-[10px] text-[#525252]">
                    {editNote.length} / 1000 characters
                  </div>
                </div>

                {/* Tags Selector Grid */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A1A1AA] block">
                    Select Tags
                  </label>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {WELLBEING_TAGS.map(tag => {
                      const isChecked = editTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleEditTag(tag)}
                          className={`px-3 py-2 rounded-lg border text-left text-xs font-semibold transition-all cursor-pointer ${
                            isChecked
                              ? 'bg-[#16C47F]/8 border-[#16C47F]/20 text-[#16C47F]'
                              : 'bg-[#1A1A1A] border-[#1E1E1E] text-[#A1A1AA] hover:text-[#FAFAFA]'
                          }`}
                        >
                          #{tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Modal footer actions */}
              <div className="px-6 py-4 border-t border-[#1E1E1E] bg-[#1A1A1A]/40 flex items-center justify-end gap-3">
                <button
                  onClick={() => setEditingEntry(null)}
                  disabled={isSavingEdit}
                  className="px-4 py-2 border border-[#1E1E1E] hover:bg-[#1A1A1A] text-xs font-semibold text-[#A1A1AA] hover:text-[#FAFAFA] rounded-lg transition-all cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  disabled={isSavingEdit || !editNote.trim()}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#16C47F] hover:bg-[#12B070] text-[#000000] text-xs font-bold rounded-lg transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSavingEdit ? (
                    <>
                      <LoadingSpinner className="w-3.5 h-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-3.5 h-3.5" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </PageContainer>
  );
}

export default function HistoryPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#090909] text-[#FAFAFA] flex items-center justify-center">
        <LoadingSpinner className="w-6 h-6 animate-spin text-[#16C47F]" />
      </div>
    }>
      <HistoryContent />
    </Suspense>
  );
}
