'use client';

import React, { useState, useEffect, useRef } from 'react';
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
  Loader2,
  Trash2,
  Edit3,
  Calendar,
  Smile,
  AlertTriangle,
  Compass,
  Plus,
  ArrowLeft,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { 
  createJournalEntry, 
  fetchTodayJournal, 
  fetchJournalById, 
  updateJournalEntry, 
  deleteJournalEntry, 
  JournalEntry 
} from '@/lib/journals';
import { WELLBEING_TAGS } from '@/lib/constants';
import { Logo } from '@/components/ui/logo';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LoadingSpinner, Skeleton, ErrorState, EmptyState } from '@/components/ui/states';
import { PageContainer } from '@/components/ui/layouts';
import { JournalWizard } from '@/components/journal-wizard';

// Supportive captions for mood selection
const MOOD_CAPTIONS: Record<number, string> = {
  5: '😄 "Looks like today has been a bright day."',
  4: '🙂 "You seem to be doing okay."',
  3: '😐 "A balanced day."',
  2: '🙁 "Hopefully tomorrow feels lighter."',
  1: '😞 "Thank you for checking in today."',
};

const MOOD_EMOJIS: Record<number, string> = {
  5: '😄',
  4: '🙂',
  3: '😐',
  2: '🙁',
  1: '😞',
};

