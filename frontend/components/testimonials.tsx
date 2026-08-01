'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

const ease = [0.16, 1, 0.3, 1] as [number, number, number, number]

const testimonials = [
  {
    quote: "I've tried every journaling app. MindTrace is the first that helped me understand why I was anxious, not just that I was. The pattern detection is genuinely uncanny.",
    author: 'Priya S.',
    role: 'Product Designer',
    location: 'San Francisco',
    initials: 'PS',
  },
  {
    quote: "As a therapist, I recommend MindTrace to clients who want to journal between sessions. The weekly reports surface insights that would take weeks to uncover in traditional therapy.",
    author: 'Dr. James Okafor',
    role: 'Licensed Psychotherapist',
    location: 'London',
    initials: 'JO',
  },
  {
    quote: "The AI companion doesn't feel like a bot. It remembers everything I've shared and asks genuinely perceptive questions. Three months in and my sleep is dramatically better.",
    author: 'Marcus Chen',
    role: 'Software Engineer',
    location: 'New York',
    initials: 'MC',
  },
]

export function TestimonialsSection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <section ref={ref} className="relative py-24 lg:py-32" aria-labelledby="testimonials-heading">
      {/* Top rule */}
      <div className="absolute inset-x-0 top-0" style={{ height: '1px', background: '#1E1E1E' }} aria-hidden="true" />

      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, ease }}
          className="mb-12 lg:mb-14"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] mb-3" style={{ color: '#16C47F' }}>
            Testimonials
          </p>
          <h2
            id="testimonials-heading"
            className="text-3xl lg:text-[2.5rem] font-semibold tracking-tight text-balance"
            style={{ color: '#FAFAFA', lineHeight: 1.1, letterSpacing: '-0.02em' }}
          >
            Trusted by people who take
            <br />
            <span style={{ color: '#A1A1AA', fontWeight: 400 }}>their minds seriously.</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-3">
          {testimonials.map((t, i) => (
            <motion.figure
              key={t.author}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.55, delay: i * 0.09, ease }}
              className="rounded-2xl p-6 flex flex-col gap-5 transition-all duration-300 cursor-default"
              style={{ background: '#111111', border: '1px solid #1E1E1E' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = '#2A2A2A')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = '#1E1E1E')}
              whileHover={{ y: -2 }}
            >
              <blockquote className="flex-1">
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(250,250,250,0.55)' }}>
                  &ldquo;{t.quote}&rdquo;
                </p>
              </blockquote>
              <figcaption className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0"
                  style={{ background: '#1A1A1A', color: '#A1A1AA', border: '1px solid #2A2A2A' }}
                  aria-hidden="true"
                >
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: '#FAFAFA' }}>{t.author}</p>
                  <p className="text-[11px]" style={{ color: '#A1A1AA' }}>
                    {t.role} &middot; {t.location}
                  </p>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  )
}
