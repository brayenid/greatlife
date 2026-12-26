import {
  ActiveRival,
  CharacterState,
  Country,
  EnactedPolicy,
  LifestyleAssetDef,
  OwnedLifestyleAsset,
  StateBudget,
} from '@/types/game';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rr = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const pid = () => Math.random().toString(36).slice(2, 10);

// ===== PHASE 1: LIFESTYLE ASSETS & PRESTIGE =====

export const LIFESTYLE_ASSETS: LifestyleAssetDef[] = [
  {
    id: 'house_cluster',
    name: 'Rumah Klaster Modern',
    category: 'property',
    price: 38000,
    annualMaintenance: 1800,
    prestigeBonus: 10,
    hedonScore: 8,
    annualValueChange: 0.05,
    description: 'Hunian nyaman kelas menengah atas. Nilai cenderung naik tiap tahun.',
  },
  {
    id: 'villa_coast',
    name: 'Villa Pesisir',
    category: 'property',
    price: 145000,
    annualMaintenance: 6800,
    prestigeBonus: 22,
    hedonScore: 22,
    annualValueChange: 0.06,
    description: 'Properti prestisius untuk peristirahatan & menjamu kolega elit.',
  },
  {
    id: 'mansion_elite',
    name: 'Mansion Elit Kawasan Inti',
    category: 'property',
    price: 480000,
    annualMaintenance: 24000,
    prestigeBonus: 38,
    hedonScore: 42,
    annualValueChange: 0.06,
    description: 'Simbol puncak kemapanan. Menarik perhatian publik bila pejabat negara.',
  },
  {
    id: 'private_island',
    name: 'Pulau Pribadi',
    category: 'property',
    price: 1800000,
    annualMaintenance: 85000,
    prestigeBonus: 55,
    hedonScore: 65,
    annualValueChange: 0.05,
    description: 'Aset ultra-elit para konglomerat. Sorotan LHKPN sangat tinggi.',
  },
  {
    id: 'sport_bike',
    name: 'Motor Sport',
    category: 'vehicle',
    price: 4500,
    annualMaintenance: 450,
    prestigeBonus: 5,
    hedonScore: 5,
    annualValueChange: -0.09,
    description: 'Kendaraan lincah dengan gaya anak muda mapan.',
  },
  {
    id: 'exec_sedan',
    name: 'Sedan Eksekutif',
    category: 'vehicle',
    price: 28000,
    annualMaintenance: 2200,
    prestigeBonus: 12,
    hedonScore: 12,
    annualValueChange: -0.08,
    description: 'Standar eksekutif dan pejabat senior.',
  },
  {
    id: 'luxury_suv',
    name: 'SUV Mewah Lapis Baja',
    category: 'vehicle',
    price: 85000,
    annualMaintenance: 6500,
    prestigeBonus: 20,
    hedonScore: 25,
    annualValueChange: -0.07,
    description: 'Menaikkan prestise sekaligus keamanan perjalanan.',
  },
  {
    id: 'supercar',
    name: 'Supercar Eropa',
    category: 'vehicle',
    price: 260000,
    annualMaintenance: 18500,
    prestigeBonus: 32,
    hedonScore: 45,
    annualValueChange: -0.06,
    description: 'Sangat mencolok di mata media & netizen. Nilai menyusut tiap tahun.',
  },
  {
    id: 'private_jet',
    name: 'Jet Pribadi',
    category: 'vehicle',
    price: 1400000,
    annualMaintenance: 95000,
    prestigeBonus: 50,
    hedonScore: 65,
    annualValueChange: -0.06,
    description: 'Mobilitas kelas dunia dengan biaya operasional fantastis.',
  },
  {
    id: 'luxury_watch',
    name: 'Jam Tangan Kolektor',
    category: 'luxury',
    price: 14000,
    annualMaintenance: 400,
    prestigeBonus: 8,
    hedonScore: 14,
    annualValueChange: 0.02,
    description: 'Aksesori status di ruang rapat elite.',
  },
  {
    id: 'art_collection',
    name: 'Koleksi Lukisan Langka',
    category: 'luxury',
    price: 65000,
    annualMaintenance: 1800,
    prestigeBonus: 16,
    hedonScore: 20,
    annualValueChange: 0.04,
    description: 'Aset seni bernilai tinggi dan mudah dijual kembali.',
  },
  {
    id: 'luxury_yacht',
    name: 'Yacht Mewah',
    category: 'luxury',
    price: 620000,
    annualMaintenance: 42000,
    prestigeBonus: 42,
    hedonScore: 55,
    annualValueChange: -0.07,
    description: 'Puncak gaya hidup hedonis kelas atas.',
  },
  {
    id: 'rare_masterpiece_vault',
    name: 'Galeri Mahakarya Seni Dunia',
    category: 'luxury',
    price: 10000000,
    annualMaintenance: 180000,
    prestigeBonus: 65,
    hedonScore: 45,
    annualValueChange: 0.09,
    description: 'Koleksi lukisan & patung museum kelas dunia. Nilainya terus melonjak setiap tahun.',
  },
  {
    id: 'dynasty_skyscraper',
    name: 'Menara Pencakar Langit Keluarga',
    category: 'property',
    price: 15000000,
    annualMaintenance: 320000,
    prestigeBonus: 75,
    hedonScore: 50,
    annualValueChange: 0.08,
    description: 'Gedung ikonik berlogo nama keluarga di pusat finansial ibu kota.',
  },
  {
    id: 'dynasty_university_hospital',
    name: 'Universitas & RS Riset Dinasti',
    category: 'property',
    price: 20000000,
    annualMaintenance: 450000,
    prestigeBonus: 82,
    hedonScore: 15,
    annualValueChange: 0.05,
    description: 'Monumen filantropi & riset medis abadi. Prestise tertinggi dengan sorotan hedon sangat rendah.',
  },
  {
    id: 'private_resort_island',
    name: 'Pulau Resor & Marina Pribadi',
    category: 'property',
    price: 25000000,
    annualMaintenance: 650000,
    prestigeBonus: 88,
    hedonScore: 80,
    annualValueChange: 0.06,
    description: 'Surga tropis eksklusif lengkap dengan landasan jet pribadi & marina.',
  },
  {
    id: 'superyacht_megaclass',
    name: 'Megayacht 110 Meter',
    category: 'vehicle',
    price: 30000000,
    annualMaintenance: 1200000,
    prestigeBonus: 92,
    hedonScore: 95,
    annualValueChange: -0.05,
    description: 'Istana terapung berhelipad milik segelintir miliarder dunia.',
  },
  {
    id: 'pro_sports_club',
    name: 'Klub Sepak Bola Profesional',
    category: 'luxury',
    price: 40000000,
    annualMaintenance: 1400000,
    prestigeBonus: 98,
    hedonScore: 60,
    annualValueChange: 0.07,
    description: 'Kepemilikan klub liga utama. Melambungkan popularitas publik & pengaruh dinasti.',
  },
];

