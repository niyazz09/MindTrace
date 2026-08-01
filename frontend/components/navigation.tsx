'use client'

import { useState } from 'react'
import { motion, useScroll, useMotionValueEvent } from 'framer-motion'
import Link from 'next/link'

function LogoMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="8.25" stroke="#16C47F" strokeWidth="1.5" />
      <path
        d="M5 9.5 C5 9.5 6.5 6 9 6 C11.5 6 13 9.5 13 9.5"
        stroke="#16C47F"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="9" cy="11" r="1.25" fill="#16C47F" />
    </svg>
  )
}

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  )
}

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'Dashboard', href: '#dashboard' },
  { label: 'AI Companion', href: '#companion' },
  { label: 'Privacy', href: '#privacy' },
]

export function Navigation() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 16))

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 inset-x-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(9,9,9,0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(16px) saturate(180%)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(16px) saturate(180%)' : 'none',
        borderBottom: scrolled ? '1px solid #1E1E1E' : '1px solid transparent',
      }}
    >
      <nav
        className="mx-auto max-w-6xl px-5 lg:px-8 h-14 flex items-center justify-between"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <a href="#" className="flex items-center gap-2.5" aria-label="MindTrace home">
          <LogoMark />
          <span style={{ color: '#FAFAFA', fontWeight: 600, fontSize: '14px', letterSpacing: '-0.02em' }}>
            MindTrace
          </span>
        </a>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-0.5" role="list">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="px-3.5 py-1.5 rounded-md text-[13px] transition-colors duration-150"
                style={{ color: '#A1A1AA' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#FAFAFA')}
                onMouseLeave={e => (e.currentTarget.style.color = '#A1A1AA')}
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-md text-[13px] flex items-center gap-1.5 transition-colors duration-150"
              style={{ color: '#A1A1AA' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#FAFAFA')}
              onMouseLeave={e => (e.currentTarget.style.color = '#A1A1AA')}
              aria-label="GitHub (opens in new tab)"
            >
              <GithubIcon className="w-3.5 h-3.5" />
              GitHub
            </a>
          </li>
        </ul>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-2">
          <Link
            href="/login"
            className="px-3.5 py-1.5 rounded-md text-[13px] transition-colors duration-150"
            style={{ color: '#A1A1AA' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#FAFAFA')}
            onMouseLeave={e => (e.currentTarget.style.color = '#A1A1AA')}
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="px-4 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-200"
            style={{
              background: '#16C47F',
              color: '#000000',
            }}
            onMouseEnter={e => {
              ;(e.currentTarget as HTMLElement).style.background = '#12B070'
            }}
            onMouseLeave={e => {
              ;(e.currentTarget as HTMLElement).style.background = '#16C47F'
            }}
          >
            Get started
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-2 rounded-md"
          style={{ color: '#A1A1AA' }}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-label="Toggle menu"
        >
          <div className="w-4 flex flex-col gap-[5px]">
            <motion.span
              animate={mobileOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
              className="block h-px bg-current"
            />
            <motion.span
              animate={mobileOpen ? { opacity: 0 } : { opacity: 1 }}
              className="block h-px bg-current"
            />
            <motion.span
              animate={mobileOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
              className="block h-px bg-current"
            />
          </div>
        </button>
      </nav>

      {/* Mobile panel */}
      <motion.div
        initial={false}
        animate={{ height: mobileOpen ? 'auto' : 0, opacity: mobileOpen ? 1 : 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden md:hidden"
        style={{ borderTop: '1px solid #1E1E1E', background: '#090909' }}
      >
        <div className="px-5 py-4 flex flex-col gap-0.5">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="py-2 text-sm transition-colors"
              style={{ color: '#A1A1AA' }}
              onClick={() => setMobileOpen(false)}
              onMouseEnter={e => (e.currentTarget.style.color = '#FAFAFA')}
              onMouseLeave={e => (e.currentTarget.style.color = '#A1A1AA')}
            >
              {link.label}
            </a>
          ))}
          <div className="flex gap-2 mt-3 pt-3" style={{ borderTop: '1px solid #1E1E1E' }}>
            <Link
              href="/login"
              className="flex-1 py-2 text-sm rounded-lg transition-colors text-center"
              style={{ color: '#A1A1AA', border: '1px solid #1E1E1E' }}
              onClick={() => setMobileOpen(false)}
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="flex-1 py-2 text-sm rounded-lg font-medium text-center"
              style={{ background: '#16C47F', color: '#000000' }}
              onClick={() => setMobileOpen(false)}
            >
              Get started
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.header>
  )
}
