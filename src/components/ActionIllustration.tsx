'use client';

import React from 'react';

export type IllustrationScene =
  | 'policy'
  | 'podium'
  | 'budget'
  | 'medical'
  | 'investigation'
  | 'intrigue'
  | 'assets'
  | 'social'
  | 'crime'
  | 'promotion'
  | 'family'
  | 'education';

const SCENE_LABELS: Record<IllustrationScene, string> = {
  policy: 'Kebijakan dan regulasi',
  podium: 'Pidato dan kampanye publik',
  budget: 'Anggaran dan keuangan',
  medical: 'Layanan medis dan kesehatan',
  investigation: 'Investigasi dan audit kasus',
  intrigue: 'Intrik dan persaingan politik',
  assets: 'Aset properti dan prestise',
  social: 'Media sosial dan opini publik',
  crime: 'Tindak kriminal dan hukum',
  promotion: 'Promosi dan pencapaian karier',
  family: 'Keluarga, pasangan, dan hubungan pribadi',
  education: 'Pendidikan, sekolah, dan kampus',
};

export function inferSceneFromText(text: string, careerId?: string): IllustrationScene {
  const normalized = text.toLowerCase();

  // Order matters so specific phrases match before broader terms.
  if (
    /membangun keluarga|ahli waris|orang tua|penerus nama|\b(keluarga|pasangan|menikah|nikah|pacar|berpacaran|melamar|anak|keturunan|hamil|asmara|cinta|sahabat|teman|reuni|selingkuh|cerai|hadiah|kencan)\b/.test(
      normalized
    )
  ) {
    return 'family';
  }

  if (
    /\b(sekolah|kuliah|kampus|beasiswa|belajar|ujian|guru|dosen|skripsi|mahasiswa|pelajar|sd|smp|sma|jurusan|akademik)\b/.test(
      normalized
    )
  ) {
    return 'education';
  }

  if (
    /\b(kriminal|penjara|ditangkap|ott|tersangka|terdakwa|ilegal)\b|pasar gelap|penggelapan|pencucian uang/.test(
      normalized
    )
  ) {
    return 'crime';
  }

  if (
    /\b(rival|eliminasi|pembunuhan|intrik|pengawal|paspampres|sabotase|konspirasi)\b|black campaign/.test(
      normalized
    )
  ) {
    return 'intrigue';
  }

  if (
    /operasi penindakan|\b(kasus|investigasi|pengintaian|saksi|audit|intelijen|penyelidikan|penyidikan)\b/.test(
      normalized
    )
  ) {
    return 'investigation';
  }

  if (
    /rumah sakit|\b(medical|operasi|pasien|dokter|klinik|wabah|sehat|medis|vaksin)\b/.test(
      normalized
    )
  ) {
    return 'medical';
  }

  if (
    /naik pangkat|\b(promosi|dilantik|pelantikan|karier|jabatan|gelar|lulus|wisuda)\b/.test(
      normalized
    )
  ) {
    return 'promotion';
  }

  if (
    /membeli aset|menjual aset|\b(prestise|mansion|villa|supercar|rumah|mobil|jet|properti|yacht)\b/.test(
      normalized
    )
  ) {
    return 'assets';
  }

  if (
    /live stream|\b(sosmed|follower|viral|konten|endorse|klarifikasi|netizen|trending)\b/.test(
      normalized
    )
  ) {
    return 'social';
  }

  if (
    /mark-?up|\b(anggaran|apbn|apbd|korupsi|bansos|kickback|suap|pajak|tender|bisnis)\b/.test(
      normalized
    )
  ) {
    return 'budget';
  }

  if (
    /\b(kampanye|pidato|debat|podcast|wawancara|podium|blusukan|raker|orasi)\b/.test(normalized)
  ) {
    return 'podium';
  }

  if (
    /undang-undang|\b(amandemen|konstitusi|uu|perppu|perda|permen|kebijakan|sidang|vonis)\b/.test(
      normalized
    )
  ) {
    return 'policy';
  }

  switch (careerId) {
    case 'doctor':
      return 'medical';
    case 'politician':
      return 'podium';
    case 'entrepreneur':
      return 'budget';
    case 'police':
    case 'prosecutor':
    case 'judge':
    case 'military':
    case 'journalist':
      return 'investigation';
    case 'artist':
      return 'social';
    default:
      return 'policy';
  }
}