export interface PrestigeProfile {
  prestige: number;
  hedonScore: number;
  lifestyleLabel: string;
  annualMaintenance: number;
  lhkpnRisk: boolean;
}

export function getPrestigeProfile(char: CharacterState): PrestigeProfile {
  const assets = char.ownedLifestyleAssets ?? [];
  const assetPrestige = assets.reduce((s, a) => s + a.prestigeBonus, 0);
  const hedonScore = assets.reduce((s, a) => s + a.hedonScore, 0) + (char.lifestyle === 'luxury' ? 15 : 0);
  const annualMaintenance = assets.reduce((s, a) => s + a.annualMaintenance, 0);
  const careerPrestige = char.careerTier * 5 + (char.careerId === 'politician' && char.careerTier >= 7 ? 12 : 0);
  const prestige = clamp(Math.round(10 + assetPrestige * 0.75 + careerPrestige + char.reputation * 0.2), 0, 100);

  const isPublicOfficial =
    (char.careerId === 'politician' && char.careerTier >= 2) ||
    (['judge', 'prosecutor', 'police', 'military'].includes(char.careerId) && char.careerTier >= 3);
  const lhkpnRisk = isPublicOfficial && hedonScore >= 40;

  let lifestyleLabel = 'Merakyat & Sederhana';
  if (hedonScore >= 65) lifestyleLabel = 'Hedon & Disorot Publik';
  else if (hedonScore >= 35) lifestyleLabel = 'Elit & Mewah';
  else if (hedonScore >= 12) lifestyleLabel = 'Mapan';

  return { prestige, hedonScore, lifestyleLabel, annualMaintenance, lhkpnRisk };
}

