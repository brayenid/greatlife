'use client';

import React from 'react';
import { CareerId } from '@/types/game';

interface LayeredPortraitProps {
  age: number;
  gender?: 'male' | 'female';
  countryId?: string;
  seed?: string;
  health: number;
  stress: number;
  careerId: CareerId;
  hasScar: boolean;
  mood: 'neutral' | 'tense' | 'happy' | 'danger';
  size?: number;
}

function hashSeed(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

const CASUAL_OUTFITS = ['#334155', '#0F766E', '#9A3412', '#1E40AF', '#6B21A8', '#3F6212', '#9D174D'];

export interface LeaderAvatarPreset {
  seed: string;
  label: string;
  region: string;
  gender: 'male' | 'female';
}

export const LEADER_AVATAR_PRESETS: LeaderAvatarPreset[] = [
  { seed: 'leader:proklamator', label: 'Proklamator', region: 'Indonesia', gender: 'male' },
  { seed: 'leader:negarawan_id', label: 'Negarawan ID', region: 'Indonesia', gender: 'male' },
  { seed: 'leader:us_classic', label: 'Presiden AS', region: 'Amerika', gender: 'male' },
  { seed: 'leader:us_modern', label: 'Orator AS', region: 'Amerika', gender: 'male' },
  { seed: 'leader:eu_chancellor', label: 'Kanselir', region: 'Eropa', gender: 'female' },
  { seed: 'leader:uk_pm', label: 'PM Klasik', region: 'Britania', gender: 'male' },
  { seed: 'leader:commander', label: 'Komandan', region: 'Strategis', gender: 'male' },
  { seed: 'leader:asia_tech', label: 'Teknokrat', region: 'Asia', gender: 'male' },
];

function renderLeaderPresetSvg(presetId: string, size: number) {
  const configs: Record<string, {
    bg: string; skin: string; suit: string; tie: string; hair: string;
    peci?: boolean; glasses?: boolean; bowTie?: boolean; stars?: boolean;
    hairStyle: 'parted' | 'silver_wave' | 'short_fade' | 'bob' | 'bald_sides' | 'slick';
  }> = {
    proklamator: { bg: '#FEF3C7', skin: '#D9A679', suit: '#E7E5E4', tie: '#1C1917', hair: '#1C1917', peci: true, glasses: true, hairStyle: 'parted' },
    negarawan_id: { bg: '#FEE2E2', skin: '#C68B59', suit: '#1C1917', tie: '#B91C1C', hair: '#1C1917', peci: true, hairStyle: 'parted' },
    us_classic: { bg: '#DBEAFE', skin: '#F5D0B5', suit: '#1E3A8A', tie: '#DC2626', hair: '#D6D3D1', hairStyle: 'silver_wave' },
    us_modern: { bg: '#E0F2FE', skin: '#9E6B43', suit: '#1E293B', tie: '#2563EB', hair: '#292524', hairStyle: 'short_fade' },
    eu_chancellor: { bg: '#EDE9FE', skin: '#F8DBC4', suit: '#0F766E', tie: '#FDE68A', hair: '#C29B61', hairStyle: 'bob' },
    uk_pm: { bg: '#F5EFE4', skin: '#F5D0B5', suit: '#292524', tie: '#B91C1C', hair: '#A8A29E', bowTie: true, hairStyle: 'bald_sides' },
    commander: { bg: '#DCFCE7', skin: '#D9A679', suit: '#14532D', tie: '#D97706', hair: '#1C1917', stars: true, hairStyle: 'slick' },
    asia_tech: { bg: '#F1F5F9', skin: '#F1CFAF', suit: '#334155', tie: '#D97706', hair: '#1C1917', glasses: true, hairStyle: 'parted' },
  };
  const c = configs[presetId] ?? configs.proklamator;
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="rounded-xl shrink-0">
      <rect width="80" height="80" rx="14" fill={c.bg} />
      <circle cx="40" cy="44" r="30" fill="#FFFFFF" fillOpacity="0.45" />
      {/* Suit / Shoulders */}
      <path d="M12 80 C14 60, 24 54, 40 54 C56 54, 66 60, 68 80 Z" fill={c.suit} />
      {/* White shirt V & Tie */}
      <path d="M33 54 L40 67 L47 54 Z" fill="#FAF7F0" />
      {c.bowTie ? (
        <path d="M34 57 L40 60 L46 57 L46 63 L40 60 L34 63 Z" fill={c.tie} />
      ) : (
        <path d="M40 57 L37.5 72 L40 76 L42.5 72 Z" fill={c.tie} />
      )}
      {c.stars && (
        <>
          <circle cx="23" cy="63" r="2.2" fill="#F59E0B" />
          <circle cx="57" cy="63" r="2.2" fill="#F59E0B" />
          <rect x="20" y="69" width="8" height="3" rx="1" fill="#F59E0B" />
        </>
      )}
      {/* Neck & Head */}
      <rect x="35" y="45" width="10" height="11" rx="4" fill={c.skin} />
      <ellipse cx="40" cy="34" rx="14" ry="16" fill={c.skin} />
      {/* Hair / Headwear */}
      {c.peci ? (
        <path d="M25 25 C25 14, 55 14, 55 25 L54 27 H26 Z" fill="#18181B" />
      ) : c.hairStyle === 'silver_wave' ? (
        <path d="M24 31 C24 14, 56 14, 56 30 C52 21, 32 20, 24 31 Z" fill={c.hair} />
      ) : c.hairStyle === 'bob' ? (
        <path d="M23 39 C22 16, 58 16, 57 39 C54 26, 26 26, 23 39 Z" fill={c.hair} />
      ) : c.hairStyle === 'bald_sides' ? (
        <>
          <path d="M25 29 C25 23, 29 22, 30 28 Z" fill={c.hair} />
          <path d="M55 29 C55 23, 51 22, 50 28 Z" fill={c.hair} />
        </>
      ) : (
        <path d="M25 30 C25 15, 55 15, 55 30 C50 22, 30 22, 25 30 Z" fill={c.hair} />
      )}
      {/* Eyes, Brows & Smile */}
      <circle cx="34.5" cy="34" r="1.6" fill="#1C1917" />
      <circle cx="45.5" cy="34" r="1.6" fill="#1C1917" />
      <path d="M35.5 42 Q40 45 44.5 42" stroke="#7C2D12" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      {c.glasses && (
        <g stroke="#1C1917" strokeWidth="1.5" fill="none">
          <rect x="29" y="30.5" width="9.5" height="6.5" rx="2" />
          <rect x="41.5" y="30.5" width="9.5" height="6.5" rx="2" />
          <line x1="38.5" y1="33.5" x2="41.5" y2="33.5" />
        </g>
      )}
    </svg>
  );
}

