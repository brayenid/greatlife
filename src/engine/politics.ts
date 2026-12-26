import {
  CareerId,
  CharacterState,
  Country,
  MinisterPortfolio,
  PendingPoliticalOffer,
  PresidentProfile,
} from '@/types/game';
import { getCountryFlavor } from '@/engine/countryFlavor';
import { getPartyById, getPresidentPartyId } from '@/engine/parties';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rr = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const pid = () => Math.random().toString(36).slice(2, 10);

export const PORTFOLIO_LABELS: Record<MinisterPortfolio, { title: string; careers: CareerId[]; reason: string }> = {
  hukum: {
    title: 'Menteri Hukum & Pemberantasan Korupsi',
    careers: ['prosecutor', 'judge', 'police', 'politician'],
    reason: 'Indeks korupsi/keamanan hukum membutuhkan penegak hukum & tokoh berintegritas.',
  },
  keuangan: {
    title: 'Menteri Keuangan & Ekonomi',
    careers: ['entrepreneur', 'politician'],
    reason: 'Tekanan pajak & kebutuhan pertumbuhan memerlukan teknokrat ekonomi/bisnis.',
  },
  pertahanan: {
    title: 'Menteri Pertahanan & Keamanan',
    careers: ['military', 'police', 'politician'],
    reason: 'Stabilitas nasional membutuhkan figur tegas berlatar keamanan/militer/politik.',
  },
  kesehatan: {
    title: 'Menteri Kesehatan',
    careers: ['doctor', 'teacher'],
    reason: 'Sektor kesehatan membutuhkan dokter atau akademisi medis berpengalaman.',
  },
  komunikasi: {
    title: 'Menteri Komunikasi & Pendidikan',
    careers: ['journalist', 'teacher', 'artist', 'politician'],
    reason: 'Pemerintah membutuhkan komunikator publik dan pendidik ulung.',
  },
};

export function getPortfolioTitleForCountry(countryId: string, portfolio: MinisterPortfolio): string {
  return getCountryFlavor(countryId).portfolioTitles[portfolio] ?? PORTFOLIO_LABELS[portfolio].title;
}

export function determineNeededPortfolio(country: Country): MinisterPortfolio {
  if (country.id === 'valdoria' && country.politics.stability < 70) return 'pertahanan';
  if (country.id === 'aurelia' && country.economy.healthcareSubsidy < 40) return pick(['keuangan', 'kesehatan']);
  if (country.id === 'nordland' && country.economy.taxRate >= 0.35) return pick(['keuangan', 'komunikasi']);
  if (country.politics.corruption >= 58) return 'hukum';
  if (country.politics.stability <= 52) return 'pertahanan';
  if (country.economy.taxRate >= 0.28 || country.economy.gdpGrowth < 0.02) return 'keuangan';
  if (country.economy.healthcareSubsidy < 45) return 'kesehatan';
  return pick(['keuangan', 'komunikasi', 'hukum', 'kesehatan']);
}

