import {
  CareerId,
  CharacterState,
  SocialInteraction,
  SocialMediaState,
  SocialNiche,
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

  // Dampak reputasi jika follower sangat besar & sentimen bagus
  if (next.followers >= 10000 && next.sentiment >= 65) {
    char.reputation = clamp(char.reputation + (next.followers >= 100000 ? 3 : 1), 0, 100);
  } else if (next.followers >= 5000 && next.sentiment < 30) {
    char.reputation = clamp(char.reputation - 3, 0, 100);
  }

  // Tambah 1 interaksi organik baru tiap tahun (maksimal 5 di inbox)
  if (next.interactions.length < 5 && (next.followers >= 50 || ctx.isCreatorHustle)) {
    next.interactions = [generateFollowerInteraction(char, currentYear), ...next.interactions].slice(0, 5);
  }

  char.socialMedia = next;

  let note = '';
  if (ctx.isCreatorHustle) {
    const dir = followerDelta >= 0 ? `+${followerDelta.toLocaleString()}` : `${followerDelta.toLocaleString()}`;
    note = ` Sosmed (${next.handle}): ${dir} follower (total ${next.followers.toLocaleString()})${
      creatorRevenue > 0 ? `, monetisasi +$${creatorRevenue.toLocaleString()}` : ''
    }.`;
  } else if (followerDelta <= -200) {
    note = ` Sosmed (${next.handle}): gelombang unfollow (${followerDelta.toLocaleString()} follower) akibat sentimen negatif.`;
  }
  return { creatorRevenue, note };
}

export function formatFollowers(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
