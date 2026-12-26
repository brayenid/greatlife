import {
  CareerId,
  CharacterState,
  Country,
  SocialBrandDeal,
  SocialFeedItem,
  SocialInteraction,
  SocialMediaState,
  SocialNiche,
  SocialPostRecord,
} from '@/types/game';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rr = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const rid = () => Math.random().toString(36).slice(2, 10);

export interface NicheMeta {
  id: SocialNiche;
  label: string;
  scope: string;
  riskNote: string;
}

export const SOCIAL_NICHES: NicheMeta[] = [
  {
    id: 'teen_life',
    label: 'Remaja, Sekolah & Gaming',
    scope: 'Meme sekolah, curhat remaja, mabar & tren anak muda',
    riskNote: 'Rawan drama sekolah atau ditegur orang tua jika terlalu viral',
  },
  {
    id: 'campus_vibe',
    label: 'Kampus & Gaya Hidup',
    scope: 'Vlog kuliah, tips belajar, nongkrong & lifestyle',
    riskNote: 'Dipengaruhi penampilan (Looks) dan konsistensi',
  },
  {
    id: 'career_edu',
    label: 'Edukasi & Profesi',
    scope: 'Berbagi ilmu, tips karier, kasus medis/hukum/jurnalistik',
    riskNote: 'Dipengaruhi Smarts; kuat menaikkan Reputasi & citra profesional',
  },
  {
    id: 'politics_public',
    label: 'Opini Publik & Politik',
    scope: 'Kritik kebijakan, kampanye gagasan & isu negara',
    riskNote: 'Cepat memicu debat panas; diawasi ketat bila jadi pejabat/aparat',
  },
  {
    id: 'entertainment',
    label: 'Hiburan, Olahraga & Bisnis',
    scope: 'Konten kreatif, latihan atlet, kisah bisnis & endorse',
    riskNote: 'Paling cepat menarik sponsor/endorse, tapi butuh energi & mental kuat',
  },
  {
    id: 'underground',
    label: 'Konten Sensasional & Kontroversi',
    scope: 'Gimmick panas, pamer gaya hidup, gosip & opini ekstrem',
    riskNote: 'Follower melonjak cepat, tapi rawan cancel, Heat naik & sanksi etik',
  },
];

export interface SocialContextInfo {
  recommendedNiche: SocialNiche;
  scopeSummary: string;
  careerNote: string;
  isCreatorHustle: boolean;
  highScrutiny: boolean;
  growthMultiplier: number;
  conditionNote: string;
}

const HIGH_SCRUTINY: CareerId[] = ['politician', 'police', 'prosecutor', 'judge', 'military'];

export function getRecommendedNiche(char: CharacterState): SocialNiche {
  if (char.age < 18) return 'teen_life';
  if (char.educationStage === 'university' && char.careerId === 'unemployed') return 'campus_vibe';
  if (char.careerId === 'politician') return 'politics_public';
  if (['doctor', 'teacher', 'journalist', 'judge', 'prosecutor'].includes(char.careerId)) return 'career_edu';
  if (['artist', 'athlete', 'entrepreneur'].includes(char.careerId)) return 'entertainment';
  if (char.careerId === 'criminal') return 'underground';
  return 'campus_vibe';
}

