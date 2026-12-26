'use client';

import React from 'react';

interface IconProps {
  className?: string;
}

export function ChronicleIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17.5a2.5 2.5 0 0 1-2.5 2.5H7.5A2.5 2.5 0 0 1 5 19.5v-15Z" fill="#FEF3C7" stroke="currentColor" strokeWidth="2" />
      <path d="M5 18.5A2.5 2.5 0 0 1 7.5 16H19" stroke="currentColor" strokeWidth="2" />
      <path d="M9 6.5h6M9 10h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M15 2v6l-1.5-1.2L12 8V2" fill="#D97706" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function LifeIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="4" fill="#FDE68A" stroke="currentColor" strokeWidth="2" />
      <path d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5" fill="#A7F3D0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function AssetsIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <ellipse cx="12" cy="7" rx="7" ry="3" fill="#FDE047" stroke="currentColor" strokeWidth="2" />
      <path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7" fill="#FACC15" stroke="currentColor" strokeWidth="2" />
      <path d="M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" fill="#EAB308" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function NationIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M3 10l9-6 9 6H3Z" fill="#FDE68A" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M6 10v8M10 10v8M14 10v8M18 10v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <rect x="3" y="18" width="18" height="3" rx="1" fill="#D6D3D1" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function ParentsIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9Z" fill="#FEF3C7" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <rect x="9.5" y="13" width="5" height="8" rx="1" fill="#D97706" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function RomanceIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M12 20.5S4 15.2 4 9.5A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20 9.5c0 5.7-8 11-8 11Z" fill="#FDA4AF" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function FriendsIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="9" cy="8.5" r="3.2" fill="#BAE6FD" stroke="currentColor" strokeWidth="2" />
      <circle cx="16" cy="9.5" r="2.6" fill="#FDE68A" stroke="currentColor" strokeWidth="2" />
      <path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" fill="#7DD3FC" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M14.5 14.5c2.2.3 4.5 1.8 4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function EduIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M2 9.5L12 4.5l10 5-10 5-10-5Z" fill="#6EE7B7" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M6 11.8V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M20 10.5V16" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function HustleIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M13 2L4.5 13.5H12L11 22l8.5-11.5H12L13 2Z" fill="#FDE047" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function CareerIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="3" y="7" width="18" height="13" rx="2.5" fill="#E7E5E4" stroke="currentColor" strokeWidth="2" />
      <path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2" stroke="currentColor" strokeWidth="2" />
      <path d="M3 12.5h18" stroke="currentColor" strokeWidth="2" />
      <rect x="10.5" y="11" width="3" height="3" rx="0.5" fill="#D97706" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function LawsIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M12 3v18M6 21h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M5 7h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M5 7l-2.5 5.5h5L5 7ZM19 7l-2.5 5.5h5L19 7Z" fill="#FDE68A" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function MigrationIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="10.5" cy="13" r="7.5" fill="#BAE6FD" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="10.5" cy="13" rx="3.4" ry="7.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3.3 13h14.4M4.8 9.2h11.4M4.8 16.8h11.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path
        d="M14.5 5.2l6.2-1.8-2.6 5.8-1.3-1.8-2.6 1.5.9-2.2-1.6-1.5Z"
        fill="#F59E0B"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function QuestionIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#FDE68A" stroke="currentColor" strokeWidth="2" />
      <path
        d="M9.5 9.25a2.5 2.5 0 0 1 4.9.7c0 1.4-1.6 1.85-2.1 2.55-.2.3-.3.65-.3 1.25"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="16.8" r="1.1" fill="currentColor" />
    </svg>
  );
}


export function HealthIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.5 2.7c0 5.4-7.5 10-7.5 10Z" fill="#FECDD3" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M8.5 12.5h2l1-2 1.5 4 1-2h1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SocialIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="6" y="2.5" width="12" height="19" rx="3" fill="#E0F2FE" stroke="currentColor" strokeWidth="2" />
      <path d="M9.5 6.5h5M9.5 10h5M9.5 13.5h3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="18" r="1" fill="currentColor" />
    </svg>
  );
}

export function NewsIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H17a1.5 1.5 0 0 1 1.5 1.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5.5Z" fill="#FEF3C7" stroke="currentColor" strokeWidth="2" />
      <path d="M18.5 8H20a1 1 0 0 1 1 1v9a2 2 0 0 1-2 2h-2.5" stroke="currentColor" strokeWidth="2" />
      <rect x="7.5" y="7.5" width="7.5" height="3.5" rx="0.7" fill="#F59E0B" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7.5 14h7.5M7.5 17h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