export function generatePresidentProfile(country: Country): PresidentProfile {
  const flavor = getCountryFlavor(country.id);
  const archetype = pick(flavor.archetypePool);
  let technocratWeight = 45;
  let innerCircleWeight = 35;
  let popularityWeight = 20;
  let styleLabel = 'Campuran (Mixed)';

  if (archetype === 'technocrat') {
    technocratWeight = rr(62, 82);
    innerCircleWeight = rr(10, 25);
    popularityWeight = clamp(100 - technocratWeight - innerCircleWeight, 5, 30);
    styleLabel = 'Teknokratis';
  } else if (archetype === 'inner_circle') {
    innerCircleWeight = country.id === 'valdoria' ? rr(70, 88) : rr(60, 78);
    technocratWeight = rr(8, 22);
    popularityWeight = clamp(100 - innerCircleWeight - technocratWeight, 4, 24);
    styleLabel = country.id === 'valdoria' ? 'Lingkaran Dalam Partai & Militer' : 'Lingkaran Dalam / Koalisi';
  } else if (archetype === 'populist') {
    popularityWeight = rr(55, 75);
    innerCircleWeight = rr(15, 30);
    technocratWeight = clamp(100 - popularityWeight - innerCircleWeight, 8, 30);
    styleLabel = country.id === 'aurelia' ? 'Populis & Pasar Bebas' : 'Populis / Citra Publik';
  } else {
    technocratWeight = rr(32, 46);
    innerCircleWeight = rr(30, 44);
    popularityWeight = clamp(100 - technocratWeight - innerCircleWeight, 14, 38);
    styleLabel = 'Campuran (Mixed)';
  }

  return {
    name: `${pick(flavor.leaderFirstNames)} ${pick(flavor.leaderLastNames)}`,
    leaderTitle: flavor.leaderTitle,
    termYear: 1,
    termLength: flavor.termLength,
    technocratWeight,
    innerCircleWeight,
    popularityWeight,
    neededPortfolio: determineNeededPortfolio(country),
    styleLabel,
  };
}

export function ensureCountryPresident(country: Country): PresidentProfile {
  if (!country.president) {
    country.president = generatePresidentProfile(country);
  } else {
    const flavor = getCountryFlavor(country.id);
    if (!country.president.leaderTitle) country.president.leaderTitle = flavor.leaderTitle;
    if (!country.president.termLength) country.president.termLength = flavor.termLength;
  }
  return country.president;
}

export interface CabinetFitBreakdown {
  score: number; // 0-100
  portfolioMatch: boolean;
  reasons: string[];
}

