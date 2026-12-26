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

type FaceArchetype =
  | 'standard'
  | 'prabowo'
  | 'jokowi'
  | 'trump'
  | 'putin'
  | 'xi'
  | 'obama'
  | 'soekarno'
  | 'merkel'
  | 'megawati'
  | 'thatcher';

const MALE_ARCHETYPES: FaceArchetype[] = [
  'standard',
  'standard',
  'standard',
  'standard',
  'standard',
  'prabowo',
  'jokowi',
  'trump',
  'putin',
  'xi',
  'obama',
  'soekarno',
];

const FEMALE_ARCHETYPES: FaceArchetype[] = [
  'standard',
  'standard',
  'standard',
  'standard',
  'merkel',
  'megawati',
  'thatcher',
];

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
  const h = hashSeed(seed);
  const h2 = hashSeed(`${seed}_f2`);
  const hairStyle = h % 5; // 5 distinct base hairstyles per gender
  const archetype: FaceArchetype =
    gender === 'female'
      ? FEMALE_ARCHETYPES[h2 % FEMALE_ARCHETYPES.length]
      : MALE_ARCHETYPES[h2 % MALE_ARCHETYPES.length];

  const isBaby = age < 4;
  const isChild = age >= 4 && age < 13;
  const isTeen = age >= 13 && age < 18;
  const isSenior = age >= 62;
  const isMiddle = age >= 42 && age < 62;
  const isTired = !isBaby && (stress >= 65 || health <= 40);

  const beardStyle =
    gender === 'male' && age >= 26 && archetype === 'standard' ? h % 4 : 0; // leader archetypes stay clean-shaven
  const hasEarrings = gender === 'female' && age >= 15 && h % 2 === 0;
  const hasNecklace = gender === 'female' && age >= 18 && h % 3 === 0 && careerId === 'unemployed';
  const glassesStyle = archetype === 'prabowo' || archetype === 'soekarno' ? 1 : h % 2;
  const casualGlasses =
    age >= 12 &&
    (h % 4 === 0 || (archetype === 'prabowo' && age >= 35 && h % 2 === 0));

  const nusantaraSkins = ['#E8BE96', '#D9A679', '#C68B59', '#9E6B43', '#7A4E2D'];
  let baseSkin =
    countryId === 'nordland'
      ? '#F8DBC4'
      : countryId === 'aurelia'
        ? '#F1C9A5'
        : countryId === 'valdoria'
          ? '#F5D5BC'
          : nusantaraSkins[h % nusantaraSkins.length];

  // Subtle skin harmony for certain inspired archetypes while keeping diversity
  if (archetype === 'obama') baseSkin = '#A8734A';
  else if (archetype === 'trump' && countryId !== 'nusantara') baseSkin = '#F4C49B';
  else if (archetype === 'putin' && countryId !== 'nusantara') baseSkin = '#F6D8C0';
  else if (archetype === 'xi') baseSkin = countryId === 'nusantara' ? '#E5BC96' : '#F0CBA6';

  let baseHair =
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

  if (archetype === 'trump') baseHair = '#D9A441';
  else if (archetype === 'putin') baseHair = '#8B7355';
  else if (archetype === 'merkel') baseHair = '#B58D52';
  else if (archetype === 'thatcher') baseHair = '#A67C46';
  else if (archetype === 'xi' || archetype === 'jokowi' || archetype === 'prabowo' || archetype === 'soekarno' || archetype === 'megawati') {
    baseHair = '#18181B';
  }

  const skinTone = health < 35 ? '#DFC9B4' : baseSkin;
  const hairColor = isSenior
    ? archetype === 'trump'
      ? '#E5D5A8'
      : '#CBD5E1'
    : isMiddle
      ? archetype === 'trump'
        ? '#D9B15F'
        : archetype === 'putin'
          ? '#94A3B8'
          : '#475569'
      : baseHair;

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
                      : careerId === 'teacher' || careerId === 'lecturer'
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

  // Head proportions adapt smoothly from baby -> child -> adult/archetype
  const headRx = isBaby
    ? 23
    : isChild
      ? 21.5
      : archetype === 'jokowi'
        ? 19.5
        : archetype === 'xi' || archetype === 'prabowo' || archetype === 'trump'
          ? 22.5
          : gender === 'female'
            ? 20.5
            : 21.5;
  const headRy = isBaby
    ? 22
    : isChild
      ? 23
      : archetype === 'jokowi'
        ? 25
        : archetype === 'xi'
          ? 23.5
          : 24.5;
  const headCy = isBaby ? 48 : 45;
  const earOffset = archetype === 'obama' && !isBaby ? 2.2 : 0;
  const hasSquareJaw = !isBaby && !isChild && (archetype === 'prabowo' || archetype === 'putin' || archetype === 'soekarno');
  const hasNarrowEyes = !isBaby && (archetype === 'putin' || archetype === 'xi');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="rounded-2xl shrink-0 border-2 border-stone-700/25"
      aria-label="Avatar"
    >
      <rect width="100" height="100" rx="18" fill={bgTone} />

      {/* Female Back Hair (Standard + Stateswoman Archetypes) */}
      {gender === 'female' && !isBaby && (
        archetype === 'merkel' ? (
          <path d="M24 46 C23 56, 26 63, 33 65 L67 65 C74 63, 77 56, 76 46 C75 24, 64 15, 50 15 C36 15, 25 24, 24 46 Z" fill={hairColor} />
        ) : archetype === 'megawati' ? (
          <>
            <circle cx="50" cy="64" r="11" fill={hairColor} />
            <path d="M25 45 C24 58, 28 66, 35 68 L65 68 C72 66, 76 58, 75 45 C74 24, 63 14, 50 14 C37 14, 26 24, 25 45 Z" fill={hairColor} />
          </>
        ) : archetype === 'thatcher' ? (
          <path d="M22 44 C20 55, 25 63, 33 64 L67 64 C75 63, 80 55, 78 44 C78 22, 66 13, 50 13 C34 13, 22 22, 22 44 Z" fill={hairColor} />
        ) : hairStyle === 0 ? (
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
      <circle cx={28 - earOffset} cy="48" r={earOffset ? 4.6 : 4} fill={skinTone} />
      <circle cx={72 + earOffset} cy="48" r={earOffset ? 4.6 : 4} fill={skinTone} />
      {hasEarrings && (
        <>
          <circle cx="28" cy="53" r="1.9" fill={h % 4 === 0 ? '#F8FAFC' : '#F59E0B'} />
          <circle cx="72" cy="53" r="1.9" fill={h % 4 === 0 ? '#F8FAFC' : '#F59E0B'} />
        </>
      )}
      <ellipse cx="50" cy={headCy} rx={headRx} ry={headRy} fill={skinTone} />
      {hasSquareJaw && (
        <rect x={50 - headRx + 2} y="49" width={(headRx - 2) * 2} height="19" rx="8" fill={skinTone} />
      )}

      {/* Front Hair (Age-aware: baby curl -> youth full -> adult/senior leader-inspired hairstyles) */}
      {isBaby ? (
        <path d="M43 27 Q50 19 57 26 Q51 24 43 27 Z" fill={hairColor} />
      ) : gender === 'female' ? (
        archetype === 'merkel' ? (
          <path d="M27 40 C27 21, 38 15, 50 15 C62 15, 73 21, 73 40 C66 29, 55 26, 38 28 C33 29, 29 34, 27 40 Z" fill={hairColor} />
        ) : archetype === 'thatcher' ? (
          <path d="M25 39 C24 18, 37 12, 50 12 C63 12, 76 18, 75 39 C68 27, 60 24, 50 24 C40 24, 32 27, 25 39 Z" fill={hairColor} />
        ) : archetype === 'megawati' ? (
          <path d="M28 41 C28 21, 39 15, 50 15 C61 15, 72 21, 72 41 C65 28, 56 24, 42 26 C35 28, 31 34, 28 41 Z" fill={hairColor} />
        ) : hairStyle === 4 ? (
          <path d="M28 40 C28 21, 39 15, 50 15 C61 15, 72 21, 72 40 L70 32 L30 32 Z" fill={hairColor} />
        ) : (
          <path d="M28 42 C28 22, 39 15, 50 15 C61 15, 72 22, 72 42 C66 31, 58 26, 48 26 C38 26, 33 32, 28 42 Z" fill={hairColor} />
        )
      ) : archetype === 'trump' ? (
        // Signature voluminous swept comb-over (softer on kids, fuller on adults/seniors)
        <path
          d={
            isChild || isTeen
              ? 'M27 39 C25 19, 40 13, 56 14 C69 15, 75 23, 73 39 C66 26, 46 23, 27 39 Z'
              : 'M25 38 C22 15, 42 9, 62 12 C74 14, 78 24, 73 39 C67 27, 50 22, 33 27 C29 29, 27 33, 25 38 Z'
          }
          fill={hairColor}
        />
      ) : archetype === 'putin' ? (
        // Full short hair when young; high forehead / receding crown at 35+
        age < 35 ? (
          <path d="M29 38 C29 22, 39 16, 50 16 C61 16, 71 22, 71 38 C65 29, 57 26, 50 26 C43 26, 35 29, 29 38 Z" fill={hairColor} />
        ) : (
          <>
            <path d="M28 40 C27 29, 31 23, 35 24 L33 36 Z" fill={hairColor} />
            <path d="M72 40 C73 29, 69 23, 65 24 L67 36 Z" fill={hairColor} />
            <path d="M37 22 Q50 18 63 22 Q50 24 37 22 Z" fill={hairColor} opacity={isSenior ? 0.45 : 0.75} />
          </>
        )
      ) : archetype === 'xi' ? (
        // Thick neat slicked-back dark hair
        <path d="M27 39 C26 19, 36 13, 50 13 C64 13, 74 19, 73 39 C69 26, 61 22, 50 22 C39 22, 31 26, 27 39 Z" fill={hairColor} />
      ) : archetype === 'jokowi' ? (
        // Neat side-parted hair with light front lift
        <path d="M29 40 C28 21, 38 14, 50 14 C62 14, 71 21, 71 40 C66 28, 53 23, 37 27 L34 31 Z" fill={hairColor} />
      ) : archetype === 'prabowo' ? (
        // Structured side-part with subtle silver temples at 42+
        <>
          <path d="M27 40 C26 20, 37 14, 50 14 C63 14, 74 20, 73 40 C67 27, 55 24, 36 29 Z" fill={hairColor} />
          {isMiddle && (
            <>
              <path d="M27 36 L31 32 L30 40 Z" fill="#CBD5E1" opacity="0.7" />
              <path d="M73 36 L69 32 L70 40 Z" fill="#CBD5E1" opacity="0.7" />
            </>
          )}
        </>
      ) : archetype === 'obama' ? (
        // Clean tight short fade
        <path d="M29 37 C29 22, 38 17, 50 17 C62 17, 71 22, 71 37 C66 28, 58 25, 50 25 C42 25, 34 28, 29 37 Z" fill={hairColor} />
      ) : archetype === 'soekarno' ? (
        // Classic swept-back hair (peci appears below if politician age >= 30)
        <path d="M28 40 C27 21, 38 15, 50 15 C62 15, 73 21, 72 40 C66 28, 58 25, 50 25 C42 25, 34 28, 28 40 Z" fill={hairColor} />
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

      {/* Profession / Cultural Headgear (only for adults/relevant roles) */}
      {!isBaby && age >= 30 && careerId === 'politician' && countryId === 'nusantara' && (archetype === 'soekarno' || archetype === 'prabowo' || archetype === 'jokowi') && (
        <path d="M28 29 C28 15, 72 15, 72 29 L70 32 H30 Z" fill="#18181B" />
      )}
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
      {hasNarrowEyes ? (
        <>
          <ellipse cx="41" cy={headCy} rx="2.8" ry="1.8" fill="#0F172A" />
          <ellipse cx="59" cy={headCy} rx="2.8" ry="1.8" fill="#0F172A" />
          <circle cx="42" cy={headCy - 0.5} r="0.7" fill="#FFFFFF" />
          <circle cx="60" cy={headCy - 0.5} r="0.7" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <circle cx="41" cy={headCy} r={isBaby ? 3 : 2.6} fill="#0F172A" />
          <circle cx="59" cy={headCy} r={isBaby ? 3 : 2.6} fill="#0F172A" />
          <circle cx="42" cy={headCy - 1} r="0.9" fill="#FFFFFF" />
          <circle cx="60" cy={headCy - 1} r="0.9" fill="#FFFFFF" />
        </>
      )}

      {gender === 'female' && !isBaby && (
        <>
          <line x1="37" y1="43" x2="39" y2="44.5" stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="63" y1="43" x2="61" y2="44.5" stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" />
        </>
      )}

      {!isBaby &&
        (mood === 'tense' || mood === 'danger' || archetype === 'putin' || archetype === 'trump' ? (
          <>
            <line
              x1="36"
              y1={archetype === 'trump' ? 38.5 : 39.5}
              x2="45"
              y2="41"
              stroke={hairColor}
              strokeWidth={archetype === 'trump' || archetype === 'prabowo' ? 2.6 : gender === 'male' ? 2.2 : 1.5}
              strokeLinecap="round"
            />
            <line
              x1="64"
              y1={archetype === 'trump' ? 38.5 : 39.5}
              x2="55"
              y2="41"
              stroke={hairColor}
              strokeWidth={archetype === 'trump' || archetype === 'prabowo' ? 2.6 : gender === 'male' ? 2.2 : 1.5}
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <line
              x1="36"
              y1="40"
              x2="45"
              y2="39"
              stroke={hairColor}
              strokeWidth={archetype === 'prabowo' ? 2.5 : gender === 'male' ? 2.1 : 1.4}
              strokeLinecap="round"
            />
            <line
              x1="55"
              y1="39"
              x2="64"
              y2="40"
              stroke={hairColor}
              strokeWidth={archetype === 'prabowo' ? 2.5 : gender === 'male' ? 2.1 : 1.4}
              strokeLinecap="round"
            />
          </>
        ))}

      {/* Soft blush */}
      {(isBaby || gender === 'female') && (
        <>
          <ellipse cx="35" cy={isBaby ? 53 : 51} rx="3.5" ry="2" fill="#F43F5E" opacity="0.2" />
          <ellipse cx="65" cy={isBaby ? 53 : 51} rx="3.5" ry="2" fill="#F43F5E" opacity="0.2" />
        </>
      )}

      {/* Subtle cheekbone/smile lines for adult/senior realism */}
      {(isMiddle || isSenior) && !isBaby && (
        <>
          <path d="M40 35 Q50 33.5 60 35" fill="none" stroke="#9C7456" strokeWidth="1" opacity={isSenior ? 0.65 : 0.45} />
          {isSenior && (
            <>
              <path d="M36 53 Q38 56 41 58" fill="none" stroke="#9C7456" strokeWidth="0.9" opacity="0.5" />
              <path d="M64 53 Q62 56 59 58" fill="none" stroke="#9C7456" strokeWidth="0.9" opacity="0.5" />
            </>
          )}
        </>
      )}

      {/* Facial Hair Variations for Male 26+ */}
      {beardStyle === 1 && (
        <path d="M34 55 Q50 70 66 55 Q62 66 50 67 Q38 66 34 55 Z" fill={hairColor} opacity="0.35" />
      )}
      {beardStyle === 2 && (
        <path d="M43 54 Q50 52 57 54 M45 63 Q50 66 55 63" fill="none" stroke={hairColor} strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
      )}

      {/* Stress Bags & Scar */}
      {isTired && (
        <>
          <path d="M37 49 Q41 51.5 45 49" fill="none" stroke="#94A3B8" strokeWidth="1.3" />
          <path d="M55 49 Q59 51.5 63 49" fill="none" stroke="#94A3B8" strokeWidth="1.3" />
        </>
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
        (casualGlasses || careerId === 'teacher' || careerId === 'lecturer' || careerId === 'journalist' || careerId === 'judge') &&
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
      {isBaby || mood === 'happy' || archetype === 'obama' ? (
        <path d="M42.5 56 Q50 62 57.5 56" fill="none" stroke="#7C2D12" strokeWidth="2.1" strokeLinecap="round" />
      ) : mood === 'danger' ? (
        <path d="M43 60 Q50 55 57 60" fill="none" stroke="#7C2D12" strokeWidth="2.1" strokeLinecap="round" />
      ) : mood === 'tense' || archetype === 'putin' ? (
        <line x1="44" y1="58" x2="56" y2="58" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M44 57 Q50 60 56 57" fill="none" stroke="#7C2D12" strokeWidth="2.1" strokeLinecap="round" />
      )}
    </svg>
  );
}

export const LayeredPortrait = React.memo(LayeredPortraitInner);