export function initStateBudgetForOffice(char: CharacterState, country: Country): StateBudget | null {
  if (char.careerId !== 'politician' || char.careerTier < 2) return null;
  const tier = char.careerTier;
  const gdpMult = Math.max(0.6, country.economy.gdpGrowth / 3 + 0.8);
  if (tier >= 8) {
    return {
      scopeLabel: 'APBN Nasional',
      treasury: Math.round(12000000 * gdpMult),
      annualRevenue: Math.round(4500000 * gdpMult),
      allocations: { welfare: 25, health: 25, infrastructure: 30, security: 20 },
      auditRisk: 12,
    };
  }
  if (tier === 7) {
    return {
      scopeLabel: 'Anggaran Kementerian',
      treasury: Math.round(3500000 * gdpMult),
      annualRevenue: Math.round(1400000 * gdpMult),
      allocations: { welfare: 25, health: 25, infrastructure: 30, security: 20 },
      auditRisk: 14,
    };
  }
  if (tier >= 5) {
    return {
      scopeLabel: 'APBD Provinsi',
      treasury: Math.round(1800000 * gdpMult),
      annualRevenue: Math.round(720000 * gdpMult),
      allocations: { welfare: 25, health: 25, infrastructure: 30, security: 20 },
      auditRisk: 15,
    };
  }
  if (tier >= 3) {
    return {
      scopeLabel: 'APBD Kota',
      treasury: Math.round(650000 * gdpMult),
      annualRevenue: Math.round(260000 * gdpMult),
      allocations: { welfare: 25, health: 25, infrastructure: 30, security: 20 },
      auditRisk: 16,
    };
  }
  return {
    scopeLabel: 'Anggaran Fraksi & Komisi DPRD',
    treasury: Math.round(250000 * gdpMult),
    annualRevenue: Math.round(110000 * gdpMult),
    allocations: { welfare: 25, health: 25, infrastructure: 30, security: 20 },
    auditRisk: 14,
  };
}

// ===== PHASE 2: ORIGIN-BASED POLICIES & CONSTITUTIONAL AMENDMENTS =====

export interface PolicyProposal {
  id: string;
  title: string;
  level: 'perda' | 'permen' | 'ruu' | 'perppu';
  minTier: number;
  originIssue: string;
  budgetCost: number;
  immediateHint: string;
  longTermSummary: string;
  durationYears: number;
  effects: {
    approval?: number;
    reputation?: number;
    stress?: number;
    heat?: number;
    stability?: number;
    corruption?: number;
    inflation?: number;
    healthcare?: number;
    publicTrust?: number;
  };
}

