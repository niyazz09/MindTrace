'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Trash2, 
  Copy, 
  Check, 
  RefreshCw, 
  Square, 
  Activity, 
  BookOpen, 
  MessageSquare, 
  Settings, 
  LogOut, 
  FileText,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  User,
  HeartHandshake,
  Calendar
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useSettings } from '@/lib/settings-context';
import { 
  fetchChatSession, 
  clearChatSession, 
  streamChatMessage, 
  ChatMessage, 
  ChatSession 
} from '@/lib/chat';
import { Logo } from '@/components/ui/logo';
import { Card } from '@/components/ui/card';
import { Skeleton, ErrorState, EmptyState, LoadingSpinner } from '@/components/ui/states';
import { PageContainer } from '@/components/ui/layouts';

// Suggestions prompt list
const SUGGESTED_PROMPTS = [
  'How does my mood this week compare to last week?',
  'Help me identify triggers for my recent low energy.',
  'Let\'s review my boundary-setting highlights from yesterday.'
];

// Helper: Clipboard Copy
function copyToClipboard(text: string, callback: () => void) {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    navigator.clipboard.writeText(text)
      .then(callback)
      .catch(err => console.warn('Could not copy text:', err));
  }
}

// Sub-Component: Markdown Parser
function StandardText({ text }: { text: string }) {
  const paragraphs = text.split('\n');
  
  return (
    <div className="space-y-2">
      {paragraphs.map((para, pIdx) => {
        let content = para.trim();
        if (!content) return <div key={pIdx} className="h-2" />;

        // Handle Bulleted lists
        if (content.startsWith('* ') || content.startsWith('- ')) {
          const listText = content.slice(2);
          return (
            <ul key={pIdx} className="list-disc pl-5 my-1 space-y-1 text-xs text-[#FAFAFA]/90">
              <li>{parseInlineStyles(listText)}</li>
            </ul>
          );
        }

        return (
          <p key={pIdx} className="text-xs leading-relaxed text-[#FAFAFA]/90">
            {parseInlineStyles(content)}
          </p>
        );
      })}
    </div>
  );
}