function LayeredPortraitInner({
  age,
  gender = 'male',
  countryId = 'nusantara',
  seed = 'default',
  health,
  stress,
  careerId,
  hasScar,
  mood,
  size = 72,
}: LayeredPortraitProps) {
  if (seed.startsWith('leader:')) {
    return renderLeaderPresetSvg(seed.slice(7), size);
  }
  const h = hashSeed(seed);
  const hairStyle = h % 5; // 5 distinct hairstyles per gender
  const beardStyle = gender === 'male' && age >= 26 ? h % 4 : 0; // 0: none, 1: full stubble, 2: goatee
  const hasEarrings = gender === 'female' && age >= 15 && h % 2 === 0;
  const hasNecklace = gender === 'female' && age >= 18 && h % 3 === 0 && careerId === 'unemployed';
  const glassesStyle = h % 2; // 0: rectangular, 1: round
  const casualGlasses = age >= 12 && h % 4 === 0;

  const isBaby = age < 4;
  const isSenior = age >= 62;
  const isMiddle = age >= 42 && age < 62;
  const isTired = !isBaby && (stress >= 65 || health <= 40);

  const nusantaraSkins = ['#E8BE96', '#D9A679', '#C68B59', '#9E6B43', '#7A4E2D'];
  const baseSkin =
    countryId === 'nordland'
      ? '#F8DBC4'
      : countryId === 'aurelia'
        ? '#F1C9A5'
        : countryId === 'valdoria'
          ? '#F5D5BC'
          : nusantaraSkins[h % nusantaraSkins.length];

  const baseHair =
    countryId === 'nordland'
      ? hairStyle % 2 === 1
        ? '#C28E45'
        : '#D4A359'
      : countryId === 'aurelia'
        ? hairStyle % 2 === 0
          ? '#6B442E'
          : '#3F2A1D'
        : countryId === 'valdoria'
          ? '#2E2622'
          : '#18181B';

  const skinTone = health < 35 ? '#DFC9B4' : baseSkin;
  const hairColor = isSenior ? '#CBD5E1' : isMiddle ? '#475569' : baseHair;

  const outfitColor = isBaby
    ? gender === 'female'
      ? '#F472B6'
      : '#60A5FA'
    : careerId === 'politician' || careerId === 'entrepreneur'
      ? '#1E293B'
      : careerId === 'police'
        ? '#1E3A8A'
        : careerId === 'military'
          ? '#365314'
          : careerId === 'doctor'
            ? '#F8FAFC'
            : careerId === 'judge'
              ? '#111827'
              : careerId === 'prosecutor'
                ? '#451A03'
                : careerId === 'criminal'
                  ? '#0F172A'
                  : careerId === 'athlete'
                    ? '#0284C7'
                    : careerId === 'artist'
                      ? '#9A3412'
                      : careerId === 'teacher'
                        ? '#374151'
                        : careerId === 'journalist'
                          ? '#44403C'
                          : CASUAL_OUTFITS[h % CASUAL_OUTFITS.length];

  const bgTone =
    mood === 'danger'
      ? '#FEE2E2'
      : mood === 'tense'
        ? '#FEF3C7'
        : mood === 'happy'
          ? '#DCFCE7'
          : '#EFECE3';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="rounded-2xl shrink-0 border-2 border-stone-700/25"
      aria-label="Avatar"
    >
      <rect width="100" height="100" rx="18" fill={bgTone} />

      {/* Female Back Hair (5 Variations) */}
      {gender === 'female' && !isBaby && (
        hairStyle === 0 ? (
          <path d="M23 43 C21 62, 23 80, 31 86 L69 86 C77 80, 79 62, 77 43 C75 24, 64 14, 50 14 C36 14, 25 24, 23 43 Z" fill={hairColor} />
        ) : hairStyle === 1 ? (
          <path d="M24 44 C23 58, 26 67, 34 69 L66 69 C74 67, 77 58, 76 44 C74 24, 63 14, 50 14 C37 14, 26 24, 24 44 Z" fill={hairColor} />
        ) : hairStyle === 2 ? (
          <>
            <circle cx="77" cy="52" r="10" fill={hairColor} />
            <path d="M25 43 C25 24, 36 14, 50 14 C64 14, 75 24, 75 43 Z" fill={hairColor} />
          </>
        ) : hairStyle === 3 ? (
          <>
            <circle cx="50" cy="14" r="10" fill={hairColor} />
            <path d="M26 42 C26 24, 37 16, 50 16 C63 16, 74 24, 74 42 Z" fill={hairColor} />
          </>
        ) : (
          <g fill={hairColor}>
            <circle cx="50" cy="30" r="24" />
            <circle cx="30" cy="40" r="14" />
            <circle cx="70" cy="40" r="14" />
            <circle cx="34" cy="24" r="13" />
            <circle cx="66" cy="24" r="13" />
          </g>
        )
      )}

      {/* Shoulders & Career Outfit */}
      <path d="M16 100 C18 77, 32 71, 50 71 C68 71, 82 77, 84 100 Z" fill={outfitColor} />

      {/* Profession-Specific Outfit Attributes */}
      {!isBaby && (careerId === 'politician' || careerId === 'entrepreneur' || careerId === 'prosecutor') && (
        <>
          <polygon points="44,72 56,72 50,87" fill="#FFFFFF" />
          <polygon points="48,75 52,75 50,94" fill={careerId === 'entrepreneur' ? '#2563EB' : '#DC2626'} />
          <circle cx="62" cy="83" r="2.2" fill="#FACC15" />
        </>
      )}
      {!isBaby && careerId === 'judge' && (
        <>
          <path d="M36 73 L44 98 L56 98 L64 73" fill="none" stroke="#B91C1C" strokeWidth="3.5" />
          <polygon points="45,73 55,73 53,86 47,86" fill="#FFFFFF" />
        </>
      )}
      {!isBaby && careerId === 'doctor' && (
        <>
          <path d="M36 75 Q36 92 50 92 Q64 92 64 75" fill="none" stroke="#334155" strokeWidth="2.4" />
          <circle cx="50" cy="92" r="2.5" fill="#64748B" />
          <path d="M64 82 h6 M67 79 v6" stroke="#DC2626" strokeWidth="1.8" />
        </>
      )}
      {!isBaby && (careerId === 'military' || careerId === 'police') && (
        <>
          <rect x="24" y="76" width="12" height="4" rx="1" fill="#FACC15" />
          <rect x="64" y="76" width="12" height="4" rx="1" fill="#FACC15" />
          <polygon points="62,84 65,82 68,84 67,88 63,88" fill="#FACC15" />
        </>
      )}
      {!isBaby && careerId === 'journalist' && (
        <>
          <path d="M41 72 L48 88 M59 72 L52 88" stroke="#F59E0B" strokeWidth="1.5" />
          <rect x="44" y="86" width="12" height="9" rx="1.5" fill="#FFFFFF" stroke="#334155" strokeWidth="1" />
        </>
      )}
      {!isBaby && careerId === 'athlete' && (
        <polygon points="42,72 58,72 50,84" fill="#FFFFFF" opacity="0.9" />
      )}
      {!isBaby && careerId === 'artist' && (
        <path d="M34 75 Q50 86 66 75" fill="none" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
      )}

      {/* Neck, Necklace, Ears & Head */}
      <rect x="44" y="61" width="12" height="12" rx="4" fill={skinTone} />
      {hasNecklace && (
        <path d="M42 71 Q50 77 58 71" fill="none" stroke="#F59E0B" strokeWidth="1.4" />
      )}
      <circle cx="28" cy="48" r="4" fill={skinTone} />
      <circle cx="72" cy="48" r="4" fill={skinTone} />
      {hasEarrings && (
        <>
          <circle cx="28" cy="53" r="1.9" fill={h % 4 === 0 ? '#F8FAFC' : '#F59E0B'} />
          <circle cx="72" cy="53" r="1.9" fill={h % 4 === 0 ? '#F8FAFC' : '#F59E0B'} />
        </>
      )}
      <ellipse
        cx="50"
        cy={isBaby ? 48 : 45}
        rx={isBaby ? 23 : gender === 'female' ? 20.5 : 21.5}
        ry={isBaby ? 22 : 24.5}
        fill={skinTone}
      />

      {/* Front Hair (5 Variations per Gender) */}
      {isBaby ? (
        <path d="M44 27 Q50 20 56 26 Q51 24 44 27 Z" fill={hairColor} />
      ) : gender === 'female' ? (
        hairStyle === 4 ? (
          <path d="M28 40 C28 21, 39 15, 50 15 C61 15, 72 21, 72 40 L70 32 L30 32 Z" fill={hairColor} />
        ) : (
          <path d="M28 42 C28 22, 39 15, 50 15 C61 15, 72 22, 72 42 C66 31, 58 26, 48 26 C38 26, 33 32, 28 42 Z" fill={hairColor} />
        )
      ) : hairStyle === 1 ? (
        <path d="M28 40 C28 22, 38 15, 50 15 C63 15, 72 23, 72 40 C66 28, 52 24, 34 31 Z" fill={hairColor} />
      ) : hairStyle === 2 ? (
        <path d="M28 40 C27 21, 38 14, 50 14 C62 14, 73 21, 72 40 L67 28 L58 24 L49 27 L40 23 L32 29 Z" fill={hairColor} />
      ) : hairStyle === 3 ? (
        <path d="M30 37 C30 23, 40 18, 50 18 C60 18, 70 23, 70 37 C65 29, 58 26, 50 26 C42 26, 35 29, 30 37 Z" fill={hairColor} />
      ) : hairStyle === 4 ? (
        <path d="M27 40 C25 22, 37 13, 50 13 C63 13, 75 22, 73 40 C68 30, 62 29, 56 28 C50 31, 44 28, 38 29 C32 30, 29 34, 27 40 Z" fill={hairColor} />
      ) : (
        <path d="M28 41 C27 23, 37 16, 50 16 C63 16, 73 23, 72 41 C69 31, 61 26, 50 26 C39 26, 31 31, 28 41 Z" fill={hairColor} />
      )}

      {/* Profession Headgear (Police Cap, Military Beret, Athlete Headband, Mafia Fedora) */}
      {!isBaby && careerId === 'police' && (
        <g>
          <path d="M26 28 Q50 14 74 28 L71 33 L29 33 Z" fill="#1E3A8A" />
          <rect x="27" y="31" width="46" height="3.5" rx="1.5" fill="#0F172A" />
          <circle cx="50" cy="24" r="3" fill="#FACC15" />
        </g>
      )}
      {!isBaby && careerId === 'military' && (
        <g>
          <path d="M26 30 C28 16, 54 14, 74 25 C75 29, 68 32, 28 32 Z" fill="#166534" />
          <circle cx="42" cy="25" r="2.2" fill="#FACC15" />
        </g>
      )}
      {!isBaby && careerId === 'athlete' && (
        <rect x="28" y="30" width="44" height="5" rx="2" fill="#DC2626" />
      )}
      {!isBaby && careerId === 'criminal' && (
        <g>
          <ellipse cx="50" cy="29" rx="28" ry="4" fill="#0F172A" />
          <path d="M32 28 L36 16 Q50 13 64 16 L68 28 Z" fill="#1E293B" />
          <rect x="34" y="25" width="32" height="2.5" fill="#991B1B" />
        </g>
      )}

      {/* Eyes & Eyebrows */}
      <circle cx="41" cy={isBaby ? 48 : 45} r={isBaby ? 3 : 2.6} fill="#0F172A" />
      <circle cx="59" cy={isBaby ? 48 : 45} r={isBaby ? 3 : 2.6} fill="#0F172A" />
      <circle cx="42" cy={isBaby ? 47 : 44} r="0.9" fill="#FFFFFF" />
      <circle cx="60" cy={isBaby ? 47 : 44} r="0.9" fill="#FFFFFF" />

      {gender === 'female' && !isBaby && (
        <>
          <line x1="37" y1="43" x2="39" y2="44.5" stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="63" y1="43" x2="61" y2="44.5" stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" />
        </>
      )}

      {!isBaby &&
        (mood === 'tense' || mood === 'danger' ? (
          <>
            <line x1="36" y1="39" x2="45" y2="41" stroke={hairColor} strokeWidth={gender === 'male' ? 2.2 : 1.5} strokeLinecap="round" />
            <line x1="64" y1="39" x2="55" y2="41" stroke={hairColor} strokeWidth={gender === 'male' ? 2.2 : 1.5} strokeLinecap="round" />
          </>
        ) : (
          <>
            <line x1="36" y1="40" x2="45" y2="39" stroke={hairColor} strokeWidth={gender === 'male' ? 2.1 : 1.4} strokeLinecap="round" />
            <line x1="55" y1="39" x2="64" y2="40" stroke={hairColor} strokeWidth={gender === 'male' ? 2.1 : 1.4} strokeLinecap="round" />
          </>
        ))}

      {/* Soft blush */}
      {(isBaby || gender === 'female') && (
        <>
          <ellipse cx="35" cy={isBaby ? 53 : 51} rx="3.5" ry="2" fill="#F43F5E" opacity="0.2" />
          <ellipse cx="65" cy={isBaby ? 53 : 51} rx="3.5" ry="2" fill="#F43F5E" opacity="0.2" />
        </>
      )}

      {/* Facial Hair Variations for Male 26+ */}
      {beardStyle === 1 && (
        <path d="M34 55 Q50 70 66 55 Q62 66 50 67 Q38 66 34 55 Z" fill={hairColor} opacity="0.35" />
      )}
      {beardStyle === 2 && (
        <path d="M43 54 Q50 52 57 54 M45 63 Q50 66 55 63" fill="none" stroke={hairColor} strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
      )}

      {/* Stress Bags, Aging Lines & Scar */}
      {isTired && (
        <>
          <path d="M37 49 Q41 51.5 45 49" fill="none" stroke="#94A3B8" strokeWidth="1.3" />
          <path d="M55 49 Q59 51.5 63 49" fill="none" stroke="#94A3B8" strokeWidth="1.3" />
        </>
      )}
      {(isMiddle || isSenior) && (
        <path d="M40 35 Q50 33.5 60 35" fill="none" stroke="#B48A6A" strokeWidth="1" opacity="0.55" />
      )}
      {hasScar && <path d="M57 51 L63 57" stroke="#B91C1C" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />}

      {/* Glasses & Shades Variations */}
      {!isBaby && (careerId === 'criminal' || careerId === 'artist') ? (
        <g fill="#0F172A" opacity="0.9">
          <rect x="33" y="41" width="14" height="7.5" rx="2.5" />
          <rect x="53" y="41" width="14" height="7.5" rx="2.5" />
          <line x1="47" y1="44" x2="53" y2="44" stroke="#0F172A" strokeWidth="1.8" />
        </g>
      ) : (
        !isBaby &&
        (casualGlasses || careerId === 'teacher' || careerId === 'journalist' || careerId === 'judge') &&
        (glassesStyle === 1 ? (
          <g stroke="#334155" strokeWidth="1.5" fill="none">
            <circle cx="40.5" cy="45" r="5.5" />
            <circle cx="59.5" cy="45" r="5.5" />
            <line x1="46" y1="45" x2="54" y2="45" />
          </g>
        ) : (
          <g stroke="#334155" strokeWidth="1.5" fill="none">
            <rect x="34" y="41" width="13" height="8" rx="2" />
            <rect x="53" y="41" width="13" height="8" rx="2" />
            <line x1="47" y1="45" x2="53" y2="45" />
          </g>
        ))
      )}

      {/* Mouth */}
      {isBaby || mood === 'happy' ? (
        <path d="M43 56 Q50 62 57 56" fill="none" stroke="#7C2D12" strokeWidth="2.1" strokeLinecap="round" />
      ) : mood === 'danger' ? (
        <path d="M43 60 Q50 55 57 60" fill="none" stroke="#7C2D12" strokeWidth="2.1" strokeLinecap="round" />
      ) : mood === 'tense' ? (
        <line x1="44" y1="58" x2="56" y2="58" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M44 57 Q50 60 56 57" fill="none" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
}

export const LayeredPortrait = React.memo(LayeredPortraitInner);
