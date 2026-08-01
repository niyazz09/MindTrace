import React, { useState, useEffect, useRef } from 'react';
import { Send, Key, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { containsCrisisLanguage } from '../utils/crisisDetection';
import { getTopInsight, getMemoryInsights } from '../data/patternEngine';

export default function ChatPanel({ entries, apiKey, token, setApiKey, triggerCrisisTakeover }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [sessionId, setSessionId] = useState(() => localStorage.getItem('mindtrace_chat_session') || '');

  const chatEndRef = useRef(null);

  // Load chat session from backend or initialize local greeting
  useEffect(() => {
    const initChatSession = async () => {
      if (token) {
        try {
          const res = await fetch('http://localhost:8000/api/v1/chat/session', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          if (res.ok) {
            const data = await res.json();
            setSessionId(data.id);
            localStorage.setItem('mindtrace_chat_session', data.id);
            
            // Map backend messages history to front message list
            if (data.messages && data.messages.length > 0) {
              const mapped = data.messages.map((m, idx) => ({
                id: String(idx),
                role: m.role,
                content: m.content
              }));
              setMessages(mapped);
              return;
            }
          }
        } catch (e) {
          console.warn("Failed to retrieve chat session from backend. Using local mock greeting.");
        }
      }

      // Local fallback greeting based on insights
      const insights = getMemoryInsights(entries);
      let greeting = "Hello, I'm your MindTrace companion. I've been reflecting on your journal history, and I'm here to hold space for you. How are you feeling today?";

      if (insights && insights.length > 0) {
        const top2Text = insights.slice(0, 2).map(ins => {
          if (ins.id === 'sun-dip') return "Sundays are consistently heavier for you";
          if (ins.id === 'stress-trigger') return "deadlines and exams correlate with stress";
          if (ins.id === 'social-positive') return "social tags correlate with your best days";
          return ins.text.toLowerCase().replace('.', '');
        });

        if (top2Text.length === 1) {
          greeting = `Welcome back. I noticed that ${top2Text[0]}. How are you holding up today?`;
        } else if (top2Text.length >= 2) {
          greeting = `Welcome back. I noticed that ${top2Text[0]}, and that ${top2Text[1]}. How are you holding up today?`;
        }
      }

      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: greeting
        }
      ]);
    };

    initChatSession();
  }, [entries, token]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessageText = inputValue.trim();
    setInputValue('');
    setErrorMessage('');

    // 1. Client-side rapid crisis scan
    if (containsCrisisLanguage(userMessageText)) {
      triggerCrisisTakeover();
      return;
    }

    // 2. Append User Message
    const userMessage = {
      id: String(Date.now()),
      role: 'user',
      content: userMessageText
    };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    // 3. Backend SSE streaming or offline mock fallback
    if (token && sessionId) {
      try {
        const response = await fetch('http://localhost:8000/api/v1/chat/message', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            session_id: sessionId,
            message: userMessageText
          })
        });

        if (!response.ok) {
          throw new Error(`Server returned status ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        
        // Add a placeholder assistant message that we will stream text into
        const assistantMsgId = String(Date.now() + 1);
        setMessages(prev => [...prev, {
          id: assistantMsgId,
          role: 'assistant',
          content: ""
        }]);
        
        setIsLoading(false); // Stop loading spinner once streaming starts

        let done = false;
        let accumulatedText = "";

        while (!done) {
          const { value, done: readerDone } = await reader.read();
          done = readerDone;
          if (value) {
            const chunk = decoder.decode(value, { stream: !done });
            const lines = chunk.split('\n');
            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const tokenText = line.substring(6).trim();
                
                if (tokenText === '[CRISIS_DETECTED]') {
                  triggerCrisisTakeover();
                  // Remove the empty streamed assistant message
                  setMessages(prev => prev.filter(m => m.id !== assistantMsgId));
                  return;
                }
                
                accumulatedText += tokenText + " ";
                setMessages(prev => prev.map(m => {
                  if (m.id === assistantMsgId) {
                    return { ...m, content: accumulatedText.trim() };
                  }
                  return m;
                }));
              }
            }
          }
        }
      } catch (err) {
        console.warn("Failed to stream from backend. Falling back to local responder.", err);
        triggerLocalFallbackResponse(userMessageText);
      }
    } else {
      triggerLocalFallbackResponse(userMessageText);
    }
  };

  const triggerLocalFallbackResponse = (userText) => {
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: String(Date.now() + 1),
        role: 'assistant',
        content: `I'm currently running in offline local fallback mode. Start the FastAPI backend server on port 8000 and connect to Groq to start streaming real-time conversations!`
      }]);
      setIsLoading(false);
    }, 700);
  };

  const handleResetSession = async () => {
    setMessages([]);
    setErrorMessage('');
    if (token && sessionId) {
      try {
        await fetch('http://localhost:8000/api/v1/chat/session', {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        localStorage.removeItem('mindtrace_chat_session');
        setSessionId('');
      } catch (e) {
        console.warn("Could not reset backend session: ", e);
      }
    }
    // Re-initialize greeting
    const insights = getMemoryInsights(entries);
    let greeting = "Hello, I'm your MindTrace companion. How can I support you today?";
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: greeting
      }
    ]);
  };

  const suggestedPrompts = [
    "Why do my Sundays feel heavy?",
    "Review my study and exam goals.",
    "What tags correlate with my best days?",
    "Analyze my recent emotional arc."
  ];

  return (
    <div className="flex flex-col h-[600px] bg-white dark:bg-[#1A2022] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl overflow-hidden shadow-soft">
      {/* Chat Header */}
      <div className="bg-[#FAF9F5] dark:bg-[#222A2C] border-b border-[#e8efe9] dark:border-[#2C383C] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#7C9885] animate-pulse"></div>
          <div>
            <h3 className="font-bold text-sm text-[#2f3e46] dark:text-white">MindTrace Companion</h3>
            <p className="text-[10px] text-[#6a807c] dark:text-[#8AA3A0]">Active reflection engine (Llama 3 via Groq)</p>
          </div>
        </div>
        <div className="flex gap-2">
          {messages.length > 1 && (
            <button 
              onClick={handleResetSession}
              className="text-[9px] px-2.5 py-1 bg-white dark:bg-[#222A2C] border border-[#e8efe9] dark:border-[#2C383C] hover:bg-slate-50 dark:hover:bg-[#1A2022] text-[#6a807c] dark:text-[#8AA3A0] font-bold rounded-lg cursor-pointer"
            >
              Reset Session
            </button>
          )}
          {token ? (
            <span className="text-[10px] px-2 py-1 bg-[#E8EFEA] dark:bg-[#2C383C]/50 text-[#7C9885] font-semibold rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Groq Connected
            </span>
          ) : (
            <span className="text-[10px] px-2 py-1 bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 font-semibold rounded-full flex items-center gap-1">
              <Key className="w-3 h-3" /> Offline Fallback
            </span>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30 dark:bg-slate-900/10">
        {messages.map((message) => {
          const isUser = message.role === 'user';
          return (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: [0.215, 0.610, 0.355, 1.000] }}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                  isUser
                    ? 'bg-[#7C9885] text-white rounded-br-none'
                    : 'bg-white dark:bg-[#222A2D] text-[#2f3e46] dark:text-[#FAF9F5] border border-[#e8efe9] dark:border-[#2C383C] rounded-bl-none'
                }`}
              >
                <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
              </div>
            </motion.div>
          );
        })}

        {/* Suggested Prompts Helper Grid (renders when only greeting exists) */}
        {messages.length === 1 && (
          <motion.div 
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="pt-2 space-y-2 max-w-[80%]"
          >
            <p className="text-[10px] uppercase font-bold tracking-wider text-[#6a807c] dark:text-[#8AA3A0]">Suggested Reflections</p>
            <div className="flex flex-wrap gap-2">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    setInputValue(prompt);
                  }}
                  className="px-3.5 py-2 bg-white dark:bg-[#222A2D] text-xs text-[#2f3e46] dark:text-[#BAC7C5] border border-[#e8efe9] dark:border-[#2C383C] rounded-xl hover:bg-[#FAF9F5] dark:hover:bg-[#1A2022] cursor-pointer transition-colors text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {isLoading && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="bg-white dark:bg-[#222A2D] text-[#6a807c] dark:text-[#8AA3A0] border border-[#e8efe9] dark:border-[#2C383C] rounded-2xl rounded-bl-none px-4 py-3 text-sm shadow-sm flex items-center gap-2.5">
              <div className="flex items-center gap-1.2 py-1">
                <span className="w-1.5 h-1.5 bg-[#7C9885]/80 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 bg-[#7C9885]/80 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-[#7C9885]/80 rounded-full animate-bounce"></span>
              </div>
              <span className="text-[11px] text-[#8aa3a0] font-medium">Companion is reflecting...</span>
            </div>
          </motion.div>
        )}

        {errorMessage && (
          <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-900/30 rounded-xl text-xs flex justify-between items-center animate-in fade-in duration-200">
            <span className="leading-tight">{errorMessage}</span>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-4 border-t border-[#e8efe9] dark:border-[#2C383C] bg-white dark:bg-[#1A2022] flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={isLoading}
          placeholder="Message your companion..."
          className="flex-1 rounded-xl border border-[#e8efe9] dark:border-[#2C383C] px-4 py-3 text-sm text-[#2f3e46] dark:text-white bg-white dark:bg-[#121618] placeholder-[#8aa3a0] focus:border-[#7C9885] focus:ring-1 focus:ring-[#7C9885] focus:outline-none disabled:bg-slate-50 dark:disabled:bg-slate-900/50 disabled:cursor-not-allowed transition-colors"
        />
        <motion.button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          whileTap={{ scale: 0.94 }}
          className="bg-[#7C9885] hover:bg-[#688271] text-white p-3 rounded-xl disabled:bg-[#a6b8ad] disabled:cursor-not-allowed transition-colors shadow-sm flex items-center justify-center cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </motion.button>
      </form>
    </div>
  );
}