export function getPolicyProposalsForOffice(char: CharacterState, country: Country): PolicyProposal[] {
  const tier = char.careerId === 'politician' ? char.careerTier : 0;
  // Wakil (Tier 3 Wakil Wali Kota, Tier 5 Wakil Gubernur, Tier 8 Wapres) tidak berwenang mengesahkan regulasi sendiri
  if (tier < 2 || tier === 3 || tier === 5 || tier === 8) return [];
  const level: 'perda' | 'permen' | 'ruu' | 'perppu' =
    tier >= 9 ? 'perppu' : tier >= 7 ? 'permen' : tier >= 4 ? 'perda' : 'ruu';
  const budgetScale = tier >= 8 ? 500000 : tier >= 5 ? 180000 : 80000;

  const list: PolicyProposal[] = [];

  // 1. Inflation / Food price origin
  list.push({
    id: 'pol_price_stabilize',
    title: level === 'perda' ? 'Perda Operasi Pasar & Pangan Murah' : 'Regulasi Stabilisasi Harga Pangan Nasional',
    level,
    minTier: 2,
    originIssue: `Inflasi negara saat ini ${country.economy.inflation.toFixed(1)}% menekan daya beli warga`,
    budgetCost: budgetScale,
    immediateHint: 'Acceptance +7, Stabilitas +4, Stres +5 (pakai Kas Pemerintahan)',
    longTermSummary: 'Inflasi turun bertahap & daya beli terjaga selama 3 tahun',
    durationYears: 3,
    effects: { approval: 7, reputation: 4, stress: 5, stability: 4, inflation: -1.4, publicTrust: 4 },
  });

  // 2. Anti-corruption origin
  list.push({
    id: 'pol_anticorrupt',
    title: level === 'perppu' ? 'Perppu Perampasan Aset Koruptor' : 'Aturan Transparansi Lelang & E-Budgeting',
    level,
    minTier: 2,
    originIssue: `Indeks korupsi negara berada di ${country.politics.corruption}/100`,
    budgetCost: Math.round(budgetScale * 0.45),
    immediateHint: 'Korupsi -7, Rep +6, tapi elite korup gerah (Heat +5)',
    longTermSummary: 'Tata kelola bersih & Rule of Law menguat selama 4 tahun',
    durationYears: 4,
    effects: { approval: 6, reputation: 6, stress: 6, heat: 5, corruption: -7, publicTrust: 6 },
  });

  // 3. Health / Welfare origin
  list.push({
    id: 'pol_health_boost',
    title: level === 'perda' ? 'Perda Layanan Klinik & Ambulans Gratis' : 'Program Penguatan Subsidi Kesehatan Publik',
    level,
    minTier: 2,
    originIssue: `Subsidi kesehatan publik saat ini ${country.economy.healthcareSubsidy}/100`,
    budgetCost: Math.round(budgetScale * 1.1),
    immediateHint: 'Kesehatan publik +8, Acceptance +6, menguras kas anggaran',
    longTermSummary: 'Angka kesehatan nasional naik & citra pro-rakyat selama 4 tahun',
    durationYears: 4,
    effects: { approval: 6, reputation: 4, stress: 4, healthcare: 8, publicTrust: 5 },
  });

  // 4. Security / Stability origin
  list.push({
    id: 'pol_security_order',
    title: level === 'perppu' ? 'Perppu Ketertiban & Keamanan Darurat' : 'Kebijakan Penertiban & Investasi Wilayah',
    level,
    minTier: 3,
    originIssue: `Stabilitas nasional saat ini ${country.politics.stability}/100`,
    budgetCost: Math.round(budgetScale * 0.7),
    immediateHint: 'Stabilitas +8, tapi berisiko kritik sipil (Acceptance -3, Heat +4)',
    longTermSummary: 'Keamanan investasi menguat selama 3 tahun',
    durationYears: 3,
    effects: { approval: -3, reputation: 2, stress: 6, heat: 4, stability: 8 },
  });

  // 5. Education origin
  list.push({
    id: 'pol_edu_reform',
    title: level === 'perda' ? 'Perda Beasiswa Pelajar & Guru Daerah' : 'Program Beasiswa Nasional & Riset Kampus',
    level,
    minTier: 2,
    originIssue: `Subsidi pendidikan nasional berada di ${country.economy.educationSubsidy}/100`,
    budgetCost: Math.round(budgetScale * 0.85),
    immediateHint: 'Acceptance +5, Rep +5, Public Trust +5 (pakai Kas Pemerintahan)',
    longTermSummary: 'Kualitas SDM & dukungan akademisi meningkat selama 4 tahun',
    durationYears: 4,
    effects: { approval: 5, reputation: 5, stress: 4, publicTrust: 5 },
  });

  // 6. Business / SME origin
  list.push({
    id: 'pol_sme_incentive',
    title: level === 'perda' ? 'Perda Insentif UMKM & Pasar Rakyat' : 'Paket Deregulasi Bisnis & Kredit UMKM',
    level,
    minTier: 2,
    originIssue: `Iklim bisnis saat ini ${country.economy.businessClimate}/100`,
    budgetCost: Math.round(budgetScale * 0.65),
    immediateHint: 'Acceptance +4, Stabilitas +4, Rep +4, Stres +4',
    longTermSummary: 'Pertumbuhan usaha lokal & pajak daerah naik selama 3 tahun',
    durationYears: 3,
    effects: { approval: 4, reputation: 4, stress: 4, stability: 4, publicTrust: 3 },
  });

  return list.filter((p) => tier >= p.minTier);
}

