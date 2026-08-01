'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

const ease = [0.16, 1, 0.3, 1] as [number, number, number, number]

export function PrivacySection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <section id="privacy" ref={ref} className="relative py-24 lg:py-32" aria-labelledby="privacy-heading">
      {/* Top rule */}
      <div
        className="absolute inset-x-0 top-0"
        style={{ height: '1px', background: '#1E1E1E' }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-6xl px-5 lg:px-8">

        {/* Header — editorial width constraint */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, ease }}
          className="max-w-xl mb-14 lg:mb-16"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] mb-3" style={{ color: '#16C47F' }}>
            Privacy
          </p>
          <h2
            id="privacy-heading"
            className="text-3xl lg:text-[2.5rem] font-semibold tracking-tight text-balance mb-4"
            style={{ color: '#FAFAFA', lineHeight: 1.1, letterSpacing: '-0.02em' }}
          >
            Privacy is not a feature.
            <br />
            <span style={{ color: '#A1A1AA', fontWeight: 400 }}>{"It's the architecture."}</span>
          </h2>
          <p className="text-base leading-relaxed" style={{ color: '#A1A1AA' }}>
            Mental health data is the most sensitive data that exists. We didn&apos;t add privacy
            as an afterthought — we built the entire system so it&apos;s structurally impossible
            for anyone, including us, to read your journal.
          </p>
        </motion.div>

        {/* Content: principles + data flow */}
        <div className="grid lg:grid-cols-[1fr_360px] gap-10 lg:gap-16 items-start">

          {/* Principles — 2x2 grid */}
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              {
                title: 'On-device AI processing',
                body: 'All analysis — emotion detection, pattern recognition, weekly reports — runs locally. The model never phones home.',
              },
              {
                title: 'Zero-knowledge auth',
                body: 'Your JWT token never contains personal data. Even if intercepted, there is nothing useful inside it.',
              },
              {
                title: 'Local-first storage',
                body: 'Journals live on your device in an encrypted local database. There is no cloud backup unless you explicitly enable it.',
              },
              {
                title: 'Full data portability',
                body: 'Export everything in open formats. Delete your account and all data is gone permanently — no recovery, no traces.',
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.08 + i * 0.08, ease }}
                className="rounded-2xl p-5 flex flex-col gap-3 transition-all duration-300"
                style={{ background: '#111111', border: '1px solid #1E1E1E' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = '#2A2A2A')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = '#1E1E1E')}
              >
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: '#16C47F' }}
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-semibold mb-1.5" style={{ color: '#FAFAFA' }}>{item.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: '#A1A1AA' }}>{item.body}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Data flow diagram */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.65, delay: 0.18, ease }}
          >
            <div
              className="rounded-2xl p-5"
              style={{ background: '#111111', border: '1px solid #1E1E1E' }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] mb-5" style={{ color: '#16C47F' }}>
                Data flow
              </p>

              <div className="flex flex-col gap-1.5" aria-label="Data flow: everything stays on your device">
                {/* Local nodes */}
                {[
                  { label: 'Your device',    sub: 'Journal entries, AI model, auth',  color: '#16C47F',  indent: 0 },
                  { label: 'Local MongoDB',  sub: 'Encrypted on-device database',     color: '#5EEAD4',  indent: 1 },
                  { label: 'Groq AI (local)', sub: 'FastAPI · runs offline',          color: '#A1A1AA',  indent: 1 },
                ].map((node, i) => (
                  <div key={node.label}>
                    <div
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
                      style={{
                        background: 'rgba(22,196,127,0.04)',
                        border: '1px solid rgba(22,196,127,0.12)',
                        marginLeft: `${node.indent * 20}px`,
                      }}
                    >
                      <div
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ background: node.color }}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-xs font-medium" style={{ color: '#FAFAFA' }}>{node.label}</p>
                        <p className="text-[10px] mt-0.5" style={{ color: '#525252' }}>{node.sub}</p>
                      </div>
                    </div>
                    {i < 2 && (
                      <div
                        className="w-px h-1.5 mx-5"
                        style={{ background: 'rgba(22,196,127,0.15)' }}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                ))}

                {/* Boundary */}
                <div className="flex items-center gap-2 my-3">
                  <div className="flex-1 h-px" style={{ background: '#1E1E1E' }} />
                  <span className="text-[10px] px-2" style={{ color: '#525252' }}>boundary</span>
                  <div className="flex-1 h-px" style={{ background: '#1E1E1E' }} />
                </div>

                {/* Blocked node */}
                <div
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl opacity-40"
                  style={{ background: '#0F0F0F', border: '1px solid #1E1E1E' }}
                >
                  <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: '#525252' }} aria-hidden="true" />
                  <div className="flex items-center gap-2">
                    <p className="text-xs" style={{ color: '#A1A1AA' }}>MindTrace servers</p>
                    <span
                      className="text-[9px] px-1.5 py-0.5 rounded"
                      style={{ background: '#1A1A1A', color: '#525252' }}
                    >
                      no access
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Trust badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="flex flex-wrap gap-2 mt-4"
              aria-label="Trust certifications"
            >
              {['Open Source', 'Zero Telemetry', 'GDPR', 'No Data Sales', 'Local-First'].map((badge) => (
                <div
                  key={badge}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px]"
                  style={{ background: '#111111', border: '1px solid #1E1E1E', color: '#A1A1AA' }}
                >
                  <div className="w-1 h-1 rounded-full" style={{ background: '#16C47F', opacity: 0.6 }} aria-hidden="true" />
                  {badge}
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
