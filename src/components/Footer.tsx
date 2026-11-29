'use client';

import React from 'react';

interface FooterProps {
  className?: string;
}

export default function Footer({ className = '' }: FooterProps) {
  return (
    <footer className={`w-full py-3.5 px-4 text-center text-xs text-slate-500 border-t border-slate-200/80 bg-white/70 backdrop-blur-xs mt-auto ${className}`}>
      <p className="font-medium tracking-wide">
        Design &amp; developed by{' '}
        <span className="font-bold text-[#26648E]">Internal Quality Assurance Cell</span>
      </p>
    </footer>
  );
}