export function getSocialContext(char: CharacterState): SocialContextInfo {
  const isCreatorHustle = (char.activeSideHustleIds ?? []).includes('content_creator');
  const highScrutiny = HIGH_SCRUTINY.includes(char.careerId) && char.careerTier > 0;
  const recommendedNiche = getRecommendedNiche(char);

  let scopeSummary = 'Lingkup umum: kehidupan sehari-hari & jejaring pertemanan.';
  if (char.age < 18) {
    scopeSummary = 'Lingkup Remaja: teman sekolah, komunitas game, meme & drama remaja.';
  } else if (char.educationStage === 'university') {
    scopeSummary = 'Lingkup Mahasiswa: organisasi kampus, tips kuliah & tren dewasa muda.';
  } else if (char.careerId !== 'unemployed') {
    scopeSummary = `Lingkup Profesi: audiens tertarik pada latar belakang ${char.peakCareerTitle || char.careerId} Anda.`;
  }

  let careerNote = 'Belum terikat kode etik instansi; bebas berekspresi.';
  if (char.careerId === 'politician') {
    careerNote = 'Politisi: sentimen positif membantu Reputasi & Pemilu, tapi blunder cepat memicu skandal.';
  } else if (highScrutiny) {
    careerNote = 'Profesi Beretik Tinggi: konten kontroversial/endorse liar bisa memicu sanksi Dewan Etik.';
  } else if (['artist', 'athlete', 'entrepreneur'].includes(char.careerId)) {
    careerNote = 'Profesi Publik/Komersial: pertumbuhan follower dan nilai endorse meningkat signifikan.';
  } else if (['doctor', 'teacher', 'journalist'].includes(char.careerId)) {
    careerNote = 'Profesi Edukatif: konten berbobot menaikkan Reputasi dan kepercayaan audiens.';
  } else if (char.careerId === 'criminal') {
    careerNote = 'Dunia Bawah Tanah: terlalu sering tampil/pamer di medsos memancing perhatian aparat (Heat naik).';
  }

  let growthMultiplier = 1.0;
  if (isCreatorHustle) growthMultiplier *= 1.85;
  if (['artist', 'athlete', 'politician'].includes(char.careerId) && char.careerTier > 0) growthMultiplier *= 1.35;
  if (char.careerId === 'entrepreneur' && char.careerTier > 0) growthMultiplier *= 1.2;
  growthMultiplier *= 0.75 + (char.looks ?? 55) / 250 + char.reputation / 250 + char.smarts / 350;

  let conditionNote = 'Kondisi prima untuk berkarya.';
  if (char.stress > 75 || char.health < 40) {
    growthMultiplier *= 0.55;
    conditionNote = 'Burnout/kelelahan: kualitas konten turun drastis & engagement melambat.';
  } else if (char.heat > 60) {
    growthMultiplier *= 0.7;
    conditionNote = 'Sedang disorot negatif (Heat tinggi): rawan hujatan & cancel culture.';
  } else if (isCreatorHustle) {
    conditionNote = 'Mode Konten Kreator aktif: follower & pendapatan AdSense/endorse tumbuh lebih cepat.';
  }

  return {
    recommendedNiche,
    scopeSummary,
    careerNote,
    isCreatorHustle,
    highScrutiny,
    growthMultiplier,
    conditionNote,
  };
}

export function buildDefaultHandle(name: string): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 14);
  return `@${clean || 'warga'}${rr(10, 99)}`;
}

const HANDLES = [
  '@dina.daily',
  '@reza_kritis',
  '@budi.tech',
  '@sari_vibes',
  '@bang_joko99',
  '@nisa.reads',
  '@brand.lokal',
  '@netizen_julid',
  '@kawan_kampus',
  '@media_viral',
  '@fajar.gaming',
  '@studio_kreatif',
];

