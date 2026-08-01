import React, { useState } from 'react';
import { Heart, Loader2, Sparkles, CheckCircle2, RotateCcw, Award, AlertCircle, CalendarRange } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { containsCrisisLanguage } from '../utils/crisisDetection';
import { getTopInsight, predictTodayMood, calculateStreak, detectEmotion } from '../data/patternEngine';

export default function CheckIn({ entries, setEntries, apiKey, triggerCrisisTakeover }) {
  const [mood, setMood] = useState(3);
  const [selectedTags, setSelectedTags] = useState([]);
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reflection, setReflection] = useState('');
  const [structuredReflection, setStructuredReflection] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const availableTags = ['work', 'sleep', 'social', 'family', 'exams', 'health', 'other'];

  const moodDetails = {
    1: { emoji: '😞', label: 'Struggling', color: 'text-red-500 bg-red-50 dark:bg-red-500/10 dark:text-red-400' },
    2: { emoji: '🙁', label: 'Low', color: 'text-orange-500 bg-orange-50 dark:bg-orange-500/10 dark:text-orange-400' },
    3: { emoji: '😐', label: 'Okay', color: 'text-amber-500 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400' },
    4: { emoji: '🙂', label: 'Good', color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400' },
    5: { emoji: '😄', label: 'Excellent', color: 'text-teal-500 bg-teal-50 dark:bg-teal-500/10 dark:text-teal-400' }
  };

  const handleTagToggle = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const getTodayDateString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setReflection('');
    setStructuredReflection(null);

    // 1. Crisis scan
    if (containsCrisisLanguage(note)) {
      triggerCrisisTakeover();
      setNote('');
      return;
    }

    setIsSubmitting(true);

    const clientEmotion = detectEmotion(note.trim(), selectedTags);

    const newEntry = {
      id: String(Date.now()),
      date: getTodayDateString(),
      mood: Number(mood),
      tags: selectedTags,
      note: note.trim(),
      emotion: clientEmotion.emotion,
      confidence: clientEmotion.confidence
    };

    const updatedEntries = [...entries, newEntry];
    setEntries(updatedEntries);

    // Confetti on milestone streaks
    const newStreak = calculateStreak(updatedEntries);
    const milestones = [3, 7, 14, 23, 24, 30];
    if (milestones.includes(newStreak)) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.65 }
      });
    }

    // AI Reflection Call (FastAPI Backend Server or local mock fallback)
    if (!token) {
      // Local offline mock fallback
      setTimeout(() => {
        setStructuredReflection({
          summary: "Your check-in has been logged locally. Start the MindTrace FastAPI server on port 8000 to enable real-time Groq Llama 3 reflections!",
          emotion: clientEmotion.emotion,
          wins: selectedTags.slice(0, 2),
          challenges: ["Connection to backend server offline"],
          encouragement: "Keep tracking your daily emotional patterns.",
          suggestion: "Launch the local Docker environment to unlock advanced analytics."
        });
        setReflection("Logged locally. Start the backend on port 8000 to unlock AI insights.");
        setIsSubmitting(false);
        setShowSuccess(true);
      }, 800);
      return;
    }

    try {
      // 1. Submit today's entry to the database via FastAPI
      const checkinDate = getTodayDateString();
      const response = await fetch('http://localhost:8000/api/v1/journals/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          date: checkinDate,
          mood: Number(mood),
          tags: selectedTags,
          note: note.trim()
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const savedEntry = await response.json();
      const entryId = savedEntry.id;

      // 2. Poll for background AI analysis completion
      let attempts = 0;
      const maxAttempts = 6;
      
      const pollReflection = async () => {
        if (attempts >= maxAttempts) {
          setReflection("Your check-in is saved. Groq reflection took longer than expected; you can view it on your timeline shortly.");
          setShowSuccess(true);
          setIsSubmitting(false);
          return;
        }

        try {
          const detailRes = await fetch(`http://localhost:8000/api/v1/journals/${entryId}`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          if (detailRes.ok) {
            const entryDetails = await detailRes.json();
            if (entryDetails.ai_reflection && entryDetails.ai_reflection !== "Reflection pending...") {
              setReflection(entryDetails.ai_reflection);
              if (entryDetails.ai_analysis) {
                setStructuredReflection({
                  summary: entryDetails.ai_reflection,
                  emotion: entryDetails.ai_analysis.emotion || "Neutral",
                  wins: entryDetails.ai_analysis.positives || [],
                  challenges: entryDetails.ai_analysis.concerns || [],
                  encouragement: "Your thoughts are heard and validated.",
                  suggestion: entryDetails.ai_analysis.recommendations?.[0] || "Take a few minutes for deep breathing today."
                });
              }
              setShowSuccess(true);
              setIsSubmitting(false);
              return;
            }
          }
        } catch (e) {
          console.warn("Polling error: ", e);
        }

        attempts++;
        setTimeout(pollReflection, 1000);
      };

      // Trigger polling
      pollReflection();

    } catch (err) {
      console.warn("Failed to connect to backend server, using offline mock fallback: ", err);
      setStructuredReflection({
        summary: "MindTrace saved your check-in in the local browser state. Start the backend server to activate AI reflection.",
        emotion: clientEmotion.emotion,
        wins: selectedTags.slice(0, 2),
        challenges: [err.message || "FastAPI connection failed"],
        encouragement: "Your self-reflection is valuable.",
        suggestion: "Verify that `uvicorn app.main:app --reload` is running on port 8000."
      });
      setReflection("Saved locally. Connection to backend failed.");
      setShowSuccess(true);
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setSelectedTags([]);
    setNote('');
    setMood(3);
    setReflection('');
    setStructuredReflection(null);
    setShowSuccess(false);
  };

  const predictionHint = predictTodayMood(entries);

  return (
    <div className="max-w-xl mx-auto bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl p-6 shadow-soft relative overflow-hidden min-h-[460px] flex flex-col justify-between">
      
      <AnimatePresence mode="wait">
        {!showSuccess ? (
          /* Active Form View */
          <motion.div
            key="checkin-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.22 }}
            className="space-y-6 flex-1 flex flex-col justify-between"
          >
            <div>
              {/* Mood Prediction Hint Banner */}
              {predictionHint && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 p-4 bg-emerald-50/70 dark:bg-[#222A2C] border border-emerald-100/50 dark:border-[#2C383C]/50 rounded-xl flex gap-3 items-start text-xs text-emerald-800 dark:text-[#BAC7C5]"
                >
                  <Sparkles className="w-5 h-5 text-emerald-600 dark:text-[#7C9885] flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-[#2f3e46] dark:text-white mb-0.5">Pattern Awareness</span>
                    <span className="leading-relaxed">{predictionHint}</span>
                  </div>
                </motion.div>
              )}

              <div className="flex items-center gap-3 mb-6">
                <div className="bg-[#FAF9F5] dark:bg-[#222A2C] p-2 rounded-xl text-[#7C9885] shadow-sm">
                  <Heart className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#2f3e46] dark:text-white">How are you feeling?</h2>
                  <p className="text-xs text-[#6a807c] dark:text-[#8AA3A0]">Log your mood and thoughts in your secure in-memory journal.</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Mood Selection Container */}
                <div className="space-y-3.5">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-[#2f3e46] dark:text-white">Current Mood</span>
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={mood}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 400, damping: 20 }}
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold ${moodDetails[mood].color}`}
                      >
                        {moodDetails[mood].emoji} {moodDetails[mood].label}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  
                  {/* Range input */}
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={mood}
                    onChange={(e) => setMood(Number(e.target.value))}
                    className="w-full h-2 bg-[#e8efe9] dark:bg-[#222A2C] rounded-lg appearance-none cursor-pointer accent-[#7C9885] focus:outline-none"
                  />
                  
                  {/* Interactive Emoji Grid */}
                  <div className="flex justify-between px-1 pt-1">
                    {[1, 2, 3, 4, 5].map((val) => {
                      const isActive = mood === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setMood(val)}
                          className="flex flex-col items-center focus:outline-none group cursor-pointer"
                        >
                          <motion.span
                            animate={{
                              scale: isActive ? 1.35 : 1.0,
                              y: isActive ? -2 : 0
                            }}
                            transition={{ type: "spring", stiffness: 450, damping: 22 }}
                            className="text-lg filter transition-all group-hover:brightness-95"
                          >
                            {moodDetails[val].emoji}
                          </motion.span>
                          <span className={`text-[9px] mt-1 font-semibold transition-colors duration-200 ${
                            isActive ? 'text-[#7C9885]' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-500'
                          }`}>
                            {moodDetails[val].label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tag Selection */}
                <div className="space-y-3">
                  <span className="text-sm font-semibold text-[#2f3e46] dark:text-white block">What tags connect to today?</span>
                  <div className="flex flex-wrap gap-2">
                    {availableTags.map((tag) => {
                      const isSelected = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleTagToggle(tag)}
                          className={`relative overflow-hidden px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? 'bg-[#7C9885] text-white shadow-sm border border-transparent'
                              : 'bg-white dark:bg-[#222A2D] text-[#6a807c] dark:text-[#8AA3A0] border border-[#e8efe9] dark:border-[#2C383C] hover:bg-[#FAF9F5] dark:hover:bg-[#1A2022]'
                          }`}
                        >
                          <span className="relative z-10 flex items-center justify-center gap-1">
                            <AnimatePresence initial={false}>
                              {isSelected && (
                                <motion.span
                                  initial={{ scale: 0, width: 0 }}
                                  animate={{ scale: 1, width: 'auto' }}
                                  exit={{ scale: 0, width: 0 }}
                                  className="inline-flex text-[9px] mr-0.5"
                                >
                                  ✓
                                </motion.span>
                              )}
                            </AnimatePresence>
                            {tag}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Journal Textarea */}
                <div className="space-y-2">
                  <label htmlFor="journal-note" className="text-sm font-semibold text-[#2f3e46] dark:text-white block">
                    Journal Note
                  </label>
                  <textarea
                    id="journal-note"
                    rows="3"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Write down a few thoughts about your day, how you slept, what's on your mind..."
                    className="w-full rounded-xl border border-[#e8efe9] dark:border-[#2C383C] p-4 text-sm text-[#2f3e46] dark:text-white bg-white dark:bg-[#121618] placeholder-[#8aa3a0] focus:border-[#7C9885] focus:ring-1 focus:ring-[#7C9885] focus:outline-none transition-colors"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-[#7C9885] text-white font-medium rounded-xl hover:bg-[#688271] disabled:bg-[#a6b8ad] disabled:cursor-not-allowed transition-all shadow-sm flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#7C9885] focus:ring-offset-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving Check-in...
                    </>
                  ) : (
                    'Complete Check-in'
                  )}
                </button>
              </form>
            </div>

            {errorMessage && (
              <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-850 dark:text-amber-300 rounded-lg text-xs border border-amber-200 dark:border-amber-900/30">
                {errorMessage}
              </div>
            )}
          </motion.div>
        ) : (
          /* Reward Success State View (Dynamic structured daily reflection) */
          <motion.div
            key="checkin-success"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            className="flex flex-col items-center justify-center py-4 space-y-5 flex-grow"
          >
            {/* Pulsing check icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1] }}
              transition={{ delay: 0.1, duration: 0.45 }}
              className="bg-[#E8EFEA] dark:bg-[#222A2C] p-3 rounded-full text-[#7C9885] shadow-sm"
            >
              <CheckCircle2 className="w-8 h-8" />
            </motion.div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-[#2f3e46] dark:text-white">Check-in Logged!</h3>
              <p className="text-[11px] text-[#6a807c] dark:text-[#8AA3A0] max-w-sm">
                Your reflections have been calculated and saved to the wellbeing timeline.
              </p>
            </div>

            {/* Reflection Container */}
            {structuredReflection ? (
              /* Premium Structured Reflection View */
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.3 }}
                className="w-full bg-[#FAF9F5] dark:bg-[#222A2C] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl p-5 shadow-sm text-left space-y-4 max-h-[300px] overflow-y-auto"
              >
                <div className="flex justify-between items-center border-b dark:border-slate-800 pb-2.5">
                  <div className="flex gap-1.5 items-center text-[#7C9885]">
                    <Sparkles className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#6a807c] dark:text-[#8AA3A0]">AI Daily Report</span>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 bg-[#E8EFEA] dark:bg-[#1A2022] border rounded-full text-[#7C9885]">
                    Emotion: {structuredReflection.emotion}
                  </span>
                </div>

                {/* Summary */}
                <p className="text-xs text-[#2f3e46] dark:text-[#FAF9F5] italic leading-relaxed">
                  "{structuredReflection.summary}"
                </p>

                {/* Wins & Challenges */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1.5">
                  {structuredReflection.wins && structuredReflection.wins.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase tracking-wider font-bold text-emerald-600 dark:text-[#7C9885] flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" /> Highlights
                      </span>
                      <ul className="space-y-1">
                        {structuredReflection.wins.map((w, idx) => (
                          <li key={idx} className="text-[10px] text-[#6a807c] dark:text-[#BAC7C5] leading-normal flex items-start gap-1">
                            • {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {structuredReflection.challenges && structuredReflection.challenges.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase tracking-wider font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> Challenges
                      </span>
                      <ul className="space-y-1">
                        {structuredReflection.challenges.map((c, idx) => (
                          <li key={idx} className="text-[10px] text-[#6a807c] dark:text-[#BAC7C5] leading-normal flex items-start gap-1">
                            • {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Encouragement / Suggestion */}
                <div className="border-t dark:border-slate-800 pt-3 flex flex-col gap-2">
                  <p className="text-[10px] text-[#6a807c] dark:text-[#8AA3A0] leading-normal">
                    {structuredReflection.encouragement}
                  </p>
                  {structuredReflection.suggestion && (
                    <div className="flex gap-1.5 items-start bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] p-2.5 rounded-xl text-[10px]">
                      <CalendarRange className="w-3.5 h-3.5 text-[#7C9885] flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-[#2f3e46] dark:text-white block">Tomorrow's Suggestion:</span>
                        <span className="text-[#6a807c] dark:text-[#8AA3A0]">{structuredReflection.suggestion}</span>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              /* Fallback Simple Reflection View */
              reflection && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.3 }}
                  className="w-full bg-[#FAF9F5] dark:bg-[#222A2C] border border-[#e8efe9] dark:border-[#2C383C] rounded-xl p-5 shadow-sm text-left"
                >
                  <div className="flex gap-2 items-start text-[#7C9885] mb-2">
                    <Sparkles className="w-4 h-4 mt-0.5 animate-pulse-slow" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#6a807c] dark:text-[#8AA3A0]">Companion Reflection</span>
                  </div>
                  <p className="text-xs text-[#2f3e46] dark:text-[#FAF9F5] italic leading-relaxed">
                    "{reflection}"
                  </p>
                </motion.div>
              )
            )}

            {/* Reset Button */}
            <motion.button
              onClick={handleResetForm}
              whileTap={{ scale: 0.96 }}
              className="px-5 py-2.5 bg-[#2f3e46] dark:bg-white text-[#FAF9F5] dark:text-[#2f3e46] font-semibold rounded-xl text-xs hover:bg-[#202c32] dark:hover:bg-slate-50 shadow-sm flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Log another moment
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
