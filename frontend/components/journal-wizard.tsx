'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Sparkles, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface JournalWizardProps {
  onComplete: (data: { note: string; mood: number; tags: string[]; ai_reflection: string; ai_analysis: any }) => void;
  submitting: boolean;
}

interface Message {
  role: 'assistant' | 'user';
  content: string;
}

export function JournalWizard({ onComplete, submitting }: JournalWizardProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I'm Trace, your emotional companion. Let's do your daily check-in together. How has your day been so far? Tell me about your feelings, thoughts, or anything that stood out."
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const processStepResponse = async (userText: string) => {
    // Append user response
    setMessages(prev => [...prev, { role: 'user', content: userText }]);

    // Progress conversational check-in turns
    if (step === 1) {
      setStep(2);
      setTimeout(() => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: "Thank you for sharing that with me. It's so valuable to hold space for your feelings. Next, what kind of activities did you focus on today? (For example: work tasks, connecting with family, working out, studying for exams, resting, etc.)"
        }]);
      }, 700);
    } else if (step === 2) {
      setStep(3);
      setTimeout(() => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: "Got it. Connecting our daily schedules with our emotions is very helpful. Lastly, how did you sleep last night, and how are your general health and energy levels feeling right now?"
        }]);
      }, 700);
    } else if (step === 3) {
      // Begin AI analysis step
      setAnalyzing(true);
      setTimeout(async () => {
        // Compile all user replies into a single narrative note
        const userReplies = messages
          .filter(m => m.role === 'user')
          .map(m => m.content)
          .concat([userText]);
        
        const compiledNote = userReplies.join('\n\n');

        try {
          const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
          const token = localStorage.getItem('mindtrace_token');
          const headers: HeadersInit = { 'Content-Type': 'application/json' };
          if (token) headers['Authorization'] = `Bearer ${token}`;

          const response = await fetch(`${API_BASE_URL}/api/v1/journals/analyze-text`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ note: compiledNote })
          });

          if (!response.ok) {
            const errJson = await response.json().catch(() => ({}));
            throw new Error(errJson.detail || 'Failed to analyze text check-in.');
          }

          const parsedResult = await response.json();
          // Forward the completed results to the parent component page
          onComplete({
            note: compiledNote,
            mood: parsedResult.mood,
            tags: parsedResult.tags,
            ai_reflection: parsedResult.reflection,
            ai_analysis: parsedResult.analysis
          });
        } catch (err: any) {
          console.error(err);
          setErrorMsg(err.message || 'Connecting to companion failed. Please try again.');
          setAnalyzing(false);
        }
      }, 800);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || analyzing || submitting) return;

    const userText = inputValue.trim();
    setInputValue('');
    setErrorMsg('');
    await processStepResponse(userText);
  };

  const handleChoiceSelect = async (choice: string) => {
    if (analyzing || submitting) return;
    setErrorMsg('');
    await processStepResponse(choice);
  };

  return (
    <Card className="flex flex-col h-[520px] bg-[#111] border-[#1E1E1E] overflow-hidden select-text">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1E1E1E] px-5 py-4.5 bg-[#141414]">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-[#16C47F]/10 border border-[#16C47F]/20 flex items-center justify-center text-[#16C47F] text-[9px] font-bold">
            TR
          </div>
          <div>
            <h3 className="text-xs font-semibold text-[#FAFAFA]">Conversational Check-in</h3>
            <p className="text-[9px] text-[#A1A1AA]">Trace is guiding you through today's logs</p>
          </div>
        </div>
        <div className="text-[9px] font-semibold text-[#525252] bg-[#1A1A1A] px-2 py-0.5 rounded border border-[#1E1E1E] uppercase tracking-wider">
          Step {Math.min(step, 3)} of 3
        </div>
      </div>

      {/* Chat scroll workspace */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div className="flex gap-2 max-w-[85%] items-start">
                {!isUser && (
                  <div className="w-5 h-5 rounded-full bg-[#16C47F]/10 border border-[#16C47F]/20 flex items-center justify-center text-[#16C47F] text-[8px] font-bold shrink-0 mt-0.5">
                    TR
                  </div>
                )}
                <div
                  className={`rounded-xl p-3 text-[11px] leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-[#16C47F]/10 border border-[#16C47F]/15 text-[#FAFAFA] rounded-tr-none'
                      : 'bg-[#1A1A1A] border border-[#222] text-[#A1A1AA] rounded-tl-none'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            </motion.div>
          );
        })}

        {analyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-[10px] text-[#16C47F] pl-7"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>Trace is analyzing your check-in notes & detecting your mood...</span>
          </motion.div>
        )}

        {errorMsg && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-[#FAFAFA] rounded-lg text-[10px] flex gap-2 items-center leading-normal">
            <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div ref={scrollRef} />
      </div>

      {/* Choice suggestions bar */}
      {!analyzing && !submitting && (
        <div className="px-4 py-3 border-t border-[#1E1E1E]/40 bg-[#141414] flex flex-wrap gap-2 items-center justify-center">
          {step === 1 && [
            "Great! 😄",
            "Busy & tired 😪",
            "Stressed 😰",
            "Just okay 😐",
            "Struggling 😞"
          ].map((choice) => (
            <button
              key={choice}
              type="button"
              onClick={() => handleChoiceSelect(choice)}
              className="px-3.5 py-1.5 rounded-full bg-[#1A1A1A] hover:bg-[#222] border border-[#1E1E1E] text-[10px] font-semibold text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
            >
              {choice}
            </button>
          ))}
          {step === 2 && [
            "Working hard 💼",
            "Family & friends 👥",
            "Resting & self-care 🧘",
            "Exams & study 📚",
            "Exercising & health 🏃"
          ].map((choice) => (
            <button
              key={choice}
              type="button"
              onClick={() => handleChoiceSelect(choice)}
              className="px-3.5 py-1.5 rounded-full bg-[#1A1A1A] hover:bg-[#222] border border-[#1E1E1E] text-[10px] font-semibold text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
            >
              {choice}
            </button>
          ))}
          {step === 3 && [
            "Slept well, high energy ⚡",
            "Tired, low energy 🥱",
            "Struggled to sleep 🌙",
            "Doing pretty good 👍",
            "Feeling exhausted 💀"
          ].map((choice) => (
            <button
              key={choice}
              type="button"
              onClick={() => handleChoiceSelect(choice)}
              className="px-3.5 py-1.5 rounded-full bg-[#1A1A1A] hover:bg-[#222] border border-[#1E1E1E] text-[10px] font-semibold text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
            >
              {choice}
            </button>
          ))}
        </div>
      )}

      {/* Input Form footer */}
      <form onSubmit={handleSend} className="p-4 border-t border-[#1E1E1E] bg-[#141414] flex gap-2 items-center">
        <input
          type="text"
          required
          disabled={analyzing || submitting}
          placeholder={
            analyzing 
              ? "Running Llama analysis..." 
              : submitting 
                ? "Saving..." 
                : "Type custom thoughts or choose option above..."
          }
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="flex-1 bg-[#1A1A1A] border border-[#222] rounded-lg px-3.5 py-2.5 text-xs text-[#FAFAFA] placeholder-[#525252] focus:outline-none focus:ring-1 focus:ring-[#16C47F] focus:border-[#16C47F] disabled:opacity-50"
        />
        <Button
          type="submit"
          disabled={analyzing || submitting || !inputValue.trim()}
          className="p-2.5 rounded-lg bg-[#16C47F] hover:bg-[#12B070] text-[#000000] disabled:bg-[#16C47F]/40 cursor-pointer shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </Button>
      </form>
    </Card>
  );
}