export interface ConstitutionalAmendmentDef {
  id: string;
  title: string;
  difficulty: 1 | 2 | 3;
  difficultyLabel: string;
  description: string;
  minCoalitionApproval: number;
  effectSummary: string;
  riskSummary: string;
}

export const CONSTITUTIONAL_AMENDMENTS: ConstitutionalAmendmentDef[] = [
  {
    id: 'const_fiscal_autonomy',
    title: 'Amandemen Otonomi Fiskal & Pajak Daerah',
    difficulty: 1,
    difficultyLabel: 'Tingkat 1 · Teknis (Sedang)',
    description: 'Memperkuat bagi hasil pajak daerah dan batas defisit APBN agar ekonomi lebih tahan krisis.',
    minCoalitionApproval: 50,
    effectSummary: 'Stabilitas +6, Public Trust +6, Pemasukan APBN naik +15%.',
    riskSummary: 'Jika gagal: Acceptance -5, Stres +6.',
  },
  {
    id: 'const_term_extension',
    title: 'Amandemen Perpanjangan Masa Jabatan Presiden',
    difficulty: 2,
    difficultyLabel: 'Tingkat 2 · Struktur Kekuasaan (Tinggi)',
    description: 'Menghapus batas periode jabatan dan memperpanjang masa bakti Anda +4 tahun.',
    minCoalitionApproval: 65,
    effectSummary: 'Masa jabatan +4 tahun, pengaruh absolut naik, Rule of Law -12.',
    riskSummary: 'Jika gagal: Protes nasional, Acceptance -15, Heat +18!',
  },
  {
    id: 'const_regime_shift',
    title: 'Rombak Dasar Negara & Sistem Pemerintahan',
    difficulty: 3,
    difficultyLabel: 'Tingkat 3 · Dasar Negara (Ekstrem)',
    description: 'Mengubah fondasi konstitusi (Demokrasi ↔ Otoriter Terpusat) dan merombak kewenangan lembaga tinggi.',
    minCoalitionApproval: 76,
    effectSummary: 'Sistem negara berubah permanen, kendali penuh eksekutif, sejarah mencatat nama Anda.',
    riskSummary: 'Jika gagal: Risiko Pemakzulan (Impeachment) & kejatuhan langsung dari kursi Presiden!',
  },
];

export function getConstitutionalOdds(
  char: CharacterState,
  country: Country,
  am: ConstitutionalAmendmentDef
): number {
  const approval = char.approvalRating ?? 55;
  const partyBonus = char.flags.includes('strong_party_backing') ? 10 : 0;
  const regimeMod =
    country.governmentType === 'authoritarian_one_party'
      ? am.difficulty >= 2 ? 14 : 4
      : country.politics.ruleOfLaw >= 75
        ? am.difficulty >= 2 ? -18 : 6
        : 0;
  const base =
    am.difficulty === 1
      ? 48 + (approval - 50) * 0.6 + (country.politics.stability - 50) * 0.3 + partyBonus + regimeMod
      : am.difficulty === 2
        ? 26 + (approval - 55) * 0.7 + (char.reputation - 60) * 0.4 + partyBonus + regimeMod
        : 14 + (approval - 60) * 0.65 + (country.politics.stability - 60) * 0.4 + partyBonus + regimeMod;
  return clamp(Math.round(base), 8, 92);
}

// ===== PHASE 3: RIVALS, INTRIGUE, SECURITY & TIERED JUSTICE =====

const RIVAL_FIRST = ['Hendra', 'Surya', 'Bambang', 'Darmawan', 'Wijaya', 'Rizal', 'Kartika', 'Meutia', 'Viktor', 'Marcus'];
const RIVAL_LAST = ['Pratama', 'Kusuma', 'Santoso', 'Nugraha', 'Wibowo', 'Siregar', 'Mahendra', 'Hidayat'];

