import React from 'react';

/** Genie Spark R — ResumeGenie brand mark (chosen 2026-12-17). */
export const Logo: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" className={`${className} shrink-0`} role="img" aria-label="ResumeGenie logo">
    <defs>
      <linearGradient id="rg-logo-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#d4af37" />
        <stop offset="1" stopColor="#f6e27a" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="30" fill="#0a1128" />
    <circle cx="32" cy="32" r="28" fill="none" stroke="url(#rg-logo-gold)" strokeWidth="2.5" />
    <path d="M22 44V20h11a8 8 0 010 16h-6l9 8" fill="none" stroke="url(#rg-logo-gold)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M45 14l1.5 4 4 1.5-4 1.5L45 25l-1.5-4-4-1.5 4-1.5z" fill="#f6e27a" />
  </svg>
);
