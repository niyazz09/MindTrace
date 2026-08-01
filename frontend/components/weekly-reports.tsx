'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

const ease = [0.16, 1, 0.3, 1] as [number, number, number, number]

const weekData = [
  { day: 'M', score: 62 },
  { day: 'T', score: 74 },
  { day: 'W', score: 51 },
  { day: 'T', score: 83 },
  { day: 'F', score: 69 },
  { day: 'S', score: 91 },
  { day: 'S', score: 87 },
]

export function WeeklyReportsSection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <section id="reports" ref={ref} className="relative py-24 lg:py-32" aria-labelledby="reports-heading">
      {/* Horizontal rule */}
      <div
        className="absolute inset-x-0 top-0"
        style={{ height: '1px', background: '#1E1E1E' }}
        aria-hidden="true"
      />
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">

          {/* ── Left: report card visual ── */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.65, ease }}
          >
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                background: '#111111',
                border: '1px solid #1E1E1E',
                boxShadow: '0 32px 80px rgba(0,0,0,0.5)',
              }}
            >
              {/* Report header */}
              <div
                className="px-5 py-4 flex items-center justify-between"
                style={{ borderBottom: '1px solid #1E1E1E' }}
              >
                <div>
                  <p className="text-sm font-medium" style={{ color: '#FAFAFA' }}>Weekly Report</p>
                  <p className="text-[11px] mt-0.5" style={{ color: '#A1A1AA' }}>Jul 28 – Aug 3, 2026</p>
                </div>
                <span
                  className="text-[10px] px-2.5 py-1 rounded-full"
                  style={{ background: 'rgba(22,196,127,0.07)', color: '#16C47F', border: '1px solid rgba(22,196,127,0.15)' }}
                >
                  Ready
                </span>
              </div>

              <div className="p-5 flex flex-col gap-5">

                {/* Mood chart */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-medium" style={{ color: '#FAFAFA' }}>Mood trend</p>
                    <p className="text-[11px]" style={{ color: '#16C47F' }}>+8% vs last week</p>
                  </div>
                  <div
                    className="flex items-end gap-2"
                    style={{ height: '72px' }}
                    role="img"
                    aria-label="Weekly mood trend chart"
                  >
                    {weekData.map((d, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                        <motion.div
                          className="w-full rounded-sm"
                          style={{
                            background: d.score >= 80 ? '#16C47F' : '#2A2A2A',
                            opacity: d.score >= 80 ? 0.75 : 1,
                            transformOrigin: 'bottom',
                            height: `${(d.score / 100) * 60}px`,
                          }}
                          initial={{ scaleY: 0 }}
                          animate={inView ? { scaleY: 1 } : {}}
                          transition={{ duration: 0.45, delay: 0.25 + i * 0.06, ease }}
                          title={`${d.day}: ${d.score}/100`}
                        />
                        <span className="text-[9px]" style={{ color: '#525252' }}>{d.day}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] mt-1" style={{ color: '#525252' }}>Average: 74/100</p>
                </div>

                {/* Observations */}
                <div>
                  <p className="text-xs font-medium mb-2.5" style={{ color: '#FAFAFA' }}>Observations</p>
                  <ul className="flex flex-col gap-2" role="list">
                    {[
                      'Emotional resilience up 18% compared to last week.',
                      'Sleep quality correlates with Tuesday productivity — consistent for 5 weeks.',
                      'Gratitude expressions 3× higher on weekends — a genuinely healthy pattern.',
                    ].map((obs, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -8 }}
                        animate={inView ? { opacity: 1, x: 0 } : {}}
                        transition={{ duration: 0.4, delay: 0.45 + i * 0.08 }}
                        className="flex items-start gap-2.5 text-xs leading-relaxed"
                        style={{ color: '#A1A1AA' }}
                      >
                        <span
                          className="w-1 h-1 rounded-full mt-1.5 shrink-0"
                          style={{ background: '#3A3A3A' }}
                          aria-hidden="true"
                        />
                        {obs}
                      </motion.li>
                    ))}
                  </ul>
                </div>

                {/* Suggestions */}
                <div>
                  <p className="text-xs font-medium mb-2.5" style={{ color: '#FAFAFA' }}>Suggestions for next week</p>
                  <div className="flex flex-col gap-2">
                    {[
                      '5-min breathing before Monday stand-ups — interrupts the anticipatory anxiety cycle.',
                      'Your creative energy peaks at 10 AM. Protect that window.',
                      'Keep the journaling streak. It predicts better long-term mood outcomes.',
                    ].map((rec, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 5 }}
                        animate={inView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 0.35, delay: 0.6 + i * 0.07 }}
                        className="rounded-lg px-3 py-2.5"
                        style={{ background: '#0F0F0F', border: '1px solid #1E1E1E' }}
                      >
                        <p className="text-xs leading-relaxed" style={{ color: '#A1A1AA' }}>{rec}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Summary */}
                <div
                  className="rounded-xl px-4 py-3.5"
                  style={{ background: 'rgba(22,196,127,0.04)', border: '1px solid rgba(22,196,127,0.1)' }}
                >
                  <p className="text-[10px] uppercase tracking-[0.12em] mb-1.5" style={{ color: '#16C47F' }}>
                    Summary
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: 'rgba(250,250,250,0.5)' }}>
                    A strong week. You showed up even when it was hard, processed difficult emotions
                    with growing sophistication, and maintained your streak through Wednesday. The trajectory is real.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── Right copy ── */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.65, delay: 0.08, ease }}
            className="flex flex-col gap-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: '#5EEAD4' }}>
              Weekly Reports
            </p>
            <h2
              id="reports-heading"
              className="text-3xl lg:text-[2.5rem] font-semibold tracking-tight text-balance"
              style={{ color: '#FAFAFA', lineHeight: 1.1, letterSpacing: '-0.02em' }}
            >
              Your week,
              <br />
              <span style={{ color: '#A1A1AA', fontWeight: 400 }}>told back to you honestly.</span>
            </h2>
            <p className="text-base leading-relaxed text-pretty" style={{ color: '#A1A1AA' }}>
              Every Sunday, MindTrace writes you a personal report. Not a spreadsheet — a narrative
              that traces the arc of your emotional week and hands you something concrete for the
              week ahead.
            </p>

            <div className="flex flex-col gap-5 pt-2">
              {[
                {
                  num: '01',
                  title: 'Mood trajectory',
                  body: 'Day-by-day visualization of how you moved through the week — and what drove the peaks and valleys.',
                },
                {
                  num: '02',
                  title: 'Pattern observations',
                  body: 'Drawn from your writing style, word choice, and behavioral data — surfaced only when they become meaningful.',
                },
                {
                  num: '03',
                  title: 'Three concrete suggestions',
                  body: 'Not vague advice. Specific, evidence-based actions tailored to the exact patterns you showed this week.',
                },
              ].map((item) => (
                <div key={item.num} className="flex gap-4">
                  <span
                    className="text-[11px] font-mono mt-0.5 shrink-0 w-6"
                    style={{ color: '#3A3A3A' }}
                  >
                    {item.num}
                  </span>
                  <div>
                    <p className="text-sm font-medium mb-0.5" style={{ color: '#FAFAFA' }}>{item.title}</p>
                    <p className="text-sm leading-relaxed" style={{ color: '#A1A1AA' }}>{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