export function generateActiveRival(char: CharacterState): ActiveRival {
  const roleByCareer: Partial<Record<string, string[]>> = {
    politician: ['Ketua Fraksi Oposisi', 'Gubernur Rival', 'Tokoh Senior Partai', 'Pengusaha Sponsor Oposisi'],
    military: ['Jenderal Faksi Rival', 'Komandan Operasi Senior'],
    police: ['Perwira Tinggi Rival', 'Bekingan Sindikat'],
    prosecutor: ['Jaksa Senior Konservatif', 'Pengacara Konglomerat'],
    judge: ['Hakim Agung Rival', 'Makelar Kasus Elit'],
    entrepreneur: ['Konglomerat Kompetitor', 'Taipan Properti'],
  };
  const roles = roleByCareer[char.careerId] ?? ['Rival Senior'];
  return {
    id: `riv_${pid()}`,
    name: `${pick(RIVAL_FIRST)} ${pick(RIVAL_LAST)}`,
    role: pick(roles),
    influence: rr(48, 82),
    hostility: rr(45, 72),
    ambition: rr(55, 90),
    isAlive: true,
  };
}

export function getJusticeTier(char: CharacterState): 'citizen' | 'wealthy' | 'high_official' {
  if (char.careerId === 'politician' && char.careerTier >= 4) return 'high_official';
  if (['judge', 'prosecutor', 'police', 'military'].includes(char.careerId) && char.careerTier >= 4) return 'high_official';
  if (char.money >= 150000 || (char.prestige ?? 0) >= 65) return 'wealthy';
  return 'citizen';
}