export function generateFollowerInteraction(char: CharacterState, year: number): SocialInteraction {
  const sm = char.socialMedia;
  const followers = sm?.followers ?? 0;
  const sentiment = sm?.sentiment ?? 65;
  const isCreator = (char.activeSideHustleIds ?? []).includes('content_creator');
  const niche = sm?.niche ?? getRecommendedNiche(char);

  const roll = Math.random();
  // Endorse offer if followers >= 1200
  if (followers >= 1200 && roll < (isCreator ? 0.34 : 0.2)) {
    const offer = Math.max(
      150,
      Math.round((followers / 25) * (0.6 + (sm?.engagement ?? 50) / 100) * (isCreator ? 1.35 : 0.9))
    );
    const cappedOffer = Math.min(offer, 25000);
    return {
      id: `si_${rid()}`,
      fromHandle: pick(['@brand.lokal', '@kopi_senja.id', '@gadget_nusantara', '@fashion_urban']),
      kind: 'endorse',
      message: `Halo! Kami suka audiens akunmu (${followers.toLocaleString()} follower). Mau terima endorse produk kami senilai $${cappedOffer.toLocaleString()}?`,
      offerMoney: cappedOffer,
      createdYear: year,
    };
  }

  // Collab offer if followers >= 500
  if (followers >= 500 && roll < 0.45) {
    return {
      id: `si_${rid()}`,
      fromHandle: pick(['@studio_kreatif', '@podcast_muda', '@fajar.gaming', '@nisa.reads']),
      kind: 'collab',
      message:
        niche === 'teen_life'
          ? 'Yuk mabar & bikin konten bareng minggu ini! Followers kita pasti suka.'
          : 'Ayo kolaborasi konten / live bareng biar jangkauan kita makin luas!',
      createdYear: year,
    };
  }

  // Criticism if heat high, low sentiment, or random netizen
  if (char.heat > 45 || sentiment < 45 || roll < 0.68) {
    const critMessages: string[] = [
      'Kontenmu makin ke sini makin pencitraan doang, gak jujur sama kondisi asli!',
      'Cuma cari sensasi demi views. Unfollow ah.',
    ];
    if (char.age < 18) critMessages.push('Anak sekolah bukannya belajar malah sibuk pansos di medsos!');
    if (char.careerId === 'politician') critMessages.push('Kerja nyata dulu dong, jangan cuma sibuk ngonten di depan kamera!');
    if (HIGH_SCRUTINY.includes(char.careerId) && char.careerTier > 0) {
      critMessages.push('Sebagai aparat/pejabat, pantaskah bikin postingan seperti ini? Laporin ke Dewan Etik!');
    }
    return {
      id: `si_${rid()}`,
      fromHandle: pick(['@netizen_julid', '@reza_kritis', '@pengamat_bebas']),
      kind: 'criticism',
      message: pick(critMessages),
      createdYear: year,
    };
  }

  // Question or praise tailored to career!
  if (roll < 0.85) {
    const careerQ: Partial<Record<CareerId, string>> = {
      doctor: 'Dok, tips jaga daya tahan tubuh & pola tidur sehat buat pekerja lembur dong!',
      politician: 'Pak/Bu, kapan janji perbaikan layanan publik dan transparansi anggaran direalisasikan?',
      police: 'Pak/Bu aparat, bagaimana cara warga melapor pungli dengan aman?',
      military: 'Izin bertanya, bagaimana kesiapan pertahanan kita menghadapi isu perbatasan?',
      judge: 'Yang Mulia, bagaimana menjaga independensi putusan di tengah sorotan publik?',
      prosecutor: 'Bagaimana perkembangan penindakan kasus korupsi besar tahun ini?',
      teacher: 'Pak/Bu Guru, buku referensi apa yang paling direkomendasikan buat anak muda?',
      journalist: 'Kapan liputan investigasi terbaru tayang? Kami butuh fakta independen!',
      entrepreneur: 'Tips bangun bisnis dari nol dan atur arus kas biar tidak bangkrut dong!',
      athlete: 'Menu latihan fisik dan mental sebelum bertanding di turnamen besar apa saja?',
      artist: 'Karya terbaru bakal rilis kapan nih? Fans sudah tidak sabar!',
      criminal: 'Bang, gaya hidupmu mewah banget — bisnis apa sih sebenarnya?',
    };
    const qMsg =
      (char.careerId !== 'unemployed' && careerQ[char.careerId]) ||
      (niche === 'career_edu'
        ? 'Kak, tips dong gimana cara biar bisa sukses di bidangmu sekarang?'
        : niche === 'politics_public'
          ? 'Menurutmu kebijakan apa yang paling mendesak diperbaiki tahun ini?'
          : niche === 'teen_life'
            ? 'Spill dong cara bagi waktu antara sekolah sama aktif di medsos!'
            : 'Kapan bikin Q&A atau konten baru lagi? Kami nungguin nih!');
    return {
      id: `si_${rid()}`,
      fromHandle: pick(HANDLES),
      kind: 'question',
      message: qMsg,
      createdYear: year,
    };
  }

  return {
    id: `si_${rid()}`,
    fromHandle: pick(HANDLES),
    kind: 'praise',
    message:
      isCreator
        ? 'Kontenmu selalu relate dan menghibur! Sudah nyalain lonceng notifikasi nih.'
        : 'Suka banget sama sudut pandangmu di postingan terakhir. Terus berkarya!',
    createdYear: year,
  };
}

export interface SocialTickResult {
  creatorRevenue: number;
  note: string;
}

