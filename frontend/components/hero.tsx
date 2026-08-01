'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

const ease = [0.16, 1, 0.3, 1] as [number, number, number, number]

/* ─── Mood Timeline — the hero product visual ─── */
function MoodTimeline() {
  const days = [
    { label: 'Mon', score: 58, note: null },
    { label: 'Tue', score: 72, note: null },
    { label: 'Wed', score: 44, note: 'Low energy' },
    { label: 'Thu', score: 80, note: null },
    { label: 'Fri', score: 65, note: null },
    { label: 'Sat', score: 91, note: 'Best day' },
    { label: 'Sun', score: 86, note: null },
  ]

  const svgPts = days.map((d, i) => {
    const x = 20 + i * 46
    const y = 80 - (d.score / 100) * 64
    return `${x},${y}`
  })
  const pathD = `M ${svgPts.join(' L ')}`
  const areaD = `M ${svgPts.join(' L ')} L ${20 + 6 * 46},80 L 20,80 Z`

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: '#111111',
        border: '1px solid #1E1E1E',
        boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
      }}
    >
      {/* Window chrome */}
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{ borderBottom: '1px solid #1E1E1E' }}
      >
        <div className="flex gap-1.5" aria-hidden="true">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(255,95,87,0.35)' }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(255,189,46,0.35)' }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(40,201,64,0.35)' }} />
        </div>
        <div
          className="mx-auto flex items-center gap-1.5 px-3 py-0.5 rounded text-[11px]"
          style={{ background: '#1A1A1A', color: '#A1A1AA' }}
        >
          <span className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: '#16C47F' }} aria-hidden="true" />
          app.mindtrace.ai
        </div>
        <div className="w-16" aria-hidden="true" />
      </div>

      {/* App shell */}
      <div className="flex" style={{ minHeight: '340px' }}>
        {/* Sidebar */}
        <div
          className="hidden sm:flex flex-col w-44 px-3 py-4 shrink-0 gap-1"
          style={{ borderRight: '1px solid #1E1E1E' }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] px-2 mb-2" style={{ color: '#525252' }}>
            Journal
          </p>
          {[
            { label: 'Today', active: true },
            { label: 'Yesterday', active: false },
            { label: 'July 30', active: false },
            { label: 'July 29', active: false },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs"
              style={{
                background: item.active ? 'rgba(22,196,127,0.08)' : 'transparent',
                color: item.active ? '#FAFAFA' : '#A1A1AA',
                borderLeft: item.active ? '2px solid #16C47F' : '2px solid transparent',
              }}
            >
              {item.label}
            </div>
          ))}
          <div className="mt-auto pt-4" style={{ borderTop: '1px solid #1E1E1E' }}>
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] px-2 mb-1.5" style={{ color: '#525252' }}>
              Streak
            </p>
            <div className="flex items-baseline gap-1 px-2">
              <span className="text-xl font-semibold" style={{ color: '#FAFAFA' }}>14</span>
              <span className="text-[11px]" style={{ color: '#A1A1AA' }}>days</span>
            </div>
          </div>
        </div>

        {/* Main panel */}
        <div className="flex-1 flex flex-col">
          {/* Panel header */}
          <div className="px-5 py-3.5" style={{ borderBottom: '1px solid #1E1E1E' }}>
            <p className="text-[11px] mb-0.5" style={{ color: '#A1A1AA' }}>August 1, 2026</p>
            <p className="text-sm font-medium" style={{ color: '#FAFAFA' }}>Mood timeline — this week</p>
          </div>

          {/* Mood chart */}
          <div className="px-5 py-4">
            <svg
              viewBox="0 0 340 88"
              className="w-full"
              style={{ height: '88px' }}
              role="img"
              aria-label="Mood timeline chart showing 7 days"
            >
              {/* Grid lines */}
              {[0, 1, 2, 3].map(i => (
                <line
                  key={i}
                  x1="10" x2="330"
                  y1={16 + i * 22} y2={16 + i * 22}
                  stroke="#1E1E1E" strokeWidth="1"
                />
              ))}
              {/* Area fill */}
              <path d={areaD} fill="rgba(22,196,127,0.05)" />
              {/* Line */}
              <motion.path
                d={pathD}
                fill="none"
                stroke="#16C47F"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.6, delay: 0.3, ease }}
              />
              {/* Dots */}
              {days.map((d, i) => {
                const x = 20 + i * 46
                const y = 80 - (d.score / 100) * 64
                const isHigh = d.score >= 80
                return (
                  <motion.circle
                    key={i}
                    cx={x} cy={y} r="3.5"
                    fill={isHigh ? '#16C47F' : '#111111'}
                    stroke={isHigh ? '#16C47F' : '#3A3A3A'}
                    strokeWidth="1.5"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3, delay: 0.8 + i * 0.08 }}
                  />
                )
              })}
              {/* Day labels */}
              {days.map((d, i) => (
                <text
                  key={i}
                  x={20 + i * 46}
                  y={88}
                  textAnchor="middle"
                  fontSize="8"
                  fill="#525252"
                  fontFamily="Inter, system-ui, sans-serif"
                >
                  {d.label}
                </text>
              ))}
            </svg>
          </div>

          {/* Journal entry preview */}
          <div className="px-5 pb-2 flex-1">
            <div
              className="rounded-xl px-4 py-3"
              style={{ background: '#0F0F0F', border: '1px solid #1E1E1E' }}
            >
              <p className="text-[11px] mb-1.5" style={{ color: '#525252' }}>Today · 9:41 AM</p>
              <p className="text-xs leading-relaxed" style={{ color: 'rgba(250,250,250,0.6)' }}>
                Woke up feeling unusually clear-headed. The 6 AM run helped — my thoughts were quieter than all week. Something about moving first makes the day feel manageable before it starts
                <motion.span
                  className="inline-block w-0.5 h-3 ml-0.5 rounded-sm align-middle"
                  style={{ background: '#16C47F', verticalAlign: 'text-bottom' }}
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 1.1, repeat: Infinity }}
                />
              </p>
            </div>
          </div>

          {/* AI insight */}
          <div className="px-5 pb-4 mt-2">
            <div
              className="rounded-xl px-4 py-3 flex items-start gap-3"
              style={{ background: 'rgba(22,196,127,0.05)', border: '1px solid rgba(22,196,127,0.14)' }}
            >
              <div
                className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                style={{ background: 'rgba(22,196,127,0.15)' }}
                aria-hidden="true"
              >
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#16C47F' }} />
              </div>
              <p className="text-[11px] leading-relaxed" style={{ color: 'rgba(250,250,250,0.5)' }}>
                You&apos;ve written about morning clarity 5 times this month. It consistently follows exercise before 8 AM.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-14" aria-label="Hero">
      {/* Subtle noise texture — no gradient blobs */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-5 lg:px-8 pt-14 pb-10 lg:pt-20 lg:pb-16">
        <div className="grid lg:grid-cols-[1fr_1.05fr] gap-12 lg:gap-16 items-center">

          {/* ── Left copy ── */}
          <div className="flex flex-col gap-6 lg:gap-7">

            {/* Eyebrow */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease }}
              className="text-xs font-semibold uppercase tracking-[0.14em]"
              style={{ color: '#16C47F' }}
            >
              Private by design
            </motion.p>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.06, ease }}
              className="font-semibold tracking-tight text-balance"
              style={{
                fontSize: 'clamp(2.25rem, 4.8vw, 3.5rem)',
                lineHeight: 1.1,
                color: '#FAFAFA',
                letterSpacing: '-0.025em',
              }}
            >
              Understand your mind.
              <br />
              <span style={{ color: '#A1A1AA', fontWeight: 400 }}>One entry at a time.</span>
            </motion.h1>

            {/* Body */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease }}
              className="text-base leading-relaxed text-pretty max-w-[440px]"
              style={{ color: '#A1A1AA' }}
            >
              MindTrace reads your journals, finds the patterns you can&apos;t see, and talks with
              you like a thoughtful friend who has known you for months — without ever sending
              your data anywhere.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18, ease }}
              className="flex flex-wrap gap-3"
            >
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group cursor-pointer"
                style={{ background: '#16C47F', color: '#000000' }}
                onMouseEnter={e => {
                  ;(e.currentTarget as HTMLElement).style.background = '#12B070'
                }}
                onMouseLeave={e => {
                  ;(e.currentTarget as HTMLElement).style.background = '#16C47F'
                }}
              >
                Start for free
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <Link
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm transition-all duration-200 cursor-pointer"
                style={{
                  color: '#A1A1AA',
                  border: '1px solid #1E1E1E',
                  background: 'transparent',
                }}
                onMouseEnter={e => {
                  ;(e.currentTarget as HTMLElement).style.color = '#FAFAFA'
                  ;(e.currentTarget as HTMLElement).style.borderColor = '#3A3A3A'
                }}
                onMouseLeave={e => {
                  ;(e.currentTarget as HTMLElement).style.color = '#A1A1AA'
                  ;(e.currentTarget as HTMLElement).style.borderColor = '#1E1E1E'
                }}
              >
                View on GitHub
              </Link>
            </motion.div>

            {/* Social proof */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.28, ease }}
              className="flex items-center gap-3 pt-1"
            >
              <div className="flex -space-x-1.5" aria-hidden="true">
                {['#2D2D2D','#333333','#3A3A3A','#404040','#474747'].map((c, i) => (
                  <div
                    key={i}
                    className="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                    style={{ background: c, borderColor: '#090909' }}
                  >
                    <div className="w-2 h-2 rounded-full" style={{ background: '#A1A1AA', opacity: 0.6 }} />
                  </div>
                ))}
              </div>
              <p className="text-xs" style={{ color: '#A1A1AA' }}>
                <span style={{ color: '#FAFAFA', fontWeight: 500 }}>4,200+</span> people tracking their mind
              </p>
            </motion.div>
          </div>

          {/* ── Right: product preview ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.14, ease }}
            className="relative hidden lg:block"
            aria-hidden="true"
          >
            <MoodTimeline />

            {/* Floating pattern card */}
            <motion.div
              className="absolute -right-6 top-10 rounded-xl px-3.5 py-2.5 max-w-[172px]"
              style={{
                background: '#111111',
                border: '1px solid #1E1E1E',
                boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
              }}
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <p className="text-[9px] uppercase tracking-[0.12em] mb-1.5" style={{ color: '#16C47F' }}>Pattern detected</p>
              <p className="text-[11px] leading-snug" style={{ color: 'rgba(250,250,250,0.65)' }}>
                Anxiety spikes Sunday evenings — linked to Monday stand-ups.
              </p>
            </motion.div>

            {/* Floating stats card */}
            <motion.div
              className="absolute -left-8 bottom-14 rounded-xl px-3.5 py-2.5"
              style={{
                background: '#111111',
                border: '1px solid #1E1E1E',
                boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
              }}
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.5, delay: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <p className="text-[9px] uppercase tracking-[0.12em] mb-1.5" style={{ color: '#A1A1AA' }}>Weekly mood</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-semibold" style={{ color: '#FAFAFA' }}>74</span>
                <span className="text-[11px]" style={{ color: '#16C47F' }}>+8% vs last week</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