/** Hitung skor kecocokan player (0-100) di mata Pemimpin NPC aktif, mempertimbangkan karakter khas negara. */
export function getCabinetFitScore(char: CharacterState, country: Country): CabinetFitBreakdown {
  const pres = ensureCountryPresident(country);
  const flavor = getCountryFlavor(country.id);
  const reasons: string[] = [];

  if (char.age < 28) {
    return { score: 0, portfolioMatch: false, reasons: ['Usia minimal 28 tahun untuk kursi Menteri.'] };
  }
  if (char.criminalRecord) {
    return { score: 0, portfolioMatch: false, reasons: ['Catatan kriminal menghalangi penunjukan Menteri.'] };
  }

  const portfolioInfo = PORTFOLIO_LABELS[pres.neededPortfolio];
  const portfolioTitle = getPortfolioTitleForCountry(country.id, pres.neededPortfolio);
  const portfolioMatch =
    portfolioInfo.careers.includes(char.careerId) ||
    (pres.neededPortfolio === 'kesehatan' && char.universityMajor === 'medicine') ||
    (pres.neededPortfolio === 'hukum' && char.universityMajor === 'law_politics') ||
    (pres.neededPortfolio === 'keuangan' && char.universityMajor === 'economics');

  // 1. Komponen Teknokratis (0-100)
  const playerParty = getPartyById(country.id, char.partyId);
  const presPartyId = getPresidentPartyId(country);
  const samePartyAsPres = !!playerParty && playerParty.id === presPartyId;
  const isOpposition = !!playerParty?.isOppositionLean && !samePartyAsPres;

  const profBonus = char.professorStatus === 'functional' ? 12 : char.professorStatus === 'honorary' ? 6 : 0;
  const techScore = clamp(
    char.smarts * 0.65 + (char.hasDegree ? 16 : 0) + ((char.degrees ?? []).some((d) => d.level === 'S2') ? 8 : 0) + ((char.degrees ?? []).some((d) => d.level === 'S3') ? 12 : 0) + profBonus + (playerParty?.techBonus ?? 0) + (char.careerTier >= 2 ? 15 : 0) + (portfolioMatch ? 18 : 0),
    0,
    100
  );

  // 2. Komponen Lingkaran Dalam / Koalisi (0-100) — di Valdoria, Militer & Polisi ikut jalur cepat!
  const inPolitics = char.careerId === 'politician' || char.isPoliticalElder;
  const valdoriaSecurity = country.id === 'valdoria' && (char.careerId === 'military' || char.careerId === 'police');
  const hasParty = char.flags.includes('strong_party_backing') || char.flags.includes('coalition_debt');
  const officialNetwork = (char.friends ?? []).filter((f) => f.isOfficialContact && f.closeness >= 50).length;
  const networkBonus = Math.min(24, officialNetwork * 8);
  const partyAlignBonus = samePartyAsPres ? 12 : isOpposition ? -14 : 0;
  const innerScore = clamp(
    (inPolitics ? 34 : valdoriaSecurity ? 32 : 8) +
      (hasParty ? 22 : 0) +
      networkBonus +
      partyAlignBonus +
      (char.careerId === 'politician' ? char.careerTier * 4 : valdoriaSecurity ? char.careerTier * 6 : 0),
    0,
    100
  );

  // 3. Komponen Popularitas (0-100) — di Aurelia, Pengusaha & Sosmed besar sangat berpengaruh!
  const followers = char.socialMedia?.isActive ? char.socialMedia.followers : 0;
  const followerBonus =
    followers >= 100000
      ? country.id === 'aurelia'
        ? 28
        : 22
      : followers >= 10000
        ? country.id === 'aurelia'
          ? 16
          : 12
        : followers >= 1000
          ? 5
          : 0;
  const aureliaBizBonus = country.id === 'aurelia' && char.careerId === 'entrepreneur' && char.careerTier >= 2 ? 12 : 0;
  const popScore = clamp(char.reputation * 0.85 + followerBonus + aureliaBizBonus, 0, 100);

  const weighted =
    (techScore * pres.technocratWeight +
      innerScore * pres.innerCircleWeight +
      popScore * pres.popularityWeight) /
    Math.max(1, pres.technocratWeight + pres.innerCircleWeight + pres.popularityWeight);

  // Di Nordland, etika rendah dihukum lebih berat; di Valdoria, heat/pembangkangan dihukum lebih berat
  const ethicsThreshold = country.id === 'nordland' ? 68 : 55;
  const heatPenalty = char.heat > 40 ? (char.heat - 40) * (country.id === 'valdoria' ? 0.75 : 0.55) : 0;
  const ethicsPenalty = (char.publicEthics ?? 85) < ethicsThreshold ? (ethicsThreshold - (char.publicEthics ?? 85)) * 0.45 : 0;
  const score = clamp(Math.round(weighted + (portfolioMatch ? 8 : -5) - heatPenalty - ethicsPenalty), 0, 98);

  if (portfolioMatch) reasons.push(`Cocok dengan kebutuhan ${flavor.cabinetLabel}: ${portfolioTitle}`);
  else reasons.push(`${flavor.leaderTitle} sedang mencari: ${portfolioTitle}`);

  if (country.id === 'nordland') {
    reasons.push(`Nordland menilai tinggi Smarts (${char.smarts}), gelar Sarjana, & Etika (${char.publicEthics ?? 85})`);
  } else if (country.id === 'aurelia') {
    reasons.push(`Aurelia menghargai Reputasi (${char.reputation}), Sosmed, & latar Pengusaha/Publik`);
  } else if (country.id === 'valdoria') {
    reasons.push(`Valdoria memprioritaskan kader Partai Tunggal, Militer, & loyalitas (${hasParty || valdoriaSecurity || inPolitics ? 'Anda punya jalur' : 'butuh akses partai/aparat'})`);
  } else if (pres.technocratWeight >= 55) {
    reasons.push(`${flavor.leaderTitle} cenderung Teknokratis (Smarts ${char.smarts}, ${char.hasDegree ? 'Sarjana' : 'tanpa gelar'})`);
  } else if (pres.innerCircleWeight >= 55) {
    reasons.push(`${flavor.leaderTitle} mengutamakan Lingkaran Dalam/Partai (${inPolitics || hasParty ? 'Anda punya akses' : 'butuh jaringan politik'})`);
  } else {
    reasons.push(`${flavor.leaderTitle} menimbang Popularitas & Campuran (Rep ${char.reputation})`);
  }

  return { score, portfolioMatch, reasons };
}

