import React from 'react';
import Link from 'next/link';

export function LogoMark({ className = "w-4.5 h-4.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="8.25" stroke="#16C47F" strokeWidth="1.5" />
      <path
        d="M5 9.5 C5 9.5 6.5 6 9 6 C11.5 6 13 9.5 13 9.5"
        stroke="#16C47F"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="9" cy="11" r="1.25" fill="#16C47F" />
    </svg>
  );
}

export function Logo({ href = "/", showText = true }: { href?: string; showText?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 hover:opacity-90 transition-opacity">
      <LogoMark className="w-5 h-5 text-[#16C47F]" />
      {showText && (
        <span className="font-semibold text-sm tracking-tight text-[#FAFAFA] select-none">
          MindTrace
        </span>
      )}
    </Link>
  );
}
