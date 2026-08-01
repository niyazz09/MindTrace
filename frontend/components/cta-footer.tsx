'use client'

import Link from 'next/link'
import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'

const ease = [0.16, 1, 0.3, 1] as [number, number, number, number]

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  )
}

function LogoMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="8.25" stroke="#16C47F" strokeWidth="1.5" />
      <path d="M5 9.5 C5 9.5 6.5 6 9 6 C11.5 6 13 9.5 13 9.5" stroke="#16C47F" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="9" cy="11" r="1.25" fill="#16C47F" />
    </svg>
  )
}

const footerLinks = {
  Product: ['Features', 'Dashboard', 'AI Companion', 'Reports'],
  Resources: ['Documentation', 'GitHub', 'Changelog', 'Status'],
  Company: ['About', 'Blog', 'Careers', 'Contact'],
  Legal: ['Privacy Policy', 'Terms', 'Security'],
}

export function CTASection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <section
      ref={ref}
      className="relative py-28 lg:py-40 overflow-hidden"
      aria-labelledby="cta-heading"
      style={{ borderTop: '1px solid #1E1E1E', borderBottom: '1px solid #1E1E1E' }}
    >
      {/* Quiet dot grid — same as hero, no gradient blobs */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.018]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.15) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-2xl px-5 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.65, ease }}
          className="flex flex-col items-center gap-6 lg:gap-7"
        >
          {/* Mark */}
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center"
            style={{ background: '#111111', border: '1px solid #1E1E1E' }}
            aria-hidden="true"
          >
            <LogoMark />
          </div>

          <h2
            id="cta-heading"
            className="font-semibold tracking-tight text-balance"
            style={{
              fontSize: 'clamp(2rem, 4.5vw, 3.25rem)',
              lineHeight: 1.1,
              color: '#FAFAFA',
              letterSpacing: '-0.025em',
            }}
          >
            Begin your journey.
            <br />
            <span style={{ color: '#A1A1AA', fontWeight: 400 }}>One entry at a time.</span>
          </h2>

          <p
            className="text-base lg:text-[17px] leading-relaxed text-pretty max-w-md"
            style={{ color: '#A1A1AA' }}
          >
            Free forever. Private by design. No account required to start.
            Your first journal entry is waiting.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 items-center">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium transition-all duration-200 group cursor-pointer"
              style={{ background: '#16C47F', color: '#000000' }}
              onMouseEnter={e => {
                ;(e.currentTarget as HTMLElement).style.background = '#12B070'
              }}
              onMouseLeave={e => {
                ;(e.currentTarget as HTMLElement).style.background = '#16C47F'
              }}
            >
              Start journaling free
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <Link
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm transition-all duration-200 cursor-pointer"
              style={{ color: '#A1A1AA', border: '1px solid #1E1E1E', background: 'transparent' }}
              onMouseEnter={e => {
                ;(e.currentTarget as HTMLElement).style.color = '#FAFAFA'
                ;(e.currentTarget as HTMLElement).style.borderColor = '#3A3A3A'
              }}
              onMouseLeave={e => {
                ;(e.currentTarget as HTMLElement).style.color = '#A1A1AA'
                ;(e.currentTarget as HTMLElement).style.borderColor = '#1E1E1E'
              }}
            >
              <GithubIcon className="w-4 h-4" />
              View on GitHub
            </Link>
          </div>

          <p className="text-xs" style={{ color: '#525252' }}>
            No credit card. No cloud uploads. No compromise.
          </p>
        </motion.div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="relative py-14 lg:py-16" aria-label="Site footer">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 mb-10">

          {/* Brand */}
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-4">
            <a href="#" className="flex items-center gap-2.5" aria-label="MindTrace home">
              <LogoMark />
              <span style={{ color: '#FAFAFA', fontWeight: 600, fontSize: '14px', letterSpacing: '-0.02em' }}>
                MindTrace
              </span>
            </a>
            <p className="text-xs leading-relaxed max-w-[160px]" style={{ color: '#525252' }}>
              AI-powered emotional intelligence. Built with FastAPI, MongoDB &amp; Groq.
            </p>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 w-fit text-xs transition-colors"
              style={{ color: '#525252' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#A1A1AA')}
              onMouseLeave={e => (e.currentTarget.style.color = '#525252')}
              aria-label="GitHub (opens in new tab)"
            >
              <GithubIcon className="w-3.5 h-3.5" />
              GitHub
            </a>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group} className="flex flex-col gap-3">
              <p className="text-[11px] font-semibold" style={{ color: '#FAFAFA' }}>
                {group}
              </p>
              <ul className="flex flex-col gap-2" role="list">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-xs transition-colors"
                      style={{ color: '#525252' }}
                      onMouseEnter={e => (e.currentTarget.style.color = '#A1A1AA')}
                      onMouseLeave={e => (e.currentTarget.style.color = '#525252')}
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-8"
          style={{ borderTop: '1px solid #1E1E1E' }}
        >
          <p className="text-[11px]" style={{ color: '#525252' }}>
            &copy; 2026 MindTrace. Open source. Built in public.
          </p>
          <div className="flex items-center gap-1.5 text-[11px]" style={{ color: '#525252' }}>
            <span className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: '#16C47F' }} aria-hidden="true" />
            All systems operational
          </div>
        </div>
      </div>
    </footer>
  )
}