/** Dipanggil sekali per tahun pada advanceTime. Mengupdate follower, engagement, pendapatan kreator, & interaksi baru. */
export function applySocialMediaTick(char: CharacterState, currentYear: number): SocialTickResult {
  const sm = char.socialMedia;
  if (!sm || !sm.isActive) return { creatorRevenue: 0, note: '' };

  const ctx = getSocialContext(char);
  const next: SocialMediaState = { ...sm, interactions: [...(sm.interactions ?? [])] };

  // Engagement drift (turun jika burnout / jarang aktif, naik jika konten kreator aktif)
  const engDelta = ctx.isCreatorHustle
    ? char.stress > 75 || char.health < 40
      ? rr(-12, -5)
      : rr(-2, 6)
    : rr(-6, 1);
  next.engagement = clamp(next.engagement + engDelta, 5, 100);

  // Sentiment drift dipengaruhi heat & reputasi
  const sentDelta =
    char.heat > 60 ? rr(-10, -4) : char.reputation > 70 ? rr(1, 5) : rr(-2, 2);
  next.sentiment = clamp(next.sentiment + sentDelta, 5, 100);

  // Pertumbuhan / penurunan follower tahunan
  let followerDelta = 0;
  if (next.sentiment < 30 || char.heat > 75) {
    // Cancel culture / eksodus follower
    followerDelta = -Math.round(Math.max(20, next.followers * (0.08 + Math.random() * 0.14)));
  } else {
    const baseGrowth = ctx.isCreatorHustle
      ? Math.round((180 + next.followers * 0.22) * ctx.growthMultiplier * (next.engagement / 75))
      : Math.round((25 + next.followers * 0.06) * ctx.growthMultiplier * (next.engagement / 85));
    followerDelta = Math.max(0, Math.round(baseGrowth * (0.75 + Math.random() * 0.55)));
  }

  next.followers = Math.max(0, next.followers + followerDelta);
  next.verified = next.followers >= 50000;

  // Pendapatan monetisasi (AdSense / membership) jika side hustle Konten Kreator aktif
  let creatorRevenue = 0;
  if (ctx.isCreatorHustle && next.followers >= 300) {
    const sentimentFactor = next.sentiment < 35 ? 0.45 : 0.7 + next.sentiment / 140;
    const rawRev = Math.round((next.followers / 18) * (next.engagement / 80) * sentimentFactor);
    creatorRevenue = clamp(rawRev, 150, 45000);
    next.creatorRevenueLastYear = creatorRevenue;
  } else {
    next.creatorRevenueLastYear = 0;
  }

  // Brand deals tahunan & evaluasi skandal
  let dealRevenue = 0;
  const dealNotes: string[] = [];
  const nextDeals: SocialBrandDeal[] = [];
  for (const deal of next.activeBrandDeals ?? []) {
    if (next.sentiment < deal.minSentiment || char.heat >= 70) {
      dealNotes.push(`Brand ${deal.brandName} memutus kontrak karena sentimen/isu negatif!`);
      continue;
    }
    dealRevenue += deal.annualPay;
    if (deal.yearsLeft > 1) {
      nextDeals.push({ ...deal, yearsLeft: deal.yearsLeft - 1 });
    } else {
      dealNotes.push(`Kontrak dengan ${deal.brandName} tuntas dengan baik.`);
    }
  }
  next.activeBrandDeals = nextDeals;
  creatorRevenue += dealRevenue;
  next.creatorRevenueLastYear = creatorRevenue;

  // Fandom loyalitas tumbuh bila engagement & sentimen konsisten baik
  const curFandom = next.fandomLevel ?? 20;
  next.fandomLevel = clamp(
    curFandom + (next.engagement >= 65 && next.sentiment >= 60 ? rr(4, 9) : next.sentiment < 35 ? rr(-10, -4) : rr(-2, 2)),
    0,
    100
  );

  // Dampak reputasi jika follower sangat besar & sentimen bagus (fandom meredam kejatuhan)
  if (next.followers >= 10000 && next.sentiment >= 65) {
    char.reputation = clamp(char.reputation + (next.followers >= 100000 ? 3 : 1), 0, 100);
  } else if (next.followers >= 5000 && next.sentiment < 30) {
    const repDrop = (next.fandomLevel ?? 0) >= 65 ? 1 : 3;
    char.reputation = clamp(char.reputation - repDrop, 0, 100);
  }

  // Alur lanjutan rivalitas jika sedang ada rival aktif
  if (next.ongoingRivalHandle && next.interactions.length < 5 && Math.random() < 0.48) {
    next.interactions = [
      {
        id: `int_${rid()}`,
        fromHandle: next.ongoingRivalHandle,
        kind: 'criticism' as const,
        message: `Masih ingat debat kita? Publik belum lupa pernyataanmu kemarin — berani debat terbuka lagi?`,
        createdYear: currentYear,
      },
      ...next.interactions,
    ].slice(0, 5);
  } else if (next.interactions.length < 5 && (next.followers >= 50 || ctx.isCreatorHustle)) {
    // Tambah 1 interaksi organik baru tiap tahun (maksimal 5 di inbox)
    next.interactions = [generateFollowerInteraction(char, currentYear), ...next.interactions].slice(0, 5);
  }

  char.socialMedia = next;

  let note = '';
  if (ctx.isCreatorHustle || dealRevenue > 0) {
    const dir = followerDelta >= 0 ? `+${followerDelta.toLocaleString()}` : `${followerDelta.toLocaleString()}`;
    note = ` Sosmed (${next.handle}): ${dir} follower (total ${next.followers.toLocaleString()})${
      creatorRevenue > 0 ? `, monetisasi +$${creatorRevenue.toLocaleString()}` : ''
    }.${dealNotes.length ? ' ' + dealNotes.join(' ') : ''}`;
  } else if (followerDelta <= -200) {
    note = ` Sosmed (${next.handle}): gelombang unfollow (${followerDelta.toLocaleString()} follower) akibat sentimen negatif.`;
  } else if (dealNotes.length > 0) {
    note = ` ${dealNotes.join(' ')}`;
  }
  return { creatorRevenue, note };
}

