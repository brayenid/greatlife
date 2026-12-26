'use client';

import React from 'react';

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const BG_PALETTE = ['#FEE2E2', '#FEF3C7', '#D1FAE5', '#E0F2FE', '#EDE9FE', '#FCE7F3', '#F5EFE4'];
const SHIRT_PALETTE = ['#B91C1C', '#1C1917', '#047857', '#1D4ED8', '#7C3AED', '#B45309', '#334155'];
const SKIN_PALETTE = ['#F1D5BD', '#E5BFA0', '#D4A373', '#B6865D', '#8D5B3C'];

export interface SocialAvatarProps {
  handle: string;
  kind?: 'praise' | 'criticism' | 'endorse' | 'collab' | 'question' | 'comment';
  size?: number;
}

export function SocialAvatar({ handle, kind = 'comment', size = 28 }: SocialAvatarProps) {
  const h = hashStr(handle.toLowerCase());
  const bg = BG_PALETTE[h % BG_PALETTE.length];
  const shirt = SHIRT_PALETTE[(h >> 3) % SHIRT_PALETTE.length];
  const skin = SKIN_PALETTE[(h >> 6) % SKIN_PALETTE.length];

  const isBrand = kind === 'endorse' || /brand|store|corp|official|id$/i.test(handle);
  const isWatchdog = kind === 'criticism' || /watchdog|kritis|pedas|buzzer|oposisi/i.test(handle);
  const isCreator = kind === 'collab' || /creator|media|podcast|tv/i.test(handle);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="rounded-full shrink-0 border border-stone-300"
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="18" fill={isWatchdog ? '#1C1917' : bg} />

      {isBrand ? (
        // Brand / Storefront Emblem
        <g>
          <rect x="9" y="14" width="18" height="13" rx="2.5" fill="#1C1917" />
          <path d="M8 15 L10 10 H26 L28 15 Z" fill="#D97706" />
          <rect x="15" y="19" width="6" height="8" rx="1" fill="#FAF7F0" />
          <circle cx="28" cy="9" r="4" fill="#047857" />
          <path d="M26.5 9 L27.6 10.1 L29.7 7.9" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : isWatchdog ? (
        // Anonymous Watchdog / Critic Silhouette with Cap & Visor
        <g>
          <path d="M8 34 C9 26 13 24 18 24 C23 24 27 26 28 34 Z" fill="#57534E" />
          <ellipse cx="18" cy="15.5" rx="5.2" ry="6" fill="#D6D3D1" />
          <path d="M12 13.5 C12.5 9.5 23.5 9.5 24 13.5 Z" fill="#B91C1C" />
          <rect x="11" y="13" width="14" height="2" rx="1" fill="#B91C1C" />
          <rect x="13.5" y="15.2" width="9" height="2.4" rx="1.2" fill="#1C1917" />
        </g>
      ) : (
        // Faceless Minimalist Human Silhouette (Netizen / Creator / Collab)
        <g>
          <path d="M7 34 C8 26 12.5 23.5 18 23.5 C23.5 23.5 28 26 29 34 Z" fill={shirt} />
          <rect x="16" y="20" width="4" height="4" rx="1.5" fill={skin} />
          <ellipse cx="18" cy="14.5" rx="5.2" ry="6" fill={skin} />
          {/* Hair / headwear variation */}
          {h % 3 === 0 ? (
            <path d="M12.5 13 C13 8.5 23 8.5 23.5 13 C21.5 11 14.5 11 12.5 13 Z" fill="#1C1917" />
          ) : h % 3 === 1 ? (
            <path d="M12 15 C12 8 24 8 24 15 C24 11.5 12 11.5 12 15 Z" fill="#44403C" />
          ) : (
            <path d="M13 12.5 C14 9 22 9 23 12.5 Z" fill="#78350F" />
          )}
          {isCreator && (
            <>
              <circle cx="28" cy="9" r="4" fill="#2563EB" />
              <path d="M26.5 9 L27.6 10.1 L29.7 7.9" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </>
          )}
        </g>
      )}
    </svg>
  );
}
