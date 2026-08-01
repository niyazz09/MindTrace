'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

const ease = [0.16, 1, 0.3, 1] as [number, number, number, number]

const weekData = [
  { day: 'Mon', score: 62 },
  { day: 'Tue', score: 74 },
  { day: 'Wed', score: 51 },
  { day: 'Thu', score: 83 },
  { day: 'Fri', score: 69 },
  { day: 'Sat', score: 91 },
  { day: 'Sun', score: 87 },
]

export function DashboardPreview() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <section id="dashboard" ref={ref} className="relative py-24 lg:py-32" aria-labelledby="dashboard-heading">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, ease }}
          className="mb-12 lg:mb-14 max-w-lg"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] mb-3" style={{ color: '#5EEAD4' }}>
            Dashboard
          </p>
          <h2
            id="dashboard-heading"
            className="text-3xl lg:text-[2.5rem] font-semibold tracking-tight text-balance mb-3"
            style={{ color: '#FAFAFA', lineHeight: 1.1, letterSpacing: '-0.02em' }}
          >
            A clear view of your inner life
          </h2>
          <p className="text-base leading-relaxed" style={{ color: '#A1A1AA' }}>
            Not a productivity tracker. A space designed for the messy, non-linear work of
            understanding yourself — with just enough structure to reveal the signal in the noise.
          </p>
        </motion.div>

        {/* App mockup */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.1, ease }}
          style={{
            borderRadius: '16px',
            overflow: 'hidden',
            border: '1px solid #1E1E1E',
            boxShadow: '0 48px 120px rgba(0,0,0,0.7)',
            background: '#111111',
          }}
        >
          {/* Window chrome */}
          <div
            className="flex items-center gap-2 px-5 py-3"
            style={{ borderBottom: '1px solid #1E1E1E' }}
          >
            <div className="flex gap-1.5" aria-hidden="true">
              <div className="w-3 h-3 rounded-full" style={{ background: 'rgba(255,95,87,0.35)' }} />
              <div className="w-3 h-3 rounded-full" style={{ background: 'rgba(255,189,46,0.35)' }} />
              <div className="w-3 h-3 rounded-full" style={{ background: 'rgba(40,201,64,0.35)' }} />
            </div>
            <div
              className="mx-auto flex items-center gap-1.5 px-3 py-1 rounded text-xs"
              style={{ background: '#1A1A1A', color: '#A1A1AA' }}
            >
              <span className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: '#16C47F' }} aria-hidden="true" />
              app.mindtrace.ai/dashboard
            </div>
            <div className="w-16" aria-hidden="true" />
          </div>

          {/* App body */}
          <div className="flex">
            {/* Sidebar */}
            <div
              className="hidden lg:flex flex-col px-4 py-5 gap-0.5 w-52 shrink-0"
              style={{ borderRight: '1px solid #1E1E1E' }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] px-3 mb-2" style={{ color: '#525252' }}>
                Navigation
              </p>
              {[
                { label: 'Overview',     active: true },
                { label: 'Journal',      active: false },
                { label: 'AI Companion', active: false },
                { label: 'Reports',      active: false },
                { label: 'Settings',     active: false },
              ].map((item) => (
                <div
                  key={item.label}
                  className="px-3 py-2 rounded-lg text-[13px]"
                  style={{
                    background: item.active ? 'rgba(22,196,127,0.07)' : 'transparent',
                    color: item.active ? '#FAFAFA' : '#A1A1AA',
                    borderLeft: item.active ? '2px solid #16C47F' : '2px solid transparent',
                  }}
                >
                  {item.label}
                </div>
              ))}

              <div className="mt-auto pt-5" style={{ borderTop: '1px solid #1E1E1E' }}>
                <div className="rounded-xl px-3 py-3" style={{ background: '#0F0F0F', border: '1px solid #1E1E1E' }}>
                  <p className="text-[9px] uppercase tracking-[0.12em] mb-1" style={{ color: '#525252' }}>Streak</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-semibold" style={{ color: '#FAFAFA' }}>14</span>
                    <span className="text-xs" style={{ color: '#A1A1AA' }}>days</span>
                  </div>
                  <div className="flex gap-0.5 mt-2" aria-hidden="true">
                    {Array.from({ length: 14 }).map((_, i) => (
                      <div
                        key={i}
                        className="flex-1 h-1 rounded-full"
                        style={{ background: '#16C47F', opacity: 0.25 + (i / 14) * 0.6 }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Main */}
            <div className="flex-1 p-5 flex flex-col gap-4">

              {/* Stat row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Mood score',   value: '8.4',  sub: '+1.2 this week',  color: '#16C47F' },
                  { label: 'Entries',      value: '47',   sub: '6 this month',    color: '#5EEAD4' },
                  { label: 'Streak',       value: '14d',  sub: 'Personal best',   color: '#FAFAFA' },
                  { label: 'AI Insights',  value: '12',   sub: '3 new',           color: '#A1A1AA' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl px-3.5 py-3 flex flex-col gap-1.5"
                    style={{ background: '#0F0F0F', border: '1px solid #1E1E1E' }}
                  >
                    <span className="text-[11px]" style={{ color: '#525252' }}>{stat.label}</span>
                    <p className="text-xl font-semibold" style={{ color: '#FAFAFA' }}>{stat.value}</p>
                    <p className="text-[10px]" style={{ color: stat.color }}>{stat.sub}</p>
                  </div>
                ))}
              </div>

              {/* Chart + reflection */}
              <div className="grid sm:grid-cols-2 gap-3">

                {/* Mood chart */}
                <div className="rounded-xl p-4" style={{ background: '#0F0F0F', border: '1px solid #1E1E1E' }}>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm font-medium" style={{ color: '#FAFAFA' }}>This week</p>
                    <p className="text-[11px]" style={{ color: '#A1A1AA' }}>Avg 74/100</p>
                  </div>
                  <div
                    className="flex items-end gap-2"
                    style={{ height: '88px' }}
                    role="img"
                    aria-label="Weekly mood chart"
                  >
                    {weekData.map((d, i) => (
                      <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5">
                        <motion.div
                          className="w-full rounded-sm"
                          style={{
                            background: d.score >= 80 ? '#16C47F' : '#2A2A2A',
                            opacity: d.score >= 80 ? 0.8 : 1,
                            transformOrigin: 'bottom',
                            height: `${(d.score / 100) * 72}px`,
                          }}
                          initial={{ scaleY: 0, opacity: 0 }}
                          animate={inView ? { scaleY: 1, opacity: 1 } : {}}
                          transition={{ duration: 0.5, delay: 0.3 + i * 0.07, ease }}
                          title={`${d.day}: ${d.score}/100`}
                        />
                        <span className="text-[9px]" style={{ color: '#525252' }}>{d.day}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI reflection */}
                <div
                  className="rounded-xl p-4 flex flex-col gap-3"
                  style={{ background: 'rgba(22,196,127,0.04)', border: '1px solid rgba(22,196,127,0.1)' }}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ background: 'rgba(22,196,127,0.12)' }}
                      aria-hidden="true"
                    >
                      <div className="w-2 h-2 rounded-full" style={{ background: '#16C47F' }} />
                    </div>
                    <p className="text-sm font-medium" style={{ color: '#FAFAFA' }}>AI Reflection</p>
                    <span className="ml-auto text-[9px] px-2 py-0.5 rounded" style={{ background: '#1A1A1A', color: '#525252' }}>
                      Today
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'rgba(250,250,250,0.55)' }}>
                    Remarkable week. Your emotional vocabulary expanded — you used 23% more nuanced language than last week,
                    especially around boundary-setting. Saturday&apos;s entry signals real growth.
                  </p>
                  <div className="flex gap-1.5 flex-wrap mt-auto">
                    {['Resilient', 'Growth', 'Self-aware'].map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(22,196,127,0.07)', color: '#16C47F', border: '1px solid rgba(22,196,127,0.15)' }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent entries */}
              <div className="rounded-xl p-4" style={{ background: '#0F0F0F', border: '1px solid #1E1E1E' }}>
                <p className="text-sm font-medium mb-3" style={{ color: '#FAFAFA' }}>Recent entries</p>
                <div className="flex flex-col">
                  {[
                    { time: '9:41 AM', preview: 'Woke up feeling clear-headed. The morning run helped — my thoughts were quieter than all week...', mood: 'Calm' },
                    { time: 'Yesterday', preview: 'Difficult conversation but I held my ground. Noticed the anxiety arrive like a wave, then pass.', mood: 'Growth' },
                    { time: '2 days ago', preview: 'Energy dips every Tuesday at 3 PM. Might be blood sugar — I skip lunch on Mondays.', mood: 'Insight' },
                  ].map((entry, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 py-2.5"
                      style={{ borderBottom: i < 2 ? '1px solid #1A1A1A' : 'none' }}
                    >
                      <div
                        className="w-1 h-1 rounded-full mt-2 shrink-0"
                        style={{ background: '#2A2A2A' }}
                        aria-hidden="true"
                      />
                      <p className="flex-1 text-xs leading-relaxed" style={{ color: 'rgba(250,250,250,0.4)' }}>
                        {entry.preview}
                      </p>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className="text-[9px] px-1.5 py-0.5 rounded"
                          style={{ background: '#1A1A1A', color: '#A1A1AA', border: '1px solid #2A2A2A' }}
                        >
                          {entry.mood}
                        </span>
                        <span className="text-[10px]" style={{ color: '#525252' }}>{entry.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
