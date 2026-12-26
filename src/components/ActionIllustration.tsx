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
  | 'education'
  | 'protest'
  | 'wellness'
  | 'romance'
  | 'youth_rebel'
  | 'military_ops'
  | 'market_trade'
  | 'entertainment'
  | 'civic_social'
  | 'courtroom'
  | 'press_media'
  | 'business_board'
  | 'prison_cell';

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
  protest: 'Aksi massa dan unjuk rasa',
  wellness: 'Kebugaran, olahraga, dan istirahat',
  romance: 'Asmara, kencan, dan hubungan romantis',
  youth_rebel: 'Kenakalan remaja dan aksi nekat',
  military_ops: 'Operasi militer dan keamanan taktis',
  market_trade: 'Investasi, saham, dan perdagangan pasar',
  entertainment: 'Hiburan, media, dan panggung publik',
  civic_social: 'Komunitas, sosial, dan kegiatan relawan',
  courtroom: 'Sidang pengadilan, hakim, dan penegakan hukum',
  press_media: 'Konferensi pers, liputan media, dan jurnalisme',
  business_board: 'Bisnis, ekspansi perusahaan, dan rapat strategis',
  prison_cell: 'Penjara, lembaga pemasyarakatan, dan masa tahanan',
};

export function inferSceneFromText(
  text: string,
  careerId?: string,
  categoryHint?: string
): IllustrationScene {
  const normalized = text.toLowerCase();

  // Priority-ordered Indonesian regexes so specific phrases match before broader terms.
  if (
    /aksi massa|unjuk rasa|protes nasional|gas air mata|\b(demo|demonstrasi)\b/.test(normalized)
  ) {
    return 'protest';
  }

  if (
    /balapan liar|coret tembok|diganggu kakak kelas|diganggu senior|pesta liar|\b(bolos|vandalisme|rokok|vape|tawuran)\b/.test(
      normalized
    )
  ) {
    return 'youth_rebel';
  }

  if (
    /biro jodoh|hadiah pasangan|\b(kencan|melamar|flirt|pacaran|berpacaran|pacar|jadian|romantis|selingkuh|intim|asmara)\b/.test(
      normalized
    )
  ) {
    return 'romance';
  }

  if (
    /membangun keluarga|ahli waris|orang tua|penerus nama|\b(menikah|nikah|anak|keturunan|hamil|cerai|keluarga|cucu)\b/.test(
      normalized
    )
  ) {
    return 'family';
  }

  if (
    /\b(sekolah|kuliah|kampus|beasiswa|belajar|ujian|guru|dosen|skripsi|mahasiswa|pelajar|sd|smp|sma|jurusan|akademik|paper|jurnal|seminar|bem|olimpiade|murid|bimbingan|riset|publikasi|kurikulum|sertifikasi|pelatihan|workshop|buku)\b/.test(
      normalized
    )
  ) {
    return 'education';
  }

  if (
    /\b(gym|fitness|olahraga|kebugaran|tidur|istirahat|gizi|diet|vitamin|liburan|nongkrong|santai|meditasi|lari)\b/.test(
      normalized
    )
  ) {
    return 'wellness';
  }

  if (
    /\b(podcast|wawancara|talkshow|konser|album|film|festival|bertanding|atlet|selebriti|artis|karya|seniman|kolaborasi|tur|musik|panggung|kejuaraan)\b/.test(
      normalized
    )
  ) {
    return 'entertainment';
  }

  if (
    /insider tip|beli unit|jual unit|\b(trading|saham|kripto|obligasi|portofolio|bursa|dividen)\b/.test(
      normalized
    )
  ) {
    return 'market_trade';
  }

  if (
    /penjara|lapas|jeruji|narapidana|tahanan|sel mewah|remisi|grasi|vonis penjara/.test(
      normalized
    )
  ) {
    return 'prison_cell';
  }

  if (
    /sidang|pengadilan|hakim|jaksa|dakwaan|tuntutan|tuntut|perkara|putusan|putus|majelis|yurisprudensi|vonis|banding/.test(
      normalized
    )
  ) {
    return 'courtroom';
  }

  if (
    /konferensi pers|liputan|jurnalis|wartawan|redaksi|koran|berita utama|headline|skandal elit|ekspos/.test(
      normalized
    )
  ) {
    return 'press_media';
  }

  if (
    /latihan gabungan|pangkat polisi|\b(militer|patroli|penggerebekan|perbatasan|bersenjata|batalyon|panglima)\b/.test(
      normalized
    )
  ) {
    return 'military_ops';
  }

  if (
    /pasar gelap|penggelapan|pencucian uang|makelar proyek|rebut wilayah|\b(kriminal|ditangkap|ott|tersangka|terdakwa|ilegal|sindikat|kartel|suap)\b/.test(
      normalized
    )
  ) {
    return 'crime';
  }

  if (
    /black campaign|tekan sponsor|\b(rival|eliminasi|pembunuhan|intrik|pengawal|paspampres|sabotase|konspirasi|rekonsiliasi)\b/.test(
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
    /rumah sakit|check-?up|jaga malam|\b(medical|operasi|pasien|dokter|klinik|wabah|sehat|medis|vaksin|penyakit|igd|bedah|poli|klinis|resep)\b/.test(
      normalized
    )
  ) {
    return 'medical';
  }

  if (
    /membeli aset|menjual aset|jam tangan|\b(prestise|mansion|villa|supercar|rumah|mobil|jet|properti|yacht|lukisan)\b/.test(
      normalized
    )
  ) {
    return 'assets';
  }

  if (
    /live stream|\b(sosmed|follower|viral|konten|endorse|klarifikasi|netizen|trending|utas)\b/.test(
      normalized
    )
  ) {
    return 'social';
  }

  if (
    /perusahaan|restrukturisasi|ekspansi|produk flagship|peluncuran produk|proyek daerah|forum investasi|rakor|peluang proyek|imbal hasil|ponzi|investasi|startup|bisnis|kemitraan/.test(
      normalized
    )
  ) {
    return 'business_board';
  }

  if (
    /mark-?up|anggaran siluman|uang jajan|\b(anggaran|apbn|apbd|korupsi|bansos|kickback|pajak|tender|utang|hadiah)\b/.test(
      normalized
    )
  ) {
    return 'budget';
  }

  if (
    /naik pangkat|terbit buku|\b(promosi|dilantik|pelantikan|gelar|lulus|wisuda)\b/.test(
      normalized
    )
  ) {
    return 'promotion';
  }

  if (
    /undang-undang|\b(amandemen|konstitusi|perppu|perda|permen|kebijakan|uu|parlemen|dpr|kabinet|hukum)\b/.test(
      normalized
    )
  ) {
    return 'policy';
  }

  if (
    /\bmencalon|\b(kampanye|pidato|debat|podium|blusukan|raker|pemilu|partai|osis|orasi)\b/.test(
      normalized
    )
  ) {
    return 'podium';
  }

  if (
    /bakti sosial|\b(relawan|pramuka|reuni|komunitas|lingkungan|teman|sahabat|donasi)\b/.test(
      normalized
    )
  ) {
    return 'civic_social';
  }

  // Never fall back to careerId for life-category actions.
  if (categoryHint === 'life') {
    return 'civic_social';
  }

  const allowCareerFallback =
    !categoryHint || categoryHint === 'career' || categoryHint === 'politics';

  if (allowCareerFallback && careerId) {
    switch (careerId) {
      case 'doctor':
        return 'medical';
      case 'politician':
        return 'podium';
      case 'entrepreneur':
        return 'business_board';
      case 'military':
        return 'military_ops';
      case 'police':
        return 'investigation';
      case 'prosecutor':
      case 'judge':
        return 'courtroom';
      case 'journalist':
        return 'press_media';
      case 'artist':
      case 'athlete':
        return 'entertainment';
      default:
        break;
    }
  }

  return 'civic_social';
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
      {scene === 'protest' && <ProtestScene />}
      {scene === 'wellness' && <WellnessScene />}
      {scene === 'romance' && <RomanceScene />}
      {scene === 'youth_rebel' && <YouthRebelScene />}
      {scene === 'military_ops' && <MilitaryOpsScene />}
      {scene === 'market_trade' && <MarketTradeScene />}
      {scene === 'entertainment' && <EntertainmentScene />}
      {scene === 'civic_social' && <CivicSocialScene />}
      {scene === 'courtroom' && <CourtroomScene />}
      {scene === 'press_media' && <PressMediaScene />}
      {scene === 'business_board' && <BusinessBoardScene />}
      {scene === 'prison_cell' && <PrisonCellScene />}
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

function ProtestScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Warm amber sky glow */}
      <ellipse cx="60" cy="30" rx="46" ry="22" fill="#FEF3C7" opacity="0.7" />

      {/* City & government dome skyline */}
      <rect x="10" y="34" width="14" height="38" rx="1.5" fill="#E7DDD0" />
      <rect x="27" y="42" width="13" height="30" rx="1.5" fill="#E7DDD0" />
      <path d="M46 42 C46 31, 74 31, 74 42 Z" fill="#D6CFC2" />
      <rect x="44" y="42" width="32" height="30" rx="1.5" fill="#E7DDD0" />
      <line x1="60" y1="27" x2="60" y2="33" stroke="#A8A29E" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="81" y="38" width="14" height="34" rx="1.5" fill="#E7DDD0" />
      <rect x="98" y="30" width="12" height="42" rx="1.5" fill="#D6CFC2" />

      {/* Raised placards & crimson banner */}
      <line x1="25" y1="26" x2="25" y2="54" stroke="#57534E" strokeWidth="2" strokeLinecap="round" />
      <rect x="12" y="13" width="26" height="15" rx="2.5" fill="#D97706" stroke="#1C1917" strokeWidth="1.4" />
      <line x1="17" y1="19" x2="33" y2="19" stroke="#FAF7F0" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="17" y1="23.5" x2="28" y2="23.5" stroke="#FEF3C7" strokeWidth="1.5" strokeLinecap="round" />

      <line x1="60" y1="24" x2="60" y2="52" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="43" y="9" width="34" height="16" rx="2.5" fill="#B91C1C" stroke="#1C1917" strokeWidth="1.5" />
      <line x1="49" y1="15" x2="71" y2="15" stroke="#FAF7F0" strokeWidth="2" strokeLinecap="round" />
      <line x1="52" y1="20" x2="68" y2="20" stroke="#FEF3C7" strokeWidth="1.6" strokeLinecap="round" />

      <line x1="95" y1="28" x2="95" y2="54" stroke="#57534E" strokeWidth="2" strokeLinecap="round" />
      <rect x="83" y="15" width="24" height="14" rx="2.5" fill="#FAF7F0" stroke="#B91C1C" strokeWidth="1.5" />
      <line x1="88" y1="20.5" x2="102" y2="20.5" stroke="#B91C1C" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="88" y1="24.5" x2="98" y2="24.5" stroke="#57534E" strokeWidth="1.4" strokeLinecap="round" />

      {/* Left faceless demonstrator */}
      <ellipse cx="32" cy="48" rx="5.2" ry="6.4" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.4" />
      <path d="M19 78 L22 59 C23 55, 27 54, 32 54 C37 54, 41 55, 42 59 L44 78 Z" fill="#57534E" />
      <path d="M25 57 L25 44" stroke="#57534E" strokeWidth="4" strokeLinecap="round" />

      {/* Right faceless demonstrator */}
      <ellipse cx="88" cy="48" rx="5.2" ry="6.4" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.4" />
      <path d="M76 78 L78 59 C79 55, 83 54, 88 54 C93 54, 97 55, 98 59 L101 78 Z" fill="#44403C" />
      <path d="M95 57 L95 44" stroke="#44403C" strokeWidth="4" strokeLinecap="round" />

      {/* Center faceless lead demonstrator */}
      <ellipse cx="60" cy="44" rx="5.8" ry="7.2" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      <path d="M45 78 L48 56 C49 52, 54 50, 60 50 C66 50, 71 52, 72 56 L75 78 Z" fill="#1C1917" />
      <path d="M56 51 L60 58 L64 51" stroke="#B91C1C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M68 56 L77 45" stroke="#1C1917" strokeWidth="4.4" strokeLinecap="round" />
      <circle cx="78.5" cy="43.5" r="2.5" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.2" />

      {/* Ground line */}
      <line x1="12" y1="78" x2="108" y2="78" stroke="#1C1917" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

function WellnessScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Soft emerald & cream organic backdrop */}
      <ellipse cx="62" cy="46" rx="40" ry="26" fill="#D1FAE5" opacity="0.6" />

      {/* Warm morning sun */}
      <circle cx="24" cy="21" r="8.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.4" />
      <path
        d="M24 9 V11 M24 31 V33 M12 21 H14 M34 21 H36 M15.5 12.5 L17 14 M31 28 L32.5 29.5 M32.5 12.5 L31 14 M17 28 L15.5 29.5"
        stroke="#D97706"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Botanical leaf accent */}
      <path d="M96 58 C94 46, 102 38, 109 36 C108 46, 102 54, 96 58 Z" fill="#047857" opacity="0.85" />
      <path d="M96 58 C99 51, 103 45, 107 39" stroke="#FAF7F0" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M95 58 C88 53, 84 48, 84 43 C90 45, 94 50, 95 58 Z" fill="#059669" opacity="0.65" />

      {/* Vitality heart & pulse arc */}
      <path
        d="M78 18 C78 18, 72.5 14.2, 72.5 11 C72.5 9.3, 73.9 8, 75.5 8 C76.6 8, 77.5 8.6, 78 9.5 C78.5 8.6, 79.4 8, 80.5 8 C82.1 8, 83.5 9.3, 83.5 11 C83.5 14.2, 78 18, 78 18 Z"
        fill="#B91C1C"
      />
      <path
        d="M66 25 H74 L77 19 L80.5 29 L84 22 L87 25 H106"
        stroke="#047857"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Faceless active jogging figure */}
      <ellipse cx="56" cy="24" rx="5.8" ry="7" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      {/* Athletic torso leaning slightly forward */}
      <path
        d="M47 34 C51 32, 58 32, 62 35 L58 53 L44 51 Z"
        fill="#047857"
        stroke="#1C1917"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Forward & back pumping arms */}
      <path d="M58 37 L69 41 L75 35" stroke="#1C1917" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="76" cy="34" r="2.3" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.1" />
      <path d="M48 37 L38 44 L34 40" stroke="#1C1917" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="33.5" cy="39" r="2.3" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.1" />

      {/* Striding legs */}
      <path d="M54 52 L64 62 L72 71" stroke="#1C1917" strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M47 51 L40 62 L30 67" stroke="#292524" strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round" />
      {/* Running shoe accents */}
      <path d="M70 71 H78" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
      <path d="M26 68 L31 66" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />

      {/* Ground track */}
      <line x1="16" y1="74" x2="104" y2="74" stroke="#047857" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
    </g>
  );
}

function RomanceScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Warm twilight heart glow */}
      <circle cx="60" cy="34" r="26" fill="#FEE2E2" opacity="0.55" />
      <circle cx="60" cy="34" r="16" fill="#FEF3C7" opacity="0.7" />

      {/* Golden crescent moon */}
      <path
        d="M95 13 C90 14, 87 18.5, 88 23.5 C89 28.5, 94 31, 99 30 C95 29.2, 92.5 25.8, 92.5 21.5 C92.5 17.8, 94 14.8, 95 13 Z"
        fill="#D97706"
      />
      <circle cx="23" cy="18" r="1.8" fill="#D97706" opacity="0.7" />
      <circle cx="31" cy="13" r="1.3" fill="#B91C1C" opacity="0.5" />

      {/* Floating crimson heart above café table */}
      <path
        d="M60 29 C60 29, 53 24.2, 53 20.2 C53 18, 54.8 16.5, 56.8 16.5 C58.2 16.5, 59.4 17.3, 60 18.5 C60.6 17.3, 61.8 16.5, 63.2 16.5 C65.2 16.5, 67 18, 67 20.2 C67 24.2, 60 29, 60 29 Z"
        fill="#B91C1C"
      />

      {/* Left faceless figure seated at café */}
      <ellipse cx="32" cy="34" rx="5.6" ry="6.8" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      <path d="M18 76 L21 50 C22 45, 26 42, 32 42 C38 42, 42 45, 43 50 L44 76 Z" fill="#1C1917" />
      <path d="M38 51 L51 56" stroke="#1C1917" strokeWidth="4.2" strokeLinecap="round" />

      {/* Right faceless figure seated at café */}
      <ellipse cx="88" cy="35" rx="5.4" ry="6.6" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      <path d="M76 76 L77 51 C78 46, 82 43, 88 43 C94 43, 98 46, 99 51 L102 76 Z" fill="#B91C1C" />
      <path d="M82 52 L69 56" stroke="#B91C1C" strokeWidth="4.2" strokeLinecap="round" />

      {/* Hands meeting over table */}
      <circle cx="57" cy="56" r="2.4" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.1" />
      <circle cx="63" cy="56" r="2.4" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.1" />

      {/* Café bistro table */}
      <rect x="40" y="57" width="40" height="4.5" rx="2" fill="#292524" />
      <rect x="58" y="61.5" width="4" height="14.5" fill="#57534E" />
      <rect x="49" y="74" width="22" height="3" rx="1.5" fill="#292524" />

      {/* Two coffee cups & small candle */}
      <rect x="45" y="51" width="6.5" height="6" rx="1.2" fill="#FAF7F0" stroke="#1C1917" strokeWidth="1.2" />
      <rect x="68.5" y="51" width="6.5" height="6" rx="1.2" fill="#FAF7F0" stroke="#1C1917" strokeWidth="1.2" />
      <rect x="58.5" y="48.5" width="3" height="5" rx="0.8" fill="#FAF7F0" stroke="#D97706" strokeWidth="1" />
      <path d="M60 44.5 C61.4 46.2, 61.4 47.8, 60 48.5 C58.6 47.8, 58.6 46.2, 60 44.5 Z" fill="#D97706" />
    </g>
  );
}

function YouthRebelScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#F5EFE4" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Brick wall backdrop on right */}
      <rect x="54" y="10" width="58" height="66" rx="4" fill="#E7DDD0" />
      <g stroke="#FAF7F0" strokeWidth="1.3">
        <line x1="54" y1="23" x2="112" y2="23" />
        <line x1="54" y1="36" x2="112" y2="36" />
        <line x1="54" y1="49" x2="112" y2="49" />
        <line x1="54" y1="62" x2="112" y2="62" />
        <line x1="72" y1="10" x2="72" y2="23" />
        <line x1="94" y1="10" x2="94" y2="23" />
        <line x1="64" y1="23" x2="64" y2="36" />
        <line x1="86" y1="23" x2="86" y2="36" />
        <line x1="76" y1="36" x2="76" y2="49" />
        <line x1="98" y1="36" x2="98" y2="49" />
        <line x1="66" y1="49" x2="66" y2="62" />
        <line x1="88" y1="49" x2="88" y2="62" />
      </g>

      {/* Spray paint abstract swoosh on wall */}
      <path
        d="M64 46 C72 34, 84 52, 96 34 C100 28, 105 32, 103 40"
        stroke="#B91C1C"
        strokeWidth="4.2"
        strokeLinecap="round"
        opacity="0.85"
      />
      <circle cx="71" cy="28" r="2.2" fill="#D97706" />
      <circle cx="101" cy="48" r="1.8" fill="#B91C1C" />

      {/* Bold warning lightning bolt */}
      <path
        d="M93 11 L83 25 H90 L86 36 L99 21 H92 Z"
        fill="#D97706"
        stroke="#1C1917"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Faceless rebellious figure in hoodie & cap */}
      <path
        d="M23 32 C23 19, 29 14, 38 14 C47 14, 52 19, 52 32 L54 76 L19 76 Z"
        fill="#292524"
        stroke="#1C1917"
        strokeWidth="1.5"
      />
      {/* Cap brim & faceless head */}
      <ellipse cx="38" cy="27" rx="5.8" ry="6.8" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      <path d="M31 23 C32 18, 43 18, 45 23 Z" fill="#B91C1C" stroke="#1C1917" strokeWidth="1.3" />
      <path d="M31 23 L24 24.5" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />

      {/* Hoodie drawstrings & crimson stripe */}
      <line x1="34" y1="36" x2="34" y2="46" stroke="#FAF7F0" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="41" y1="36" x2="41" y2="45" stroke="#FAF7F0" strokeWidth="1.4" strokeLinecap="round" />
      <rect x="21" y="54" width="31" height="4" fill="#B91C1C" />

      {/* Extended arm holding spray can */}
      <path d="M48 45 L62 42" stroke="#292524" strokeWidth="5" strokeLinecap="round" />
      <circle cx="63.5" cy="42" r="2.6" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.2" />
      <rect x="65" y="36" width="6" height="11" rx="1.5" fill="#D97706" stroke="#1C1917" strokeWidth="1.3" />
      <rect x="66.5" y="33.5" width="3" height="2.5" fill="#1C1917" />

      {/* Ground line */}
      <line x1="12" y1="76" x2="108" y2="76" stroke="#1C1917" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

function MilitaryOpsScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#F5EFE4" stroke="#D6CFC2" strokeWidth="1.5" />
      {/* Tactical radar arcs on right */}
      <circle cx="86" cy="42" r="24" fill="#E7DDD0" opacity="0.45" />
      <circle cx="86" cy="42" r="22" stroke="#57534E" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.65" />
      <circle cx="86" cy="42" r="14" stroke="#047857" strokeWidth="1.3" opacity="0.7" />
      <circle cx="86" cy="42" r="6" stroke="#047857" strokeWidth="1.2" opacity="0.8" />
      <line x1="64" y1="42" x2="108" y2="42" stroke="#57534E" strokeWidth="1" opacity="0.4" />
      <line x1="86" y1="20" x2="86" y2="64" stroke="#57534E" strokeWidth="1" opacity="0.4" />
      {/* Radar sweep wedge */}
      <path d="M86 42 L102 27 A22 22 0 0 1 108 42 Z" fill="#047857" opacity="0.22" />
      <circle cx="97" cy="34" r="2.2" fill="#B91C1C" />

      {/* Tactical shield badge */}
      <path
        d="M86 48 L97 52 V61 C97 67, 92 71, 86 73.5 C80 71, 75 67, 75 61 V52 Z"
        fill="#292524"
        stroke="#1C1917"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M81 58 L86 55 L91 58 M81 63 L86 60 L91 63" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="86" cy="67.5" r="2" fill="#B91C1C" />

      {/* Faceless tactical / uniformed officer */}
      <ellipse cx="40" cy="27" rx="6" ry="7.2" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      {/* Tactical helmet */}
      <path
        d="M32 25 C32 16, 48 16, 48 25 L50 26.5 H30 Z"
        fill="#3F4E3A"
        stroke="#1C1917"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <line x1="34" y1="23" x2="46" y2="23" stroke="#57534E" strokeWidth="1.5" />

      {/* Neck & olive tactical uniform */}
      <rect x="37.5" y="33.5" width="5" height="4" fill="#E7D8C9" />
      <path
        d="M20 76 L24 44 C25 38, 31 36, 40 36 C49 36, 55 38, 56 44 L60 76 Z"
        fill="#3F4E3A"
        stroke="#1C1917"
        strokeWidth="1.5"
      />
      {/* Tactical vest & crimson/gold rank tabs */}
      <rect x="29" y="42" width="22" height="24" rx="2.5" fill="#292524" />
      <rect x="26" y="37" width="6" height="3" rx="1" fill="#D97706" />
      <rect x="48" y="37" width="6" height="3" rx="1" fill="#D97706" />
      <rect x="33" y="47" width="7" height="3" rx="0.8" fill="#B91C1C" />
      <line x1="33" y1="54" x2="47" y2="54" stroke="#57534E" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="33" y1="59" x2="47" y2="59" stroke="#57534E" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}

function MarketTradeScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />

      {/* Crisp trading screen */}
      <rect x="48" y="12" width="62" height="46" rx="5" fill="#292524" stroke="#1C1917" strokeWidth="1.6" />
      <rect x="74" y="58" width="10" height="7" fill="#57534E" />
      <rect x="66" y="65" width="26" height="3.5" rx="1.5" fill="#1C1917" />

      {/* Subtle chart gridlines */}
      <line x1="54" y1="24" x2="104" y2="24" stroke="#44403C" strokeWidth="0.9" />
      <line x1="54" y1="36" x2="104" y2="36" stroke="#44403C" strokeWidth="0.9" />
      <line x1="54" y1="48" x2="104" y2="48" stroke="#44403C" strokeWidth="0.9" />

      {/* Candlesticks */}
      <line x1="60" y1="37" x2="60" y2="51" stroke="#047857" strokeWidth="1.4" />
      <rect x="57.5" y="41" width="5" height="7" rx="1" fill="#10B981" />

      <line x1="70" y1="33" x2="70" y2="48" stroke="#B91C1C" strokeWidth="1.4" />
      <rect x="67.5" y="36" width="5" height="8" rx="1" fill="#EF4444" />

      <line x1="80" y1="26" x2="80" y2="44" stroke="#047857" strokeWidth="1.4" />
      <rect x="77.5" y="30" width="5" height="10" rx="1" fill="#10B981" />

      <line x1="90" y1="22" x2="90" y2="38" stroke="#047857" strokeWidth="1.4" />
      <rect x="87.5" y="25" width="5" height="9" rx="1" fill="#10B981" />

      <line x1="100" y1="16" x2="100" y2="32" stroke="#D97706" strokeWidth="1.4" />
      <rect x="97.5" y="19" width="5" height="9" rx="1" fill="#F59E0B" />

      {/* Upward gold trend line & arrow */}
      <path
        d="M56 46 L70 39 L80 33 L90 27 L101 18"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M96 18 H101 V23" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Faceless investor silhouette */}
      <ellipse cx="27" cy="26" rx="6" ry="7.4" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      <rect x="24.5" y="33" width="5" height="4" fill="#E7D8C9" />
      <path d="M12 76 L15 44 C16 38, 21 36, 27 36 C33 36, 38 38, 39 44 L42 76 Z" fill="#1C1917" />
      <path d="M23.5 36.5 L27 44 L30.5 36.5 Z" fill="#FAF7F0" />
      <path d="M27 41.5 L25.8 52 L27 54.5 L28.2 52 Z" fill="#D97706" />

      {/* Arm pointing at chart */}
      <path d="M36 45 L51 37" stroke="#1C1917" strokeWidth="4.8" strokeLinecap="round" />
      <circle cx="52.5" cy="36.2" r="2.6" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.2" />
    </g>
  );
}

function EntertainmentScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Warm studio spotlight glow */}
      <circle cx="54" cy="42" r="28" fill="#FEF3C7" opacity="0.65" />

      {/* Radiating warm soundwave rings */}
      <path d="M84 26 A16 16 0 0 1 84 52" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
      <path d="M91 20 A24 24 0 0 1 91 58" stroke="#B91C1C" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
      <path d="M98 15 A31 31 0 0 1 98 63" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />

      {/* ON AIR indicator pill */}
      <rect x="12" y="11" width="24" height="10" rx="5" fill="#B91C1C" />
      <circle cx="18" cy="16" r="2.2" fill="#FEF3C7" />
      <line x1="23" y1="16" x2="31" y2="16" stroke="#FAF7F0" strokeWidth="1.6" strokeLinecap="round" />

      {/* Faceless host / performer with studio headphones */}
      <ellipse cx="42" cy="30" rx="6.2" ry="7.6" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      {/* Headphones band & earcups */}
      <path d="M34 30 C34 19, 50 19, 50 30" stroke="#1C1917" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="32" y="27" width="4" height="8" rx="2" fill="#D97706" stroke="#1C1917" strokeWidth="1.2" />
      <rect x="48" y="27" width="4" height="8" rx="2" fill="#D97706" stroke="#1C1917" strokeWidth="1.2" />

      <rect x="39.5" y="37" width="5" height="4" fill="#E7D8C9" />
      <path d="M24 76 L28 47 C29 41, 34 39, 42 39 C50 39, 55 41, 56 47 L60 76 Z" fill="#1C1917" />
      <path d="M37 40 L42 48 L47 40" stroke="#B91C1C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Articulated studio boom mic */}
      <path d="M94 76 L84 52 L66 43" stroke="#57534E" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="84" cy="52" r="2.4" fill="#1C1917" />
      <rect x="57" y="36" width="11" height="6.5" rx="3.2" transform="rotate(-15 57 36)" fill="#292524" stroke="#1C1917" strokeWidth="1.4" />
      <line x1="60" y1="37" x2="61" y2="41.5" stroke="#D97706" strokeWidth="1.2" />
      <line x1="63.5" y1="36.2" x2="64.5" y2="40.7" stroke="#D97706" strokeWidth="1.2" />

      {/* Studio desk */}
      <rect x="12" y="68" width="96" height="9" rx="3" fill="#44403C" />
      <rect x="12" y="68" width="96" height="3" rx="1.5" fill="#292524" />
    </g>
  );
}

function CivicSocialScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Soft warm parchment & emerald community arc */}
      <ellipse cx="60" cy="46" rx="44" ry="28" fill="#F5EFE4" />
      <path d="M26 52 A34 34 0 0 1 94 52" stroke="#047857" strokeWidth="1.6" strokeDasharray="3 4" opacity="0.45" />

      {/* Community sapling / globe motif at top center */}
      <circle cx="60" cy="21" r="10.5" fill="#D1FAE5" stroke="#047857" strokeWidth="1.4" />
      <path d="M60 28 V19" stroke="#57534E" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M60 22 C55 21, 53 17.5, 55 15 C58 15.5, 60 18, 60 22 Z" fill="#047857" />
      <path d="M60 21 C65 20, 67 16.5, 65 14 C62 14.5, 60 17, 60 21 Z" fill="#059669" />

      {/* Left faceless community member */}
      <ellipse cx="32" cy="41" rx="5.4" ry="6.6" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.4" />
      <path d="M19 76 L22 54 C23 49, 27 47, 32 47 C37 47, 41 49, 42 54 L44 76 Z" fill="#047857" />
      <path d="M39 56 L49 58" stroke="#047857" strokeWidth="4" strokeLinecap="round" />

      {/* Right faceless community member */}
      <ellipse cx="88" cy="41" rx="5.4" ry="6.6" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.4" />
      <path d="M76 76 L78 54 C79 49, 83 47, 88 47 C93 47, 97 49, 98 54 L101 76 Z" fill="#D97706" />
      <path d="M81 56 L71 58" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />

      {/* Center faceless community member */}
      <ellipse cx="60" cy="39" rx="5.8" ry="7" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      <path d="M46 76 L49 53 C50 48, 54 46, 60 46 C66 46, 70 48, 71 53 L74 76 Z" fill="#1C1917" />
      <path d="M55 47 L60 54 L65 47" stroke="#FAF7F0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* Collaborative clasp / shared golden emblem */}
      <circle cx="60" cy="61" r="4.2" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.4" />
      <circle cx="60" cy="61" r="1.6" fill="#047857" />

      {/* Ground line */}
      <line x1="16" y1="76" x2="104" y2="76" stroke="#57534E" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

function CourtroomScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Classical courtroom wood paneling backdrop */}
      <rect x="10" y="10" width="100" height="48" rx="4" fill="#F5EFE4" />
      <rect x="14" y="14" width="24" height="36" rx="2" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.2" />
      <rect x="44" y="14" width="24" height="36" rx="2" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.2" />

      {/* Scales of justice emblem on right wall */}
      <circle cx="91" cy="28" r="14" fill="#FEF3C7" opacity="0.7" />
      <line x1="91" y1="16" x2="91" y2="39" stroke="#1C1917" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="85" y1="39" x2="97" y2="39" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />
      <line x1="79" y1="22" x2="103" y2="22" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="91" cy="22" r="2" fill="#D97706" stroke="#1C1917" strokeWidth="1.1" />
      {/* Left & right balance pans */}
      <path d="M81 22 L78 30 H84 Z" stroke="#57534E" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M77.5 30 A3.5 2.5 0 0 0 84.5 30 Z" fill="#D97706" stroke="#1C1917" strokeWidth="1.1" />
      <path d="M101 22 L98 30 H104 Z" stroke="#57534E" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M97.5 30 A3.5 2.5 0 0 0 104.5 30 Z" fill="#D97706" stroke="#1C1917" strokeWidth="1.1" />

      {/* Faceless judge in robe behind bench */}
      <ellipse cx="44" cy="24" rx="6.2" ry="7.6" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.6" />
      <rect x="41.5" y="31" width="5" height="4.5" fill="#E7D8C9" />
      <path d="M26 57 C26 42, 33 35, 44 35 C55 35, 62 42, 62 57 Z" fill="#1C1917" />
      {/* Judicial white jabot & crimson trim */}
      <path d="M39.5 35.5 L44 45 L48.5 35.5 Z" fill="#FAF7F0" />
      <path d="M36 36 L41 55" stroke="#B91C1C" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M52 36 L47 55" stroke="#B91C1C" strokeWidth="2.4" strokeLinecap="round" />

      {/* Raised arm swinging gavel */}
      <path d="M56 44 L67 35" stroke="#1C1917" strokeWidth="5.2" strokeLinecap="round" />
      <circle cx="68" cy="34" r="2.7" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.2" />
      {/* Gavel held in hand */}
      <line x1="65" y1="36" x2="75" y2="44" stroke="#57534E" strokeWidth="2.2" strokeLinecap="round" />
      <rect
        x="71"
        y="37"
        width="12"
        height="6"
        rx="1.8"
        transform="rotate(38 71 37)"
        fill="#D97706"
        stroke="#1C1917"
        strokeWidth="1.4"
      />

      {/* Elevated judicial bench */}
      <rect x="10" y="55" width="100" height="23" rx="3.5" fill="#57534E" stroke="#1C1917" strokeWidth="1.4" />
      <rect x="10" y="55" width="100" height="5" rx="2" fill="#292524" />
      <line x1="16" y1="65" x2="104" y2="65" stroke="#D97706" strokeWidth="1.3" opacity="0.65" />

      {/* Sounding block on bench */}
      <rect x="64" y="51" width="15" height="4" rx="1.5" fill="#D97706" stroke="#1C1917" strokeWidth="1.2" />

      {/* Indictment dossier stack on right of bench */}
      <rect x="82" y="45" width="23" height="10" rx="1.8" fill="#FAF7F0" stroke="#1C1917" strokeWidth="1.3" />
      <rect x="85" y="48" width="11" height="2.4" rx="0.8" fill="#B91C1C" />
      <line x1="85" y1="52.5" x2="101" y2="52.5" stroke="#57534E" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

function PressMediaScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />
      {/* Press room backdrop banner */}
      <rect x="10" y="10" width="68" height="46" rx="4" fill="#F5EFE4" stroke="#E7DDD0" strokeWidth="1.2" />
      <line x1="16" y1="18" x2="40" y2="18" stroke="#E7DDD0" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="16" y1="25" x2="32" y2="25" stroke="#E7DDD0" strokeWidth="2" strokeLinecap="round" />

      {/* Camera flash starburst on upper right */}
      <circle cx="96" cy="22" r="13" fill="#FEF3C7" opacity="0.85" />
      <path
        d="M96 11 L98.4 18.6 L106 21 L98.4 23.4 L96 31 L93.6 23.4 L86 21 L93.6 18.6 Z"
        fill="#D97706"
      />

      {/* Faceless spokesperson behind press desk */}
      <ellipse cx="36" cy="25" rx="6" ry="7.4" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.6" />
      <rect x="33.5" y="32" width="5" height="4.2" fill="#E7D8C9" />
      <path d="M20 57 C20 43, 27 36, 36 36 C45 36, 52 43, 52 57 Z" fill="#1C1917" />
      <path d="M32 36.5 L36 44 L40 36.5 Z" fill="#FAF7F0" />
      <path d="M36 41 L34.8 50 L36 52.5 L37.2 50 Z" fill="#B91C1C" />
      {/* Gesturing hand */}
      <path d="M47 45 L57 40" stroke="#1C1917" strokeWidth="4.6" strokeLinecap="round" />
      <circle cx="58.5" cy="39.2" r="2.5" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.1" />

      {/* Row of press microphones aimed at speaker */}
      <line x1="48" y1="58" x2="54" y2="48" stroke="#1C1917" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="52" y="44" width="6" height="5" rx="1.4" fill="#B91C1C" stroke="#1C1917" strokeWidth="1.2" />

      <line x1="58" y1="58" x2="62" y2="46" stroke="#1C1917" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="60" y="42" width="6" height="5" rx="1.4" fill="#D97706" stroke="#1C1917" strokeWidth="1.2" />

      <line x1="68" y1="58" x2="70" y2="48" stroke="#1C1917" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="68" y="44" width="6" height="5" rx="1.4" fill="#047857" stroke="#1C1917" strokeWidth="1.2" />

      {/* Press camera on right */}
      <rect x="82" y="34" width="24" height="16" rx="3" fill="#292524" stroke="#1C1917" strokeWidth="1.4" />
      <rect x="86" y="30.5" width="9" height="3.5" rx="1" fill="#57534E" />
      <circle cx="94" cy="42" r="5.2" fill="#57534E" stroke="#FAF7F0" strokeWidth="1.3" />
      <circle cx="94" cy="42" r="2.2" fill="#1C1917" />
      <circle cx="102" cy="38" r="1.4" fill="#B91C1C" />

      {/* Press desk & folded headline newspaper */}
      <rect x="10" y="57" width="100" height="20" rx="3.5" fill="#44403C" />
      <rect x="10" y="57" width="100" height="4.5" rx="2" fill="#292524" />

      <rect x="76" y="61" width="28" height="14" rx="2" fill="#FAF7F0" stroke="#1C1917" strokeWidth="1.3" />
      <rect x="79.5" y="64" width="14" height="3" rx="0.8" fill="#B91C1C" />
      <line x1="79.5" y1="69.5" x2="100.5" y2="69.5" stroke="#57534E" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="79.5" y1="72.5" x2="95" y2="72.5" stroke="#A8A29E" strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
}

function BusinessBoardScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#FAF7F0" stroke="#E7DDD0" strokeWidth="1.5" />

      {/* Corporate skyline visible through left window */}
      <rect x="10" y="10" width="32" height="42" rx="3" fill="#F5EFE4" stroke="#E7DDD0" strokeWidth="1.2" />
      <rect x="14" y="24" width="8" height="28" fill="#E7DDD0" />
      <rect x="24" y="16" width="10" height="36" fill="#D6CFC2" />
      <rect x="35" y="28" width="5" height="24" fill="#E7DDD0" />

      {/* Presentation whiteboard with growth chart */}
      <rect x="52" y="10" width="56" height="38" rx="4" fill="#FFFFFF" stroke="#1C1917" strokeWidth="1.5" />
      <line x1="58" y1="41" x2="102" y2="41" stroke="#A8A29E" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="61" y="33" width="6.5" height="8" rx="1.2" fill="#047857" opacity="0.7" />
      <rect x="71" y="27" width="6.5" height="14" rx="1.2" fill="#047857" opacity="0.85" />
      <rect x="81" y="21" width="6.5" height="20" rx="1.2" fill="#047857" />
      <rect x="91" y="16" width="6.5" height="25" rx="1.2" fill="#D97706" />
      {/* Upward growth arrow */}
      <path
        d="M61 30 L74 23 L84 18 L96 13"
        stroke="#B91C1C"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M91.5 13 H96 V17.5" stroke="#B91C1C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* Faceless presenter standing beside chart */}
      <ellipse cx="42" cy="24" rx="5.8" ry="7.2" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.5" />
      <rect x="39.8" y="30.8" width="4.4" height="4" fill="#E7D8C9" />
      <path d="M29 61 L32 41 C33 36, 37 34, 42 34 C47 34, 51 36, 52 41 L54 61 Z" fill="#1C1917" />
      <path d="M38.5 34.5 L42 42 L45.5 34.5 Z" fill="#FAF7F0" />
      <path d="M42 39.5 L40.9 48.5 L42 50.5 L43.1 48.5 Z" fill="#D97706" />
      {/* Pointing arm toward presentation chart */}
      <path d="M50 42 L61 34" stroke="#1C1917" strokeWidth="4.4" strokeLinecap="round" />
      <circle cx="62.2" cy="33.2" r="2.3" fill="#E7D8C9" stroke="#1C1917" strokeWidth="1.1" />

      {/* Conference table */}
      <rect x="10" y="59" width="100" height="19" rx="3.5" fill="#57534E" stroke="#1C1917" strokeWidth="1.3" />
      <rect x="10" y="59" width="100" height="4.5" rx="2" fill="#292524" />
      {/* Project binder & laptop on table */}
      <path d="M74 59 L78 51 H94 L90 59 Z" fill="#292524" stroke="#1C1917" strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="52" y="55" width="16" height="4" rx="1" fill="#D97706" stroke="#1C1917" strokeWidth="1.1" />

      {/* Foreground seated board member silhouette */}
      <ellipse cx="22" cy="49" rx="4.8" ry="5.8" fill="#D6C5B3" stroke="#1C1917" strokeWidth="1.3" />
      <path d="M12 78 L14 62 C15 58, 18 56, 22 56 C26 56, 29 58, 30 62 L32 78 Z" fill="#292524" />
    </g>
  );
}

function PrisonCellScene() {
  return (
    <g>
      <rect x="2" y="2" width="116" height="80" rx="12" fill="#292524" stroke="#1C1917" strokeWidth="1.5" />

      {/* Subtle cell wall stone joints */}
      <line x1="10" y1="26" x2="72" y2="26" stroke="#44403C" strokeWidth="1" opacity="0.6" />
      <line x1="10" y1="44" x2="110" y2="44" stroke="#44403C" strokeWidth="1" opacity="0.6" />
      <line x1="36" y1="26" x2="36" y2="44" stroke="#44403C" strokeWidth="1" opacity="0.6" />

      {/* High cell window with slanted beam of light */}
      <polygon points="78,24 102,24 54,78 24,78" fill="#FEF3C7" opacity="0.14" />
      <rect x="78" y="10" width="24" height="14" rx="2" fill="#FEF3C7" stroke="#1C1917" strokeWidth="1.5" />
      <line x1="86" y1="10" x2="86" y2="24" stroke="#1C1917" strokeWidth="1.8" />
      <line x1="94" y1="10" x2="94" y2="24" stroke="#1C1917" strokeWidth="1.8" />

      {/* Prisoner bench */}
      <rect x="18" y="58" width="52" height="5.5" rx="1.8" fill="#57534E" stroke="#1C1917" strokeWidth="1.3" />
      <rect x="23" y="63.5" width="4.5" height="12.5" fill="#44403C" />
      <rect x="60.5" y="63.5" width="4.5" height="12.5" fill="#44403C" />

      {/* Faceless seated inmate silhouette */}
      <ellipse cx="44" cy="31" rx="5.8" ry="7" fill="#D6C5B3" stroke="#1C1917" strokeWidth="1.5" />
      <rect x="41.8" y="37.5" width="4.4" height="3.5" fill="#D6C5B3" />
      <path
        d="M31 58 L33 45 C34 41, 38 39, 44 39 C50 39, 54 41, 55 45 L57 58 Z"
        fill="#D97706"
        stroke="#1C1917"
        strokeWidth="1.4"
      />
      {/* Seated legs */}
      <path d="M35 58 L35 74 M53 58 L53 74" stroke="#1C1917" strokeWidth="5.2" strokeLinecap="round" />

      {/* Foreground vertical iron prison bars */}
      <g stroke="#1C1917" strokeWidth="3.2" strokeLinecap="round">
        <line x1="16" y1="4" x2="16" y2="80" />
        <line x1="34" y1="4" x2="34" y2="80" />
        <line x1="52" y1="4" x2="52" y2="80" />
        <line x1="70" y1="4" x2="70" y2="80" />
        <line x1="88" y1="4" x2="88" y2="80" />
        <line x1="106" y1="4" x2="106" y2="80" />
      </g>
      {/* Subtle metallic edge highlights on bars */}
      <g stroke="#57534E" strokeWidth="0.9" opacity="0.7">
        <line x1="17" y1="5" x2="17" y2="79" />
        <line x1="35" y1="5" x2="35" y2="79" />
        <line x1="53" y1="5" x2="53" y2="79" />
        <line x1="71" y1="5" x2="71" y2="79" />
        <line x1="89" y1="5" x2="89" y2="79" />
        <line x1="107" y1="5" x2="107" y2="79" />
      </g>
      {/* Horizontal lock crossbar */}
      <rect x="6" y="45" width="108" height="3.8" rx="1.2" fill="#1C1917" />
      <rect x="6" y="45" width="108" height="1" fill="#57534E" opacity="0.65" />
    </g>
  );
}