export function buildSocialPostRecord(
  char: CharacterState,
  style: SocialPostRecord['style'],
  year: number,
  mood: SocialPostRecord['mood']
): SocialPostRecord {
  const followers = char.socialMedia?.followers ?? 100;
  const eng = char.socialMedia?.engagement ?? 50;
  const mult = mood === 'viral' ? 3.2 : mood === 'backlash' ? 2.4 : mood === 'good' ? 1.2 : 0.7;
  const baseReach = Math.max(12, Math.round((followers * (eng / 100) * 0.18 + rr(10, 45)) * mult));
  const likes = Math.max(5, Math.round(baseReach * (mood === 'backlash' ? 0.35 : 0.85)));
  const comments = Math.max(2, Math.round(baseReach * (mood === 'backlash' ? 0.42 : 0.14)));
  const reposts = Math.max(1, Math.round(baseReach * (mood === 'viral' ? 0.25 : 0.08)));

  const careerCaption: Partial<Record<CareerId, string>> = {
    doctor: 'Berbagi edukasi medis & tips pencegahan penyakit dari ruang praktik hari ini.',
    politician: 'Memaparkan gagasan kebijakan publik dan menjawab langsung aspirasi warga.',
    entrepreneur: 'Membagikan pelajaran strategi bisnis, cashflow, dan ekspansi usaha.',
    teacher: 'Merangkum riset pendidikan dan tips belajar efektif untuk generasi muda.',
    journalist: 'Menyajikan ringkasan data lapangan dan fakta terbaru di balik layar berita.',
    artist: 'Cuplikan di balik layar proses kreatif karya terbaru untuk para penggemar.',
  };

  const captionMap: Record<SocialPostRecord['style'], string> = {
    educational: careerCaption[char.careerId] ?? 'Utas analisis mendalam berbasis data soal isu terkini.',
    lifestyle: 'Keseharian, momen santai, dan vlog singkat bersama orang-orang terdekat.',
    live_stream: 'Sesi Live Q&A interaktif — menjawab pertanyaan langsung dari penonton!',
    hot_take: 'Opini tajam dan blak-blakan menanggapi isu hangat yang sedang ramai dibahas.',
    pr_clarify: 'Pernyataan resmi & klarifikasi terbuka untuk meluruskan isu yang beredar di publik.',
  };

  const topCommentByMood: Record<SocialPostRecord['mood'], { h: string; t: string }[]> = {
    viral: [
      { h: '@netizen_kritis', t: 'Utas paling masuk akal tahun ini! Wajib masuk FYP & trending.' },
      { h: '@publik_cerdas', t: 'Akhirnya ada yang berani bicara setegas dan sejelas ini!' },
    ],
    good: [
      { h: '@pengikut_setia', t: 'Kontennya selalu bermanfaat dan bikin nambah wawasan, lanjutkan!' },
      { h: '@warga_digital', t: 'Keren banget penjelasannya, langsung aku simpan & bagikan.' },
    ],
    neutral: [
      { h: '@pengamat_santai', t: 'Menarik juga sudut pandangnya, kita lihat perkembangannya.' },
    ],
    backlash: [
      { h: '@watchdog_id', t: 'Pernyataan ini tidak sensitif! Wajar kalau publik ramai-ramai protes.' },
      { h: '@komentar_pedas', t: 'Jejak digital itu abadi. Semoga segera ada klarifikasi resmi.' },
    ],
  };

  const topC = pick(topCommentByMood[mood]);
  return {
    id: `post_${rid()}`,
    year,
    style,
    caption: captionMap[style],
    likes,
    comments,
    reposts,
    topCommentHandle: topC.h,
    topCommentText: topC.t,
    mood,
  };
}