function parseInlineStyles(text: string) {
  // Regex split to extract bold (**), italic (*), and inline code (`)
  const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`)/g;
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx} className="font-semibold text-[#FAFAFA]">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={idx} className="italic text-[#FAFAFA]/95">{part.slice(1, -1)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={idx} className="bg-[#1A1A1A] border border-[#1E1E1E] text-[#16C47F] px-1.5 py-0.5 rounded text-[11px] font-mono">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    copyToClipboard(code, () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="bg-[#090909] border border-[#1E1E1E] rounded-xl overflow-hidden my-3 w-full font-mono">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1E1E1E] bg-[#111] text-[10px] text-[#A1A1AA]">
        <span>{language.toUpperCase()}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-[#FAFAFA] transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-[#16C47F]" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              Copy
            </>
          )}
        </button>
      </div>
      <div className="p-4 overflow-x-auto text-[11px] leading-relaxed text-zinc-300">
        <pre><code>{code}</code></pre>
      </div>
    </div>
  );
}

function CrisisInterventionCard() {
  return (
    <div className="bg-rose-950/10 border border-rose-500/20 rounded-2xl p-5 md:p-6 space-y-4 shadow-[0_0_20px_rgba(244,63,94,0.05)] text-left">
      <div className="flex items-center gap-3">
        <div className="bg-rose-500/10 p-2.5 rounded-xl text-rose-500 border border-rose-500/20 animate-pulse">
          <HeartHandshake className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-400">Crisis Protection Alert</h4>
          <h3 className="text-sm font-bold text-[#FAFAFA] mt-0.5">Please connect with support</h3>
        </div>
      </div>
      
      <p className="text-xs leading-relaxed text-[#A1A1AA]">
        It sounds like you are going through a very difficult moment. Remember that you do not have to carry this alone. Please reach out to professional advisors or crisis resources who can help hold space for you.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#1E1E1E]">
        <div className="bg-[#111] border border-[#1E1E1E] rounded-xl p-3.5 space-y-1">
          <span className="text-[9px] uppercase font-bold tracking-wider text-rose-400 block">USA Toll-Free Line</span>
          <p className="text-sm font-bold text-[#FAFAFA]">988 Lifeline</p>
          <p className="text-[10px] text-[#A1A1AA]">Free, confidential support available 24/7. Call or Text 988.</p>
        </div>
        <div className="bg-[#111] border border-[#1E1E1E] rounded-xl p-3.5 space-y-1">
          <span className="text-[9px] uppercase font-bold tracking-wider text-[#16C47F] block">Emergency Crisis Text</span>
          <p className="text-sm font-bold text-[#FAFAFA]">Text HOME to 741741</p>
          <p className="text-[10px] text-[#A1A1AA]">Crisis Text Line connects you to a crisis counselor 24/7.</p>
        </div>
      </div>
      
      <div className="text-[10px] text-[#525252] text-center pt-2">
        Crisis support resources are free, confidential, and always available.
      </div>
    </div>
  );
}

// Render dynamic AI bubble formats
function parseMessageContent(content: string) {
  if (content === '[CRISIS_INTERVENTION]' || content === '[CRISIS_DETECTED]') {
    return <CrisisInterventionCard />;
  }

  // Parse code blocks
  const parts = content.split(/(```[\s\S]*?```)/g);
  return parts.map((part, index) => {
    if (part.startsWith('```') && part.endsWith('```')) {
      const codeLines = part.slice(3, -3).trim().split('\n');
      let language = 'text';
      let code = part.slice(3, -3).trim();
      
      if (codeLines[0] && !codeLines[0].includes(' ') && codeLines[0].length < 15) {
        language = codeLines[0];
        code = codeLines.slice(1).join('\n');
      }
      
      return <CodeBlock key={index} code={code} language={language} />;
    } else {
      return <StandardText key={index} text={part} />;
    }
  });
}

export default function ChatPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();
  const { settings } = useSettings();

  // Chat session states
  const [session, setSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Interactive prompt input
  const [inputMsg, setInputMsg] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [showTypingIndicator, setShowTypingIndicator] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // References
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // 1. Initial Load: Check Auth and Fetch Active Session Context
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated) {
      loadSession();
    }
  }, [isAuthenticated, authLoading, router]);

  // Load active session from FastAPI or restore cached session messages
  const loadSession = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const activeSession = await fetchChatSession();
      setSession(activeSession);
      
      // Try restoring local cache for session persistence
      const cached = localStorage.getItem(`mindtrace_chat_cache_${activeSession.id}`);
      if (cached) {
        try {
          setMessages(JSON.parse(cached));
        } catch {
          setMessages(activeSession.messages);
        }
      } else {
        setMessages(activeSession.messages);
      }
    } catch (err: any) {
      console.warn('Chat session retrieval failed:', err);
      setErrorMsg(err.detail || err.message || 'Could not load chat companion session.');
    } finally {
      setLoading(false);
    }
  };

  // Cache conversation messages locally
  useEffect(() => {
    if (session && messages.length > 0) {
      localStorage.setItem(`mindtrace_chat_cache_${session.id}`, JSON.stringify(messages));
    }
  }, [messages, session]);

  // 2. Auto Scroll Manager: Scroll to bottom only if user is already near the bottom
  const scrollToBottom = (force = false) => {
    const el = scrollRef.current;
    if (!el) return;

    const threshold = 120; // px threshold
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
    
    if (force || isNearBottom) {
      el.scrollTop = el.scrollHeight;
    }
  };

  // Trigger scroll on messages change
  useEffect(() => {
    scrollToBottom(true);
  }, [messages, showTypingIndicator]);

  // 3. Clear Session Context (Reset Thread)
  const handleResetThread = async () => {
    if (!confirm('Reset this conversation thread? This will clear history context.')) return;
    
    setLoading(true);
    stopActiveStream();
    try {
      await clearChatSession();
      // Reload session will create a new thread and greeting
      if (session) {
        localStorage.removeItem(`mindtrace_chat_cache_${session.id}`);
      }
      setMessages([]);
      await loadSession();
    } catch (err: any) {
      console.error('Reset error:', err);
      alert('Failed to reset companion thread.');
    } finally {
      setLoading(false);
    }
  };

  // Stop active streaming AbortController
  const stopActiveStream = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
    setShowTypingIndicator(false);
  };

  const handleLogout = () => {
    stopActiveStream();
    logout();
    router.push('/login');
  };

  // 4. Send Message Flow
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || !session || isStreaming) return;
    
    const userPrompt = textToSend.trim();
    setInputMsg('');
    setErrorMsg('');
    
    // Optimistic UI updates
    const newUserMessage: ChatMessage = {
      role: 'user',
      content: userPrompt,
      timestamp: new Date().toISOString()
    };
    
    const emptyAIMessage: ChatMessage = {
      role: 'model',
      content: '',
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, newUserMessage, emptyAIMessage]);
    setIsStreaming(true);
    setShowTypingIndicator(true);

    // Initialize AbortController
    const controller = new AbortController();
    abortControllerRef.current = controller;

    let streamStarted = false;

    await streamChatMessage(
      session.id,
      userPrompt,
      {
        onToken: (token) => {
          if (!streamStarted) {
            setShowTypingIndicator(false);
            streamStarted = true;
          }
          
          setMessages(prev => {
            if (prev.length === 0) return prev;
            const next = [...prev];
            const lastIdx = next.length - 1;
            const last = next[lastIdx];
            if (last && last.role === 'model') {
              next[lastIdx] = {
                ...last,
                content: last.content + token
              };
            }
            return next;
          });
          scrollToBottom();
        },
        onCrisis: () => {
          setShowTypingIndicator(false);
          setMessages(prev => {
            if (prev.length === 0) return prev;
            const next = [...prev];
            const lastIdx = next.length - 1;
            const last = next[lastIdx];
            if (last && last.role === 'model') {
              next[lastIdx] = {
                ...last,
                content: '[CRISIS_INTERVENTION]',
                crisis_flagged: true
              };
            }
            return next;
          });
          stopActiveStream();
        },
        onComplete: (fullText) => {
          setIsStreaming(false);
          abortControllerRef.current = null;
        },
        onError: (errText) => {
          setShowTypingIndicator(false);
          setMessages(prev => {
            if (prev.length === 0) return prev;
            const next = [...prev];
            const lastIdx = next.length - 1;
            const last = next[lastIdx];
            if (last && last.role === 'model') {
              next[lastIdx] = {
                ...last,
                content: "I'm having a little trouble connecting right now, but I am here holding space for you."
              };
            }
            return next;
          });
          setIsStreaming(false);
          abortControllerRef.current = null;
        }
      },
      controller.signal,
      settings.aiStyle,
      settings.aiLength,
      settings.aiTone
    );
  };

  // Message Actions: Copy message bubble
  const handleCopyMessage = (text: string, index: number) => {
    copyToClipboard(text, () => {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    });
  };

  // Message Actions: Regenerate AI response
  const handleRegenerate = () => {
    if (messages.length < 2 || isStreaming) return;

    // Find the last user message
    const lastUserIndex = [...messages].reverse().findIndex(m => m.role === 'user');
    if (lastUserIndex === -1) return;

    const actualUserIdx = messages.length - 1 - lastUserIndex;
    const userPrompt = messages[actualUserIdx].content;

    // Remove the trailing messages starting from user's last index
    setMessages(prev => prev.slice(0, actualUserIdx));

    // Resend user message
    handleSendMessage(userPrompt);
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
      <div className="flex-1 w-full max-w-6xl mx-auto flex h-[calc(100vh-69px)] overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-52 shrink-0 border-r border-[#1E1E1E] py-8 px-4 gap-0.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] px-3 mb-3 text-[#525252]">
            Navigation
          </p>
          {[
            { label: 'Overview', icon: <Activity className="w-4 h-4" />, active: false, href: '/dashboard' },
            { label: 'Reflections', icon: <BookOpen className="w-4 h-4" />, active: false, href: '/journal' },
            { label: 'AI Companion', icon: <MessageSquare className="w-4 h-4" />, active: true, href: '/chat' },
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

          {/* Reset Thread Action Button */}
          {session && (
            <div className="mt-auto pt-6 border-t border-[#1E1E1E]">
              <button
                onClick={handleResetThread}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-rose-500/20 bg-[#111] hover:bg-rose-950/10 text-xs font-semibold text-rose-400 hover:text-rose-300 transition-all cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Reset Thread
              </button>
            </div>
          )}
        </aside>

        {/* Chat Thread Panel */}
        <section className="flex-1 flex flex-col h-full relative overflow-hidden bg-[#090909]">
          {loading ? (
            /* Pulsing layout loading skeletons */
            <div className="flex-1 p-6 space-y-4 max-w-2xl mx-auto w-full">
              <Skeleton className="h-20 w-3/4" />
              <Skeleton className="h-16 w-1/2 ml-auto" />
              <Skeleton className="h-24 w-2/3" />
            </div>
          ) : errorMsg && messages.length === 0 ? (
            /* Connection Failure Error Block */
            <div className="flex-1 flex items-center justify-center p-6">
              <ErrorState 
                title="Companion Offline"
                description={errorMsg}
                onRetry={loadSession}
              />
            </div>
          ) : (
            /* Message Scroll Container */
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-6 py-6 space-y-6 scroll-smooth select-text"
            >
              <div className="max-w-2xl mx-auto space-y-6">
                
                {/* Active Session Info Header Banner */}
                <div className="flex items-center justify-between border-b border-[#1E1E1E] pb-3 text-xs text-[#A1A1AA]">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#16C47F]" />
                    Trace — AI Companion
                  </span>
                  
                  {/* Reset thread for mobile view */}
                  <button
                    onClick={handleResetThread}
                    className="lg:hidden flex items-center gap-1 text-rose-400 hover:text-rose-300 cursor-pointer"
                    title="Reset Thread"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Reset
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {messages.map((msg, index) => {
                    const isUser = msg.role === 'user';
                    
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, ease }}
                        className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className="flex items-start gap-3 max-w-[85%] sm:max-w-[75%]">
                          {/* Avatar icon labels */}
                          {!isUser && (
                            <div className="w-6 h-6 rounded-full bg-[#16C47F]/10 border border-[#16C47F]/20 flex items-center justify-center text-[#16C47F] text-[10px] font-bold shrink-0 mt-1" title="Trace">
                              TR
                            </div>
                          )}
                          
                          <div className="space-y-1 w-full">
                            <div
                              className={`rounded-2xl p-4 text-xs leading-relaxed select-text ${
                                isUser
                                  ? 'bg-[#16C47F]/8 border border-[#16C47F]/15 text-[#FAFAFA] rounded-tr-none'
                                  : 'bg-[#111111] border border-[#1E1E1E] text-zinc-100 rounded-tl-none'
                              }`}
                            >
                              {isUser ? (
                                <p className="whitespace-pre-wrap">{msg.content}</p>
                              ) : (
                                parseMessageContent(msg.content)
                              )}
                            </div>
                            
                            {/* Message actions details (under bubbles) */}
                            {!isUser && msg.content !== '[CRISIS_INTERVENTION]' && msg.content !== '[CRISIS_DETECTED]' && msg.content && (
                              <div className="flex items-center gap-2 pl-1 text-[10px] text-[#525252]">
                                <button
                                  onClick={() => handleCopyMessage(msg.content, index)}
                                  className="hover:text-[#A1A1AA] transition-colors flex items-center gap-0.5 cursor-pointer"
                                  title="Copy response"
                                >
                                  {copiedIndex === index ? (
                                    <>
                                      <Check className="w-3 h-3 text-[#16C47F]" />
                                      <span>Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </div>

                          {isUser && (
                            <div className="w-6 h-6 rounded-full bg-[#1A1A1A] border border-[#1E1E1E] flex items-center justify-center text-[#A1A1AA] shrink-0 mt-1">
                              <User className="w-3 h-3" />
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* Streaming Typing Indicator */}
                  {showTypingIndicator && (
                    <motion.div
                      key="typing-indicator"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex justify-start items-center gap-3"
                    >
                      <div className="w-6 h-6 rounded-full bg-[#16C47F]/10 border border-[#16C47F]/20 flex items-center justify-center text-[#16C47F] text-[10px] font-bold shrink-0">
                        MT
                      </div>
                      <div className="bg-[#111] border border-[#1E1E1E] rounded-2xl rounded-tl-none px-4 py-3 flex gap-1 items-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16C47F] animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16C47F] animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16C47F] animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Suggested prompts chips (only shown on startup/new conversation) */}
                {messages.length <= 1 && !isStreaming && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="space-y-2.5 pt-4"
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525252] block">
                      Suggested Prompts
                    </span>
                    <div className="grid grid-cols-1 gap-2">
                      {SUGGESTED_PROMPTS.map((prompt, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(prompt)}
                          className="w-full text-left px-4 py-3 rounded-xl border border-[#1E1E1E] bg-[#111111]/60 hover:bg-[#111111] text-xs text-[#A1A1AA] hover:text-[#FAFAFA] transition-all duration-200 cursor-pointer shadow-sm hover:border-[#222]"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

              </div>
            </div>
          )}

          {/* Sticky Input Bar at Bottom */}
          <footer className="w-full border-t border-[#1E1E1E] bg-[#090909]/92 backdrop-blur-md px-6 py-4">
            <div className="max-w-2xl mx-auto flex flex-col gap-2">
              
              {/* Stream state control overlay */}
              {isStreaming && (
                <div className="flex items-center justify-between px-1">
                  <span className="text-[10px] text-[#A1A1AA] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-[#16C47F] rounded-full animate-pulse" />
                    MindTrace is writing...
                  </span>
                  <button
                    onClick={stopActiveStream}
                    className="flex items-center gap-1 text-[10px] text-amber-500 hover:text-amber-400 font-semibold cursor-pointer"
                  >
                    <Square className="w-2.5 h-2.5 fill-current" />
                    Stop Generating
                  </button>
                </div>
              )}

              {/* Regenerate prompt trigger */}
              {!isStreaming && messages.length >= 2 && (
                <div className="flex justify-end px-1">
                  <button
                    onClick={handleRegenerate}
                    className="flex items-center gap-1 text-[10px] text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-2.5 h-2.5" />
                    Regenerate Response
                  </button>
                </div>
              )}

              {/* Chat Input form */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage(inputMsg);
                }}
                className="relative flex items-center w-full"
              >
                <input
                  type="text"
                  required
                  disabled={loading || isStreaming}
                  placeholder={loading ? "Connecting to companion..." : "Talk to your MindTrace companion..."}
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                  className="w-full text-xs border border-[#1E1E1E] rounded-xl pl-4 pr-12 py-3 bg-[#111111] text-[#FAFAFA] placeholder-[#525252] focus:outline-none focus:ring-1 focus:ring-[#16C47F] focus:border-[#16C47F] transition-all disabled:opacity-50"
                />
                
                <button
                  type="submit"
                  disabled={loading || isStreaming || !inputMsg.trim()}
                  className="absolute right-3 p-1.5 rounded-lg bg-[#16C47F] text-[#000000] hover:bg-[#12B070] transition-colors disabled:bg-[#16C47F]/40 disabled:cursor-not-allowed cursor-pointer"
                  title="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </footer>
        </section>
      </div>
    </PageContainer>
  );
}
