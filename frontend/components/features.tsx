'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

const ease = [0.16, 1, 0.3, 1] as [number, number, number, number]

/* ── Emotional pattern sparkline ── */
function PatternSparkline() {
  const pts = [38, 52, 44, 63, 49, 71, 68, 80, 74, 88]
  const h = 36
  const w = 100
  const step = w / (pts.length - 1)
  const path = pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${i * step},${h - (v / 100) * h}`).join(' ')
  const area = `${path} L${w},${h} L0,${h} Z`

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="mt-4">
      <path d={area} fill="rgba(22,196,127,0.06)" />
      <motion.path
        d={path}
        fill="none"
        stroke="#16C47F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.4, delay: 0.6, ease }}
      />
    </svg>
  )
}

/* ── Emotion bar analysis ── */
function EmotionBars() {
  const emotions = [
    { label: 'Anxious',   pct: 68, color: '#A1A1AA' },
    { label: 'Hopeful',   pct: 82, color: '#16C47F' },
    { label: 'Tired',     pct: 54, color: '#737373' },
    { label: 'Resilient', pct: 76, color: '#5EEAD4' },
    { label: 'Content',   pct: 88, color: '#16C47F' },
  ]
  return (
    <div className="flex flex-col gap-2 mt-4" aria-hidden="true">
      {emotions.map((e, i) => (
        <div key={e.label} className="flex items-center gap-2.5">
          <span className="text-[10px] w-16 shrink-0" style={{ color: '#525252' }}>{e.label}</span>
          <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: '#1E1E1E' }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: e.color, opacity: e.color === '#A1A1AA' || e.color === '#737373' ? 0.45 : 0.75 }}
              initial={{ width: 0 }}
              animate={{ width: `${e.pct}%` }}
              transition={{ duration: 0.75, delay: 0.4 + i * 0.08, ease }}
            />
          </div>
          <span className="text-[10px] w-6 text-right shrink-0" style={{ color: '#525252' }}>{e.pct}</span>
        </div>
      ))}
    </div>
  )
}

/* ── Mini chat bubble ── */
function MiniChat() {
  return (
    <div className="mt-4 flex flex-col gap-2" aria-hidden="true">
      <div
        className="self-end max-w-[82%] rounded-2xl rounded-br-sm px-3 py-2 text-[11px]"
        style={{ background: '#1A1A1A', color: 'rgba(250,250,250,0.65)', border: '1px solid #2A2A2A' }}
      >
        Why do I feel dread on Sundays?
      </div>
      <div
        className="self-start max-w-[88%] rounded-2xl rounded-bl-sm px-3 py-2 text-[11px] leading-relaxed"
        style={{ background: 'rgba(22,196,127,0.06)', color: 'rgba(250,250,250,0.55)', border: '1px solid rgba(22,196,127,0.14)' }}
      >
        You wrote &ldquo;dread&rdquo; on 4 of the last 6 Sunday evenings — always before Monday stand-ups.
      </div>
    </div>
  )
}

export function FeaturesSection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <section id="features" ref={ref} className="relative py-24 lg:py-32" aria-labelledby="features-heading">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, ease }}
          className="mb-14 lg:mb-16"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] mb-3" style={{ color: '#16C47F' }}>
            How it works
          </p>
          <h2
            id="features-heading"
            className="text-3xl lg:text-[2.5rem] font-semibold tracking-tight text-balance"
            style={{ color: '#FAFAFA', lineHeight: 1.1, letterSpacing: '-0.02em' }}
          >
            Built to know you —
            <br />
            <span style={{ color: '#A1A1AA', fontWeight: 400 }}>not just track you.</span>
          </h2>
        </motion.div>

        {/* Bento grid — deliberately varied */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">

          {/* 1 — Large: Journal Analysis (2-col) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.04, ease }}
            className="lg:col-span-2 rounded-2xl p-6 transition-all duration-300 group"
            style={{ background: '#111111', border: '1px solid #1E1E1E' }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = '#2A2A2A')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = '#1E1E1E')}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] mb-2" style={{ color: '#16C47F' }}>
              Journal Analysis
            </p>
            <h3 className="text-base font-semibold mb-1.5" style={{ color: '#FAFAFA' }}>
              Your words carry more than you realize
            </h3>
            <p className="text-sm leading-relaxed max-w-md" style={{ color: '#A1A1AA' }}>
              Every entry is analyzed for emotional tone, cognitive patterns, and recurring themes.
              The AI listens for what you haven&apos;t said yet.
            </p>
            <EmotionBars />
          </motion.div>

          {/* 2 — Pattern Detection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.09, ease }}
            className="rounded-2xl p-6 transition-all duration-300"
            style={{ background: '#111111', border: '1px solid #1E1E1E' }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = '#2A2A2A')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = '#1E1E1E')}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] mb-2" style={{ color: '#5EEAD4' }}>
              Pattern Detection
            </p>
            <h3 className="text-base font-semibold mb-1.5" style={{ color: '#FAFAFA' }}>
              Trends across days and weeks
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: '#A1A1AA' }}>
              MindTrace surfaces emotional cycles invisible day-to-day but obvious across a month.
            </p>
            <PatternSparkline />
            <p className="text-[10px] mt-2" style={{ color: '#525252' }}>10-week trend · improving</p>
          </motion.div>

          {/* 3 — AI Companion */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.14, ease }}
            className="rounded-2xl p-6 transition-all duration-300"
            style={{ background: '#111111', border: '1px solid #1E1E1E' }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = '#2A2A2A')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = '#1E1E1E')}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] mb-2" style={{ color: '#A1A1AA' }}>
              AI Companion
            </p>
            <h3 className="text-base font-semibold mb-1.5" style={{ color: '#FAFAFA' }}>
              Context-aware conversations
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: '#A1A1AA' }}>
              Sub-100ms Groq-powered responses that reference your journal history, not generic wellness scripts.
            </p>
            <MiniChat />
          </motion.div>

          {/* 4 — Privacy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.18, ease }}
            className="rounded-2xl p-6 transition-all duration-300"
            style={{ background: '#111111', border: '1px solid rgba(22,196,127,0.12)' }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(22,196,127,0.22)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(22,196,127,0.12)')}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] mb-2" style={{ color: '#16C47F' }}>
              Privacy-first
            </p>
            <h3 className="text-base font-semibold mb-1.5" style={{ color: '#FAFAFA' }}>
              Zero data leaves your device
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: '#A1A1AA' }}>
              On-device AI processing. Local-first MongoDB storage. Your thoughts are yours — by architecture, not policy.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Security features">
              {['On-device AI', 'Zero telemetry', 'Local-first', 'Open source'].map((t) => (
                <span
                  key={t}
                  className="text-[10px] px-2 py-0.5 rounded-full"
                  style={{ background: '#1A1A1A', color: '#A1A1AA', border: '1px solid #2A2A2A' }}
                >
                  {t}
                </span>
              ))}
            </div>
          </motion.div>

          {/* 5 — Weekly Reports */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.22, ease }}
            className="rounded-2xl p-6 transition-all duration-300"
            style={{ background: '#111111', border: '1px solid #1E1E1E' }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = '#2A2A2A')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = '#1E1E1E')}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] mb-2" style={{ color: '#A1A1AA' }}>
              Weekly Reports
            </p>
            <h3 className="text-base font-semibold mb-1.5" style={{ color: '#FAFAFA' }}>
              Your week, told back honestly
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: '#A1A1AA' }}>
              Every Sunday, a personal narrative with your mood trajectory, key patterns, and three concrete suggestions.
            </p>
            <div className="mt-4" aria-hidden="true">
              <div className="flex items-end gap-1.5 h-8">
                {[55, 72, 48, 85, 68, 92, 88].map((v, i) => (
                  <motion.div
                    key={i}
                    className="flex-1 rounded-sm"
                    style={{
                      background: i >= 5 ? '#16C47F' : '#2A2A2A',
                      opacity: i >= 5 ? 0.8 : 1,
                    }}
                    initial={{ scaleY: 0 }}
                    animate={inView ? { scaleY: 1 } : {}}
                    transition={{ duration: 0.4, delay: 0.5 + i * 0.06, ease }}
                    title={`Day ${i + 1}: ${v}/100`}
                  />
                ))}
              </div>
              <p className="text-[9px] mt-1.5" style={{ color: '#525252' }}>Week of Jul 28 · Avg 74/100</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