export interface ElderStatusInfo {
  title: string;
  annualHonorarium: number;
  influenceNote: string;
}

export function getElderStatus(reputation: number): ElderStatusInfo {
  if (reputation >= 75) {
    return {
      title: 'Negarawan & Kingmaker',
      annualHonorarium: 28000,
      influenceNote: 'Pengaruh sangat kuat: ucapan Anda disegani media, pasar, dan elite politik.',
    };
  }
  if (reputation >= 45) {
    return {
      title: 'Politisi Senior',
      annualHonorarium: 14000,
      influenceNote: 'Pengaruh menengah: sering diundang sebagai narasumber & penasihat.',
    };
  }
  return {
    title: 'Mantan Pejabat Kontroversial',
    annualHonorarium: 4500,
    influenceNote: 'Pengaruh terbatas: publik masih kritis terhadap rekam jejak Anda.',
  };
}

/** Tick tahunan Pemimpin NPC sesuai siklus masing-masing negara (4 / 5 / 8 tahun). */
export function tickCountryPresident(
  char: CharacterState,
  country: Country
): { note: string; reshuffled: boolean } {
  const pres = ensureCountryPresident(country);
  const flavor = getCountryFlavor(country.id);
  const termLimit = pres.termLength ?? flavor.termLength;
  let note = '';
  let reshuffled = false;

  if (char.careerId === 'politician' && char.careerTier === 9) {
    pres.name = char.name;
    pres.neededPortfolio = determineNeededPortfolio(country);
    return { note: '', reshuffled: false };
  }

  // Jika nama kepala negara masih nama player padahal player sudah pensiun/resign, ganti segera ke NPC baru
  if (pres.name === char.name) {
    const newPres = generatePresidentProfile(country);
    country.president = newPres;
    return {
      note: ` ${flavor.leaderTitle} baru ${newPres.name} resmi menggantikan Anda memimpin ${country.name}.`,
      reshuffled: false,
    };
  }

  pres.termYear += 1;
  pres.neededPortfolio = determineNeededPortfolio(country);

  if (char.careerId === 'politician' && char.careerTier === 7) {
    const ethicsFloor = country.id === 'nordland' ? 58 : 48;
    const lowApproval = char.approvalRating != null && char.approvalRating < 35;
    if (char.reputation < 48 || (char.publicEthics ?? 85) < ethicsFloor || char.heat >= 55 || lowApproval) {
      char.previousCareers = Array.from(new Set([...char.previousCareers, 'politician' as CareerId]));
      char.careerId = 'unemployed';
      char.careerTier = 0;
      char.isPoliticalElder = true;
      char.ministerPortfolio = undefined;
      char.officeTermYearsLeft = undefined;
      reshuffled = true;
      note = ` RESHUFFLE ${flavor.cabinetLabel.toUpperCase()}: ${flavor.leaderTitle} ${pres.name} memberhentikan Anda karena kinerja/citra merosot. Anda beralih menjadi Tokoh Politik.`;
    }
  }

  if (pres.termYear > termLimit) {
    const newPres = generatePresidentProfile(country);
    country.president = newPres;
    note += ` PERGANTIAN KEPEMIMPINAN (${flavor.contestLabel}): ${flavor.leaderTitle} baru ${newPres.name} (gaya ${newPres.styleLabel}) resmi menjabat di ${country.name}!`;

    if (char.careerId === 'politician' && char.careerTier === 7) {
      const fit = getCabinetFitScore(char, country);
      if (fit.score >= 62) {
        note += ` ${flavor.leaderTitle} baru mempertahankan Anda di ${flavor.cabinetLabel}!`;
      } else {
        char.previousCareers = Array.from(new Set([...char.previousCareers, 'politician' as CareerId]));
        char.careerId = 'unemployed';
        char.careerTier = 0;
        char.isPoliticalElder = true;
        char.ministerPortfolio = undefined;
        char.officeTermYearsLeft = undefined;
        reshuffled = true;
        note += ` ${flavor.cabinetLabel} baru tidak lagi menyertakan Anda — Anda purna tugas sebagai Tokoh Politik.`;
      }
    }
  }

  return { note, reshuffled };
}