export interface ActionIllustrationProps {
  scene: IllustrationScene;
  className?: string;
  compact?: boolean;
}

export function ActionIllustration({ scene, className, compact }: ActionIllustrationProps) {
  const sizeClass = className ?? (compact ? 'w-14 h-10 shrink-0' : 'w-20 h-14 shrink-0');

  return (
    <svg
      viewBox="0 0 120 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={SCENE_LABELS[scene]}
      className={sizeClass}
    >
      {scene === 'policy' && <PolicyScene />}
      {scene === 'podium' && <PodiumScene />}
      {scene === 'budget' && <BudgetScene />}
      {scene === 'medical' && <MedicalScene />}
      {scene === 'investigation' && <InvestigationScene />}
      {scene === 'intrigue' && <IntrigueScene />}
      {scene === 'assets' && <AssetsScene />}
      {scene === 'social' && <SocialScene />}
      {scene === 'crime' && <CrimeScene />}
      {scene === 'promotion' && <PromotionScene />}
      {scene === 'family' && <FamilyScene />}
      {scene === 'education' && <EducationScene />}
    </svg>
  );
}

function PolicyScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Classical pillar backdrop */}
      <rect x="12" y="10" width="12" height="50" rx="2" fill="#F5EFE4" />
      <rect x="10" y="9" width="16" height="4" rx="1" fill="#E7DDD0" />
      <rect x="96" y="10" width="12" height="50" rx="2" fill="#F5EFE4" />
      <rect x="94" y="9" width="16" height="4" rx="1" fill="#E7DDD0" />
      <path d="M24 22 C44 10, 76 10, 96 22" stroke="#E7DDD0" strokeWidth="1.5" strokeLinecap="round" />

      {/* Faceless statesman/judge figure */}
      <ellipse cx="44" cy="24" rx="6.5" ry="8" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.6" />
      <rect x="41.5" y="31" width="5" height="5" fill="#E7D8C9" />
      <path
        d="M27 58 C27 42, 34 35, 44 35 C54 35, 61 42, 61 58 Z"
        fill="#1C1917"
      />
      {/* Collar & crimson sash/tie */}
      <path d="M40 35 L44 43 L48 35 Z" fill="#FAF7F0" />
      <path d="M44 41 L42.5 52 L44 55 L45.5 52 Z" fill="#B91C1C" />
      {/* Signing arm & fountain pen */}
      <path
        d="M54 44 L66 53"
        stroke="#1C1917"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <circle cx="67.5" cy="53.5" r="2.8" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.2" />
      <path d="M68 53 L75 47" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />

      {/* Desk surface */}
      <rect x="10" y="57" width="100" height="21" rx="4" fill="#57534E" />
      <rect x="10" y="57" width="100" height="5" rx="2" fill="#292524" />

      {/* Gold-sealed law scroll / document */}
      <rect x="64" y="48" width="32" height="16" rx="2.5" fill="#FAF7F0" stroke="#1C1917" strokeWidth="1.5" />
      <line x1="69" y1="53" x2="86" y2="53" stroke="#57534E" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="69" y1="57" x2="81" y2="57" stroke="#A8A29E" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="90" cy="59" r="4.2" fill="#D97706" stroke="#1C1917" strokeWidth="1.2" />
      <path d="M88.5 63 L87.5 69 L90 67.2 L92.5 69 L91.5 63" fill="#B91C1C" />

      {/* Gavel on desk */}
      <rect x="17" y="49" width="13" height="6" rx="2" transform="rotate(-18 17 49)" fill="#D97706" stroke="#1C1917" strokeWidth="1.4" />
      <line x1="24" y1="52" x2="36" y2="58" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="16" y="58" width="16" height="3" rx="1.5" fill="#D97706" />
    </g>
  );
}

function PodiumScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Spotlight arc */}
      <path d="M60 4 L22 76 L98 76 Z" fill="#FEF3C7" opacity="0.65" />
      <path d="M36 16 A32 32 0 0 1 84 16" stroke="#D97706" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.6" />

      {/* Subtle crowd silhouettes */}
      <circle cx="18" cy="60" r="4.5" fill="#E7DDD0" />
      <path d="M10 78 C10 68, 26 68, 26 78 Z" fill="#E7DDD0" />
      <circle cx="31" cy="63" r="4" fill="#D6CFC2" />
      <path d="M24 78 C24 70, 38 70, 38 78 Z" fill="#D6CFC2" />
      <circle cx="102" cy="60" r="4.5" fill="#E7DDD0" />
      <path d="M94 78 C94 68, 110 68, 110 78 Z" fill="#E7DDD0" />
      <circle cx="89" cy="63" r="4" fill="#D6CFC2" />
      <path d="M82 78 C82 70, 96 70, 96 78 Z" fill="#D6CFC2" />

      {/* Faceless speaker behind podium */}
      <ellipse cx="58" cy="23" rx="6.2" ry="7.8" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.6" />
      <rect x="55.5" y="30" width="5" height="4.5" fill="#E7D8C9" />
      <path d="M43 50 C43 38, 49 33.5, 58 33.5 C67 33.5, 73 38, 73 50 Z" fill="#1C1917" />
      <path d="M54 34 L58 41 L62 34 Z" fill="#FAF7F0" />
      <path d="M58 39 L56.8 47 L59.2 47 Z" fill="#B91C1C" />

      {/* Raised gesturing arm */}
      <path d="M70 40 L82 28" stroke="#1C1917" strokeWidth="5.2" strokeLinecap="round" />
      <circle cx="84" cy="26" r="3" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.3" />
      {/* Sound / emphasis marks */}
      <path d="M90 21 L95 19 M91 27 L97 27" stroke="#B91C1C" strokeWidth="1.6" strokeLinecap="round" />

      {/* Crimson-draped podium */}
      <rect x="40" y="47" width="38" height="5" rx="2" fill="#292524" />
      <path d="M43 52 L75 52 L72 78 L46 78 Z" fill="#B91C1C" stroke="#1C1917" strokeWidth="1.5" />
      <rect x="54" y="57" width="10" height="7" rx="1.5" fill="#D97706" />
      <line x1="48" y1="70" x2="70" y2="70" stroke="#FAF7F0" strokeWidth="1.4" opacity="0.7" />

      {/* Gooseneck microphone */}
      <path d="M47 47 C47 40, 50 37, 53 36" stroke="#1C1917" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="53.5" cy="35.5" r="2" fill="#57534E" stroke="#1C1917" strokeWidth="1" />
    </g>
  );
}

function BudgetScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Soft background frame & chart */}
      <rect x="64" y="14" width="44" height="36" rx="6" fill="#F5EFE4" stroke="#E7DDD0" strokeWidth="1.2" />
      <line x1="70" y1="43" x2="102" y2="43" stroke="#A8A29E" strokeWidth="1.2" />
      <rect x="72" y="33" width="6" height="10" rx="1.5" fill="#047857" />
      <rect x="81" y="25" width="6" height="18" rx="1.5" fill="#047857" />
      <rect x="90" y="29" width="6" height="14" rx="1.5" fill="#B91C1C" />
      <path d="M73 30 L84 21 L95 25" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

      {/* Subtle vault emblem */}
      <circle cx="101" cy="19" r="5" fill="#FAF7F0" stroke="#57534E" strokeWidth="1.4" />
      <circle cx="101" cy="19" r="1.5" fill="#D97706" />

      {/* Faceless executive */}
      <ellipse cx="36" cy="23" rx="6.2" ry="7.8" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.6" />
      <rect x="33.5" y="30" width="5" height="4.5" fill="#E7D8C9" />
      <path d="M21 76 L23 44 C24 37, 29 34, 36 34 C43 34, 48 37, 49 44 L51 76 Z" fill="#292524" />
      {/* Lapels & gold tie */}
      <path d="M32 34 L36 44 L40 34 Z" fill="#FAF7F0" />
      <path d="M36 40 L34.6 52 L36 55 L37.4 52 Z" fill="#D97706" />

      {/* Briefcase in left hand */}
      <rect x="11" y="54" width="18" height="14" rx="2.5" fill="#57534E" stroke="#1C1917" strokeWidth="1.5" />
      <path d="M16 54 L16 51.5 C16 50.5, 24 50.5, 24 51.5 L24 54" stroke="#1C1917" strokeWidth="1.5" />
      <rect x="18" y="59" width="4" height="3" rx="0.8" fill="#D97706" />

      {/* Ledger held on right */}
      <rect x="44" y="45" width="15" height="19" rx="2" fill="#FAF7F0" stroke="#1C1917" strokeWidth="1.5" />
      <line x1="47.5" y1="50" x2="55.5" y2="50" stroke="#047857" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="47.5" y1="54.5" x2="55.5" y2="54.5" stroke="#57534E" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="47.5" y1="59" x2="53" y2="59" stroke="#B91C1C" strokeWidth="1.4" strokeLinecap="round" />

      {/* Stacked gold coins */}
      <g>
        <ellipse cx="76" cy="72" rx="9" ry="3.2" fill="#D97706" stroke="#1C1917" strokeWidth="1.3" />
        <ellipse cx="76" cy="67.5" rx="9" ry="3.2" fill="#F59E0B" stroke="#1C1917" strokeWidth="1.3" />
        <ellipse cx="76" cy="63" rx="9" ry="3.2" fill="#FBBF24" stroke="#1C1917" strokeWidth="1.3" />

        <ellipse cx="95" cy="72" rx="8.5" ry="3" fill="#D97706" stroke="#1C1917" strokeWidth="1.3" />
        <ellipse cx="95" cy="68" rx="8.5" ry="3" fill="#F59E0B" stroke="#1C1917" strokeWidth="1.3" />
        <ellipse cx="95" cy="64" rx="8.5" ry="3" fill="#FBBF24" stroke="#1C1917" strokeWidth="1.3" />
        <ellipse cx="95" cy="60" rx="8.5" ry="3" fill="#FEF3C7" stroke="#1C1917" strokeWidth="1.3" />
      </g>
    </g>
  );
}

function MedicalScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Soft emerald backdrop blob */}
      <ellipse cx="80" cy="44" rx="30" ry="26" fill="#D1FAE5" opacity="0.55" />

      {/* Heart monitor wave */}
      <path
        d="M58 22 L70 22 L74 14 L79 30 L84 18 L88 22 L108 22"
        stroke="#047857"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Crimson cross chart */}
      <rect x="12" y="14" width="18" height="22" rx="3" fill="#FFFFFF" stroke="#1C1917" strokeWidth="1.4" />
      <path d="M21 19 V27 M17 23 H25" stroke="#B91C1C" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="16" y1="31" x2="26" y2="31" stroke="#A8A29E" strokeWidth="1.4" strokeLinecap="round" />

      {/* Faceless doctor in white coat */}
      <ellipse cx="48" cy="24" rx="6.2" ry="7.8" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.6" />
      <rect x="45.5" y="31" width="5" height="4.5" fill="#E7D8C9" />
      <path
        d="M32 76 L35 43 C36 37, 41 34, 48 34 C55 34, 60 37, 61 43 L64 76 Z"
        fill="#FFFFFF"
        stroke="#1C1917"
        strokeWidth="1.6"
      />
      {/* Emerald scrub V-neck */}
      <path d="M43 34.5 L48 44 L53 34.5 Z" fill="#047857" />
      {/* Stethoscope around neck */}
      <path
        d="M42 36 C41 47, 45 52, 49 52 C53 52, 56 47, 55 36"
        stroke="#44403C"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="52" cy="55" r="2.8" fill="#D97706" stroke="#1C1917" strokeWidth="1.2" />
      {/* Gesturing hand */}
      <path d="M58 46 L69 50" stroke="#1C1917" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M58 46 L69 50" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="71" cy="50.5" r="2.5" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.1" />

      {/* Seated patient silhouette */}
      <ellipse cx="90" cy="39" rx="5.5" ry="6.8" fill="#D6C5B3" stroke="#44403C" strokeWidth="1.4" />
      <path d="M77 76 C77 56, 82 48, 90 48 C98 48, 103 56, 103 76 Z" fill="#57534E" />
      <rect x="74" y="68" width="32" height="8" rx="3" fill="#E7DDD0" stroke="#44403C" strokeWidth="1.2" />
    </g>
  );
}

function InvestigationScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#F5EFE4" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Evidence board cards & red string */}
      <rect x="12" y="11" width="18" height="14" rx="2" fill="#FAF7F0" stroke="#A8A29E" strokeWidth="1.2" />
      <rect x="88" y="10" width="20" height="15" rx="2" fill="#FAF7F0" stroke="#A8A29E" strokeWidth="1.2" />
      <path d="M21 14 L62 22 L98 13" stroke="#B91C1C" strokeWidth="1.3" strokeDasharray="3 2" />
      <circle cx="21" cy="14" r="2" fill="#B91C1C" />
      <circle cx="98" cy="13" r="2" fill="#B91C1C" />

      {/* Case dossier */}
      <path
        d="M66 42 L76 42 L79 45 L106 45 L106 75 L66 75 Z"
        fill="#EDE4D3"
        stroke="#1C1917"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect x="71" y="51" width="18" height="3.5" rx="1" fill="#B91C1C" />
      <line x1="71" y1="59" x2="99" y2="59" stroke="#57534E" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="71" y1="64" x2="94" y2="64" stroke="#57534E" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="71" y1="69" x2="88" y2="69" stroke="#A8A29E" strokeWidth="1.5" strokeLinecap="round" />

      {/* Faceless investigator in trench coat */}
      <ellipse cx="38" cy="26" rx="6.2" ry="7.8" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.6" />
      <rect x="35.5" y="33" width="5" height="4.5" fill="#E7D8C9" />
      <path
        d="M20 76 L24 44 C25 38, 30 35, 38 35 C46 35, 51 38, 52 44 L55 76 Z"
        fill="#57534E"
        stroke="#1C1917"
        strokeWidth="1.6"
      />
      {/* Upturned coat collar */}
      <path d="M30 37 L38 45 L46 37 L43 34 L38 40 L33 34 Z" fill="#292524" />
      {/* Arm holding magnifying glass */}
      <path d="M49 46 L63 54" stroke="#44403C" strokeWidth="5.5" strokeLinecap="round" />
      <circle cx="64.5" cy="54.5" r="2.8" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.2" />

      {/* Magnifying glass */}
      <line x1="65" y1="55" x2="73" y2="48" stroke="#1C1917" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="82" cy="40" r="11.5" fill="#FAF7F0" fillOpacity="0.82" stroke="#1C1917" strokeWidth="2.2" />
      <path d="M76 36 A7 7 0 0 1 84 33" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}

function IntrigueScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#F5EFE4" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Shadowed split backdrop */}
      <path d="M68 2 L106 2 C112.6 2 118 7.4 118 14 L118 70 C118 76.6 112.6 82 106 82 L52 82 Z" fill="#E7DDD0" />
      {/* Dramatic crimson divider line */}
      <line x1="70" y1="8" x2="50" y2="76" stroke="#B91C1C" strokeWidth="2.2" strokeLinecap="round" />

      {/* Left faceless shadowed figure facing away */}
      <ellipse cx="29" cy="26" rx="6.2" ry="7.8" fill="#292524" />
      <path d="M13 76 L16 44 C17 38, 22 35, 29 35 C36 35, 41 38, 42 44 L44 76 Z" fill="#1C1917" />
      <path d="M22 38 L29 44 L36 38" stroke="#57534E" strokeWidth="1.5" strokeLinecap="round" />

      {/* Right faceless shadowed figure facing opposite */}
      <ellipse cx="91" cy="26" rx="6.2" ry="7.8" fill="#57534E" />
      <path d="M76 76 L78 44 C79 38, 84 35, 91 35 C98 35, 103 38, 104 44 L107 76 Z" fill="#44403C" />
      <path d="M86 37 L91 44 L96 37" stroke="#B91C1C" strokeWidth="1.6" strokeLinecap="round" />

      {/* Center chess king piece on pedestal */}
      <rect x="46" y="68" width="28" height="8" rx="2" fill="#292524" />
      <path
        d="M52 68 L54.5 52 L65.5 52 L68 68 Z"
        fill="#D97706"
        stroke="#1C1917"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="53" y="48" width="14" height="4" rx="1.5" fill="#F59E0B" stroke="#1C1917" strokeWidth="1.4" />
      <path
        d="M55 48 L53 40 L60 43 L67 40 L65 48 Z"
        fill="#D97706"
        stroke="#1C1917"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M60 33 V40 M56.5 36.5 H63.5" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function AssetsScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Gold aura & prestige star */}
      <circle cx="24" cy="20" r="11" fill="#FEF3C7" />
      <path
        d="M24 12 L26.2 17.8 L32 20 L26.2 22.2 L24 28 L21.8 22.2 L16 20 L21.8 17.8 Z"
        fill="#D97706"
      />

      {/* Modern architectural villa */}
      <rect x="46" y="22" width="62" height="5" rx="1.5" fill="#1C1917" />
      <rect x="52" y="27" width="52" height="34" fill="#F5EFE4" stroke="#1C1917" strokeWidth="1.5" />
      <rect x="58" y="33" width="22" height="16" rx="1.5" fill="#57534E" />
      <line x1="69" y1="33" x2="69" y2="49" stroke="#FAF7F0" strokeWidth="1.2" />
      <rect x="85" y="33" width="13" height="28" rx="1.5" fill="#D97706" opacity="0.28" stroke="#1C1917" strokeWidth="1.2" />

      {/* Sleek car silhouette */}
      <path
        d="M54 68 L60 58 L84 57 L96 62 L107 64 L107 71 L54 71 Z"
        fill="#292524"
        stroke="#1C1917"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M63 62 L67 59 L82 59 L88 62 Z" fill="#FAF7F0" opacity="0.7" />
      <circle cx="66" cy="71" r="4.5" fill="#1C1917" stroke="#D97706" strokeWidth="1.6" />
      <circle cx="95" cy="71" r="4.5" fill="#1C1917" stroke="#D97706" strokeWidth="1.6" />

      {/* Faceless affluent figure */}
      <ellipse cx="28" cy="34" rx="5.5" ry="7" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      <rect x="26" y="40.5" width="4" height="4" fill="#E7D8C9" />
      <path d="M17 76 L19 50 C20 45, 23 43, 28 43 C33 43, 36 45, 37 50 L39 76 Z" fill="#1C1917" />
      <path d="M25 43 L28 49 L31 43 Z" fill="#FAF7F0" />
      <rect x="30.5" y="51" width="4" height="2" rx="0.5" fill="#D97706" />
    </g>
  );
}

function SocialScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Soft glow behind phone */}
      <circle cx="72" cy="44" r="24" fill="#FEF3C7" opacity="0.7" />

      {/* Faceless creator figure */}
      <ellipse cx="34" cy="27" rx="6.2" ry="7.8" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.6" />
      <rect x="31.5" y="34" width="5" height="4.5" fill="#E7D8C9" />
      <path d="M18 76 L21 45 C22 39, 27 36, 34 36 C41 36, 46 39, 47 45 L50 76 Z" fill="#292524" />
      <path d="M29 37 L34 45 L39 37" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Arm holding glowing phone */}
      <path d="M44 48 L57 48" stroke="#292524" strokeWidth="5.2" strokeLinecap="round" />
      <circle cx="57.5" cy="48" r="2.8" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.2" />

      {/* Smartphone frame */}
      <rect x="57" y="27" width="21" height="36" rx="4" fill="#1C1917" />
      <rect x="59.5" y="31" width="16" height="27" rx="2" fill="#FAF7F0" />
      <circle cx="67.5" cy="42" r="4" fill="#D97706" opacity="0.3" />
      <path d="M62 52 L66 47 L69 50 L73 44" stroke="#047857" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

      {/* Floating heart badge */}
      <rect x="84" y="13" width="22" height="16" rx="5" fill="#FEE2E2" stroke="#B91C1C" strokeWidth="1.3" />
      <path
        d="M95 25 C95 25, 90 21.8, 90 18.8 C90 17.3, 91.2 16.2, 92.6 16.2 C93.6 16.2, 94.5 16.8, 95 17.6 C95.5 16.8, 96.4 16.2, 97.4 16.2 C98.8 16.2, 100 17.3, 100 18.8 C100 21.8, 95 25, 95 25 Z"
        fill="#B91C1C"
      />

      {/* Floating speech bubble */}
      <path
        d="M86 36 H106 C108 36 109 37 109 39 V48 C109 50 108 51 106 51 H93 L88 55 V51 H86 C84 51 83 50 83 48 V39 C83 37 84 36 86 36 Z"
        fill="#FFFFFF"
        stroke="#1C1917"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <line x1="88" y1="42" x2="103" y2="42" stroke="#57534E" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="88" y1="46" x2="98" y2="46" stroke="#A8A29E" strokeWidth="1.5" strokeLinecap="round" />

      {/* Trending wave pill */}
      <rect x="82" y="60" width="26" height="12" rx="6" fill="#047857" />
      <path d="M88 68 L93 64 L96 67 L102 62" stroke="#FAF7F0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function CrimeScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#292524" stroke="#1C1917" strokeWidth="1.5" />
      {/* Alley walls perspective */}
      <path d="M2 14 L24 24 L24 72 L2 72 Z" fill="#1C1917" opacity="0.55" />
      <path d="M118 14 L82 24 L82 72 L118 72 Z" fill="#1C1917" opacity="0.55" />

      {/* Bars motif on right */}
      <line x1="88" y1="26" x2="88" y2="68" stroke="#57534E" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="96" y1="24" x2="96" y2="68" stroke="#57534E" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="104" y1="22" x2="104" y2="68" stroke="#57534E" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="84" y1="46" x2="108" y2="46" stroke="#44403C" strokeWidth="2" />

      {/* Crimson alert dot */}
      <circle cx="98" cy="15" r="7" fill="#B91C1C" opacity="0.28" />
      <circle cx="98" cy="15" r="3.8" fill="#DC2626" />

      {/* Faceless hooded/collared silhouette */}
      <path
        d="M32 34 C32 19, 38 14, 46 14 C54 14, 60 19, 60 34 L65 72 L27 72 Z"
        fill="#1C1917"
        stroke="#57534E"
        strokeWidth="1.4"
      />
      <ellipse cx="46" cy="27" rx="5.8" ry="7.2" fill="#44403C" />
      {/* Handcuff motif in front */}
      <circle cx="40" cy="56" r="5" stroke="#A8A29E" strokeWidth="2" />
      <circle cx="52" cy="56" r="5" stroke="#A8A29E" strokeWidth="2" />
      <line x1="45" y1="56" x2="47" y2="56" stroke="#D97706" strokeWidth="2" />

      {/* Warning stripes along bottom */}
      <rect x="8" y="70" width="104" height="7" rx="2" fill="#D97706" />
      <path
        d="M16 77 L21 70 H26 L21 77 Z M32 77 L37 70 H42 L37 77 Z M48 77 L53 70 H58 L53 77 Z M64 77 L69 70 H74 L69 77 Z M80 77 L85 70 H90 L85 77 Z M96 77 L101 70 H106 L101 77 Z"
        fill="#1C1917"
      />
    </g>
  );
}

function PromotionScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Subtle gold laurel / celebration arcs */}
      <path d="M28 52 C22 40, 26 26, 36 18" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 4" />
      <path d="M92 52 C98 40, 94 26, 84 18" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 4" />

      {/* Confetti accents */}
      <circle cx="22" cy="22" r="2.2" fill="#B91C1C" />
      <circle cx="98" cy="24" r="2.2" fill="#047857" />
      <rect x="30" y="13" width="4" height="4" rx="1" transform="rotate(20 30 13)" fill="#D97706" />
      <rect x="96" y="42" width="4" height="4" rx="1" transform="rotate(-15 96 42)" fill="#B91C1C" />
      <circle cx="20" cy="44" r="1.8" fill="#D97706" />

      {/* Stepped podium */}
      <rect x="22" y="68" width="24" height="10" rx="2" fill="#57534E" />
      <rect x="74" y="70" width="24" height="8" rx="2" fill="#57534E" />
      <rect x="44" y="61" width="32" height="17" rx="2.5" fill="#292524" />
      <rect x="44" y="61" width="32" height="3" rx="1" fill="#D97706" />

      {/* Faceless triumphant figure */}
      <ellipse cx="58" cy="24" rx="6" ry="7.4" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.6" />
      <rect x="55.8" y="30.5" width="4.4" height="4" fill="#E7D8C9" />
      <path d="M47 61 L49 41 C50 36, 53 34, 58 34 C63 34, 66 36, 67 41 L69 61 Z" fill="#1C1917" />
      <path d="M55 34.5 L58 41 L61 34.5 Z" fill="#FAF7F0" />
      <path d="M58 39.5 L56.8 49 L58 51.5 L59.2 49 Z" fill="#B91C1C" />

      {/* Raised victory arms */}
      <path d="M50 40 L39 29" stroke="#1C1917" strokeWidth="4.8" strokeLinecap="round" />
      <circle cx="38" cy="28" r="2.6" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.2" />
      <path d="M66 40 L78 27" stroke="#1C1917" strokeWidth="4.8" strokeLinecap="round" />
      <circle cx="79" cy="26" r="2.6" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.2" />

      {/* Raised gold trophy / star badge */}
      <path
        d="M73 12 H86 L84 20 C83.5 22.5 81.8 24 79.5 24 C77.2 24 75.5 22.5 75 20 Z"
        fill="#D97706"
        stroke="#1C1917"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M79.5 14.5 L80.5 17 L83 17.2 L81 18.8 L81.6 21.2 L79.5 19.9 L77.4 21.2 L78 18.8 L76 17.2 L78.5 17 Z" fill="#FEF3C7" />
      <line x1="79.5" y1="24" x2="79.5" y2="27" stroke="#1C1917" strokeWidth="1.8" />
    </g>
  );
}

