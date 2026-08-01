'use client'

import { motion, useInView, AnimatePresence } from 'framer-motion'
import { useRef, useState, useEffect } from 'react'
import { Send } from 'lucide-react'

const ease = [0.16, 1, 0.3, 1] as [number, number, number, number]

const conversation = [
  {
    role: 'user' as const,
    text: "I've been feeling anxious before work meetings. It's affecting my sleep.",
  },
  {
    role: 'ai' as const,
    text: "That sounds exhausting. Looking at your last two weeks, the anxiety spikes specifically on Sunday evenings — before Monday stand-ups. Does that feel right?",
  },
  {
    role: 'user' as const,
    text: "Yes, exactly. How do you know that?",
  },
  {
    role: 'ai' as const,
    text: 'You wrote "dread" on Sunday in 4 of your last 6 entries. Your sleep notes also show a consistent dip on Sunday nights. This is a pattern — and patterns can be changed.',
  },
]

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-3 py-2.5" aria-label="AI is typing">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: '#A1A1AA' }}
          animate={{ y: [0, -3, 0], opacity: [0.35, 0.8, 0.35] }}
          transition={{ duration: 0.65, delay: i * 0.14, repeat: Infinity }}
        />
      ))}
    </div>
  )
}

export function AICompanionSection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const [visible, setVisible] = useState(0)
  const [typing, setTyping] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    if (!inView || started) return
    setStarted(true)
    const run = async () => {
      for (let i = 0; i < conversation.length; i++) {
        const msg = conversation[i]
        if (msg.role === 'ai') {
          setTyping(true)
          await new Promise((r) => setTimeout(r, 1000))
          setTyping(false)
        }
        setVisible(i + 1)
        await new Promise((r) => setTimeout(r, msg.role === 'user' ? 650 : 280))
      }
    }
    const t = setTimeout(run, 400)
    return () => clearTimeout(t)
  }, [inView, started])

  return (
    <section id="companion" ref={ref} className="relative py-24 lg:py-32" aria-labelledby="companion-heading">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">

          {/* ── Left copy ── */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, ease }}
            className="flex flex-col gap-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: '#16C47F' }}>
              AI Companion
            </p>
            <h2
              id="companion-heading"
              className="text-3xl lg:text-[2.5rem] font-semibold tracking-tight text-balance"
              style={{ color: '#FAFAFA', lineHeight: 1.1, letterSpacing: '-0.02em' }}
            >
              Knows your history.
              <br />
              <span style={{ color: '#A1A1AA', fontWeight: 400 }}>Asks the right questions.</span>
            </h2>
            <p className="text-base leading-relaxed text-pretty" style={{ color: '#A1A1AA' }}>
              Trace isn&apos;t a chatbot with wellness platitudes. It has read every entry you&apos;ve
              written, knows your patterns, and converses with the depth of a therapist who has
              known you for months.
            </p>

            <ul className="flex flex-col gap-4 pt-1" role="list">
              {[
                { label: 'Grounded in your actual writing', detail: 'Not generic responses — answers drawn directly from your journal history.' },
                { label: 'Sub-100ms via Groq', detail: 'No loading spinners. Conversation at the speed of thought.' },
                { label: 'Evidence-based suggestions', detail: 'Coping strategies tailored to your specific patterns, not generic advice.' },
                { label: 'Fully local conversations', detail: 'Nothing leaves your device. Not even to us.' },
              ].map((item) => (
                <li key={item.label} className="flex items-start gap-3">
                  <div
                    className="w-1 h-1 rounded-full mt-2.5 shrink-0"
                    style={{ background: '#16C47F' }}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-medium" style={{ color: '#FAFAFA' }}>{item.label}</p>
                    <p className="text-xs leading-relaxed mt-0.5" style={{ color: '#A1A1AA' }}>{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* ── Right: live chat UI ── */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1, ease }}
          >
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                background: '#111111',
                border: '1px solid #1E1E1E',
                boxShadow: '0 24px 80px rgba(0,0,0,0.55)',
              }}
            >
              {/* Header */}
              <div
                className="flex items-center gap-3 px-4 py-3.5"
                style={{ borderBottom: '1px solid #1E1E1E' }}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: 'rgba(22,196,127,0.1)', border: '1px solid rgba(22,196,127,0.2)' }}
                  aria-hidden="true"
                >
                  <div className="w-3 h-3 rounded-full breathe" style={{ background: '#16C47F', opacity: 0.8 }} />
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: '#FAFAFA' }}>Trace</p>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: '#16C47F' }} aria-hidden="true" />
                    <p className="text-[10px]" style={{ color: '#A1A1AA' }}>Online · knows your journal</p>
                  </div>
                </div>
                <div
                  className="ml-auto text-[10px] px-2 py-1 rounded"
                  style={{ background: '#1A1A1A', color: '#525252', border: '1px solid #2A2A2A' }}
                >
                  Groq · 87ms
                </div>
              </div>

              {/* Messages */}
              <div
                className="flex flex-col gap-3 p-4"
                style={{ minHeight: '300px' }}
                role="log"
                aria-label="Chat with AI companion"
                aria-live="polite"
              >
                <AnimatePresence>
                  {conversation.slice(0, visible).map((msg, i) => {
                    const isAI = msg.role === 'ai'
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, ease }}
                        className={`flex gap-2 ${isAI ? '' : 'flex-row-reverse'}`}
                      >
                        <div
                          className="max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed"
                          style={
                            isAI
                              ? {
                                  background: '#1A1A1A',
                                  border: '1px solid #2A2A2A',
                                  color: 'rgba(250,250,250,0.65)',
                                  borderBottomLeftRadius: '5px',
                                }
                              : {
                                  background: '#1E1E1E',
                                  color: 'rgba(250,250,250,0.8)',
                                  border: '1px solid #2A2A2A',
                                  borderBottomRightRadius: '5px',
                                }
                          }
                        >
                          {msg.text}
                        </div>
                      </motion.div>
                    )
                  })}

                  {typing && (
                    <motion.div
                      key="typing"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                    >
                      <div
                        className="rounded-2xl rounded-bl-sm inline-block"
                        style={{ background: '#1A1A1A', border: '1px solid #2A2A2A' }}
                      >
                        <TypingDots />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Input */}
              <div className="px-4 pb-4">
                <div
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl"
                  style={{ background: '#0F0F0F', border: '1px solid #1E1E1E' }}
                >
                  <input
                    type="text"
                    placeholder="Share what's on your mind..."
                    className="flex-1 bg-transparent text-xs outline-none"
                    style={{ color: 'rgba(250,250,250,0.3)' }}
                    aria-label="Type a message to Trace"
                    readOnly
                  />
                  <button
                    className="w-6 h-6 rounded-lg flex items-center justify-center"
                    style={{ background: '#16C47F' }}
                    aria-label="Send"
                    tabIndex={-1}
                  >
                    <Send className="w-3 h-3" style={{ color: '#000000' }} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