export interface MinisterEligibility {
  eligible: boolean;
  fitScore: number;
  checks: { label: string; met: boolean }[];
  cooldownYearsLeft: number;
}

/** Evaluasi ketat syarat dasar + 3 pilar Istana untuk melamar kursi Menteri. */
export function getMinisterEligibility(
  char: CharacterState,
  country: Country,
  currentYear: number
): MinisterEligibility {
  const fit = getCabinetFitScore(char, country);
  const hasPostgrad = (char.degrees ?? []).some((d) => d.level === 'S2' || d.level === 'S3');
  const seniorTrack =
    (char.careerId !== 'politician' && char.careerTier >= 3) ||
    (char.careerId === 'politician' && char.careerTier >= 4) ||
    char.isPoliticalElder ||
    (hasPostgrad && char.reputation >= 82 && char.careerTier >= 2);

  const cooldownYearsLeft =
    char.lastMinisterRejectYear != null ? Math.max(0, char.lastMinisterRejectYear + 2 - currentYear) : 0;

  const reachedApex = (char.peakPoliticalTier ?? 0) >= 8 || (char.careerId === 'politician' && char.careerTier >= 8);
  const checks = [
    { label: `Belum pernah menjabat Wapres/Presiden`, met: !reachedApex },
    { label: `Usia minimal 35 thn (kini ${char.age})`, met: char.age >= 35 },
    { label: `Heat ≤ 25 & catatan bersih (kini ${char.heat}%)`, met: char.heat <= 25 && !char.criminalRecord },
    { label: `Rekam jejak senior (Puncak Profesi Tier 3+, Politisi Tier 4+, atau S2/S3 + Rep 82)`, met: seniorTrack },
    { label: `Skor 3 Pilar Istana ≥ 58% (kini ${fit.score}%)`, met: fit.score >= 58 },
  ];

  return {
    eligible: checks.every((c) => c.met) && cooldownYearsLeft === 0,
    fitScore: fit.score,
    checks,
    cooldownYearsLeft,
  };
}