export function tickPowerSystemsYearly(
  char: CharacterState,
  country: Country,
  currentYear: number
): { notes: string[]; moneyDelta: number; assassinatedByRival: boolean; rivalAttackSurvived: boolean; attackerName?: string } {
  const notes: string[] = [];
  let moneyDelta = 0;
  let assassinatedByRival = false;
  let rivalAttackSurvived = false;
  let attackerName: string | undefined;

  // 1. Lifestyle asset appreciation/depreciation & annual maintenance
  const assets = (char.ownedLifestyleAssets ?? []).map((a) => {
    const def = LIFESTYLE_ASSETS.find((d) => d.id === a.assetId);
    const rate = def?.annualValueChange ?? 0;
    return {
      ...a,
      currentValue: Math.max(500, Math.round(a.currentValue * (1 + rate))),
    };
  });
  char.ownedLifestyleAssets = assets;
  const prof = getPrestigeProfile(char);
  char.prestige = prof.prestige;

  if (prof.annualMaintenance > 0) {
    moneyDelta -= prof.annualMaintenance;
    notes.push(`Biaya perawatan aset gaya hidup: -$${prof.annualMaintenance.toLocaleString()}.`);
  }

  // Security upkeep
  const secLvl = char.securityLevel ?? 0;
  const isPres = char.careerId === 'politician' && char.careerTier >= 8;
  const secCost = isPres ? 0 : secLvl === 1 ? 3500 : secLvl === 2 ? 12000 : secLvl === 3 ? 32000 : 0;
  if (secCost > 0) {
    moneyDelta -= secCost;
  }

  // LHKPN / Flexing scrutiny for public officials
  if (prof.lhkpnRisk && Math.random() < 0.45) {
    char.heat = clamp(char.heat + 6, 0, 100);
    if (char.approvalRating !== undefined) char.approvalRating = clamp(char.approvalRating - 6, 0, 100);
    notes.push(`Sorotan LHKPN! Gaya hidup mewah Anda (${prof.lifestyleLabel}) memicu kecurigaan publik (Heat +6, Acceptance -6).`);
  }

  // 2. State Budget annual tick & Audit / OTT check
  if (char.careerId === 'politician' && char.careerTier >= 3) {
    if (!char.stateBudget) {
      char.stateBudget = initStateBudgetForOffice(char, country);
    }
    if (char.stateBudget) {
      const rev = Math.round(char.stateBudget.annualRevenue * (0.9 + Math.random() * 0.2));
      char.stateBudget = {
        ...char.stateBudget,
        treasury: char.stateBudget.treasury + rev,
      };
      // Audit BPK / OTT risk if auditRisk is high
      const ottChance = char.stateBudget.auditRisk >= 45 ? (char.stateBudget.auditRisk - 30) / 140 : 0;
      if (ottChance > 0 && Math.random() < ottChance) {
        char.heat = clamp(char.heat + 18, 0, 100);
        char.publicEthics = clamp((char.publicEthics ?? 75) - 18, 0, 100);
        if (char.approvalRating !== undefined) char.approvalRating = clamp(char.approvalRating - 14, 0, 100);
        char.stateBudget.auditRisk = clamp(char.stateBudget.auditRisk - 20, 10, 100);
        notes.push(`AUDIT BPK / KPK! Ditemukan selisih mencurigakan di ${char.stateBudget.scopeLabel} Anda (Heat +18, Acceptance -14)!`);
      }
    }
  } else {
    char.stateBudget = null;
  }

  // 3. Policy Ledger annual tick
  if ((char.enactedPolicies ?? []).length > 0) {
    const nextPols: EnactedPolicy[] = [];
    for (const p of char.enactedPolicies ?? []) {
      if (p.yearsRemaining === -1) {
        nextPols.push(p);
      } else if (p.yearsRemaining > 1) {
        nextPols.push({ ...p, yearsRemaining: p.yearsRemaining - 1 });
      }
    }
    char.enactedPolicies = nextPols;
  }

  // 4. Active Rivals tick (spawn for Tier 2+ politicians & Tier 4+ power careers)
  const canHaveRivals =
    (char.careerId === 'politician' && char.careerTier >= 2) ||
    (['military', 'police', 'prosecutor', 'judge', 'entrepreneur'].includes(char.careerId) && char.careerTier >= 4);
  const rivals = (char.activeRivals ?? []).map((r) => ({ ...r }));
  if (canHaveRivals && rivals.filter((r) => r.isAlive).length < 2 && Math.random() < 0.35) {
    const newR = generateActiveRival(char);
    rivals.push(newR);
    notes.push(`Rival baru muncul di jalur karier Anda: ${newR.name} (${newR.role}).`);
  }

  // Fixer blackmail check on dead rivals eliminated via fixer
  for (const deadR of rivals.filter((r) => !r.isAlive && r.fixerUsed)) {
    if (Math.random() < 0.14) {
      const extort = rr(15000, 45000);
      moneyDelta -= extort;
      char.stress = clamp(char.stress + 12, 0, 100);
      char.heat = clamp(char.heat + 8, 0, 100);
      notes.push(`PEMERASAN PERANTARA! Eksekutor kasus ${deadR.name} mengancam membocorkan rahasia dan memeras Anda -$${extort.toLocaleString()} (Heat +8).`);
    }
  }

  // Living rivals act: sabotage or assassination attempt if hostility >= 80
  for (const r of rivals.filter((x) => x.isAlive)) {
    r.hostility = clamp(r.hostility + rr(1, 5), 0, 100);
    if (r.hostility >= 82 && Math.random() < 0.16) {
      attackerName = r.name;
      const effectiveSec = isPres ? 3 : secLvl;
      const hasArmored = (char.ownedLifestyleAssets ?? []).some((a) => a.assetId === 'luxury_suv');
      const surviveChance = clamp(0.45 + effectiveSec * 0.16 + (hasArmored ? 0.1 : 0) + char.health * 0.001, 0.35, 0.95);
      if (Math.random() < surviveChance) {
        rivalAttackSurvived = true;
        char.health = clamp(char.health - rr(8, 22), 10, 100);
        char.stress = clamp(char.stress + 18, 0, 100);
        char.reputation = clamp(char.reputation + 6, 0, 100);
        r.hostility = clamp(r.hostility - 20, 30, 100);
        notes.push(`PERCOBAAN PEMBUNUHAN DIGAGALKAN! Orang suruhan rival Anda (${r.name}) gagal menembus pengamanan Anda. Anda terluka ringan tapi mendapat simpati publik!`);
      } else {
        assassinatedByRival = true;
      }
      break;
    } else if (r.hostility >= 65 && Math.random() < 0.22) {
      if (char.approvalRating !== undefined) char.approvalRating = clamp(char.approvalRating - 4, 0, 100);
      char.stress = clamp(char.stress + 5, 0, 100);
      notes.push(`Intrik Rival: ${r.name} (${r.role}) menyebar isu negatif untuk menjatuhkan citra Anda (Acceptance -4, Stres +5).`);
    }
  }
  char.activeRivals = rivals;

  // 5. Prison sentence tick (with VIP cell & Fallen Elite transition)
  if ((char.prisonYearsLeft ?? 0) > 0) {
    let served = 1;
    if ((char.prisonGoodBehavior ?? 0) >= 70 && Math.random() < 0.4) {
      served = 2;
      char.prisonGoodBehavior = clamp((char.prisonGoodBehavior ?? 70) - 35, 0, 100);
      notes.push('REMISI KELAKUAN BAIK! Masa tahanan Anda dipotong tambahan 1 tahun.');
    }
    char.prisonYearsLeft = Math.max(0, (char.prisonYearsLeft ?? 0) - served);

    if (char.prisonVipCell) {
      const vipFee = 18000;
      if (char.money >= vipFee) {
        moneyDelta -= vipFee;
        char.happiness = clamp(char.happiness - 2, 0, 100);
        if (Math.random() < 0.22) {
          char.prisonVipCell = false;
          char.prisonYearsLeft += 1;
          char.heat = clamp(char.heat + 14, 0, 100);
          notes.push('SIDAK LAPAS! Fasilitas Sel VIP & ponsel selundupan Anda terbongkar media (Hukuman +1 thn, Heat +14)!');
        } else {
          notes.push(`Sel VIP Lapas (-$${vipFee.toLocaleString()}/thn) menjaga kenyamanan & akses komunikasi Anda.`);
        }
      } else {
        char.prisonVipCell = false;
        notes.push('Dana habis untuk menyuap sipir — Anda dipindahkan ke sel biasa.');
      }
    } else {
      char.happiness = clamp(char.happiness - 10, 0, 100);
      char.health = clamp(char.health - 4, 10, 100);
      char.stress = clamp(char.stress + 6, 0, 100);
    }

    if (char.prisonYearsLeft === 0) {
      char.prisonVipCell = false;
      if (char.money >= 80000 || (char.peakPoliticalTier ?? 0) >= 3 || char.reputation >= 60) {
        char.isFallenElite = true;
      }
      notes.push(`BEBAS! Anda resmi keluar dari penjara pada tahun ${currentYear}. Babak baru dimulai — pilih jalur pemulihan nama baik atau jaringan bayangan.`);
    } else {
      notes.push(`Menjalani masa tahanan di Lapas (sisa ${char.prisonYearsLeft} tahun).`);
    }
  }

  // 6. Active Collaborations dynamic yearly payouts
  if ((char.activeCollaborations ?? []).length > 0) {
    const nextCollabs = [];
    for (const c of char.activeCollaborations ?? []) {
      const roll = Math.random();
      if (roll < 0.14) {
        const loss = Math.round(c.annualReturn * 0.35);
        moneyDelta -= loss;
        char.stress = clamp(char.stress + 5, 0, 100);
        notes.push(`Kolaborasi "${c.title}" (${c.partnerName}) mengalami sengketa bagi hasil (-$${loss.toLocaleString()}, Stres +5).`);
      } else {
        const mult = roll > 0.78 ? 1.4 : 1.0;
        const payout = Math.round(c.annualReturn * mult);
        moneyDelta += payout;
        notes.push(
          `Kolaborasi "${c.title}" bersama ${c.partnerName} ${mult > 1 ? 'booming' : 'berjalan lancar'}: +$${payout.toLocaleString()}${
            c.yearsLeft <= 1 ? ' (Proyek tuntas!).' : ` (sisa ${c.yearsLeft - 1} thn).`
          }`
        );
      }
      if (c.yearsLeft > 1) {
        nextCollabs.push({ ...c, yearsLeft: c.yearsLeft - 1 });
      }
    }
    char.activeCollaborations = nextCollabs;
  }

  // 7. Periodic Economic Recession Cycle (every 11 years)
  if (currentYear % 11 === 0) {
    country.economy.inflation = clamp(Number((country.economy.inflation + 1.6).toFixed(1)), 1, 22);
    country.economy.businessClimate = clamp(country.economy.businessClimate - 10, 15, 100);
    notes.push(`SIKLUS RESESI EKONOMI (${currentYear})! Inflasi naik ke ${country.economy.inflation}% & iklim bisnis melemah — kelola likuiditas dengan cermat.`);
  }

  return { notes, moneyDelta, assassinatedByRival, rivalAttackSurvived, attackerName };
}