export default function JournalPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();

  // App States
  const [todayEntry, setTodayEntry] = useState<JournalEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Form States
  const [selectedMood, setSelectedMood] = useState<number>(3);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [note, setNote] = useState('');

  // AI Reflection states
  const [polling, setPolling] = useState(false);
  const [pollTimeoutReached, setPollTimeoutReached] = useState(false);
  const pollCountRef = useRef(0);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Exit dialog tracker
  const isDirty = note.trim().length > 0 && !todayEntry && !submitting;

  // 1. Initial Load: Auth Protection & Check-in Fetching
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated) {
      loadTodayEntry();
    }
  }, [isAuthenticated, authLoading, router]);

  // 2. Draft Autosave/Restore from localStorage
  useEffect(() => {
    if (loading || todayEntry || isEditing) return;

    // Save draft
    const draft = { mood: selectedMood, tags: selectedTags, note };
    localStorage.setItem('mindtrace_journal_draft', JSON.stringify(draft));
  }, [selectedMood, selectedTags, note, loading, todayEntry, isEditing]);

  // Restore draft helper
  const restoreDraft = () => {
    const savedDraft = localStorage.getItem('mindtrace_journal_draft');
    if (savedDraft) {
      try {
        const { mood, tags, note: savedNote } = JSON.parse(savedDraft);
        if (mood) setSelectedMood(mood);
        if (tags) setSelectedTags(tags);
        if (savedNote) setNote(savedNote);
      } catch (err) {
        console.warn('Could not restore draft:', err);
      }
    }
  };

  // 3. Warning Confirmation on Exit
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes in your daily check-in draft. Are you sure you want to leave?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  // 4. Polling Manager
  const startPollingReflection = (entryId: string) => {
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    
    pollCountRef.current = 0;
    setPolling(true);
    setPollTimeoutReached(false);

    pollIntervalRef.current = setInterval(async () => {
      pollCountRef.current += 1;
      
      // Stop after 30 seconds (15 attempts)
      if (pollCountRef.current > 15) {
        stopPolling();
        setPollTimeoutReached(true);
        return;
      }

      try {
        const entry = await fetchJournalById(entryId);
        // Reflection is complete once ai_reflection is present and not "Reflection pending..."
        if (entry.ai_reflection && entry.ai_reflection !== 'Reflection pending...') {
          setTodayEntry(entry);
          stopPolling();
        }
      } catch (err) {
        console.warn('Polling error:', err);
      }
    }, 2000);
  };

  const stopPolling = () => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    setPolling(false);
  };

  // Clean polling on unmount
  useEffect(() => {
    return () => stopPolling();
  }, []);

  const loadTodayEntry = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const entry = await fetchTodayJournal();
      if (entry) {
        setTodayEntry(entry);
        // If entry exists but AI analysis is still pending, start polling
        if (!entry.ai_reflection || entry.ai_reflection === 'Reflection pending...') {
          startPollingReflection(entry.id);
        }
      } else {
        restoreDraft();
      }
    } catch (err: any) {
      console.warn('Error loading today\'s entry:', err);
      setErrorMsg(err.detail || err.message || 'Could not fetch check-in details.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    stopPolling();
    logout();
    router.push('/login');
  };

  // Tag selection helper
  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => 
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // 5. Submit Check-in (Wizard Complete)
  const handleWizardComplete = async (completedData: { 
    note: string; 
    mood: number; 
    tags: string[]; 
    ai_reflection: string; 
    ai_analysis: any 
  }) => {
    setSubmitting(true);
    setErrorMsg('');

    const payload = {
      date: new Date().toISOString().split('T')[0],
      mood: completedData.mood,
      tags: completedData.tags,
      note: completedData.note,
    };

    try {
      const savedEntry = await createJournalEntry(payload);
      
      // Clear local storage draft upon success
      localStorage.removeItem('mindtrace_journal_draft');
      
      // Update state immediately with pre-calculated AI data to prevent polling layout shifts!
      setTodayEntry({
        ...savedEntry,
        ai_reflection: completedData.ai_reflection,
        ai_analysis: completedData.ai_analysis
      });
      setIsEditing(false);
    } catch (err: any) {
      console.error('Wizard complete submit error:', err);
      setErrorMsg(err.detail || err.message || 'Failed to save conversational reflection check-in.');
    } finally {
      setSubmitting(false);
    }
  };

  // 5b. Update Check-in (Edit Submit)
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim() || !todayEntry) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const token = localStorage.getItem('mindtrace_token');
      const headers: HeadersInit = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(`${API_BASE_URL}/api/v1/journals/analyze-text`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ note: note.trim() })
      });

      if (!response.ok) {
        throw new Error('Failed to analyze updated text check-in.');
      }
      const parsedResult = await response.json();

      const updatedEntry = await updateJournalEntry(todayEntry.id, {
        note: note.trim(),
        mood: parsedResult.mood,
        tags: parsedResult.tags,
      });

      localStorage.removeItem('mindtrace_journal_draft');
      
      setTodayEntry({
        ...updatedEntry,
        ai_reflection: parsedResult.reflection,
        ai_analysis: parsedResult.analysis
      });
      setIsEditing(false);
    } catch (err: any) {
      console.error('Edit submit error:', err);
      setErrorMsg(err.detail || err.message || 'Failed to save updated check-in.');
    } finally {
      setSubmitting(false);
    }
  };

  // 6. Delete Check-in
  const handleDelete = async () => {
    if (!todayEntry) return;
    if (!confirm('Are you sure you want to delete today\'s reflection? This action cannot be undone.')) {
      return;
    }

    setLoading(true);
    stopPolling();
    try {
      await deleteJournalEntry(todayEntry.id);
      setTodayEntry(null);
      setIsEditing(false);
      setNote('');
      setSelectedMood(3);
      setSelectedTags([]);
      localStorage.removeItem('mindtrace_journal_draft');
    } catch (err: any) {
      console.error('Delete error:', err);
      alert(err.message || 'Failed to delete reflection.');
    } finally {
      setLoading(false);
    }
  };

  // Enable edit mode
  const handleEditInit = () => {
    if (!todayEntry) return;
    setSelectedMood(todayEntry.mood);
    setSelectedTags(todayEntry.tags);
    setNote(todayEntry.note);
    setIsEditing(true);
  };

  // Character counter limits styling
  const charCount = note.length;
  const maxChars = 1000;
  const pct = (charCount / maxChars) * 100;
  
  let counterColor = 'text-[#525252]';
  if (pct >= 95) {
    counterColor = 'text-rose-500 font-bold';
  } else if (pct >= 80) {
    counterColor = 'text-amber-500';
  }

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
            { label: 'Overview', icon: <Activity className="w-4 h-4" />, active: false, href: '/dashboard' },
            { label: 'Reflections', icon: <BookOpen className="w-4 h-4" />, active: true, href: '/journal' },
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
        </aside>

        {/* Journal Work Content */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {loading ? (
            <div className="space-y-6 max-w-2xl mx-auto">
              <Skeleton className="h-10 w-48" />
              <Skeleton className="h-64" />
            </div>
          ) : errorMsg && !todayEntry ? (
            <div className="py-10">
              <ErrorState 
                title="Connection Error"
                description={errorMsg}
                onRetry={loadTodayEntry}
              />
            </div>
          ) : todayEntry && !isEditing ? (
            /* ================= TODAY'S LOG VIEW ================= */
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease }}
              className="max-w-2xl mx-auto space-y-6"
            >
              {/* Header card with date and CRUD actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E1E1E] pb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#16C47F]">
                    <Calendar className="w-4 h-4" />
                    <span>Today's Check-in</span>
                  </div>
                  <h1 className="text-xl font-bold text-[#FAFAFA]">
                    {todayEntry.date}
                  </h1>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleEditInit}
                    disabled={polling}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E1E1E] bg-[#111111] hover:bg-[#1A1A1A] text-xs font-semibold text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/20 bg-[#111111] hover:bg-rose-950/10 text-xs font-semibold text-rose-400 hover:text-rose-300 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Reflection
                  </button>
                </div>
              </div>

              {/* Journal log reflection display */}
              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525252]">Your entry</span>
                  <span className="text-2xl" title={MOOD_CAPTIONS[todayEntry.mood]}>
                    {MOOD_EMOJIS[todayEntry.mood]}
                  </span>
                </div>
                
                <p className="text-sm leading-relaxed text-[#FAFAFA] whitespace-pre-wrap">
                  {todayEntry.note}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#1E1E1E]">
                  {todayEntry.tags.map((tag) => (
                    <span 
                      key={tag}
                      className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#1A1A1A] text-[#A1A1AA] border border-[#1E1E1E] font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </Card>

              {/* AI Reflection Dashboard */}
              <div className="space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#525252]">AI Reflection Analysis</h3>
                
                {polling ? (
                  /* Animated Breathing Loader during background tasks execution */
                  <Card className="flex flex-col items-center justify-center py-10 text-center space-y-4">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-[#16C47F]/10 border border-[#16C47F]/20 flex items-center justify-center breathe">
                        <Sparkles className="w-6 h-6 text-[#16C47F]" />
                      </div>
                    </div>
                    <div className="space-y-1.5 max-w-sm">
                      <p className="text-xs font-semibold text-[#FAFAFA]">Reflecting on your thoughts...</p>
                      <p className="text-[11px] text-[#A1A1AA] leading-relaxed">
                        Groq Llama 3 is reading and analyzing your check-in note to parse emotional patterns.
                      </p>
                    </div>
                  </Card>
                ) : pollTimeoutReached ? (
                  /* Timeout feedback alert */
                  <Card className="p-5 border-l-2 border-amber-500 flex items-start gap-3 bg-amber-500/5">
                    <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-[#FAFAFA]">Taking a little longer than expected</h4>
                      <p className="text-xs text-[#A1A1AA] leading-relaxed">
                        Your reflection is taking a little longer than expected. It will be available shortly. You can safely continue using MindTrace and return later.
                      </p>
                      <button 
                        onClick={loadTodayEntry} 
                        className="text-[11px] font-bold text-[#16C47F] hover:underline pt-1.5 block cursor-pointer"
                      >
                        Refresh Now
                      </button>
                    </div>
                  </Card>
                ) : todayEntry.ai_reflection && todayEntry.ai_analysis ? (
                  /* Premium Visual Dashboard Layout Card */
                  <motion.div
                    initial={{ opacity: 0, scale: 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.45, ease }}
                    className="grid grid-cols-1 gap-4"
                  >
                    <Card className="bg-gradient-to-br from-[#111] to-[#12241d]/10 border-[#1E1E1E] space-y-5">
                      <div className="flex items-center justify-between border-b border-[#1E1E1E] pb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#16C47F]" />
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#FAFAFA]">Insights</h4>
                        </div>
                        {todayEntry.ai_analysis.emotion && (
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#16C47F]/10 border border-[#16C47F]/20 text-[#16C47F]">
                            {todayEntry.ai_analysis.emotion}
                          </span>
                        )}
                      </div>

                      <p className="text-xs leading-relaxed text-[#FAFAFA] italic bg-[#1A1A1A]/40 p-4 rounded-xl border border-[#1E1E1E]/50">
                        "{todayEntry.ai_reflection}"
                      </p>

                      {/* Stress and Energy Level Progress Bars */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        {/* Stress score */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[11px] font-semibold text-[#A1A1AA]">
                            <span>Stress Level</span>
                            <span className="text-[#FAFAFA]">{todayEntry.ai_analysis.stress_level}/10</span>
                          </div>
                          <div className="w-full h-1.5 bg-[#090909] border border-[#1E1E1E] rounded-full overflow-hidden">
                            <motion.div 
                              className="h-full rounded-full bg-rose-500"
                              initial={{ width: 0 }}
                              animate={{ width: `${(todayEntry.ai_analysis.stress_level / 10) * 100}%` }}
                              transition={{ duration: 0.85, ease }}
                            />
                          </div>
                        </div>

                        {/* Energy score */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[11px] font-semibold text-[#A1A1AA]">
                            <span>Energy Level</span>
                            <span className="text-[#FAFAFA]">{todayEntry.ai_analysis.energy_level}/10</span>
                          </div>
                          <div className="w-full h-1.5 bg-[#090909] border border-[#1E1E1E] rounded-full overflow-hidden">
                            <motion.div 
                              className="h-full rounded-full bg-[#16C47F]"
                              initial={{ width: 0 }}
                              animate={{ width: `${(todayEntry.ai_analysis.energy_level / 10) * 100}%` }}
                              transition={{ duration: 0.85, ease }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Highlights & Recommendations bullet columns */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-[#1E1E1E]/50">
                        {/* Positives highlights */}
                        {todayEntry.ai_analysis.positives && todayEntry.ai_analysis.positives.length > 0 && (
                          <div className="space-y-2">
                            <h5 className="text-[10px] font-bold text-[#5EEAD4] uppercase tracking-wide flex items-center gap-1.5">
                              <Smile className="w-3.5 h-3.5" />
                              Positives Highlighted
                            </h5>
                            <ul className="space-y-1.5 text-[11px] text-[#A1A1AA]">
                              {todayEntry.ai_analysis.positives.map((item, idx) => (
                                <li key={idx} className="flex gap-2 items-start leading-normal">
                                  <span className="text-[#16C47F] shrink-0">•</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Recommendations */}
                        {todayEntry.ai_analysis.recommendations && todayEntry.ai_analysis.recommendations.length > 0 && (
                          <div className="space-y-2">
                            <h5 className="text-[10px] font-bold text-[#16C47F] uppercase tracking-wide flex items-center gap-1.5">
                              <Compass className="w-3.5 h-3.5" />
                              Wellness Actions
                            </h5>
                            <ul className="space-y-1.5 text-[11px] text-[#A1A1AA]">
                              {todayEntry.ai_analysis.recommendations.map((item, idx) => (
                                <li key={idx} className="flex gap-2 items-start leading-normal">
                                  <span className="text-[#16C47F] shrink-0">•</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                ) : (
                  /* Basic Fallback state if AI fails to return dictionary payload */
                  <Card className="p-5">
                    <p className="text-xs text-[#A1A1AA] italic">
                      No structured analysis dictionary metadata saved for this reflection.
                    </p>
                  </Card>
                )}
              </div>
            </motion.div>
          ) : !isEditing ? (
            /* ================= CONVERSATIONAL WIZARD CHECK-IN ================= */
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease }}
              className="max-w-2xl mx-auto space-y-6"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                  <Smile className="w-4 h-4 text-[#16C47F]" />
                  <span>AI Guided Daily Check-in</span>
                </div>
                <h1 className="text-xl font-bold text-[#FAFAFA]">Conversational Check-in</h1>
              </div>

              <JournalWizard 
                onComplete={handleWizardComplete} 
                submitting={submitting} 
              />
            </motion.div>
          ) : (
            /* ================= SIMPLIFIED EDIT FORM VIEW ================= */
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease }}
              className="max-w-2xl mx-auto space-y-6"
            >
              <div className="flex items-center justify-between border-b border-[#1E1E1E] pb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                    <Smile className="w-4 h-4 text-[#16C47F]" />
                    <span>Need to update something?</span>
                  </div>
                  <h1 className="text-xl font-bold text-[#FAFAFA]">Edit Reflection</h1>
                </div>
                
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#1E1E1E] bg-[#111] text-xs font-semibold text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Cancel
                </button>
              </div>

              {errorMsg && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-[#FAFAFA] rounded-xl text-xs flex gap-2.5 items-start leading-normal">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleEditSubmit} className="space-y-6">
                <Card className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-[#525252]">Update note</h3>
                    <span className={`text-[10px] transition-colors ${counterColor}`}>
                      {charCount} / {maxChars} characters
                    </span>
                  </div>

                  <textarea
                    required
                    disabled={submitting}
                    maxLength={maxChars}
                    placeholder="Update your notes about today..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={8}
                    className="w-full text-xs border border-[#1E1E1E] rounded-lg px-4 py-3 bg-[#1A1A1A] text-[#FAFAFA] placeholder-[#525252] focus:outline-none focus:ring-1 focus:ring-[#16C47F] focus:border-[#16C47F] transition-all disabled:opacity-50 resize-none leading-relaxed"
                  />

                  <Button
                    type="submit"
                    disabled={submitting || !note.trim()}
                    className="w-full py-3 mt-2 bg-[#16C47F] hover:bg-[#12B070] text-[#000000] font-bold rounded-lg text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#16C47F]"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Saving Changes...
                      </>
                    ) : (
                      'Save Changes'
                    )}
                  </Button>
                </Card>
              </form>
            </motion.div>
          )}
        </main>
      </div>
    </PageContainer>
  );
}