/** Peluang tawaran organik mendadak sesuai negara (Menteri atau Calon Wakil Pemimpin). */
export function rollOrganicPoliticalOffer(
  char: CharacterState,
  country: Country
): PendingPoliticalOffer | null {
  if (char.age < 25 || char.criminalRecord || char.heat > 25) return null;
  if (char.careerId === 'politician' && char.careerTier >= 7) return null;
  if ((char.peakPoliticalTier ?? 0) >= 8) return null; // Mantan Wapres/Presiden tidak lagi ditawari posisi lebih rendah

  const pres = ensureCountryPresident(country);
  const flavor = getCountryFlavor(country.id);
  const termLen = pres.termLength ?? flavor.termLength;

  // 0. Pinangan Wakil Wali Kota (khusus momentum Pemilu untuk Pengusaha/Artis/Atlet populer)
  const isMayorMateEligible =
    pres.termYear >= termLen - 1 &&
    char.careerId !== 'politician' &&
    char.careerTier >= 2 &&
    ((char.careerId === 'entrepreneur' && char.money >= 80000) ||
      (char.careerId === 'artist' && char.reputation >= 65) ||
      (char.careerId === 'athlete' && char.reputation >= 60));

  if (isMayorMateEligible && Math.random() < 0.28) {
    const fName = flavor.leaderFirstNames[Math.floor(Math.random() * flavor.leaderFirstNames.length)];
    const lName = flavor.leaderLastNames[Math.floor(Math.random() * flavor.leaderLastNames.length)];
    const headName = `${fName} ${lName}`;
    return {
      id: `offer_${pid()}`,
      kind: 'mayor_running_mate',
      presidentName: headName,
      title: 'Pinangan Koalisi: Calon Wakil Wali Kota!',
      description: `Menjelang ${flavor.contestLabel} tahun ini, calon Wali Kota ${headName} dan koalisi partai meminang Anda sebagai pasangan Calon Wakil Wali Kota. Tawaran ini hanya berlaku selama masa Pemilu tahun ini!`,
      coalitionBonus: 10,
    };
  }

  if (char.age < 35 || char.heat > 20) return null;

  const isNationalFigure =
    (char.careerId === 'politician' && char.careerTier >= 5) ||
    (char.careerId !== 'politician' && char.careerTier >= 3 && char.reputation >= 85 && char.smarts >= 70) ||
    (char.isPoliticalElder && (char.peakPoliticalTier ?? 0) >= 5 && char.reputation >= 82);

  // 1. Tawaran Wakil Pemimpin menjelang akhir periode (khusus figur level nasional)
  if (isNationalFigure && char.age >= 38 && char.reputation >= 82 && pres.termYear >= termLen - 1) {
    const vpChance = clamp(0.08 + (char.reputation - 82) * 0.01, 0.08, 0.26);
    if (Math.random() < vpChance) {
      return {
        id: `offer_${pid()}`,
        kind: 'vp_running_mate',
        presidentName: pres.name,
        title: `Pinangan Politik: Tawaran Calon ${flavor.deputyLeaderTitle}!`,
        description: `Menjelang ${flavor.contestLabel} di ${country.name}, elite politik terkesan dengan rekam jejak nasional & reputasi Anda (${char.reputation}%) lalu meminang Anda maju sebagai Calon ${flavor.deputyLeaderTitle}!`,
        coalitionBonus: 14,
      };
    }
  }

  // 2. Tawaran Mendadak Jadi Menteri (wajib memenuhi rekam jejak senior)
  const hasPostgrad = (char.degrees ?? []).some((d) => d.level === 'S2' || d.level === 'S3');
  const seniorTrack =
    (char.careerId !== 'politician' && char.careerTier >= 3) ||
    (char.careerId === 'politician' && char.careerTier >= 4) ||
    char.isPoliticalElder ||
    (hasPostgrad && char.reputation >= 84 && char.careerTier >= 2);

  const fit = getCabinetFitScore(char, country);
  if (seniorTrack && fit.score >= 70) {
    const chance = clamp(0.06 + (fit.score - 70) * 0.008, 0.06, 0.25);
    if (Math.random() < chance) {
      const portfolioTitle = getPortfolioTitleForCountry(country.id, pres.neededPortfolio);
      return {
        id: `offer_${pid()}`,
        kind: 'minister',
        presidentName: pres.name,
        portfolio: pres.neededPortfolio,
        portfolioTitle,
        title: `Panggilan ${flavor.cabinetLabel}: Tawaran ${portfolioTitle}!`,
        description: `${flavor.leaderTitle} ${pres.name} (gaya ${pres.styleLabel}) menilai profil Anda sangat cocok (${fit.score}%) dan secara tak terduga menawarkan kursi ${portfolioTitle}.`,
      };
    }
  }

  return null;
}

/** Cek apakah negara sedang berada di jendela jadwal Pemilu / Pleno Partai (2 tahun terakhir siklus jabatan). */
export function isElectionWindow(country: Country): { open: boolean; termYear: number; termLength: number } {
  const pres = ensureCountryPresident(country);
  const flavor = getCountryFlavor(country.id);
  const termLength = pres.termLength ?? flavor.termLength;
  const open = pres.termYear >= termLength - 1;
  return { open, termYear: pres.termYear, termLength };
}