function FamilyScene() {
  return (
    <g>
      <rect x="0" y="0" width="120" height="84" rx="10" fill="#FAF7F0" />
      <ellipse cx="60" cy="48" rx="44" ry="28" fill="#F5EFE4" />

      {/* Warm home roofline backdrop */}
      <path d="M22 44 L60 18 L98 44" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.45" />
      <rect x="28" y="44" width="64" height="30" rx="3" fill="#FFFBEB" stroke="#E7E5E4" strokeWidth="1.2" />

      {/* Floating crimson heart between couple */}
      <path
        d="M60 33 C60 33 52 27.5 52 23 C52 20.5 54 19 56.2 19 C58 19 59.3 20 60 21.3 C60.7 20 62 19 63.8 19 C66 19 68 20.5 68 23 C68 27.5 60 33 60 33 Z"
        fill="#B91C1C"
      />

      {/* Left faceless figure */}
      <ellipse cx="46" cy="40" rx="5.5" ry="6.8" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      <path d="M35 74 L37 54 C38 49, 41 47, 46 47 C51 47, 54 49, 55 54 L57 74 Z" fill="#1C1917" />
      <path d="M52 54 L60 59" stroke="#1C1917" strokeWidth="4" strokeLinecap="round" />

      {/* Right faceless figure */}
      <ellipse cx="74" cy="41.5" rx="5.3" ry="6.5" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      <path d="M63 74 L65 55 C66 50, 69 48, 74 48 C79 48, 82 50, 83 55 L85 74 Z" fill="#B91C1C" />
      <path d="M68 55 L60 59" stroke="#B91C1C" strokeWidth="4" strokeLinecap="round" />

      {/* Ground line */}
      <line x1="18" y1="74" x2="102" y2="74" stroke="#57534E" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

function EducationScene() {
  return (
    <g>
      <rect x="0" y="0" width="120" height="84" rx="10" fill="#FAF7F0" />
      <ellipse cx="60" cy="48" rx="44" ry="28" fill="#F5EFE4" />

      {/* Campus arch / bookshelf backdrop */}
      <path d="M26 74 V34 C26 22 94 22 94 34 V74" fill="#FFFFFF" stroke="#D6D3D1" strokeWidth="1.4" />
      <line x1="34" y1="42" x2="86" y2="42" stroke="#E7E5E4" strokeWidth="1.2" />

      {/* Faceless student/scholar figure */}
      <ellipse cx="60" cy="34" rx="6" ry="7.2" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      {/* Graduation cap (mortarboard) */}
      <polygon points="48,27 60,21 72,27 60,32" fill="#1C1917" />
      <line x1="71" y1="27" x2="73" y2="35" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="73" cy="36" r="1.6" fill="#D97706" />

      {/* Torso / gown */}
      <path d="M46 74 L49 50 C50 45, 54 43, 60 43 C66 43, 70 45, 71 50 L74 74 Z" fill="#047857" />
      <path d="M56 43 L60 52 L64 43 Z" fill="#FAF7F0" />

      {/* Open book held in front */}
      <path d="M44 62 Q52 58 60 62 Q68 58 76 62 L74 72 Q67 68 60 72 Q53 68 46 72 Z" fill="#FEF3C7" stroke="#1C1917" strokeWidth="1.4" />
      <line x1="60" y1="62" x2="60" y2="72" stroke="#1C1917" strokeWidth="1.3" />

      {/* Ground line */}
      <line x1="18" y1="74" x2="102" y2="74" stroke="#57534E" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}