export function formatFollowers(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

/** Menghasilkan unggahan lini masa dinamis dari Media Besar, Pejabat, Rival, Elit, Teman & Netizen yang terkait real-life karakter. */
export function generateAnnualSocialFeed(
  char: CharacterState,
  country: Country,
  year: number
): SocialFeedItem[] {
  const items: SocialFeedItem[] = [];
  const handle = char.socialMedia?.handle ?? `@${char.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10)}`;
  const prestige = char.prestige ?? 10;
  const assets = char.ownedLifestyleAssets ?? [];
  const latestBook = (char.publishedBooks ?? [])[0];
  const aliveRivals = (char.activeRivals ?? []).filter((r) => r.isAlive);
  const friends = char.friends ?? [];

  // 1. MEDIA BESAR (menyorot karakter jika berprestasi/mewah/panas, atau isu nasional)
  if (char.heat >= 45) {
    items.push({
      id: `feed_${rid()}`,
      year,
      actorType: 'media',
      authorName: 'Koran Nusantara',
      handle: '@koran_nusantara',
      roleBadge: 'Media Nasional',
      verified: 'blue',
      mentionsPlayer: true,
      content: `SOROTAN: Nama ${char.name} (${handle}) ramai diperbincangkan publik menyusul meningkatnya sorotan aparat & isu integritas (Heat ${char.heat}%). Publik menunggu klarifikasi resmi.`,
      likes: rr(420, 2800),
      comments: rr(180, 950),
      reposts: rr(120, 640),
      mood: 'backlash',
    });
  } else if (prestige >= 55 && assets.length > 0 && Math.random() < 0.65) {
    const assetName = assets[0].name;
    items.push({
      id: `feed_${rid()}`,
      year,
      actorType: 'media',
      authorName: 'Ekonomi & Gaya Hidup',
      handle: '@ekonomi_kini',
      roleBadge: 'Media Nasional',
      verified: 'blue',
      mentionsPlayer: true,
      content: `Gaya hidup ${char.name} (${handle}) jadi buah bibir netizen usai kepemilikan ${assetName} mencuat ke publik. Sebagian memuji kerja keras, sebagian mempertanyakan transparansi harta.`,
      likes: rr(380, 2100),
      comments: rr(110, 620),
      reposts: rr(80, 410),
      mood: char.careerId === 'politician' ? 'backlash' : 'viral',
    });
  } else if (latestBook && latestBook.year >= year - 1) {
    items.push({
      id: `feed_${rid()}`,
      year,
      actorType: 'media',
      authorName: 'Radar Pustaka & Opini',
      handle: '@radar_opini',
      roleBadge: 'Media Nasional',
      verified: 'blue',
      mentionsPlayer: true,
      content: `RESENSI: Buku "${latestBook.title}" karya ${char.name} (${handle}) ramai dibahas di forum pembaca nasional. Banyak yang mengutip bab utamanya di lini masa!`,
      likes: rr(300, 1900),
      comments: rr(65, 340),
      reposts: rr(90, 450),
      mood: 'good',
    });
  } else if (char.reputation >= 72 && char.careerTier >= 2 && Math.random() < 0.55) {
    items.push({
      id: `feed_${rid()}`,
      year,
      actorType: 'media',
      authorName: 'Koran Nusantara',
      handle: '@koran_nusantara',
      roleBadge: 'Media Nasional',
      verified: 'blue',
      mentionsPlayer: true,
      content: `PROFIL TOKOH: Kiprah ${char.name} (${char.peakCareerTitle || char.careerId}) masuk daftar figur paling berpengaruh tahun ${year} dengan reputasi publik ${char.reputation}%.`,
      likes: rr(550, 3200),
      comments: rr(90, 480),
      reposts: rr(140, 720),
      mood: 'viral',
    });
  } else {
    const macroPost =
      country.politics.stability < 55
        ? `BREAKING: Dinamika politik & biaya hidup di ${country.name} memicu perdebatan hangat di ruang publik. Warga mendesak langkah nyata pemerintah.`
        : `EKONOMI ${year}: Pertumbuhan pasar ${country.name} stabil (Pajak ${Math.round(country.economy.taxRate * 100)}%). Pelaku usaha dan pekerja menanti kebijakan insentif baru.`;
    items.push({
      id: `feed_${rid()}`,
      year,
      actorType: 'media',
      authorName: 'Koran Nusantara',
      handle: '@koran_nusantara',
      roleBadge: 'Media Nasional',
      verified: 'blue',
      mentionsPlayer: false,
      content: macroPost,
      likes: rr(400, 2600),
      comments: rr(85, 520),
      reposts: rr(95, 490),
      mood: 'neutral',
    });
  }

  // 2. RIVAL AKTIF atau PEJABAT / PRESIDEN
  if (aliveRivals.length > 0) {
    const rv = pick(aliveRivals);
    const rvHandle = `@${rv.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)}`;
    items.push({
      id: `feed_${rid()}`,
      year,
      actorType: 'elite',
      authorName: rv.name,
      handle: rvHandle,
      roleBadge: `Rival · ${rv.role}`,
      verified: 'gold',
      mentionsPlayer: true,
      relatedRivalId: rv.id,
      content: `Publik jangan mudah terkecoh pencitraan ${handle}. Rekam jejak nyata lebih penting daripada sekadar manis di depan kamera.`,
      likes: rr(220, 1600),
      comments: rr(140, 720),
      reposts: rr(90, 480),
      mood: 'backlash',
    });
  } else if (country.president && country.president.name !== char.name) {
    const pres = country.president;
    const pHandle = `@${pres.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)}_official`;
    const mentions = char.careerId === 'politician' && char.careerTier >= 4 && Math.random() < 0.55;
    items.push({
      id: `feed_${rid()}`,
      year,
      actorType: 'official',
      authorName: pres.name,
      handle: pHandle,
      roleBadge: 'Kepala Negara',
      verified: 'gold',
      mentionsPlayer: mentions,
      content: mentions
        ? `Apresiasi untuk kerja koordinasi ${char.name} (${handle}) di jajaran pemerintahan. Mari tetap jaga stabilitas dan fokus pada target rakyat.`
        : `Fokus pemerintah tahun ${year} adalah menjaga stabilitas nasional (${country.politics.stability}%) dan memperkuat daya beli masyarakat di seluruh daerah.`,
      likes: rr(1200, 9500),
      comments: rr(320, 2100),
      reposts: rr(280, 1800),
      mood: 'good',
    });
  }

  // 3. TEMAN DEKAT (dari daftar friends nyata!)
  if (friends.length > 0) {
    const fr = pick(friends);
    const frHandle = `@${fr.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)}`;
    const mentions = Math.random() < 0.65;
    const friendText = mentions
      ? fr.closeness >= 60
        ? `Bangga banget lihat perjalanan ${handle} sekarang! Dari dulu sudah kelihatan bakal jadi orang besar. Kapan kita ngopi bareng lagi?`
        : `Baru lihat kabar terbaru soal ${handle} di berita. Dunia cepat banget berubah ya!`
      : fr.relationshipStatus === 'married'
        ? `Akhir pekan tenang bareng keluarga kecil. Bersyukur masih bisa menyeimbangkan pekerjaan (${fr.jobTitle}) dan rumah tangga.`
        : `Lembur lagi sebagai ${fr.jobTitle}, tapi tetap semangat mengejar target tahun ${year}!`;
    items.push({
      id: `feed_${rid()}`,
      year,
      actorType: 'friend',
      authorName: fr.name,
      handle: frHandle,
      roleBadge: `Teman · ${fr.jobTitle}`,
      mentionsPlayer: mentions,
      relatedFriendId: fr.id,
      content: friendText,
      likes: rr(18, 240),
      comments: rr(4, 48),
      reposts: rr(1, 22),
      mood: 'good',
    });
  }

  // 4. ORANG ELIT / KONGLOMERAT atau NETIZEN
  if (Math.random() < 0.55) {
    const isRichPlayer = char.money >= 80000 || prestige >= 50;
    items.push({
      id: `feed_${rid()}`,
      year,
      actorType: 'elite',
      authorName: pick(['Hendra Wijaya', 'Surya Pranata', 'Clara Halim', 'Baskara Group']),
      handle: pick(['@hendra_capital', '@surya_ventures', '@clara_halim', '@baskara_exec']),
      roleBadge: 'Tokoh Bisnis',
      verified: 'gold',
      mentionsPlayer: isRichPlayer && Math.random() < 0.5,
      content:
        isRichPlayer && Math.random() < 0.5
          ? `Menarik melihat portofolio & langkah ekspansi ${handle}. Pemain baru dengan jaringan kuat selalu patut dipantau di lingkaran bisnis.`
          : `Di tengah fluktuasi pasar tahun ${year}, kunci bertahan bukan cuma modal besar, tapi akses informasi dan ketenangan mengambil keputusan.`,
      likes: rr(280, 1800),
      comments: rr(45, 290),
      reposts: rr(60, 340),
      mood: 'neutral',
    });
  }

  // 5. WARGANET VARIATIF (Anekdotal, Bahasa Gaul, & Bahasa Kasar/Nyinyir)
  const mentionsNetizen = char.reputation >= 45 || (char.socialMedia?.followers ?? 0) >= 300;
  const personaRoll = Math.random();
  if (personaRoll < 0.34) {
    // Gaya Anekdotal / Curhat
    const anecdotalPosts = mentionsNetizen
      ? [
          `Kemarin pas lagi ngopi di warkop dekat rumah, bapak-bapak pada bahas ${handle}. Katanya dulu biasa aja, sekarang udah masuk lingkaran penting. Salut sih!`,
          `Tetangga saya yang kerja di instansi cerita panjang lebar soal kiprah ${handle} tahun ini. Ternyata di balik layar kerjanya lumayan rapi ya.`,
        ]
      : [
          `Tadi pagi naik angkutan ketemu ibu-ibu ngeluh harga beras naik lagi tahun ${year}. Semoga para pejabat beneran dengar suara warkop, bukan cuma rapat di hotel.`,
        ];
    items.push({
      id: `feed_${rid()}`,
      year,
      actorType: 'netizen',
      authorName: pick(['Pak Slamet', 'Bu Ratna', 'Bang Udin', 'Mbak Yanti']),
      handle: pick(['@slamet_warkop', '@ratna_cerita', '@udin_lapangan', '@yanti_curhat']),
      roleBadge: 'Warganet · Anekdotal',
      mentionsPlayer: mentionsNetizen,
      content: pick(anecdotalPosts),
      likes: rr(30, 520),
      comments: rr(12, 160),
      reposts: rr(5, 95),
      mood: mentionsNetizen ? 'good' : 'neutral',
      voiceStyle: 'anecdotal',
    });
  } else if (personaRoll < 0.68) {
    // Gaya Bahasa Gaul / Gen-Z
    const slangPosts = mentionsNetizen
      ? [
          `Jujurly, sepak terjang ${handle} tahun ${year} menyala banget abangkuh! 🔥 Valid no debat, tinggal jaga biar gak blunder aja.`,
          `Spill tipis-tipis dong ${handle}, kok bisa karier sama pamornya gacor parah? Fix masuk radar publik banget nih!`,
        ]
      : [
          `Lini masa hari ini isinya drama pejabat lagi, skip dulu dah. Mending fokus cari cuan biar gak boncos di tahun ${year} 😭`,
        ];
    items.push({
      id: `feed_${rid()}`,
      year,
      actorType: 'netizen',
      authorName: pick(['Rizky Pratama', 'Nabila Putri', 'Kevin Wijaya', 'Caca Aurelia']),
      handle: pick(['@rizky_vibes', '@nabila_spill', '@kevin_gacor', '@caca_daily']),
      roleBadge: 'Warganet · Gaul',
      mentionsPlayer: mentionsNetizen,
      content: pick(slangPosts),
      likes: rr(65, 980),
      comments: rr(18, 240),
      reposts: rr(12, 190),
      mood: mentionsNetizen ? 'good' : 'neutral',
      voiceStyle: 'slang',
    });
  } else {
    // Gaya Bahasa Kasar / Nyinyir Pedas
    const harshPosts = mentionsNetizen
      ? [
          `Halah, ${handle} cuma jago pencitraan doang di sosmed! Kerja nyata nol besar, muka tembok banget masih berani tampil!`,
          `Muak lihat omong kosong ${handle}. Kalau cuma modal janji manis sama drama doang, mending minggir deh!`,
        ]
      : [
          `Bikin emosi aja lihat kebijakan tahun ${year}. Yang atas makin enak, rakyat bawah disuruh sabar terus. Omong kosong semua!`,
        ];
    items.push({
      id: `feed_${rid()}`,
      year,
      actorType: 'netizen',
      authorName: pick(['Dimas Kritis', 'Budi Ceplas-Ceplos', 'Reno Garis Keras', 'Siska Pedas']),
      handle: pick(['@dimas_kritis', '@budi_blakblakan', '@reno_keras', '@siska_nyinyir']),
      roleBadge: 'Warganet · Pedas',
      mentionsPlayer: mentionsNetizen,
      content: pick(harshPosts),
      likes: rr(80, 1400),
      comments: rr(45, 480),
      reposts: rr(25, 310),
      mood: 'backlash',
      voiceStyle: 'harsh',
    });
  }

  return items;
}

