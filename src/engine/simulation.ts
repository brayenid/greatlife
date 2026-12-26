import countriesRaw from '@/data/countries.json';
import careersRaw from '@/data/careers.json';
import marketsRaw from '@/data/markets.json';
import eventsRaw from '@/data/events.json';
import { applyHealthTick, ensureHealthDefaults, lifestyleScore } from '@/engine/health';
import { getCountryFlavor, getPoliticalTierTitle } from '@/engine/countryFlavor';
import { getCampaignLogisticsCost, getPartiesForCountry, getPartyById, getPresidentPartyId } from '@/engine/parties';
import { randomFullName, randomEthnicKey, randomChildFirstName } from './names';
import {
  EducationActionId,
  EducatorActionId,
  formatNameWithDegrees,
  generateEducatorForStage,
  getDegreeTitle,
  getEducationActionsForStage,
  getEducatorActionsForStage,
  luckShift,
  meetsCareerDegreeRequirement,
} from '@/engine/education';
import {
  CASE_LABELS,
  createTriggeredCase,
  isCaseCareer,
} from '@/engine/cases';
import {
  ensureCountryPresident,
  generatePresidentProfile,
  isElectionWindow,
  getCabinetFitScore,
  getMinisterEligibility,
  getElderStatus,
  getPortfolioTitleForCountry,
  PORTFOLIO_LABELS,
  rollOrganicPoliticalOffer,
  tickCountryPresident,
} from '@/engine/politics';
import {
  applyScheduledWorldEvents,
  canSeeNewsAccuracy,
  generateAnnualNews,
  getNewsDecisionOptions,
  NEWS_CATEGORY_LABELS,
  NEWSROOM_TOPICS,
} from '@/engine/news';
import {
  applyNpcMortalityTick,
  childStageLabel,
  createChildForCharacter,
  ensureFamilyDefaults,
  syncHeirFromChildren,
} from '@/engine/relationships';
import {
  applySocialMediaTick,
  buildDefaultHandle,
  formatFollowers,
  generateAnnualSocialFeed,
  generateFollowerInteraction,
  getRecommendedNiche,
  getSocialContext,
  SOCIAL_NICHES,
  buildSocialPostRecord,
} from '@/engine/social';
import {
  LIFESTYLE_ASSETS,
  CONSTITUTIONAL_AMENDMENTS,
  getPrestigeProfile,
  getPolicyProposalsForOffice,
  getConstitutionalOdds,
  getJusticeTier,
  initStateBudgetForOffice,
  tickPowerSystemsYearly,
} from '@/engine/powerSystems';
import {
  buildEntertainmentSession,
  buildMediaInvite,
  EntertainmentAnswerStyle,
  evaluateEntertainmentShow,
  isEligibleForMediaShow,
  rollAnnualMediaInvite,
  SHOW_META,
} from '@/engine/entertainment';
import {
  applyPoliticalActionSynergy,
  createCampaignPromises,
  getEffectivePartyRank,
  getParliamentVoteOdds,
  getPromiseElectionBonus,
  initActiveCoalitionForOffice,
  initPoliticalPartnerForOffice,
  isCareerActionAllowedForTier,
  isDeputyPoliticalTier,
  PARTY_RANK_META,
  tickPoliticalDynamicsYearly,
} from '@/engine/politicalMechanics';
import {
  canNetworkVipColleague,
  generateVipColleague,
  PERSONAL_BUSINESS_CATALOG,
  BUSINESS_LEVEL_LABELS,
  getBusinessExpandCost,
  getBusinessBranchCost,
  getBusinessUpgradeCost,
  tickPersonalBusinessesYearly,
  tickScandalsYearly,
} from '@/engine/businessAndScandal';
import {
  calculatePlayerNetWorth,
  initForbesDynasties,
  tickForbesDynastiesYearly,
} from '@/engine/forbes';
import {
  ADVISOR_CATALOG,
  createAngelInvestment,
  DEFAULT_AUTOPILOT,
  tickWealthManagementYearly,
} from '@/engine/wealthManagement';
import {
  MEGAPROJECT_CATALOG,
  MEDIA_EMPIRE_COST,
  KINGMAKER_COST,
  acquireMediaEmpire,
  mediaEmpireAction,
  sponsorKingmakerCandidate,
  startMegaproject,
  hostileTakeoverDynasty,
  tickEndgameEmpireYearly,
  PPP_INFRA_CATALOG,
  bailoutCountry,
  investPPPInfrastructure,
  lendToForeignCountry,
  hasPhilanthropyTaxExemption,
  lobbyWealthTaxHoliday,
  toggleOffshoreTaxHaven,
} from '@/engine/endgameEmpire';
export {
  MEGAPROJECT_CATALOG,
  MEDIA_EMPIRE_COST,
  KINGMAKER_COST,
  acquireMediaEmpire,
  mediaEmpireAction,
  sponsorKingmakerCandidate,
  startMegaproject,
  hostileTakeoverDynasty,
  PPP_INFRA_CATALOG,
  bailoutCountry,
  investPPPInfrastructure,
  lendToForeignCountry,
  hasPhilanthropyTaxExemption,
  lobbyWealthTaxHoliday,
  toggleOffshoreTaxHaven,
};
import {
  ActiveCrisis,
  ActiveResearchGrant,
  BookGenre,
  BookPublisher,
  CampaignPromiseKey,
  CareerAction,
  CareerDefinition,
  PersonalAdvisorId,
  PersonalBusiness,
  StateBudget,
  TycoonDynasty,
  WealthAutopilotConfig,
  CareerId,
  CareerTransitionRule,
  CoalitionDraft,
  Country,
  DegreeLevel,
  DegreeRecord,
  EducationStage,
  EventChoice,
  EventOutcome,
  ExpertInvite,
  FriendState,
  GameEvent,
  GameState,
  GenerationHistoryEntry,
  MediaShowInvite,
  MediaShowKind,
  MilestoneInfo,
  NewsArticle,
  LawKey,
  MarketAsset,
  ObituarySummary,
  ParentsState,
  PortfolioHolding,
  PartnerState,
  PublishedBookRecord,
  RunningMateCandidate,
  SideHustle,
  SocialClass,
  SocialNiche,
  TimelineEntry,
  UniversityMajor,
} from '@/types/game';

export const COUNTRIES_DATA = countriesRaw as Country[];
export const CAREERS_DATA = careersRaw as CareerDefinition[];
export const MARKETS_DATA = marketsRaw as MarketAsset[];
export const EVENTS_DATA = eventsRaw as GameEvent[];

export const SIDE_HUSTLES: SideHustle[] = [
  {
    id: 'reseller',
    name: 'Jualan Online & Reseller',
    description: 'Menjual barang tren di marketplace tanpa modal besar.',
    minAge: 14,
    payRange: [250, 750],
    stressRange: [2, 5],
    smartsGain: [1, 2],
  },
  {
    id: 'content_creator',
    name: 'Konten Kreator / Streamer',
    description: 'Membuat video pendek atau live streaming. Peluang viral!',
    minAge: 14,
    payRange: [180, 1100],
    stressRange: [3, 6],
    reputationGain: [2, 6],
  },
  {
    id: 'private_tutor',
    name: 'Guru Les Privat',
    description: 'Mengajar siswa sekolah di waktu luang.',
    minAge: 16,
    minSmarts: 50,
    payRange: [450, 1100],
    stressRange: [2, 5],
    smartsGain: [1, 3],
    reputationGain: [1, 3],
  },
  {
    id: 'freelance_tech',
    name: 'Freelance Desain & Coding',
    description: 'Mengerjakan proyek web/desain untuk klien luar negeri.',
    minAge: 16,
    minSmarts: 60,
    payRange: [800, 2100],
    stressRange: [4, 8],
    smartsGain: [2, 4],
  },
  {
    id: 'courier',
    name: 'Ojek Online / Kurir Paket',
    description: 'Kerja fleksibel di jalanan dengan penghasilan harian.',
    minAge: 17,
    payRange: [550, 1200],
    stressRange: [4, 7],
  },
  {
    id: 'street_broker',
    name: 'Calo & Pasar Gelap Kecil',
    description: 'Menjual tiket/dokumen jalur belakang. Cepat cair, tapi ilegal.',
    minAge: 16,
    isIllegal: true,
    payRange: [1100, 2800],
    stressRange: [5, 9],
    heatGain: [6, 14],
  },
];

export const UNIVERSITY_MAJORS: {
  id: UniversityMajor;
  name: string;
  tuition: number;
  description: string;
}[] = [
  { id: 'law_politics', name: 'Hukum & Ilmu Politik', tuition: 4500, description: 'Ideal untuk Politisi, Jaksa, Hakim, dan Diplomat.' },
  { id: 'medicine', name: 'Kedokteran', tuition: 9500, description: 'Syarat utama menjadi Dokter dengan gaji & prestise tinggi.' },
  { id: 'economics', name: 'Ekonomi & Bisnis', tuition: 4500, description: 'Memperkuat modal analisis untuk Pengusaha & Trader.' },
  { id: 'media_arts', name: 'Jurnalistik & Seni', tuition: 3500, description: 'Cocok untuk Jurnalis Investigasi dan Figur Publik.' },
  { id: 'education', name: 'Pendidikan & Sains', tuition: 3000, description: 'Biaya terjangkau, jalur cepat menjadi Guru & Akademisi.' },
];

const SAVE_KEY = 'grand_life_sim_save_v2';

export function getEffectiveFertility(age: number, baseFertility = 78): number {
  if (age < 18) return 0;
  if (age <= 32) return clamp(baseFertility, 25, 98);
  if (age <= 39) return clamp(Math.round(baseFertility * (1 - (age - 32) * 0.035)), 18, 92);
  if (age <= 46) return clamp(Math.round(baseFertility * (0.755 - (age - 39) * 0.06)), 8, 65);
  return clamp(Math.round(baseFertility * 0.1), 2, 12);
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function applyApprovalDelta(current: number, rawDelta: number, isMajorPolicy = false): number {
  if (rawDelta <= 0) return clamp(Math.round(current + rawDelta), 0, 100);
  let eff = rawDelta;
  if (current >= 85) {
    eff = isMajorPolicy ? 1 : 0;
  } else if (current >= 70) {
    eff = isMajorPolicy ? Math.max(1, Math.round(rawDelta * 0.45)) : Math.round(rawDelta * 0.3);
  } else if (current >= 50) {
    eff = Math.max(1, Math.round(rawDelta * 0.6));
  }
  return clamp(Math.round(current + eff), 0, 100);
}

export function randRange(min: number, max: number): number {
  return Math.round(min + Math.random() * (max - min));
}

export function uid(): string {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function getCareerDef(careerId: CareerId): CareerDefinition | undefined {
  return CAREERS_DATA.find((c) => c.id === careerId);
}

export function getCurrentTier(state: GameState) {
  const def = getCareerDef(state.character.careerId);
  if (!def || state.character.careerTier === 0) return null;
  return def.tiers.find((t) => t.tier === state.character.careerTier) ?? null;
}

export function getNetWorth(state: GameState): number {
  const portfolioVal = state.portfolio.reduce((sum, h) => {
    const price = state.marketPrices[h.assetId] ?? h.avgBuyPrice;
    return sum + h.units * price;
  }, 0);
  const lifestyleVal = (state.character.ownedLifestyleAssets ?? []).reduce((sum, a) => sum + a.currentValue, 0);
  return Math.round(state.character.money + portfolioVal + lifestyleVal);
}

function generateParents(socialClass: SocialClass): ParentsState {
  const eth = randomEthnicKey();
  const fatherNames = [randomFullName('male', 'nusantara', eth)];
  const motherNames = [randomFullName('female', 'nusantara', Math.random() < 0.8 ? eth : undefined)];
  const fatherJobsByClass: Record<SocialClass, string[]> = {
    lower: ['Buruh Pabrik', 'Sopir Angkutan', 'Tukang Bangunan', 'Pedagang Kaki Lima', 'Petani'],
    middle: ['Pegawai Negeri', 'Teknisi Senior', 'Akuntan Swasta', 'Guru Sekolah', 'Manajer Toko'],
    upper: ['Pengusaha Properti', 'Dokter Spesialis', 'Politisi Senior', 'Direktur Bank', 'Pengacara Korporat'],
  };
  const motherJobsByClass: Record<SocialClass, string[]> = {
    lower: ['Ibu Rumah Tangga', 'Penjahit Rumahan', 'Pedagang Warung', 'Buruh Garmen', 'Karyawan Laundry'],
    middle: ['Guru Sekolah', 'Perawat Klinik', 'Staf Administrasi', 'Akuntan', 'Pemilik Katering'],
    upper: ['Dokter Spesialis', 'Direktur Keuangan', 'Pengusaha Butik', 'Notaris Senior', 'Dosen Universitas'],
  };
  const majors: UniversityMajor[] = ['law_politics', 'medicine', 'economics', 'media_arts', 'education'];
  const fJobs = fatherJobsByClass[socialClass];
  const mJobs = motherJobsByClass[socialClass];
  return {
    fatherName: fatherNames[Math.floor(Math.random() * fatherNames.length)],
    motherName: motherNames[Math.floor(Math.random() * motherNames.length)],
    fatherJob: fJobs[Math.floor(Math.random() * fJobs.length)],
    motherJob: mJobs[Math.floor(Math.random() * mJobs.length)],
    fatherAge: randRange(25, 34),
    motherAge: randRange(23, 31),
    fatherAlive: true,
    motherAlive: true,
    relationship: randRange(65, 92),
    obedience: randRange(60, 88),
    allowanceCutOff: false,
    annualAllowance: socialClass === 'upper' ? 600 : socialClass === 'middle' ? 180 : 40,
    suggestedMajor: majors[Math.floor(Math.random() * majors.length)],
  };
}

function getEducationStageForAge(age: number, current: EducationStage): EducationStage {
  if (current === 'university') return 'university';
  if (age < 6) return 'baby';
  if (age < 12) return 'sd';
  if (age < 15) return 'smp';
  if (age < 18) return 'sma';
  return 'adult';
}

export function createInitialGameState(
  name: string,
  countryId: string,
  gender: 'male' | 'female' = 'male',
  existingCountries?: Record<string, Country>,
  legacy?: {
    generation: number;
    startYear: number;
    inheritedMoney: number;
    inheritedPortfolio?: PortfolioHolding[];
    inheritedMarketPrices?: Record<string, number>;
    legacyFlags: string[];
    socialClass: SocialClass;
    initialAge?: number;
    dynastyHistory?: GenerationHistoryEntry[];
    forbesDynasties?: TycoonDynasty[];
  },
  avatarSeed?: string
): GameState {
  const countriesMap: Record<string, Country> = existingCountries
    ? JSON.parse(JSON.stringify(existingCountries))
    : Object.fromEntries(COUNTRIES_DATA.map((c) => [c.id, JSON.parse(JSON.stringify(c))]));
  Object.values(countriesMap).forEach((c) => ensureCountryPresident(c));

  const country = countriesMap[countryId] ?? countriesMap['nusantara'];
  const socialRoll = Math.random();
  const socialClass: SocialClass =
    legacy?.socialClass ?? (socialRoll < 0.35 ? 'lower' : socialRoll < 0.8 ? 'middle' : 'upper');

  const startAge = legacy?.initialAge ?? 0;
  const startYear = legacy?.startYear ?? 2026;
  const parents = generateParents(socialClass);

  // Babies start with $0; legacy heirs start with net inheritance
  const startingMoney = legacy?.inheritedMoney ?? 0;

  const marketPrices: Record<string, number> = {};
  const marketHistory: Record<string, number[]> = {};
  for (const asset of MARKETS_DATA) {
    const p0 = legacy?.inheritedMarketPrices?.[asset.id] ?? asset.basePrice;
    marketPrices[asset.id] = p0;
    marketHistory[asset.id] = [p0];
  }

  const initialEntry: TimelineEntry = {
    id: uid(),
    year: startYear,
    age: startAge,
    type: 'year_anchor',
    title: legacy
      ? `Generasi ke-${legacy.generation}: ${name} melanjutkan dinasti`
      : `Kelahiran di ${country.name}`,
    detail: legacy
      ? `Anda melanjutkan dinasti dengan warisan kas $${startingMoney.toLocaleString()}${
          (legacy.inheritedPortfolio?.length ?? 0) > 0
            ? ` serta ${legacy.inheritedPortfolio!.length} aset portofolio investasi`
            : ''
        } di dunia yang telah dibentuk generasi sebelumnya.`
      : `Lahir sebagai bayi ${gender === 'male' ? 'laki-laki' : 'perempuan'} di keluarga kelas ${
          socialClass === 'upper' ? 'atas' : socialClass === 'middle' ? 'menengah' : 'pekerja'
        }. Ayah (${parents.fatherName}, ${parents.fatherJob}) & Ibu (${parents.motherName}, ${parents.motherJob}) menyambut Anda.`,
    mood: 'good',
  };

  return {
    version: 3,
    started: true,
    generation: legacy?.generation ?? 1,
    currentYear: startYear,
    timeScale: 'YEAR',
    currentQuarter: 1,
    character: {
      name: name.trim() || 'Arya Pratama',
      avatarSeed: avatarSeed || name.trim() || 'Arya Pratama',
      gender,
      age: startAge,
      birthYear: startYear - startAge,
      socialClass,
      countryId: country.id,
      educationStage: getEducationStageForAge(startAge, 'baby'),
      universityMajor: 'none',
      universityYearsLeft: 0,
      hasDegree: false,
      parents,
      partner: null,
      friends: [],
      activeSideHustleIds: [],
      careerId: 'unemployed',
      careerTier: 0,
      yearsInCareer: 0,
      previousCareers: [],
      money: startingMoney,
      health: randRange(82, 98),
      happiness: randRange(72, 92),
      smarts: clamp(
        randRange(42, 68) + (socialClass === 'upper' ? 8 : 0) + (country.economy.educationSubsidy > 80 ? 6 : 0),
        30,
        92
      ),
      looks: randRange(45, 88),
      luck: randRange(25, 85),
      fertility: randRange(55, 95),
      educator: generateEducatorForStage(getEducationStageForAge(startAge, 'baby'), country.id, gender),
      stress: randRange(4, 14),
      reputation: socialClass === 'upper' ? 40 : 25,
      publicEthics: 85,
      heat: 0,
      lifestyle: 'balanced',
      hasScar: false,
      criminalRecord: false,
      flags: legacy?.legacyFlags ?? [],
      heir: null,
      children: [],
      deceasedNpcs: [],
      peakCareerTitle: 'Belum Berkarier',
      lawsChangedCount: 0,
    },
    countries: countriesMap,
    marketPrices,
    marketHistory,
    portfolio: legacy?.inheritedPortfolio ? JSON.parse(JSON.stringify(legacy.inheritedPortfolio)) : [],
    activeEvent: null,
    activeCrisis: null,
    news: [],
    scheduledEvents: [],
    activeCase: null,
    pendingPoliticalOffer: null,
    pendingMediaInvite: null,
    dynastyHistory: legacy?.dynastyHistory ?? [],
    forbesDynasties: legacy?.forbesDynasties ?? initForbesDynasties(startYear),
    timeline: [initialEntry],
    eventCooldowns: {},
    isAlive: true,
    obituary: null,
    lastActionFeedback: null,
    currentMood: 'neutral',
  };
}

function updateMarkets(state: GameState, fraction: number): {
  marketPrices: Record<string, number>;
  marketHistory: Record<string, number[]>;
  portfolio: GameState['portfolio'];
  yieldIncome: number;
  splitNotes: string[];
} {
  const country = state.countries[state.character.countryId];
  const marketPrices = { ...state.marketPrices };
  const marketHistory = { ...state.marketHistory };
  const portfolio = state.portfolio.map((p) => ({ ...p }));
  const splitNotes: string[] = [];
  let yieldIncome = 0;

  for (const asset of MARKETS_DATA) {
    const prev = marketPrices[asset.id] ?? asset.basePrice;
    const inflRate = (country.economy.inflation ?? 3) / 100;
    const gdpRate = (country.economy.gdpGrowth ?? 2.5) / 100;
    const macroDrift =
      asset.category === 'commodity'
        ? inflRate * 0.85 + (100 - country.politics.stability) * 0.0008
        : asset.category === 'bond'
          ? 0.005
          : gdpRate * 1.15 + (country.economy.businessClimate - 55) * 0.0008;

    const randomShock = (Math.random() * 2 - 1) * asset.volatility * Math.sqrt(fraction);
    const pctChange = clamp(macroDrift * fraction + randomShock, -0.38, 0.48);
    let nextPrice = Math.max(10, Math.round(prev * (1 + pctChange)));
    let hist = [...(marketHistory[asset.id] ?? [prev]).slice(-11), nextPrice];

    // Automatic Stock Split when price exceeds 15x basePrice (also heals existing hyper-inflated saves!)
    if (nextPrice > asset.basePrice * 15) {
      let ratio = 10;
      while (nextPrice / ratio > asset.basePrice * 5 && ratio < 1e24) {
        ratio *= 10;
      }
      nextPrice = Math.max(10, Math.round(nextPrice / ratio));
      hist = hist.map((p) => Math.max(10, Math.round(p / ratio)));
      const holding = portfolio.find((p) => p.assetId === asset.id);
      if (holding && holding.units > 0) {
        holding.units = Number((holding.units * ratio).toFixed(4));
        holding.avgBuyPrice = Math.max(1, Number((holding.avgBuyPrice / ratio).toFixed(2)));
      }
      const ratioLabel = ratio >= 1000 ? `1:${ratio.toExponential(0)}` : `1:${ratio}`;
      splitNotes.push(`Stock Split ${asset.symbol} (${ratioLabel}): harga disesuaikan ke $${nextPrice.toLocaleString()} (nilai portofolio tetap utuh).`);
    }

    marketPrices[asset.id] = nextPrice;
    marketHistory[asset.id] = hist;

    const holding = portfolio.find((p) => p.assetId === asset.id);
    if (holding && holding.units > 0 && asset.annualYield > 0) {
      yieldIncome += Math.round(holding.units * nextPrice * asset.annualYield * fraction);
    }
  }

  return { marketPrices, marketHistory, portfolio, yieldIncome, splitNotes };
}

function pickWeightedEvent(state: GameState): GameEvent | null {
  const { character, countries, currentYear, eventCooldowns } = state;
  const country = countries[character.countryId];

  const isHighOffice =
    (character.careerId === 'politician' && character.careerTier >= 2) ||
    (['judge', 'prosecutor', 'police', 'military'].includes(character.careerId) && character.careerTier >= 1);

  const eligible = EVENTS_DATA.filter((ev) => {
    if (ev.minAge !== undefined && character.age < ev.minAge) return false;
    if (ev.maxAge !== undefined && character.age > ev.maxAge) return false;
    if (ev.careers && !ev.careers.includes(character.careerId)) return false;
    if (ev.excludeCareers && ev.excludeCareers.includes(character.careerId)) return false;
    if (ev.minCareerTier !== undefined && character.careerTier < ev.minCareerTier) return false;
    if (ev.maxCareerTier !== undefined && character.careerTier > ev.maxCareerTier) return false;
    if (ev.excludeHighOffice && isHighOffice) return false;
    if (ev.requiredFlags && !ev.requiredFlags.every((f) => character.flags.includes(f))) return false;
    if (ev.excludeFlags && ev.excludeFlags.some((f) => character.flags.includes(f))) return false;
    if (ev.excludedFlags && ev.excludedFlags.some((f) => character.flags.includes(f))) return false;
    if (ev.requiresLaw && country.laws[ev.requiresLaw.key] !== ev.requiresLaw.value) return false;
    const lastYear = eventCooldowns[ev.id];
    if (lastYear !== undefined && currentYear - lastYear < (ev.cooldownYears ?? 4)) return false;
    return true;
  });

  if (eligible.length === 0) return null;
  const totalWeight = eligible.reduce((s, e) => s + e.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const ev of eligible) {
    roll -= ev.weight;
    if (roll <= 0) return ev;
  }
  return eligible[0];
}

function rollMortality(state: GameState, fraction: number): string | null {
  const { character, countries } = state;
  const country = countries[character.countryId];
  if (character.health <= 0) return 'Kegagalan organ akibat kondisi kesehatan yang memburuk drastis.';

  // Karakter muda & tidak dalam kondisi parah tidak meninggal mendadak
  let annualRisk = 0;
  if (character.age >= 68) annualRisk += (character.age - 67) * 0.004;
  if (character.age >= 78) annualRisk += (character.age - 77) * 0.014;
  if (character.age >= 88) annualRisk += (character.age - 87) * 0.035;

  // Hanya berisiko jika kondisi benar-benar parah (Health < 25 atau Stress >= 92)
  if (character.health < 25) annualRisk += (25 - character.health) * 0.006;
  if (character.stress >= 92) annualRisk += (character.stress - 90) * 0.004;
  if (character.lifestyle === 'luxury') annualRisk *= 0.85;
  if (country.economy.healthcareSubsidy > 75) annualRisk *= 0.8;

  // Risiko baku tembak hanya jika Heat ekstrem (>= 90)
  if (character.heat >= 90 && Math.random() < 0.03 * fraction) {
    return 'Tewas dalam penyergapan akibat tingkat buronan ekstrem.';
  }

  const effectiveRisk = clamp(annualRisk * fraction, 0, 0.85);
  if (effectiveRisk > 0 && Math.random() < effectiveRisk) {
    if (character.age >= 68) return 'Meninggal dengan tenang karena usia lanjut.';
    if (character.stress >= 92) return 'Serangan jantung mendadak akibat stres ekstrem.';
    if (character.health < 25) return 'Komplikasi penyakit kritis yang tidak tertangani.';
    return 'Komplikasi medis berat.';
  }
  return null;
}

function buildObituary(state: GameState, causeOfDeath: string): ObituarySummary {
  const country = state.countries[state.character.countryId];
  const finalNetWorth = getNetWorth(state);
  const taxRate = country.economy.inheritanceTax;
  const netInheritance = Math.max(1000, Math.round(finalNetWorth * (1 - taxRate)));

  let legacyTitle = 'Warga Biasa';
  if (state.character.lawsChangedCount >= 2) legacyTitle = 'Arsitek Negara & Reformis';
  else if (state.character.peakCareerTitle.includes('Presiden')) legacyTitle = 'Mantan Kepala Negara';
  else if (state.character.careerId === 'criminal') legacyTitle = 'Legenda Dunia Bawah';
  else if (finalNetWorth >= 1000000) legacyTitle = 'Taipan & Konglomerat';
  else if (state.character.reputation >= 80) legacyTitle = 'Tokoh Panutan Bangsa';

  return {
    causeOfDeath,
    finalAge: state.character.age,
    finalNetWorth,
    peakCareerTitle: state.character.peakCareerTitle,
    lawsChangedCount: state.character.lawsChangedCount,
    legacyTitle,
    inheritanceTaxRate: taxRate,
    netInheritance,
  };
}

function buildMilestone(kind: 'sd' | 'smp' | 'sma' | 'adult' | 'graduated' | 'university' | 'work'): MilestoneInfo {
  switch (kind) {
    case 'sd':
      return { badge: 'Checkpoint', title: 'Masuk Sekolah Dasar', description: 'Dunia sekolah dimulai. Pilihan kecil sekarang membentuk karakter Anda.',
        nextSteps: ['Orang tua memberi uang jajan tiap tahun.', 'Peristiwa sekolah & teman akan muncul — tiap pilihan punya konsekuensi.', 'Belajar menaikkan Smarts; bermain menurunkan waktu belajar.'] };
    case 'smp':
      return { badge: 'Checkpoint', title: 'Naik ke SMP', description: 'Masa remaja awal: pergaulan, tekanan teman, dan rasa ingin tahu.',
        nextSteps: ['Ajakan teman bisa diterima atau ditolak — keduanya berisiko.', 'Mulai usia 14 benih romansa bisa muncul.', 'Jaga nilai (Smarts) dan hubungan dengan orang tua.'] };
    case 'sma':
      return { badge: 'Checkpoint', title: 'Masuk SMA', description: 'Fase penentu: arah kuliah atau karier mulai terbentuk.',
        nextSteps: ['Side Hustle mulai terbuka di menu Hidup.', 'Orang tua akan menyarankan jurusan; mengikutinya bisa membebaskan biaya kuliah.', 'Waspadai pergaulan bebas, rokok, dan bolos.'],
        ctaLabel: 'Buka Menu Hidup', ctaTab: 'career' };
    case 'adult':
      return { badge: 'Checkpoint', title: 'Lulus SMA', description: 'Anda mandiri secara hukum. Saatnya memilih jalan hidup.',
        nextSteps: ['Kuliah: pilih jurusan (saran orang tua = biaya ditanggung).', 'Bekerja: ambil karier di menu Karier tanpa gelar.', 'Side hustle & investasi untuk menambah kas.', 'Uang jajan orang tua berhenti; biaya hidup mulai berlaku.'],
        ctaLabel: 'Pilih Kuliah', ctaTab: 'career', ctaSubPage: 'university' };
    case 'university':
      return { badge: 'Checkpoint', title: 'Resmi Mahasiswa', description: 'Empat tahun ke depan menentukan profesi impian Anda.',
        nextSteps: ['Smarts naik tiap tahun kuliah.', 'Lulus dalam 4 tahun dan Anda mendapat gelar Sarjana.', 'Atur keuangan: side hustle membantu, tapi menguras Health & Stres.'] };
    case 'graduated':
      return { badge: 'Checkpoint', title: 'Lulus Kuliah!', description: 'Gelar Sarjana di tangan. Pintu profesi bergengsi kini terbuka.',
        nextSteps: ['Daftar karier sesuai jurusan (dokter, hakim, dll.).', 'Mulai bekerja untuk gaji tetap dan jenjang karier.', 'Pertimbangkan jalur politik setelah reputasi terbangun.'],
        ctaLabel: 'Cari Pekerjaan', ctaTab: 'career', ctaSubPage: 'careers' };
    case 'work':
      return { badge: 'Checkpoint', title: 'Mulai Bekerja', description: 'Gaji pertama datang, begitu pula pajak dan tanggung jawab.',
        nextSteps: ['Gaji dipotong pajak; biaya hidup berjalan tiap tahun.', 'Kinerja & Stres memengaruhi promosi.', 'Pantau arus kas di tab Keuangan.'],
        ctaLabel: 'Lihat Keuangan', ctaTab: 'finance' };
  }
}

function termLimitFor(tier: number): number {
  return tier === 2 ? 3 : 2;
}

function makeElectionCrisis(char: GameState['character'], tier: number, title: string, isReelection: boolean): ActiveCrisis {
  const maxQuarters = 4 + Math.floor((tier - 1) / 3);
  const winThreshold = Math.round(48 + tier * 2.5);
  return {
    type: 'ELECTION',
    title,
    description: `Kontestasi ${isReelection ? 'periode berikutnya' : 'jabatan baru'} dimulai. Skala waktu beralih ke Kuartalan selama ${maxQuarters} kuartal. Makin tinggi jabatan, makin ketat lawan dan makin tinggi ambang menang (${winThreshold}%).`,
    quarter: 1,
    maxQuarters,
    progress: clamp(Math.round(char.reputation * 0.35 + (char.approvalRating ?? char.reputation) * 0.2 + (char.flags.includes('strong_party_backing') ? 10 : 0) + (isReelection ? 8 : 0)), 15, 68),
    targetTier: tier,
    winThreshold,
    isReelection,
    prep: 0,
    adUses: 0,
    mediaUsed: [],
  };
}

function applyPoliticalTerm(st: GameState, isQuarter: boolean): GameState {
  const ch = st.character;
  const pDef = getCareerDef('politician');
  const curT = pDef?.tiers.find((t) => t.tier === ch.careerTier);
  if (isQuarter || st.activeCrisis || ch.careerId !== 'politician' || !curT?.isPoliticalOffice || curT.isAppointive || ch.officeTermYearsLeft == null) return st;
  const left = ch.officeTermYearsLeft - 1;
  if (left > 0) return { ...st, character: { ...ch, officeTermYearsLeft: left } };

  const served = ch.officeTermsServed ?? 1;
  const limit = termLimitFor(ch.careerTier);
  const def = getCareerDef('politician');
  const tierDef = def?.tiers.find((t) => t.tier === ch.careerTier);
  const entry = (title: string, detail: string, mood: TimelineEntry['mood']): TimelineEntry => ({
    id: uid(), year: st.currentYear, age: ch.age, type: 'politics', title, detail, mood,
  });

  if (served > limit) {
    const character = {
      ...ch,
      previousCareers: Array.from(new Set([...ch.previousCareers, 'politician' as CareerId])),
      careerId: 'unemployed' as CareerId,
      careerTier: 0,
      officeTermYearsLeft: undefined,
      officeTermsServed: undefined,
      isPoliticalElder: true,
      reputation: clamp(ch.reputation + 5, 0, 100),
    };
    return {
      ...st,
      character,
      pendingMilestone: {
        badge: 'Akhir Jabatan',
        title: 'Purna Tugas',
        description: `Masa jabatan ${tierDef?.title ?? 'politik'} berakhir tanpa jabatan lanjutan. Anda kembali menjadi warga biasa.`,
        nextSteps: ['Reputasi Anda tetap berguna: daftar kembali ke jalur Politik atau pilih profesi lain.', 'Gunakan waktu luang untuk kesehatan dan keluarga.'],
        ctaLabel: 'Pilih Karier',
        ctaTab: 'career',
        ctaSubPage: 'careers',
      },
      timeline: [entry('Purna Tugas', `Anda resmi mengakhiri karier sebagai ${tierDef?.title}.`, 'neutral'), ...st.timeline],
    };
  }
  if (served === limit) {
    return {
      ...st,
      character: { ...ch, officeTermYearsLeft: 1, officeTermsServed: limit + 1 },
      pendingMilestone: {
        badge: 'Periodesasi',
        title: 'Batas Periode Tercapai',
        description: `Anda telah menjabat ${limit} periode sebagai ${tierDef?.title}. Tidak bisa mencalonkan ulang di jabatan yang sama.`,
        nextSteps: ['Anda punya 1 tahun terakhir untuk maju ke jabatan yang lebih tinggi (tombol Maju Pemilu).', 'Jika tidak, Anda purna tugas.'],
        ctaLabel: 'Buka Karier',
        ctaTab: 'career',
        ctaSubPage: 'careers',
      },
      timeline: [entry('Batas Periode', `Periode terakhir ${tierDef?.title} segera berakhir. Satu tahun tersisa untuk naik jabatan.`, 'neutral'), ...st.timeline],
    };
  }
  const crisis = makeElectionCrisis(ch, ch.careerTier, `Pemilu Periode ${served + 1}: ${tierDef?.title ?? ''}`, true);
  return {
    ...st,
    timeScale: 'QUARTER',
    currentQuarter: 1,
    activeCrisis: crisis,
    currentMood: 'tense',
    timeline: [entry('Masa Jabatan Berakhir', `Anda harus bertarung kembali untuk periode ke-${served + 1} sebagai ${tierDef?.title}.`, 'crisis'), ...st.timeline],
  };
}

export function advanceTime(state: GameState): GameState {
  if (!state.isAlive) return state;

  const isQuarter = state.timeScale === 'QUARTER';
  const fraction = isQuarter ? 0.25 : 1;

  let nextYear = state.currentYear;
  let nextQuarter = state.currentQuarter;
  let nextAge = state.character.age;

  if (isQuarter) {
    if (nextQuarter >= 4) {
      nextQuarter = 1;
      nextYear += 1;
      nextAge += 1;
    } else {
      nextQuarter += 1;
    }
  } else {
    nextYear += 1;
    nextAge += 1;
  }

  const country = { ...state.countries[state.character.countryId] };
  const tier = getCurrentTier(state);

  // Proportional financials (no double counting in quarter mode!)
  const grossSalary = tier ? Math.round(tier.salary * fraction) : 0;
  const taxPaid = Math.round(grossSalary * country.economy.taxRate);
  const netSalary = grossSalary - taxPaid;

  const hasLivingParent = state.character.parents.fatherAlive !== false || state.character.parents.motherAlive !== false;
  const isDependent = (nextAge <= 18 || state.character.educationStage === 'university') && hasLivingParent;
  const lifestyleMult =
    state.character.lifestyle === 'luxury' ? 2.2 : state.character.lifestyle === 'frugal' ? 0.55 : 1.0;
  // Realistic living cost: young unemployed adults (19-24) live modestly/with family (0.25x)
  const unemployedDiscount = state.character.careerId === 'unemployed' && nextAge <= 24 ? 0.25 : 1.0;
  const livingCost = isDependent
    ? 0
    : Math.round(country.economy.costOfLiving * lifestyleMult * unemployedDiscount * (1 + country.economy.inflation) * fraction);

  let parentAllowance = 0;
  let parentConditionNote = '';
  const nextParents = { ...state.character.parents };
  if (nextAge >= 6 && nextAge <= 16) {
    if (nextParents.allowanceCutOff || nextParents.obedience < 35 || nextParents.relationship < 35) {
      nextParents.allowanceCutOff = true;
      parentAllowance = 0;
      parentConditionNote = ' (dihentikan orang tua sebagai hukuman karena kurang nurut)';
    } else {
      const ageFactor = nextAge < 12 ? 0.55 : nextAge < 15 ? 0.8 : 1.05;
      const econFactor = clamp(1 + country.economy.gdpGrowth * 2 - country.economy.inflation * 1.5, 0.7, 1.3);
      const condRoll = Math.random();
      let condMult = 1;
      if (condRoll < 0.25) {
        condMult = 0.35 + Math.random() * 0.35;
        parentConditionNote = ' (orang tua lagi berhemat)';
      } else if (condRoll > 0.78) {
        condMult = 1.2 + Math.random() * 0.3;
        parentConditionNote = ' (rezeki orang tua lagi lancar)';
      } else {
        condMult = 0.85 + Math.random() * 0.3;
      }
      parentAllowance = Math.max(
        0,
        Math.round(
          nextParents.annualAllowance *
            (nextParents.relationship / 100) *
            ageFactor *
            econFactor *
            condMult *
            fraction
        )
      );
    }
  } else if (nextAge === 17 && !isQuarter) {
    parentConditionNote = ' (usia 17+, uang jajan rutin orang tua selesai)';
  }

  const { marketPrices, marketHistory, portfolio: splitPortfolio, yieldIncome, splitNotes } = updateMarkets(state, fraction);

  // Macro drift
  country.economy = {
    ...country.economy,
    inflation: clamp(Number((country.economy.inflation + (Math.random() - 0.48) * 0.01 * fraction).toFixed(3)), 0.005, 0.18),
    gdpGrowth: clamp(Number((country.economy.gdpGrowth + (Math.random() - 0.5) * 0.012 * fraction).toFixed(3)), -0.04, 0.09),
  };

  // Education & University progression
  let nextEdu = state.character.educationStage;
  let nextUniLeft = state.character.universityYearsLeft;
  let nextHasDegree = state.character.hasDegree;
  let nextDegrees: DegreeRecord[] = [...(state.character.degrees ?? [])];
  let nextActiveDegreeLevel = state.character.activeDegreeLevel;
  let schoolSmartsGain = 0;
  let milestoneNote = '';
  let milestoneInfo: MilestoneInfo | null = null;

  if (nextEdu === 'university') {
    if (!isQuarter || nextQuarter === 1) {
      nextUniLeft = Math.max(0, nextUniLeft - 1);
      const lvl: DegreeLevel = nextActiveDegreeLevel ?? 'S1';
      schoolSmartsGain = lvl === 'S3' ? randRange(5, 7) : lvl === 'S2' ? randRange(4, 6) : randRange(3, 5);
      if (nextUniLeft === 0) {
        nextEdu = 'adult';
        nextHasDegree = true;
        const degTitle = getDegreeTitle(state.character.universityMajor, lvl);
        nextDegrees = [
          ...nextDegrees,
          { level: lvl, major: state.character.universityMajor, title: degTitle, year: nextYear },
        ];
        nextActiveDegreeLevel = undefined;
        const lvlLabel = lvl === 'S3' ? 'Doktor (S3)' : lvl === 'S2' ? 'Magister (S2)' : 'Sarjana (S1)';
        const fullTitled = formatNameWithDegrees(state.character.name, nextDegrees);
        const majorUnlockHint =
          state.character.universityMajor === 'medicine'
            ? 'Pintu profesi Kedokteran (Dokter) kini resmi terbuka bagi Anda.'
            : state.character.universityMajor === 'law_politics'
              ? 'Pintu profesi Hukum (Hakim & Jaksa) serta jalur Politik kini terbuka bagi Anda.'
              : state.character.universityMajor === 'economics'
                ? 'Bekal kuat untuk karier Pengusaha, Profesional, dan bidang ekonomi kini di tangan Anda.'
                : state.character.universityMajor === 'media_arts'
                  ? 'Bekal kuat untuk karier Jurnalis, Media, dan Figur Publik kini di tangan Anda.'
                  : 'Pintu profesi Pendidikan (Guru & Akademisi) kini terbuka bagi Anda.';
        milestoneNote = ` Selamat! Anda resmi lulus ${lvlLabel} dan menyandang gelar ${degTitle}!`;
        milestoneInfo = {
          badge: `Lulus ${lvl}`,
          title: `Resmi Menyandang Gelar ${degTitle}`,
          description: `Anda menuntaskan pendidikan ${lvlLabel}. Nama Anda kini tercatat sebagai ${fullTitled}${fullTitled.endsWith('.') ? '' : '.'}`,
          nextSteps:
            lvl === 'S1'
              ? [
                  majorUnlockHint,
                  'Anda juga dapat melanjutkan ke S2 (Magister) atau mengambil gelar S1 kedua (Double Degree) di menu Pendidikan.',
                ]
              : lvl === 'S2'
                ? [
                    'Gelar Magister menaikkan peluang promosi, kecocokan Kabinet Teknokratis, dan royalti buku.',
                    'Anda kini dapat melanjutkan ke jenjang tertinggi: Doktoral (S3) untuk gelar Dr.!',
                  ]
                : [
                    'Anda resmi menyandang gelar tertinggi Doktor (Dr.)!',
                    'Pengaruh akademis, peluang kabinet teknokratis, dan royalti publikasi Anda meningkat tajam.',
                  ],
          ctaLabel: 'Buka Pendidikan',
          ctaTab: 'career',
          ctaSubPage: 'university',
        };
      }
    }
  } else {
    const computedStage = getEducationStageForAge(nextAge, nextEdu);
    if (computedStage !== nextEdu) {
      nextEdu = computedStage;
      if (nextEdu === 'sd' || nextEdu === 'smp' || nextEdu === 'sma' || nextEdu === 'adult') milestoneInfo = buildMilestone(nextEdu);
      if (nextEdu === 'sd') milestoneNote = ' Anda mulai masuk Sekolah Dasar (SD).';
      else if (nextEdu === 'smp') milestoneNote = ' Anda naik jenjang ke SMP.';
      else if (nextEdu === 'sma') milestoneNote = ' Anda masuk SMA — mulai bisa mencoba Side Hustle!';
      else if (nextEdu === 'adult') milestoneNote = ' Anda lulus SMA! Kini bisa mendaftar Kuliah (Ngampus), bekerja, atau trading.';
    }
    if ((nextEdu === 'sd' || nextEdu === 'smp' || nextEdu === 'sma') && (!isQuarter || nextQuarter === 1)) {
      schoolSmartsGain = randRange(1, 3);
    }
  }

  // Active Side Hustles (max 2 if unemployed, max 1 if working main career; overwork drains health!)
  const isHighOffice =
    (state.character.careerId === 'politician' && state.character.careerTier >= 4) ||
    (['judge', 'prosecutor', 'police', 'military'].includes(state.character.careerId) && state.character.careerTier >= 4);
  const hadSideHustles = (state.character.activeSideHustleIds ?? []).length > 0;
  const sideHustlesAutoStopped = isHighOffice && hadSideHustles;
  const activeHustles = sideHustlesAutoStopped
    ? []
    : (state.character.activeSideHustleIds ?? [])
        .map((id) => SIDE_HUSTLES.find((h) => h.id === id))
        .filter((h): h is SideHustle => Boolean(h));

  let hustleIncome = 0;
  let hustleStress = 0;
  let hustleHealthDrain = 0;
  let hustleSmarts = 0;
  let hustleRep = 0;
  let hustleHeat = 0;

  for (const h of activeHustles) {
    hustleIncome += Math.round(randRange(h.payRange[0], h.payRange[1]) * fraction);
    hustleStress += randRange(h.stressRange[0], h.stressRange[1]) * fraction;
    if (h.smartsGain) hustleSmarts += randRange(h.smartsGain[0], h.smartsGain[1]) * fraction;
    if (h.reputationGain) hustleRep += randRange(h.reputationGain[0], h.reputationGain[1]) * fraction;
    if (h.heatGain) hustleHeat += randRange(h.heatGain[0], h.heatGain[1]) * fraction;
    if (h.isIllegal && nextAge < 18) {
      nextParents.obedience = clamp(Math.round(nextParents.obedience - 8 * fraction), 0, 100);
    }
  }

  const hasMainJob = state.character.careerId !== 'unemployed';
  let overworkNote = '';
  if (hasMainJob && activeHustles.length > 0) {
    hustleHealthDrain += 6 * fraction;
    hustleStress += 5 * fraction;
    overworkNote = ' Kelelahan (kerja utama + side hustle menguras kesehatan).';
  } else if (activeHustles.length >= 2) {
    hustleHealthDrain += 3 * fraction;
    hustleStress += 4 * fraction;
    overworkNote = ' Menjalankan 2 side hustle sekaligus mulai melelahkan.';
  }

  // Stat updates (proportional)
  const ageHealthDecay = nextAge > 50 ? (nextAge - 50) * 0.14 * fraction : 0;
  const lifestyleHealthBonus =
    state.character.lifestyle === 'luxury' ? 2 * fraction : state.character.lifestyle === 'frugal' ? -1 * fraction : 0;
  const careerYearlyStress = tier ? Math.round(tier.stressPerYear * 0.55) : -4;
  const lifestyleStressBuffer =
    state.character.lifestyle === 'luxury' ? -5 : state.character.lifestyle === 'balanced' ? -2 : 0;
  const happyStressBuffer = state.character.happiness >= 70 ? -3 : state.character.happiness >= 50 ? -1 : 0;
  const partnerStressBuffer = state.character.partner && state.character.partner.affection >= 65 ? -2 : 0;
  const highStressCooldown = state.character.stress >= 60 ? -2 : 0;
  const stressDelta =
    (careerYearlyStress + lifestyleStressBuffer + happyStressBuffer + partnerStressBuffer + highStressCooldown) * fraction +
    hustleStress * 0.65;
  const repDelta = (tier?.reputationPerYear ?? 0) * fraction + hustleRep;
  const heatDelta = ((tier?.heatPerYear ?? -4) - (country.politics.ruleOfLaw < 50 ? 1 : 0)) * fraction + hustleHeat;

  // Partner yearly aging, delayed birth & conflict / infidelity roll
  let nextPartner = state.character.partner ? { ...state.character.partner } : null;
  const nextHeir = state.character.heir ? { ...state.character.heir } : null;
  let newBornParentName: string | null = null;
  let partnerNote = '';
  let partnerHappyDelta = 0;
  if (nextPartner && (!isQuarter || nextQuarter === 1)) {
    nextPartner.age += 1;
    nextPartner.yearsTogether += 1;
    nextPartner.affection = clamp(nextPartner.affection + randRange(-4, 3), 0, 100);

    // Delayed pregnancy birth (takes a full year cycle!)
    if (nextPartner.isPregnant) {
      nextPartner.isPregnant = false;
      newBornParentName = nextPartner.name;
      partnerHappyDelta += 14;
    }

    // Partner can cheat if loyalty or affection is low!
    if ((nextPartner.loyalty < 45 || nextPartner.affection < 38) && Math.random() < 0.22) {
      nextPartner.affection = clamp(nextPartner.affection - 25, 0, 100);
      nextPartner.loyalty = clamp(nextPartner.loyalty - 20, 0, 100);
      nextPartner.cheatedOnPlayer = true;
      partnerHappyDelta -= 18;
      partnerNote += ` SKANDAL ASMARA: ${nextPartner.name} ketahuan selingkuh di belakangmu!`;
    }
  }

  // Friends yearly aging, career evolution, passive decay & lost-contact removal
  const lostFriends: string[] = [];
  const nextFriends: FriendState[] = [];

  for (const f of state.character.friends ?? []) {
    const nf = { ...f };
    if (!isQuarter || nextQuarter === 1) {
      nf.age += 1;
      if (nf.age < 12) nf.jobTitle = 'Teman Sekelas SD';
      else if (nf.age < 15) nf.jobTitle = 'Teman Sekelas SMP';
      else if (nf.age < 18) nf.jobTitle = 'Teman Sekelas SMA';
      else if (nf.age < 22 && nf.careerId === 'unemployed') nf.jobTitle = 'Mahasiswa';
      else if (nf.age >= 22 && nf.careerId === 'unemployed') {
        const friendCareers: { id: CareerId; title: string; wealth: number }[] = [
          { id: 'entrepreneur', title: 'Pengusaha Muda', wealth: 18000 },
          { id: 'doctor', title: 'Dokter Klinik', wealth: 14000 },
          { id: 'police', title: 'Perwira Polisi', wealth: 9000 },
          { id: 'politician', title: 'Politisi Daerah', wealth: 15000 },
          { id: 'journalist', title: 'Jurnalis Media', wealth: 7500 },
          { id: 'teacher', title: 'Guru / Dosen', wealth: 6500 },
          { id: 'artist', title: 'Kreator / Artis', wealth: 16000 },
          { id: 'prosecutor', title: 'Jaksa Muda', wealth: 11000 },
          { id: 'criminal', title: 'Pemain Pasar Gelap', wealth: 22000 },
        ];
        const picked = friendCareers[Math.floor(Math.random() * friendCareers.length)];
        nf.careerId = picked.id;
        nf.jobTitle = picked.title;
        nf.wealth = picked.wealth;
      } else if (nf.age >= 23 && nf.careerId !== 'unemployed') {
        nf.wealth = Math.round(nf.wealth * (1.03 + Math.random() * 0.08));
      }

      // Autonomous friend romantic life (18+)
      if (nf.age >= 18) {
        const curRel = nf.relationshipStatus ?? 'single';
        if (curRel === 'single' && Math.random() < 0.14) {
          const pGender: 'male' | 'female' = nf.gender === 'male' ? 'female' : 'male';
          const pPool =
            pGender === 'female'
              ? ['Sinta', 'Nadia', 'Putri', 'Ayu', 'Clara', 'Hana', 'Rani', 'Melisa', 'Dewi', 'Tari']
              : ['Raka', 'Dimas', 'Bagas', 'Fajar', 'Kevin', 'Reza', 'Arif', 'Hendra', 'Yoga', 'Bima'];
          nf.relationshipStatus = 'dating';
          nf.partnerName = pPool[Math.floor(Math.random() * pPool.length)];
        } else if (curRel === 'dating') {
          const r = Math.random();
          if (nf.age >= 22 && r < 0.18) {
            nf.relationshipStatus = 'married';
            if (nf.closeness >= 55) {
              partnerNote += ` Temanmu ${nf.name} menikah dengan ${nf.partnerName ?? 'pasangannya'}.`;
            }
          } else if (r > 0.91) {
            nf.relationshipStatus = 'single';
            nf.partnerName = undefined;
          }
        } else if (curRel === 'married' && Math.random() < 0.025) {
          nf.relationshipStatus = 'single';
          nf.partnerName = undefined;
        }
      }

      // Passive closeness drift: stays stable in same school/uni, decays faster if neglected > 2 years
      const yearsNeglected = nextYear - (nf.lastInteractedYear ?? nextYear - 1);
      const sameSchoolStage = nextAge < 18 && nf.origin === 'school';
      if (sameSchoolStage) {
        nf.closeness = clamp(nf.closeness + randRange(-3, 3), 0, 100);
      } else if (yearsNeglected >= 3) {
        nf.closeness = clamp(nf.closeness - randRange(8, 14), 0, 100);
      } else {
        nf.closeness = clamp(nf.closeness - randRange(2, 5), 0, 100);
      }

      // Lost contact if closeness drops to <= 5 (unless player owes debt)
      if (nf.closeness <= 5 && nf.debtOwed === 0) {
        lostFriends.push(nf.name);
        continue;
      }
    }
    nextFriends.push(nf);
  }

  if (lostFriends.length > 0) {
    partnerNote += ` Kamu mulai lost contact dengan ${lostFriends.join(', ')} karena lama tidak berinteraksi.`;
  }

  // Organic classmate / colleague arrival on life milestones (SD 6, SMP 12, SMA 15, or occasional work/uni)
  if ((!isQuarter || nextQuarter === 1) && nextFriends.length < 8) {
    const isSchoolMilestone = nextAge === 6 || nextAge === 12 || nextAge === 15;
    if (isSchoolMilestone) {
      const count = nextAge === 6 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const newF = generateFriendForAge(nextAge, 'school', undefined, state.character.countryId);
        newF.lastInteractedYear = nextYear;
        nextFriends.push(newF);
        partnerNote += ` Berkenalan dengan teman sekelas baru: ${newF.name}.`;
      }
    } else if (nextAge >= 18 && nextFriends.length < 4 && Math.random() < 0.22) {
      const origin = nextEdu === 'university' ? 'university' : state.character.careerId !== 'unemployed' ? 'work' : 'neighborhood';
      const newF = generateFriendForAge(nextAge, origin, undefined, state.character.countryId);
      newF.lastInteractedYear = nextYear;
      nextFriends.push(newF);
      partnerNote += ` Kamu berteman dengan ${newF.name} (${newF.jobTitle}).`;
    }
  }

  const nextChar = {
    ...state.character,
    age: nextAge,
    parents: nextParents,
    partner: nextPartner,
    friends: nextFriends,
    educationStage: nextEdu,
    educator:
      nextEdu !== state.character.educationStage
        ? generateEducatorForStage(nextEdu, country.id, state.character.gender)
        : state.character.educator ??
          generateEducatorForStage(nextEdu, country.id, state.character.gender),
    universityYearsLeft: nextUniLeft,
    hasDegree: nextHasDegree,
    degrees: nextDegrees,
    activeDegreeLevel: nextActiveDegreeLevel,
    smarts: clamp(Math.round(state.character.smarts + schoolSmartsGain + hustleSmarts), 0, 100),
    happiness: clamp(Math.round(state.character.happiness + partnerHappyDelta), 0, 100),
    yearsInCareer: state.character.careerId !== 'unemployed' ? state.character.yearsInCareer + fraction : 0,
    yearsInTier: state.character.careerId !== 'unemployed' ? (state.character.yearsInTier ?? 0) + fraction : 0,
    careerPerformance:
      state.character.careerId !== 'unemployed'
        ? clamp(
            (state.character.careerPerformance ?? 50) +
              (state.character.heat >= 50 || state.character.stress >= 82
                ? -6
                : state.character.careerTier >= 4
                  ? -3
                  : 0),
            0,
            100
          )
        : 50,
    approvalRating:
      state.character.careerId === 'politician' && state.character.careerTier >= 1
        ? (() => {
            const cur = state.character.approvalRating ?? 35;
            const baseErosion = state.character.careerTier >= 4 ? 5 : state.character.careerTier >= 2 ? 4 : 3;
            const fatigue = cur >= 80 ? 4 : cur >= 65 ? 2 : 0;
            const macroPressure =
              state.character.careerTier >= 4
                ? (country.economy.taxRate >= 0.3 ? 2 : 0) +
                  (country.politics.stability <= 55 ? 3 : 0) +
                  (country.politics.corruption >= 65 ? 2 : 0)
                : 0;
            const heatPenalty = state.character.heat >= 35 ? 3 : 0;
            return clamp(cur - Math.round((baseErosion + fatigue + macroPressure + heatPenalty) * fraction), 5, 100);
          })()
        : state.character.approvalRating,
    money: Math.round(
      state.character.money +
        netSalary +
        yieldIncome +
        parentAllowance +
        hustleIncome +
        (!isQuarter || nextQuarter === 1
          ? (state.character.publishedBooks ?? []).reduce((s, b) => s + (b.yearsLeft > 0 ? b.annualRoyalty : 0), 0)
          : 0) -
        livingCost
    ),
    publishedBooks:
      !isQuarter || nextQuarter === 1
        ? (state.character.publishedBooks ?? []).map((b) =>
            b.yearsLeft > 0
              ? { ...b, totalRoyalty: b.totalRoyalty + b.annualRoyalty, yearsLeft: b.yearsLeft - 1 }
              : b
          )
        : state.character.publishedBooks,
    health: clamp(
      Math.round(state.character.health - ageHealthDecay - hustleHealthDrain + lifestyleHealthBonus - (state.character.stress > 75 ? 3 * fraction : 0)),
      0,
      100
    ),
    stress: clamp(Math.round(state.character.stress + stressDelta), 0, 100),
    reputation: clamp(Math.round(state.character.reputation + repDelta), 0, 100),
    heat: clamp(Math.round(state.character.heat + heatDelta), 0, 100),
    heir: nextHeir,
  };

  // Athlete retirement check
  let careerNote = '';
  if (tier?.maxAge && nextChar.age > tier.maxAge) {
    nextChar.previousCareers = Array.from(new Set([...nextChar.previousCareers, nextChar.careerId]));
    nextChar.careerId = 'unemployed';
    nextChar.careerTier = 0;
    careerNote = ' Anda resmi pensiun dari dunia olahraga profesional — saatnya alih profesi!';
  }

  let healthNotes = '';
  if (!isQuarter || nextQuarter === 1) {
    const hr = applyHealthTick(nextChar);
    if (hr.notes.length) healthNotes = ` ${hr.notes.join(' ')}`;
    if (hr.warning && !milestoneInfo) {
      milestoneInfo = {
        badge: 'Peringatan Kesehatan',
        title: hr.warning.title,
        description: hr.warning.description,
        nextSteps: [
          'Lakukan Cek Kesehatan untuk mengetahui penyebabnya.',
          'Terdeteksi dini = pengobatan murah. Terlambat = rawat inap mahal dan Health anjlok.',
          'Perbaiki gaya hidup: olahraga, gizi, tidur, kelola stres. Asuransi menanggung separuh biaya.',
        ],
        ctaLabel: 'Buka Kesehatan',
        ctaTab: 'career',
        ctaSubPage: 'health',
      };
    }
  }

  let npcNotes = '';
  let socialNote = '';
  if (newBornParentName) {
    const baby = createChildForCharacter(nextChar, newBornParentName);
    partnerNote += ` KELAHIRAN: Anak kalian bersama ${newBornParentName} (${baby.name}) akhirnya lahir dengan sehat!`;
  }
  if (!isQuarter || nextQuarter === 1) {
    const mr = applyNpcMortalityTick(nextChar, nextYear);
    if (mr.notes.length) npcNotes = ` ${mr.notes.join(' ')}`;
    if (mr.notification) {
      milestoneInfo = mr.notification;
    }
    const sr = applySocialMediaTick(nextChar, nextYear);
    if (sr.creatorRevenue > 0) {
      nextChar.money += sr.creatorRevenue;
      hustleIncome += sr.creatorRevenue;
    }
    if (sr.note) socialNote = sr.note;
    if (nextChar.socialMedia?.isActive) {
      const freshFeed = generateAnnualSocialFeed(nextChar, country, nextYear);
      nextChar.socialMedia = {
        ...nextChar.socialMedia,
        feed: [...freshFeed, ...(nextChar.socialMedia.feed ?? [])].slice(0, 24),
      };
    }
  }

  let nextNews = [...(state.news ?? [])];
  let nextScheduled = [...(state.scheduledEvents ?? [])];
  let newsNotes = '';
  if (!isQuarter || nextQuarter === 1) {
    const resolved = applyScheduledWorldEvents(nextChar, country, marketPrices, nextScheduled, nextYear);
    if (resolved.notes.length) newsNotes = ` ${resolved.notes.join(' ')}`;
    const presTick = tickCountryPresident(nextChar, country);
    if (presTick.note) newsNotes += presTick.note;
    const ewNow = isElectionWindow(country);
    if (
      ewNow.open &&
      ewNow.termYear === ewNow.termLength - 1 &&
      (nextChar.careerId === 'politician' || nextChar.isPoliticalElder) &&
      !milestoneInfo
    ) {
      const fl = getCountryFlavor(country.id);
      milestoneInfo = {
        badge: `Jadwal ${fl.contestLabel}`,
        title: `Pintu ${fl.contestLabel} Resmi Dibuka!`,
        description: `${country.name} memasuki Tahun ${ewNow.termYear}/${ewNow.termLength}. Ini momen Anda untuk mencalonkan diri atau melakukan comeback politik.`,
        nextSteps: [
          'Buka menu Hidup → 13 Jalur Profesi lalu pilih target jabatan Anda.',
          'Pastikan Reputasi, Acceptance Rate, dan dana kampanye siap sebelum bertarung.',
        ],
        ctaLabel: 'Buka Karier',
        ctaTab: 'career',
        ctaSubPage: 'careers',
      };
    }
    if (presTick.reshuffled && !milestoneInfo) {
      milestoneInfo = {
        badge: 'Perubahan Kabinet',
        title: 'Purna Tugas dari Kursi Menteri',
        description: presTick.note.trim(),
        nextSteps: [
          'Anda kini berstatus Tokoh Politik dengan honorarium tahunan sesuai Reputasi.',
          'Anda dapat kembali maju Pemilu, melobi kabinet baru, atau memilih profesi lain.',
        ],
        ctaLabel: 'Buka Karier',
        ctaTab: 'career',
        ctaSubPage: 'careers',
      };
    }
    if (nextChar.isPoliticalElder && nextChar.careerId === 'unemployed') {
      const elder = getElderStatus(nextChar.reputation);
      nextChar.money += elder.annualHonorarium;
      newsNotes += ` Honorarium ${elder.title}: +$${elder.annualHonorarium.toLocaleString()}.`;
    }

    // ── Guru Besar / Profesor: Tunjangan, Pencabutan Senat, Demand Saksi Ahli & Prof. (H.C.) ──
    const profStatus = nextChar.professorStatus ?? 'none';
    if (profStatus !== 'none' && (nextChar.prisonYearsLeft ?? 0) > 0) {
      nextChar.professorStatus = 'none';
      nextChar.pendingExpertInvite = null;
      nextChar.activeResearchGrant = null;
      nextChar.prestige = clamp((nextChar.prestige ?? 0) - 12, 0, 100);
      const revTitle = `Senat Akademik Cabut Gelar Profesor ${nextChar.name}`;
      nextNews = [
        {
          id: `news_prof_rev_${uid()}`,
          year: nextYear,
          kind: 'current',
          category: 'public',
          headline: revTitle,
          summary: `Dewan Guru Besar secara resmi mencabut status Profesor milik ${nextChar.name} akibat vonis hukum penjara.`,
          source: 'Warta Dikti & Senat',
        },
        ...nextNews,
      ];
      newsNotes += ` SKANDAL AKADEMIK: Senat resmi mencabut gelar Profesor Anda karena vonis penjara (Prestise -12).`;
    } else if (profStatus !== 'none') {
      if (profStatus === 'functional') {
        nextChar.money += 12000;
        newsNotes += ` Tunjangan Kehormatan Guru Besar: +$12,000.`;
      }
      // Demand-based Expert Witness / Policy Consultant Invite
      if (!nextChar.pendingExpertInvite && Math.random() < (country.politics.corruption >= 55 || country.politics.stability <= 55 ? 0.42 : 0.28)) {
        const invitePool: Array<{ requester: string; topic: string; fee: number; bribeBonus: number }> = [
          {
            requester: 'Mahkamah Konstitusi & Peradilan Tinggi',
            topic: 'Saksi Ahli Uji Materi Undang-Undang & Sengketa Hukum Strategis',
            fee: randRange(4500, 8500),
            bribeBonus: randRange(12000, 24000),
          },
          {
            requester: 'Komisi Parlemen Nasional',
            topic: 'Kajian Akademik RUU Reformasi Fiskal & Tata Kelola Negara',
            fee: randRange(4000, 7500),
            bribeBonus: randRange(10000, 22000),
          },
          {
            requester: 'Kementerian & Dewan Ekonomi Nasional',
            topic: 'Konsultan Ahli Mitigasi Krisis & Strategi Pembangunan Jangka Panjang',
            fee: randRange(5000, 9500),
            bribeBonus: randRange(14000, 28000),
          },
        ];
        const picked = invitePool[Math.floor(Math.random() * invitePool.length)];
        const invite: ExpertInvite = {
          id: `exp_inv_${uid()}`,
          year: nextYear,
          requester: picked.requester,
          topic: picked.topic,
          fee: picked.fee,
          bribeBonus: picked.bribeBonus,
        };
        nextChar.pendingExpertInvite = invite;
        newsNotes += ` UNDANGAN AHLI: ${picked.requester} mengundang Anda sebagai Saksi Ahli/Konsultan (cek Panel Profesor di Karier).`;
      }
    } else if (
      nextChar.age >= 50 &&
      nextChar.reputation >= 92 &&
      nextChar.smarts >= 85 &&
      ((nextChar.publishedBooks?.length ?? 0) >= 1 || (nextChar.peakPoliticalTier ?? 0) >= 7) &&
      !nextChar.criminalRecord &&
      (nextChar.prisonYearsLeft ?? 0) === 0 &&
      Math.random() < 0.12
    ) {
      nextChar.professorStatus = 'honorary';
      nextChar.prestige = clamp((nextChar.prestige ?? 0) + 8, 0, 100);
      const hcHeadline = `Universitas Terkemuka Anugerahkan Gelar Prof. (H.C.) kepada ${nextChar.name}`;
      nextNews = [
        {
          id: `news_prof_hc_${uid()}`,
          year: nextYear,
          kind: 'current',
          category: 'public',
          headline: hcHeadline,
          summary: `Atas kontribusi luar biasa di kancah nasional dan karya pemikiran strategisnya, ${nextChar.name} dikukuhkan sebagai Profesor Kehormatan (Honoris Causa).`,
          source: 'Warta Dikti & Nasional',
        },
        ...nextNews,
      ];
      newsNotes += ` PENGHARGAAN TERTINGGI: Anda dianugerahi gelar Profesor Kehormatan Prof. (H.C.) (Prestise +8)!`;
      if (!milestoneInfo) {
        milestoneInfo = {
          badge: 'Profesor Kehormatan',
          title: 'Pengukuhan Prof. (H.C.)!',
          description: `Senat universitas terkemuka di ${country.name} menganugerahkan gelar Profesor Kehormatan (Honoris Causa) atas dedikasi dan pengaruh nasional Anda.`,
          nextSteps: [
            'Gelar Prof. (H.C.) kini tersemat di nama Anda dan membuka akses Panel Profesor.',
            'Anda berpeluang diundang sebagai Saksi Ahli negara, memimpin Riset Nasional, dan menerbitkan buku Internasional.',
          ],
          ctaLabel: 'Buka Panel Profesor',
          ctaTab: 'career',
          ctaSubPage: 'careers',
        };
      }
    }
    if (nextAge >= 12) {
      if (resolved.breakingArticles.length > 0) {
        nextScheduled = resolved.remaining;
        nextNews = [resolved.breakingArticles[0], ...nextNews].slice(0, 12);
      } else {
        const gen = generateAnnualNews(nextChar, country, resolved.remaining, nextYear);
        nextScheduled = [...resolved.remaining, ...gen.newScheduled];
        nextNews = [...gen.articles.slice(0, 1), ...nextNews].slice(0, 12);
      }
    } else {
      nextScheduled = resolved.remaining;
    }
  }

  if (sideHustlesAutoStopped) {
    nextChar.activeSideHustleIds = [];
  }

  const nextCountries = { ...state.countries, [country.id]: country };

  const hustleNote = sideHustlesAutoStopped
    ? ' Sesuai kode etik pejabat tinggi negara, seluruh Side Hustle otomatis dihentikan selama menjabat.'
    : activeHustles.length > 0
      ? ` Side hustle (${activeHustles.map((h) => h.name).join(', ')}): +$${hustleIncome.toLocaleString()}.${overworkNote}`
      : '';
  const financeSummary = isDependent
    ? `Uang jajan orang tua: +$${parentAllowance.toLocaleString()}${parentConditionNote}.${hustleNote}${partnerNote}`
    : `Gaji bersih $${netSalary.toLocaleString()} (pajak $${taxPaid.toLocaleString()}), investasi $${yieldIncome.toLocaleString()}, biaya hidup $${livingCost.toLocaleString()}.${hustleNote}${partnerNote}`;

  const anchorEntry: TimelineEntry = {
    id: uid(),
    year: nextYear,
    age: nextAge,
    quarter: isQuarter ? nextQuarter : undefined,
    type: isQuarter ? 'quarter_event' : 'year_anchor',
    title: isQuarter
      ? `Tahun ${nextYear} · Q${nextQuarter} (Usia ${nextAge})`
      : `Tahun ${nextYear} · Usia ${nextAge}`,
    detail: `${financeSummary}${milestoneNote}${careerNote}${healthNotes}${npcNotes}${socialNote}${nextAge >= 12 ? newsNotes : ''}`,
    mood: healthNotes.includes('KRISIS') || npcNotes.includes('KABAR DUKA') ? 'bad' : milestoneNote ? 'good' : 'neutral',
  };

  let nextState: GameState = {
    ...state,
    currentYear: nextYear,
    currentQuarter: nextQuarter,
    character: nextChar,
    countries: nextCountries,
    portfolio: splitPortfolio,
    marketPrices,
    marketHistory,
    lastCashFlow: {
      grossSalary,
      taxPaid,
      netSalary,
      sideHustleIncome: hustleIncome,
      investmentYield: yieldIncome,
      parentAllowance,
      livingCost,
      netCashFlow: netSalary + hustleIncome + yieldIncome + parentAllowance - livingCost,
    },
    timeline: [
      ...(splitNotes.length > 0
        ? [
            {
              id: uid(),
              year: nextYear,
              age: nextChar.age,
              type: 'finance' as const,
              title: 'Aksi Korporasi: Stock Split Bursa',
              detail: splitNotes.join(' '),
              mood: 'neutral' as const,
            },
          ]
        : []),
      anchorEntry,
      ...state.timeline,
    ].slice(0, 120),
    lastActionFeedback: null,
    pendingMilestone: milestoneInfo ?? state.pendingMilestone ?? null,
    news: nextNews,
    scheduledEvents: nextScheduled,
    activeCase: state.activeCase && state.activeCase.careerId === nextChar.careerId ? state.activeCase : null,
    pendingPoliticalOffer: state.pendingPoliticalOffer ?? null,
    pendingPoliticalDecision: state.pendingPoliticalDecision ?? null,
    pendingScandalEvent: state.pendingScandalEvent ?? null,
    currentMood: nextChar.stress > 75 || nextChar.heat > 65 ? 'tense' : 'neutral',
  };

  // Mortality roll
  nextState = applyPoliticalTerm(nextState, isQuarter);
  if ((!isQuarter || nextQuarter === 1) && !nextState.activeCrisis && !nextState.pendingPoliticalOffer) {
    const offer = rollOrganicPoliticalOffer(nextState.character, nextState.countries[nextState.character.countryId]);
    if (offer) {
      nextState = { ...nextState, pendingPoliticalOffer: offer };
    }
  }
  if ((!isQuarter || nextQuarter === 1) && !nextState.activeCrisis && !nextState.pendingMediaInvite) {
    const invite = rollAnnualMediaInvite(nextState.character, nextState.countries[nextState.character.countryId]);
    if (invite) {
      nextState = { ...nextState, pendingMediaInvite: invite };
    }
  }

  let rivalAssassinationCause: string | null = null;
  let yearlyAssetMaint = 0;
  let yearlyBusinessNet = 0;

  if (!isQuarter || nextQuarter === 1) {
    const pTick = tickPowerSystemsYearly(nextState.character, nextState.countries[nextState.character.countryId], nextYear);
    if (pTick.moneyDelta !== 0) {
      nextState.character.money += pTick.moneyDelta;
      yearlyAssetMaint = pTick.moneyDelta;
    }
    if (pTick.notes.length > 0) {
      nextState = {
        ...nextState,
        timeline: [
          {
            id: uid(),
            year: nextYear,
            age: nextState.character.age,
            type: pTick.rivalAttackSurvived ? 'politics' : 'decision',
            title: pTick.rivalAttackSurvived ? 'Percobaan Pembunuhan Digagalkan!' : 'Dinamika Aset, Anggaran & Intrik',
            detail: pTick.notes.join(' '),
            mood: pTick.rivalAttackSurvived ? 'bad' : 'neutral',
          },
          ...nextState.timeline,
        ],
      };
    }
    if (pTick.assassinatedByRival) {
      nextState.character.killedByRivalName = pTick.attackerName ?? 'Rival Politik Misterius';
      rivalAssassinationCause = `Tewas dalam upaya pembunuhan terencana yang didalangi rival politik (${pTick.attackerName ?? 'pihak tak dikenal'}).`;
    }

    // Personal Businesses (outside main career) annual profit/loss
    const bizTick = tickPersonalBusinessesYearly(
      nextState.character,
      nextState.countries[nextState.character.countryId]
    );
    if (bizTick.totalNet !== 0) {
      nextState.character.money += bizTick.totalNet;
      yearlyBusinessNet = bizTick.totalNet;
    }
    if (bizTick.notes.length > 0) {
      nextState = {
        ...nextState,
        timeline: [
          {
            id: uid(),
            year: nextYear,
            age: nextState.character.age,
            type: 'finance',
            title: 'Laporan Tahunan Bisnis Pribadi',
            detail: bizTick.notes.join(' '),
            mood: bizTick.totalNet >= 0 ? 'good' : 'bad',
          },
          ...nextState.timeline,
        ],
      };
    }

    // Expanded Political Dynamics (Duet, Coalition, Promises, Budget Alloc, KPK/OTT, Impeachment)
    const polTick = tickPoliticalDynamicsYearly(
      nextState.character,
      nextState.countries[nextState.character.countryId],
      nextYear
    );
    if (polTick.succeededToHead) {
      const polDef = getCareerDef('politician');
      const newTierObj = polDef?.tiers.find((t) => t.tier === polTick.succeededToHead!.newTier);
      const newTitle = newTierObj
        ? getPoliticalTierTitle(nextState.character.countryId, newTierObj.tier, newTierObj.title)
        : 'Kepala Definitif';
      nextState.character.peakPoliticalTier = Math.max(
        nextState.character.peakPoliticalTier ?? 0,
        polTick.succeededToHead.newTier
      );
      nextState.character.peakCareerTitle = newTitle;
      nextState.character.stateBudget = initStateBudgetForOffice(
        nextState.character,
        nextState.countries[nextState.character.countryId]
      );
      nextState.pendingMilestone = {
        badge: 'Suksesi Darurat',
        title: `Naik Jadi ${newTitle}!`,
        description: `${polTick.succeededToHead.oldBossName} diberhentikan karena skandal hukum. Sesuai konstitusi, Anda resmi dilantik menggantikannya sebagai ${newTitle}!`,
        nextSteps: [
          'Kewenangan penuh anggaran & pengesahan kebijakan kini ada di tangan Anda.',
          'Jaga stabilitas koalisi dan buktikan kepemimpinan Anda hingga akhir masa jabatan.',
        ],
        ctaLabel: 'Buka Karier',
        ctaTab: 'career',
        ctaSubPage: 'careers',
      };
    }
    if (polTick.notes.length > 0) {
      nextState = {
        ...nextState,
        timeline: [
          {
            id: uid(),
            year: nextYear,
            age: nextState.character.age,
            type: 'politics',
            title: 'Dinamika Politik & Pemerintahan',
            detail: polTick.notes.join(' '),
            mood: polTick.succeededToHead ? 'good' : 'neutral',
          },
          ...nextState.timeline,
        ],
      };
    }
    if (
      polTick.decision &&
      !nextState.activeCrisis &&
      !nextState.pendingPoliticalOffer &&
      !nextState.pendingPoliticalDecision
    ) {
      nextState = { ...nextState, pendingPoliticalDecision: polTick.decision };
    }

    // Ensure attached Ajudan Pribadi / Sekretaris Pribadi for officials & elites
    ensureAttachedPersonalAide(nextState.character);

    // Two-Way Romance & Hot Scandal Engine
    const scnTick = tickScandalsYearly(
      nextState.character,
      nextState.countries[nextState.character.countryId],
      nextYear
    );
    if (
      scnTick.event &&
      !nextState.activeCrisis &&
      !nextState.pendingPoliticalOffer &&
      !nextState.pendingPoliticalDecision &&
      !nextState.pendingScandalEvent
    ) {
      nextState = { ...nextState, pendingScandalEvent: scnTick.event };
    }

    // Forbes / Generational Wealth Dynasties annual evolution
    const baseForbes = nextState.forbesDynasties ?? initForbesDynasties(nextYear);
    const fTick = tickForbesDynastiesYearly(baseForbes, nextState.countries, nextYear);
    nextState = { ...nextState, forbesDynasties: fTick.dynasties };
    if (fTick.headlines.length > 0) {
      const fNews: NewsArticle[] = fTick.headlines.map((h) => ({
        id: `news_${uid()}`,
        year: nextYear,
        kind: 'current',
        category: 'economy',
        headline: h,
        summary: h,
        source: 'Apex Wealth / Forbes',
      }));
      nextState = { ...nextState, news: [...fNews, ...(nextState.news ?? [])].slice(0, 16) };
    }

    // Wealth Management Autopilot, Personal Advisors, Angel Exits & Loan Interest
    const wmTick = tickWealthManagementYearly(
      nextState.character,
      nextState.portfolio,
      nextState.marketPrices,
      taxPaid,
      nextYear
    );
    nextState = { ...nextState, portfolio: wmTick.portfolio };
    if (wmTick.notes.length > 0) {
      nextState = {
        ...nextState,
        timeline: [
          {
            id: uid(),
            year: nextYear,
            age: nextState.character.age,
            type: 'finance',
            title: 'Manajer Investasi & Penasehat Aset',
            detail: wmTick.notes.join(' '),
            mood: wmTick.notes.some((n) => n.includes('IPO JACKPOT')) ? 'good' : 'neutral',
          },
          ...nextState.timeline,
        ],
      };
    }

    // Endgame Empire: Megaprojects, Wealth Tax, Antitrust & Succession Drama
    const approxNW =
      nextState.character.money +
      nextState.portfolio.reduce((s, h) => s + h.units * (nextState.marketPrices[h.assetId] ?? h.avgBuyPrice), 0) +
      (nextState.character.personalBusinesses ?? []).reduce((s, b) => s + b.valuation, 0) +
      (nextState.character.ownedLifestyleAssets ?? []).reduce((s, a) => s + a.currentValue, 0);
    const empCountry = nextState.countries[nextState.character.countryId];
    if (empCountry) {
      const empTick = tickEndgameEmpireYearly(nextState.character, empCountry, nextYear, approxNW);
      if (empTick.netDelta !== 0) {
        nextState.character.money = Math.max(0, nextState.character.money + empTick.netDelta);
      }
      if (empTick.notes.length > 0) {
        nextState = {
          ...nextState,
          timeline: [
            {
              id: uid(),
              year: nextYear,
              age: nextState.character.age,
              type: 'finance',
              title: 'Imperium & Ujian Miliarder',
              detail: empTick.notes.join(' '),
              mood: empTick.notes.some((n) => n.includes('MEGAPROYEK SELESAI')) ? 'good' : 'neutral',
            },
            ...nextState.timeline,
          ],
        };
      }
    }
  }

  // Reconcile full annual CashFlowBreakdown & append to cashFlowHistory (12 years max)
  const openingBal = state.lastCashFlow?.closingBalance ?? state.character.money;
  const closingBal = nextState.character.money;
  const knownRoutineNet =
    netSalary + hustleIncome + yieldIncome + parentAllowance - livingCost + yearlyBusinessNet + yearlyAssetMaint;
  const totalNetDelta = closingBal - openingBal;
  const otherNetDelta = totalNetDelta - knownRoutineNet;
  const fullCashFlow = {
    year: nextYear,
    age: nextState.character.age,
    openingBalance: openingBal,
    closingBalance: closingBal,
    grossSalary,
    taxPaid,
    netSalary,
    sideHustleIncome: hustleIncome,
    investmentYield: yieldIncome,
    businessNet: yearlyBusinessNet,
    parentAllowance,
    livingCost,
    assetMaintenance: yearlyAssetMaint,
    otherNetDelta,
    netCashFlow: totalNetDelta,
  };
  nextState = {
    ...nextState,
    lastCashFlow: fullCashFlow,
    cashFlowHistory:
      !isQuarter || nextQuarter === 1
        ? [fullCashFlow, ...(state.cashFlowHistory ?? [])].slice(0, 12)
        : state.cashFlowHistory ?? [],
  };

  const deathCause = rivalAssassinationCause ?? rollMortality(nextState, fraction);
  if (deathCause) {
    const obituary = buildObituary(nextState, deathCause);
    const achievements: string[] = [];
    if ((nextChar.degrees?.length ?? 0) > 0) {
      achievements.push(`Gelar: ${nextChar.degrees!.map((d) => d.title).join(', ')}`);
    } else if (nextChar.hasDegree) {
      achievements.push('Lulusan Sarjana');
    }
    if ((nextChar.casesSolved ?? 0) > 0) achievements.push(`${nextChar.casesSolved} kasus besar tuntas`);
    if (nextChar.socialMedia?.isActive && nextChar.socialMedia.followers >= 10000) {
      achievements.push(`${Math.round(nextChar.socialMedia.followers / 1000)}K pengikut media sosial`);
    }
    if (nextChar.lawsChangedCount > 0) achievements.push(`Mengubah ${nextChar.lawsChangedCount} kebijakan negara`);
    if ((nextChar.children ?? []).filter((c) => c.isAlive !== false).length > 0) {
      achievements.push(`${(nextChar.children ?? []).filter((c) => c.isAlive !== false).length} keturunan`);
    }
    if (achievements.length === 0) achievements.push(nextChar.peakCareerTitle || 'Warga Kehormatan');

    const historyEntry: GenerationHistoryEntry = {
      generation: nextState.generation,
      name: formatNameWithDegrees(nextChar.name, nextChar.degrees, nextChar.hasDegree, nextChar.universityMajor),
      gender: nextChar.gender,
      countryName: nextState.countries[nextChar.countryId]?.name ?? nextChar.countryId,
      birthYear: nextChar.birthYear,
      deathYear: nextYear,
      ageAtDeath: nextAge,
      peakCareerTitle: nextChar.peakCareerTitle || 'Belum Berkarier',
      netWorth: obituary.finalNetWorth,
      achievements,
    };
    const nextDynastyHistory = [...(nextState.dynastyHistory ?? []), historyEntry];

    return {
      ...nextState,
      isAlive: false,
      obituary,
      dynastyHistory: nextDynastyHistory,
      activeEvent: null,
      activeCrisis: null,
      pendingMediaInvite: null,
      timeScale: 'YEAR',
      currentMood: 'danger',
      timeline: [
        {
          id: uid(),
          year: nextYear,
          age: nextAge,
          type: 'death',
          title: `${nextChar.name} Meninggal Dunia`,
          detail: deathCause,
          mood: 'bad',
        },
        ...nextState.timeline,
      ],
    };
  }

  // Cek apakah keputusan tertunda masih relevan atau sudah kedaluwarsa
  if (nextState.activeEvent) {
    const deferred = nextState.activeEvent;
    const expiresAt = nextState.activeEventExpiresYear ?? nextYear + 1;
    const ageStillOk =
      (deferred.maxAge == null || nextAge <= deferred.maxAge) &&
      (deferred.minAge == null || nextAge >= deferred.minAge);
    if (!ageStillOk || nextYear > expiresAt) {
      nextState = {
        ...nextState,
        activeEvent: null,
        activeEventExpiresYear: undefined,
        timeline: [
          {
            id: uid(),
            year: nextYear,
            age: nextAge,
            type: 'decision',
            title: `Kesempatan Berlalu: ${deferred.title}`,
            detail: 'Keputusan yang ditunda tidak lagi relevan seiring berjalannya waktu.',
            mood: 'neutral',
          },
          ...nextState.timeline,
        ],
      };
    } else if (nextState.activeEventExpiresYear == null) {
      nextState = { ...nextState, activeEventExpiresYear: nextYear + 1 };
    }
  }

  // Trigger event in YEAR mode only if no deferred event is still active
  if (!isQuarter && !nextState.activeEvent) {
    // 1. Penagihan Utang Budi Sponsor Kampanye (coalition_debt)
    if (
      nextChar.careerId === 'politician' &&
      nextChar.careerTier >= 2 &&
      nextChar.flags.includes('coalition_debt') &&
      Math.random() < 0.32
    ) {
      const debtEvent: GameEvent = {
        id: `sponsor_debt_${uid()}`,
        title: 'Tagihan Utang Budi Sponsor Kampanye',
        description:
          'Donatur yang dulu mendanai logistik kampanye Anda datang menagih balas jasa: ia meminta Anda meloloskan izin proyek bermasalah di wilayah kewenangan Anda.',
        category: 'politics',
        mood: 'danger',
        weight: 10,
        choices: [
          {
            id: 'fulfill_shady_deal',
            label: 'Tepati Janji Gelap (Loloskan Proyek)',
            hint: 'Kas +$15K, tapi Etika anjlok & Heat melonjak (rawan OTT/Reshuffle)',
            outcomes: [
              {
                id: 'fulfill_shady_deal_o',
                weight: 100,
                narrative: 'Anda meloloskan proyek sponsor secara diam-diam. Dana komisi masuk, tapi jejak kotor ini mengintai karier Anda.',
                effects: { money: [15000, 15000], heat: [14, 14], reputation: [-6, -6], stress: [8, 8], addFlags: ['corrupt_politician'] },
              },
            ],
          },
          {
            id: 'reject_sponsor',
            label: 'Tolak Tegas & Putus Hubungan',
            hint: 'Sponsor membocorkan cerita lama ke media (Rep -6, Heat +8, Stres +6)',
            outcomes: [
              {
                id: 'reject_sponsor_o',
                weight: 100,
                narrative: 'Anda menolak tegas! Sponsor murka dan membocorkan catatan dana kampanye lama Anda ke pers. Citra Anda terguncang meski integritas terselamatkan.',
                effects: { reputation: [-6, -6], heat: [8, 8], stress: [6, 6] },
              },
            ],
          },
        ],
      };
      nextState = {
        ...nextState,
        character: { ...nextChar, flags: nextChar.flags.filter((f) => f !== 'coalition_debt') },
        activeEvent: debtEvent,
        activeEventExpiresYear: nextYear + 1,
        currentMood: 'danger',
      };
    } else if (nextChar.careerId === 'politician' && nextChar.careerTier >= 2 && Math.random() < 0.24) {
      // 2. Serangan Aktif Oposisi / Rival Fraksi
      const oppEvent: GameEvent = {
        id: `opp_attack_${uid()}`,
        title: 'Serangan Oposisi & Buzzer: Kinerja Anda Dipelintir!',
        description:
          'Kubu lawan politik meluncurkan kampanye hitam dan memotong pernyataan lama Anda di media sosial. Tingkat penerimaan publik (Acceptance) mulai tergerus.',
        category: 'politics',
        mood: 'tense',
        weight: 10,
        choices: [
          {
            id: 'data_rebuttal',
            label: 'Bantah dengan Data & Konferensi Pers',
            hint: 'Efektif jika Smarts tinggi, tetap menguras tenaga (Stres +7)',
            outcomes: [
              nextChar.smarts >= 75
                ? {
                    id: 'data_rebuttal_ok',
                    weight: 100,
                    narrative: 'Paparan data Anda mematahkan narasi lawan! Meski melelahkan, publik kembali percaya (Rep +3, Stres +7).',
                    effects: { reputation: [3, 3], stress: [7, 7] },
                  }
                : {
                    id: 'data_rebuttal_fail',
                    weight: 100,
                    narrative: 'Klarifikasi Anda kalah cepat dari viralitas buzzer lawan; citra tetap tergerus (Rep -5, Stres +7).',
                    effects: { reputation: [-5, -5], stress: [7, 7] },
                  },
            ],
          },
          {
            id: 'counter_smear',
            label: 'Serang Balik Skandal Kubu Lawan ($2.000)',
            hint: 'Menyelamatkan citra cepat, tapi memicu perang politik (Heat +9)',
            minMoney: 2000,
            outcomes: [
              {
                id: 'counter_smear_o',
                weight: 100,
                narrative: 'Tim Anda membongkar balik borok lawan. Perhatian publik teralihkan, tapi tensi politik & Heat naik tajam.',
                effects: { money: [-2000, -2000], reputation: [4, 4], heat: [9, 9], stress: [6, 6] },
              },
            ],
          },
          {
            id: 'ignore_attack',
            label: 'Diamkan & Biarkan Berlalu',
            hint: 'Tidak buang tenaga, tapi Reputasi & simpati publik turun',
            outcomes: [
              {
                id: 'ignore_attack_o',
                weight: 100,
                narrative: 'Anda memilih diam. Sebagian pemilih menganggap tuduhan itu benar karena tak ada bantahan (Rep -6).',
                effects: { reputation: [-6, -6], stress: [-2, -2] },
              },
            ],
          },
        ],
      };
      nextState = {
        ...nextState,
        character: { ...nextChar, approvalRating: clamp((nextChar.approvalRating ?? 55) - 6, 10, 100) },
        activeEvent: oppEvent,
        activeEventExpiresYear: nextYear + 1,
        currentMood: 'tense',
      };
    } else if (
      nextChar.careerId !== 'unemployed' &&
      nextChar.careerId !== 'politician' &&
      nextChar.careerTier >= 2 &&
      Math.random() < 0.2
    ) {
      // 3. Ancaman Aktif Oknum Senior / Rival Profesi Non-Politik
      const isLaw = ['police', 'prosecutor', 'judge', 'military'].includes(nextChar.careerId);
      const rivalEvent: GameEvent = isLaw
        ? {
            id: `senior_pressure_${uid()}`,
            title: 'Tekanan Oknum Senior atas Integritas Anda',
            description:
              'Seorang senior berpengaruh meminta Anda "melunakkan" laporan penyelidikan terhadap kolega dekatnya. Menolak bisa membuat karier Anda dijegal.',
            category: 'career',
            mood: 'danger',
            weight: 10,
            choices: [
              {
                id: 'resist_senior',
                label: 'Tolak & Tetap Jalankan Prosedur Bersih',
                hint: 'Aksi baik berisiko backfire: Reputasi naik, tapi Kinerja dijegal & Stres +9',
                outcomes: [
                  {
                    id: 'resist_senior_o',
                    weight: 100,
                    narrative: 'Anda mempertahankan integritas! Namun oknum senior membalas dengan menghambat penilaian kerja Anda dan menyebar rumor internal (Rep +4, Heat +5, Stres +9).',
                    effects: { reputation: [4, 4], heat: [5, 5], stress: [9, 9] },
                  },
                ],
              },
              {
                id: 'comply_senior',
                label: 'Ikuti Kemauan Senior Demi Aman',
                hint: 'Karier mulus sementara, tapi catatan kotor & Heat +9',
                outcomes: [
                  {
                    id: 'comply_senior_o',
                    weight: 100,
                    narrative: 'Laporan dilunakkan. Senior puas, tetapi hati nurani terganggu dan jejak kompromi ini meningkatkan Heat (+9).',
                    effects: { heat: [9, 9], reputation: [-4, -4], happiness: [-4, -4] },
                  },
                ],
              },
            ],
          }
        : {
            id: `career_sabotage_${uid()}`,
            title: 'Sabotase Rival & Rumor Profesi',
            description:
              'Rekan sekaligus pesaing di bidang Anda menyebarkan rumor miring tentang kompetensi Anda kepada pimpinan dan klien demi merebut posisi promosi.',
            category: 'career',
            mood: 'tense',
            weight: 10,
            choices: [
              {
                id: 'prove_work',
                label: 'Buktikan Lewat Audit & Karya Nyata',
                hint: 'Menguras tenaga (Stres +8), hasil ikut Smarts',
                outcomes: [
                  nextChar.smarts >= 70
                    ? {
                        id: 'prove_work_ok',
                        weight: 100,
                        narrative: 'Bukti kinerja Anda membungkam rumor rival! Pimpinan justru mengapresiasi ketangguhan Anda (Rep +4, Stres +8).',
                        effects: { reputation: [4, 4], stress: [8, 8] },
                      }
                    : {
                        id: 'prove_work_fail',
                        weight: 100,
                        narrative: 'Anda sudah berusaha membuktikan diri, namun rumor terlanjur merusak sebagian kepercayaan (Rep -4, Stres +8).',
                        effects: { reputation: [-4, -4], stress: [8, 8] },
                      },
                ],
              },
              {
                id: 'pay_pr_fix',
                label: 'Redam dengan Lobi & PR ($1.500)',
                hint: 'Cepat beres tanpa drama berkepanjangan',
                minMoney: 1500,
                outcomes: [
                  {
                    id: 'pay_pr_fix_o',
                    weight: 100,
                    narrative: 'Isu berhasil diredam sebelum meluas, meski menguras tabungan (-$1.500, Stres +3).',
                    effects: { money: [-1500, -1500], stress: [3, 3] },
                  },
                ],
              },
            ],
          };
      nextState = {
        ...nextState,
        character: { ...nextChar, careerPerformance: clamp((nextChar.careerPerformance ?? 50) - 6, 0, 100) },
        activeEvent: rivalEvent,
        activeEventExpiresYear: nextYear + 1,
        currentMood: rivalEvent.mood,
      };
    }

    const exList = nextChar.exPartners ?? [];
    if (!nextState.activeEvent && (nextState.character.prisonYearsLeft ?? 0) === 0 && exList.length > 0 && Math.random() < 0.14) {
      const ex = exList[Math.floor(Math.random() * exList.length)];
      const exEvent: GameEvent = ex.endedBadly
        ? {
            id: `ex_rival_${uid()}`,
            title: `Bayang Masa Lalu: ${ex.name} Muncul sebagai Lawan!`,
            description: `Mantan pasanganmu ${ex.name} (${ex.job}) yang berpisah buruk denganmu kini berada di kubu pesaing bisnis/politik dan mengancam membongkar cerita lama ke publik.`,
            category: 'politics',
            mood: 'danger',
            weight: 10,
            choices: [
              {
                id: 'ex_counter',
                label: 'Hadapi Terbuka & Klarifikasi Publik',
                hint: 'Hasil bergantung pada Reputasi & Smarts',
                outcomes: [
                  {
                    id: 'ex_win',
                    weight: 55,
                    weightModifiers: [{ "stat": "reputation", "multiplier": 0.7 }],
                    narrative: `Klarifikasimu elegan! Publik justru menilai ${ex.name} dendam pribadi.`,
                    effects: { reputation: [4, 9], stress: [4, 7] },
                  },
                  {
                    id: 'ex_hurt',
                    weight: 45,
                    narrative: `Serangan ${ex.name} cukup menggerus citramu dan mengganggu relasi kerjamu.`,
                    effects: { reputation: [-12, -5], stress: [8, 14] },
                  },
                ],
              },
              {
                id: 'ex_settle',
                label: 'Ajak Damai & Beri Kompensasi ($4.000)',
                hint: 'Redam konflik sebelum melebar',
                minMoney: 4000,
                outcomes: [
                  {
                    id: 'ex_settled',
                    weight: 100,
                    narrative: `${ex.name} setuju berdamai dan menghentikan serangannya.`,
                    effects: { money: [-4000, -4000], stress: [-3, 1] },
                  },
                ],
              },
            ],
          }
        : {
            id: `ex_ally_${uid()}`,
            title: `Kabar Baik dari Mantan: ${ex.name}`,
            description: `Meski dulu berpisah baik-baik, ${ex.name} (${ex.job}) menghubungimu lagi sebagai kawan dan menawarkan peluang kolaborasi / dukungan jaringan!`,
            category: 'life',
            mood: 'happy',
            weight: 10,
            choices: [
              {
                id: 'ex_collab',
                label: 'Terima Kolaborasi sebagai Rekan',
                hint: 'Tambah relasi, reputasi, dan bonus finansial',
                outcomes: [
                  {
                    id: 'ex_ally_ok',
                    weight: 100,
                    narrative: `Kerja sama profesional dengan ${ex.name} membuahkan hasil manis!`,
                    effects: { money: [3000, 9000], reputation: [4, 8], happiness: [4, 7] },
                  },
                ],
              },
              {
                id: 'ex_polite_pass',
                label: 'Sapa Hangat Saja Tanpa Kerja Sama',
                hint: 'Tetap jaga hubungan baik tanpa komitmen',
                outcomes: [
                  {
                    id: 'ex_chat',
                    weight: 100,
                    narrative: `Kalian berbincang singkat dengan hangat sebagai teman lama.`,
                    effects: { happiness: [2, 5] },
                  },
                ],
              },
            ],
          };
      nextState = { ...nextState, activeEvent: exEvent, currentMood: exEvent.mood };
    } else if (!nextChar.partner && nextAge >= 16 && nextAge <= 42 && Math.random() < 0.2) {
      const admirer = generateDatingCandidates(nextState)[0];
      const admirerEvent: GameEvent = {
        id: `admirer_${admirer.id}`,
        title: `Seseorang Tertarik Padamu!`,
        description: `${admirer.name} (${admirer.age} thn, ${admirer.job}) ternyata diam-diam mengagumimu dan mengajakmu berkencan. "${admirer.bio}"`,
        category: 'life',
        mood: 'happy',
        weight: 10,
        choices: [
          {
            id: `accept_admirer|${admirer.name}|${admirer.gender}|${admirer.age}|${admirer.job}|${admirer.loyalty}`,
            label: `Terima & Mulai Berpacaran dengan ${admirer.name}`,
            hint: 'Langsung jadian tanpa perlu cari manual',
            outcomes: [
              {
                id: 'admirer_yes',
                weight: 100,
                narrative: `Kamu menerima ajakan ${admirer.name}. Kalian resmi berpacaran!`,
                effects: { happiness: [8, 14] },
              },
            ],
          },
          {
            id: 'decline_admirer',
            label: 'Tolak Secara Halus',
            hint: 'Tetap lajang dan fokus pada tujuanmu',
            outcomes: [
              {
                id: 'admirer_no',
                weight: 100,
                narrative: `Kamu menolak ajakan ${admirer.name} dengan sopan.`,
                effects: { reputation: [1, 3] },
              },
            ],
          },
        ],
      };
      nextState = {
        ...nextState,
        activeEvent: admirerEvent,
        currentMood: 'happy',
      };
    } else if ((nextState.character.prisonYearsLeft ?? 0) > 0) {
      if (Math.random() < 0.55) {
        const isEliteInmate = nextChar.money >= 80000 || (nextChar.peakPoliticalTier ?? 0) >= 3;
        const prisonEvent: GameEvent = {
          id: `prison_ev_${uid()}`,
          title: isEliteInmate ? 'Dinamika Lapas: Pengaruh Mantan Elit di Balik Jeruji' : 'Kehidupan di Balik Jeruji Besi',
          description: isEliteInmate
            ? 'Sesama tahanan dan oknum sipir mengetahui latar belakang serta kekayaan Anda. Mereka menawarkan jalur komunikasi rahasia atau meminta perlindungan finansial.'
            : 'Suasana blok tahanan memanas akibat perselisihan antar penghuni sel. Sikap Anda menentukan keamanan dan catatan kelakuan baik Anda.',
          category: 'crisis',
          mood: 'tense',
          weight: 10,
          choices: [
            {
              id: 'prison_keep_clean',
              label: 'Jaga Sikap & Fokus Kelakuan Baik',
              hint: 'Aman, bantu peluang Remisi, Stres +3',
              outcomes: [
                {
                  id: 'prison_clean_ok',
                  weight: 100,
                  narrative: 'Sipir mencatat sikap kooperatif Anda. Peluang mendapat remisi tahun depan meningkat.',
                  effects: { stress: [2, 4], reputation: [1, 3] },
                },
              ],
            },
            {
              id: 'prison_network',
              label: isEliteInmate ? 'Gunakan Pengaruh & Uang untuk Kendali Blok ($5K)' : 'Bangun Koneksi Bawah Tanah di Lapas',
              hint: 'Pengaruh & keamanan naik, tapi risiko Heat +8',
              minMoney: isEliteInmate ? 5000 : 0,
              outcomes: [
                {
                  id: 'prison_boss',
                  weight: 70,
                  narrative: 'Anda disegani di dalam Lapas dan tak ada yang berani mengganggu, meski aparat mulai mengawasi gerak-gerik Anda.',
                  effects: { money: isEliteInmate ? [-5000, -5000] : [0, 0], happiness: [4, 8], heat: [5, 9] },
                },
                {
                  id: 'prison_snitch',
                  weight: 30,
                  narrative: 'Rencana Anda bocor ke kepala Lapas! Anda dipindahkan sementara ke sel isolasi (Health -5, Stres +10).',
                  effects: { health: [-6, -3], stress: [8, 12], heat: [6, 10] },
                },
              ],
            },
          ],
        };
        nextState = { ...nextState, activeEvent: prisonEvent, currentMood: 'tense' };
      }
    } else if (Math.random() < 0.78) {
      const ev = pickWeightedEvent(nextState);
      if (ev) {
        nextState = {
          ...nextState,
          activeEvent: ev,
          currentMood: ev.mood,
          eventCooldowns: { ...nextState.eventCooldowns, [ev.id]: nextYear },
        };
      }
    }
  }

  return nextState;
}

function pickProbabilisticOutcome(choice: EventChoice, state: GameState): EventOutcome {
  const { character, countries } = state;
  const country = countries[character.countryId];

  const scored = choice.outcomes.map((o) => {
    let w = o.weight;
    if (o.weightModifiers) {
      for (const mod of o.weightModifiers) {
        let statVal = 50;
        if (mod.stat === 'smarts') statVal = character.smarts;
        else if (mod.stat === 'health') statVal = character.health;
        else if (mod.stat === 'reputation') statVal = character.reputation;
        else if (mod.stat === 'heat') statVal = character.heat;
        else if (mod.stat === 'stress') statVal = character.stress;
        else if (mod.stat === 'corruption') statVal = country.politics.corruption;
        else if (mod.stat === 'ruleOfLaw') statVal = country.politics.ruleOfLaw;

        w += ((statVal - 50) / 10) * mod.multiplier * 10;
      }
    }
    return { outcome: o, weight: Math.max(5, w) };
  });

  const total = scored.reduce((s, x) => s + x.weight, 0);
  let roll = Math.random() * total;
  for (const item of scored) {
    roll -= item.weight;
    if (roll <= 0) return item.outcome;
  }
  return scored[0].outcome;
}

export function resolveEventChoice(state: GameState, choiceId: string): GameState {
  if (!state.activeEvent) return state;
  const choice = state.activeEvent.choices.find((c) => c.id === choiceId);
  if (!choice) return state;

  const outcome = pickProbabilisticOutcome(choice, state);
  const ef = outcome.effects;
  const char = { ...state.character };

  if (choiceId.startsWith('accept_admirer|')) {
    const [, aName, aGender, aAge, aJob, aLoyalty] = choiceId.split('|');
    char.partner = {
      name: aName,
      gender: aGender === 'female' ? 'female' : 'male',
      age: Number(aAge) || char.age,
      job: aJob || 'Kenalan',
      status: 'dating',
      affection: randRange(65, 85),
      loyalty: Number(aLoyalty) || 70,
      mood: randRange(60, 90),
      intimacyOpenness: randRange(30, 85),
      materialism: randRange(25, 80),
      yearsTogether: 0,
    };
  }

  if (choiceId === 'pregnancy_keep_marry' && char.partner) {
    char.partner = {
      ...char.partner,
      isPregnant: true,
      status: 'married',
      affection: clamp(char.partner.affection + 10, 0, 100),
    };
    char.flags = Array.from(new Set([...char.flags, 'is_married']));
  } else if (choiceId === 'pregnancy_end' && char.partner) {
    char.partner = {
      ...char.partner,
      isPregnant: false,
      affection: clamp(char.partner.affection - 14, 0, 100),
      mood: clamp((char.partner.mood ?? 70) - 20, 0, 100),
    };
  }

  if ((choiceId === 'skip_class' || choiceId === 'stay_in_class') && (char.friends?.length ?? 0) > 0) {
    char.friends = char.friends!.map((f, i) =>
      i === 0
        ? {
            ...f,
            closeness: clamp(f.closeness + (choiceId === 'skip_class' ? 10 : -8), 0, 100),
            trust: clamp(f.trust + (choiceId === 'skip_class' ? 5 : -4), 0, 100),
          }
        : f
    );
  }

  let dMoney = ef.money ? randRange(ef.money[0], ef.money[1]) : 0;
  let dHealth = ef.health ? randRange(ef.health[0], ef.health[1]) : 0;
  let dHappy = ef.happiness ? randRange(ef.happiness[0], ef.happiness[1]) : 0;
  let dSmarts = ef.smarts ? randRange(ef.smarts[0], ef.smarts[1]) : 0;
  let dStress = ef.stress ? randRange(ef.stress[0], ef.stress[1]) : 0;
  let dRep = ef.reputation ? randRange(ef.reputation[0], ef.reputation[1]) : 0;
  let dHeat = ef.heat ? randRange(ef.heat[0], ef.heat[1]) : 0;

  // Logical trade-off rule: no completely free positive outcomes (always costs effort, time, stamina, or money)
  const hasGain = dMoney > 0 || dHealth > 0 || dHappy > 0 || dSmarts > 0 || dRep > 0 || dStress < 0;
  const hasCost = dMoney < 0 || dHealth < 0 || dHappy < 0 || dSmarts < 0 || dRep < 0 || dStress > 0 || dHeat > 0;
  let tradeOffNote = '';
  if (hasGain && !hasCost && !ef.fireCareer) {
    if (dSmarts > 0 || dRep > 0) {
      const sCost = randRange(3, 6);
      const hCost = randRange(2, 4);
      dStress += sCost;
      dHealth -= hCost;
      tradeOffNote = ` (Pengorbanan: Stres +${sCost}, Health -${hCost})`;
    } else if (dHappy > 0) {
      if (char.age >= 12 && char.money >= 30) {
        const mCost = randRange(15, 45);
        dMoney -= mCost;
        tradeOffNote = ` (Pengorbanan: -$${mCost})`;
      } else {
        const smCost = randRange(1, 2);
        dSmarts -= smCost;
        tradeOffNote = ` (Pengorbanan: Smarts -${smCost})`;
      }
    } else if (dMoney > 0) {
      const sCost = randRange(3, 5);
      dStress += sCost;
      tradeOffNote = ` (Pengorbanan: Stres +${sCost})`;
    } else if (dHealth > 0) {
      const hapCost = randRange(2, 3);
      dHappy -= hapCost;
      tradeOffNote = ` (Pengorbanan: Happy -${hapCost})`;
    }
  }

  if (dMoney) char.money += dMoney;
  if (dHealth) char.health = clamp(char.health + dHealth, 0, 100);
  if (dHappy) char.happiness = clamp(char.happiness + dHappy, 0, 100);
  if (dSmarts) char.smarts = clamp(char.smarts + dSmarts, 0, 100);
  if (dStress) char.stress = clamp(char.stress + dStress, 0, 100);
  if (dRep) char.reputation = clamp(char.reputation + dRep, 0, 100);
  if (dHeat) char.heat = clamp(char.heat + dHeat, 0, 100);

  const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [];
  if (dMoney) statChanges.push({ label: dMoney > 0 ? `+$${dMoney.toLocaleString()}` : `-$${Math.abs(dMoney).toLocaleString()}`, tone: dMoney > 0 ? 'pos' : 'neg' });
  if (dHealth) statChanges.push({ label: `Health ${dHealth > 0 ? '+' : ''}${dHealth}`, tone: dHealth > 0 ? 'pos' : 'neg' });
  if (dHappy) statChanges.push({ label: `Happy ${dHappy > 0 ? '+' : ''}${dHappy}`, tone: dHappy > 0 ? 'pos' : 'neg' });
  if (dSmarts) statChanges.push({ label: `Smarts ${dSmarts > 0 ? '+' : ''}${dSmarts}`, tone: dSmarts > 0 ? 'pos' : 'neg' });
  if (dRep) statChanges.push({ label: `Rep ${dRep > 0 ? '+' : ''}${dRep}`, tone: dRep > 0 ? 'pos' : 'neg' });
  if (dStress) statChanges.push({ label: `Stres ${dStress > 0 ? '+' : ''}${dStress}`, tone: dStress < 0 ? 'pos' : 'neg' });
  if (dHeat) statChanges.push({ label: `Heat ${dHeat > 0 ? '+' : ''}${dHeat}`, tone: dHeat < 0 ? 'pos' : 'neg' });

  if (ef.addFlags) {
    char.flags = Array.from(new Set([...char.flags, ...ef.addFlags]));
    if (ef.addFlags.includes('has_heir') && !char.heir) {
      createChildForCharacter(char, char.partner?.name);
    }
  }
  if (ef.removeFlags) {
    char.flags = char.flags.filter((f) => !ef.removeFlags!.includes(f));
  }

  if (ef.promoteCareer) {
    if (char.careerId === 'politician') {
      char.reputation = clamp(char.reputation + 8, 0, 100);
      char.flags = Array.from(new Set([...char.flags, 'strong_party_backing']));
      statChanges.push({ label: 'Rep +8', tone: 'pos' }, { label: 'Momentum Politik', tone: 'pos' });
    } else {
      const def = getCareerDef(char.careerId);
      if (def && char.careerTier < def.tiers.length) {
        char.careerTier += 1;
        const newTier = def.tiers.find((t) => t.tier === char.careerTier);
        if (newTier) char.peakCareerTitle = newTier.title;
      }
    }
  }
  if (ef.fireCareer) {
    char.previousCareers = Array.from(new Set([...char.previousCareers, char.careerId]));
    char.careerId = 'unemployed';
    char.careerTier = 0;
    char.criminalRecord = true;
  }

  const finalNarrative = `${outcome.narrative}${tradeOffNote}`;
  const entry: TimelineEntry = {
    id: uid(),
    year: state.currentYear,
    age: char.age,
    type: 'decision',
    title: state.activeEvent.title,
    detail: outcome.narrative,
    mood: ef.fireCareer || (ef.reputation && ef.reputation[0] < -5) ? 'bad' : 'good',
    statChanges: statChanges.length > 0 ? statChanges : undefined,
  };

  return {
    ...state,
    character: char,
    activeEvent: null,
    currentMood: 'neutral',
    lastActionFeedback: finalNarrative,
    timeline: [entry, ...state.timeline].slice(0, 120),
  };
}

export function getAvailableTransitions(state: GameState, targetCareerId: CareerId): CareerTransitionRule[] {
  const def = getCareerDef(targetCareerId);
  if (!def) return [];
  const { character, countries } = state;
  const country = countries[character.countryId];

  return (def.transitions ?? []).filter((rule) => {
    const matchesFrom =
      rule.fromCareer === 'any' ||
      rule.fromCareer === character.careerId ||
      character.previousCareers.includes(rule.fromCareer);
    if (!matchesFrom) return false;
    if (rule.minFromTier && character.careerId === rule.fromCareer && character.careerTier < rule.minFromTier) {
      return false;
    }
    if (rule.minReputation && character.reputation < rule.minReputation) return false;
    if (rule.minSmarts && character.smarts < rule.minSmarts) return false;
    if (rule.minMoney && character.money < rule.minMoney) return false;
    if (rule.maxHeat !== undefined && character.heat > rule.maxHeat) return false;
    if (rule.requiresCorruptionAbove && country.politics.corruption < rule.requiresCorruptionAbove) return false;
    return true;
  });
}

export function joinCareer(
  state: GameState,
  careerId: CareerId,
  transition?: CareerTransitionRule
): GameState {
  const def = getCareerDef(careerId);
  if (!def) return state;
  const char = { ...state.character };

  const hasActiveCareer =
    char.careerId !== 'unemployed' &&
    char.careerTier > 0 &&
    Boolean(getCareerDef(char.careerId)?.tiers.some((t) => t.tier === char.careerTier));

  if (!transition && hasActiveCareer) {
    const curDef = getCareerDef(char.careerId);
    return {
      ...state,
      lastActionFeedback: `Anda masih aktif di ${curDef?.name ?? char.careerId}. Resign terlebih dahulu sebelum pindah ke profesi lain.`,
    };
  }
  if (!hasActiveCareer) {
    char.careerId = 'unemployed';
    char.careerTier = 0;
  }

  if (char.age < def.minAge) {
    return { ...state, lastActionFeedback: `Usia minimal untuk ${def.name} adalah ${def.minAge} tahun.` };
  }
  if (!transition && def.maxEntryAge && char.age > def.maxEntryAge) {
    return { ...state, lastActionFeedback: `Usia maksimal masuk jalur reguler ${def.name} adalah ${def.maxEntryAge} tahun.` };
  }
  if (def.requiresCleanRecord && char.criminalRecord && !transition) {
    return { ...state, lastActionFeedback: `${def.name} mensyaratkan catatan kriminal bersih.` };
  }
  if (!transition) {
    const degCheck = meetsCareerDegreeRequirement(char, careerId);
    if (!degCheck.ok) {
      return { ...state, lastActionFeedback: degCheck.reason ?? `${def.name} memerlukan gelar akademik yang sesuai.` };
    }
  }

  const targetTierNum = transition ? transition.targetTier : 1;
  const tierObj = def.tiers.find((t) => t.tier === targetTierNum);
  if (!tierObj) return state;

  const entryCost = transition ? 0 : def.entryCost;
  if (char.money < entryCost) {
    return { ...state, lastActionFeedback: `Dana tidak cukup. Butuh $${entryCost.toLocaleString()} untuk biaya masuk/sertifikasi.` };
  }
  if (!transition && char.smarts < tierObj.minSmarts) {
    return { ...state, lastActionFeedback: `Butuh Smarts minimal ${tierObj.minSmarts} untuk memulai di ${def.name}.` };
  }
  if (!transition && tierObj.minReputation && char.reputation < tierObj.minReputation) {
    return { ...state, lastActionFeedback: `Butuh Reputasi minimal ${tierObj.minReputation} untuk memulai di ${def.name}.` };
  }

  if (char.careerId !== 'unemployed' && char.careerId !== careerId) {
    char.previousCareers = Array.from(new Set([...char.previousCareers, char.careerId]));
  }

  char.money -= entryCost;
  char.careerId = careerId;
  char.careerTier = targetTierNum;
  char.yearsInCareer = 0;
  char.yearsInTier = 0;
  char.careerPerformance = targetTierNum === 1 ? 45 : 52;
  char.peakCareerTitle = tierObj.title;
  char.isPoliticalElder = false;
  char.ministerPortfolio = undefined;
  if (careerId === 'politician') {
    char.approvalRating =
      targetTierNum <= 1
        ? clamp(Math.round(char.reputation * 0.25 + 16), 22, 42)
        : clamp(Math.round(char.reputation * 0.28 + 26), 34, 56);
  } else {
    char.approvalRating = undefined;
  }
  if (careerId === 'politician' && tierObj.isPoliticalOffice && !tierObj.isAppointive) {
    char.officeTermYearsLeft = 5;
    char.officeTermsServed = 1;
  } else {
    char.officeTermYearsLeft = undefined;
    char.officeTermsServed = undefined;
  }

  const firstJob = state.character.careerId === 'unemployed' && state.character.previousCareers.length === 0;
  const msg = transition
    ? `Alih profesi berhasil melalui jalur "${transition.label}" sebagai ${tierObj.title}!`
    : `Resmi memulai karier di ${def.name} sebagai ${tierObj.title}.`;

  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    pendingMilestone: firstJob ? buildMilestone('work') : state.pendingMilestone ?? null,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'career',
        title: `Karier Baru: ${tierObj.title}`,
        detail: msg,
        mood: 'good',
      },
      ...state.timeline,
    ],
  };
}

export interface PromotionRequirementItem {
  label: string;
  met: boolean;
}

export interface PromotionChecklist {
  nextTierTitle: string;
  items: PromotionRequirementItem[];
  allMet: boolean;
  odds: number;
  cooldownBlocked: boolean;
}

export function getPromotionChecklist(state: GameState): PromotionChecklist | null {
  const char = state.character;
  const def = getCareerDef(char.careerId);
  if (!def || def.id === 'politician') return null;
  const nextTier = def.tiers.find((t) => t.tier === char.careerTier + 1);
  if (!nextTier) return null;

  const items: PromotionRequirementItem[] = [];
  const yearsInTier = char.yearsInTier ?? char.yearsInCareer;
  const reqYearsInTier = nextTier.tier >= 6 ? 3 : nextTier.tier >= 4 ? 2 : 1;
  items.push({
    label: `Masa dinas pangkat ini: ${yearsInTier}/${reqYearsInTier} thn`,
    met: yearsInTier >= reqYearsInTier,
  });

  const perf = char.careerPerformance ?? 50;
  const reqPerf = Math.min(88, 50 + (nextTier.tier - 1) * 7);
  items.push({
    label: `Kinerja kerja: ${perf}/${reqPerf}`,
    met: perf >= reqPerf,
  });

  if (nextTier.minAge) {
    items.push({ label: `Usia minimal: ${char.age}/${nextTier.minAge} thn`, met: char.age >= nextTier.minAge });
  }
  items.push({ label: `Smarts: ${char.smarts}/${nextTier.minSmarts}`, met: char.smarts >= nextTier.minSmarts });

  if (nextTier.minReputation) {
    items.push({
      label: `Reputasi: ${char.reputation}/${nextTier.minReputation}`,
      met: char.reputation >= nextTier.minReputation,
    });
  }

  // Syarat khusus profesi berjenjang
  if (def.id === 'police' || def.id === 'military') {
    const maxHeat = nextTier.tier >= 5 ? 20 : 35;
    items.push({ label: `Kesehatan: ${char.health}/65`, met: char.health >= 65 });
    items.push({ label: `Kebugaran: ${char.fitness ?? 55}/55`, met: (char.fitness ?? 55) >= 55 });
    items.push({ label: `Heat maksimal: ${char.heat}/${maxHeat}`, met: char.heat <= maxHeat && !char.criminalRecord });
  }

  if (isCaseCareer(def.id)) {
    const solved = char.casesSolved ?? 0;
    const reqCases = nextTier.tier >= 6 ? 4 : nextTier.tier >= 4 ? 2 : nextTier.tier >= 3 ? 1 : 0;
    if (reqCases > 0) {
      items.push({ label: `Kasus tuntas: ${solved}/${reqCases}`, met: solved >= reqCases });
    }
  }

  if ((def.id === 'doctor' || def.id === 'teacher') && nextTier.tier >= 5) {
    const hasPostgrad = (char.degrees ?? []).some((d) => d.level === 'S2' || d.level === 'S3');
    items.push({
      label: `Gelar S2/S3 atau Smarts ≥ 88`,
      met: hasPostgrad || char.smarts >= 88,
    });
  }

  if (def.id === 'lecturer') {
    const papers = char.papersPublished ?? 0;
    const hasS3 = (char.degrees ?? []).some((d) => d.level === 'S3');
    const academicBooks = (char.publishedBooks ?? []).filter((b) => b.genre === 'academic' || b.genre === 'critique').length;
    if (nextTier.tier === 2) {
      items.push({ label: `Masa dinas Asisten Ahli: ${yearsInTier}/2 thn`, met: yearsInTier >= 2 });
      items.push({ label: `Publikasi Paper/Jurnal: ${papers}/2`, met: papers >= 2 });
    } else if (nextTier.tier === 3) {
      items.push({ label: `Wajib lulus S3 (Dr.)`, met: hasS3 });
      items.push({ label: `Publikasi Paper/Jurnal: ${papers}/5`, met: papers >= 5 });
      items.push({ label: `Buku Ilmiah/Kajian terbit: ${academicBooks}/1`, met: academicBooks >= 1 });
    } else if (nextTier.tier === 4) {
      items.push({ label: `Masa dinas Lektor Kepala: ${yearsInTier}/2 thn`, met: yearsInTier >= 2 });
      items.push({ label: `Wajib lulus S3 (Dr.)`, met: hasS3 });
      items.push({ label: `Publikasi Paper/Jurnal: ${papers}/8`, met: papers >= 8 });
      items.push({ label: `Buku Ilmiah/Kajian terbit: ${academicBooks}/1`, met: academicBooks >= 1 });
      items.push({ label: `Etika Publik ≥ 75 & bersih kriminal`, met: (char.publicEthics ?? 85) >= 75 && !char.criminalRecord });
    }
  }

  if (def.id === 'athlete') {
    items.push({ label: `Kesehatan: ${char.health}/70`, met: char.health >= 70 });
    items.push({ label: `Kebugaran: ${char.fitness ?? 55}/65`, met: (char.fitness ?? 55) >= 65 });
  }

  const allMet = items.every((i) => i.met);
  const cooldownBlocked = char.lastPromotionFailYear != null && state.currentYear <= char.lastPromotionFailYear;
  const odds = clamp(
    0.76 -
      (nextTier.tier - 1) * 0.09 +
      (perf - reqPerf) * 0.008 +
      (char.smarts - nextTier.minSmarts) * 0.004 +
      ((char.luck ?? 50) - 50) * 0.002 -
      char.heat * 0.004,
    0.15,
    0.88
  );

  return { nextTierTitle: nextTier.title, items, allMet, odds, cooldownBlocked };
}

function attemptPromotionRaw(state: GameState): GameState {
  const def = getCareerDef(state.character.careerId);
  if (!def) return state;
  const nextTier = def.tiers.find((t) => t.tier === state.character.careerTier + 1);
  if (!nextTier) {
    return { ...state, lastActionFeedback: 'Anda sudah berada di puncak tertinggi profesi ini!' };
  }

  const char = { ...state.character };

  // Political offices trigger Dynamic Zoom ELECTION!
  if (def.id === 'politician' && nextTier.tier >= 2) {
    if (nextTier.minAge && char.age < nextTier.minAge) {
      return { ...state, lastActionFeedback: `Usia minimal untuk ${nextTier.title} adalah ${nextTier.minAge} tahun.` };
    }
    const crisis = makeElectionCrisis(char, nextTier.tier, `Pemilu: Menuju ${nextTier.title}`, false);
    return {
      ...state,
      timeScale: 'QUARTER',
      currentQuarter: 1,
      activeCrisis: crisis,
      currentMood: 'tense',
      lastActionFeedback: `Kampanye menuju ${nextTier.title} dimulai. Ambang menang ${crisis.winThreshold}%.`,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          quarter: 1,
          type: 'politics',
          title: `Kampanye Dimulai: ${nextTier.title}`,
          detail: `Mode Kuartalan selama ${crisis.maxQuarters} kuartal. Gunakan doorstop, wawancara, debat, dan aksi lapangan untuk mencapai ${crisis.winThreshold}% suara.`,
          mood: 'crisis',
        },
        ...state.timeline,
      ],
    };
  }

  const checklist = getPromotionChecklist(state);
  if (checklist && checklist.cooldownBlocked) {
    return {
      ...state,
      lastActionFeedback: 'Sidang promosi baru bisa diajukan lagi tahun depan setelah kegagalan tahun ini.',
    };
  }
  if (checklist && !checklist.allMet) {
    const missing = checklist.items.filter((i) => !i.met).map((i) => i.label).slice(0, 2).join('; ');
    return {
      ...state,
      lastActionFeedback: `Syarat promosi ke ${nextTier.title} belum lengkap: ${missing}.`,
    };
  }

  // Sidang promosi / fit & proper test
  const odds = checklist?.odds ?? 0.5;
  if (Math.random() > odds) {
    char.stress = clamp(char.stress + randRange(8, 14), 0, 100);
    char.happiness = clamp(char.happiness - 4, 0, 100);
    char.reputation = clamp(char.reputation - 2, 0, 100);
    char.lastPromotionFailYear = state.currentYear;
    const failMsg = `Sidang promosi ke ${nextTier.title} belum disetujui (peluang ${Math.round(odds * 100)}%). Tingkatkan kinerja & coba lagi tahun depan.`;
    return {
      ...state,
      character: char,
      lastActionFeedback: failMsg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'career', title: `Promosi Tertunda: ${nextTier.title}`, detail: failMsg, mood: 'bad' },
        ...state.timeline,
      ],
    };
  }

  // Standard promotion
  char.careerTier = nextTier.tier;
  char.yearsInTier = 0;
  char.careerPerformance = 52;
  char.peakCareerTitle = nextTier.title;
  char.happiness = clamp(char.happiness + 8, 0, 100);

  let nextNews = state.news ?? [];
  let promoMsg = `Selamat! Anda dipromosikan menjadi ${nextTier.title}.`;
  let promoTitle = `Promosi: ${nextTier.title}`;

  if (def.id === 'lecturer' && nextTier.tier === 4) {
    char.professorStatus = 'functional'; // Otomatis upgrade dari honorary jika ada (anti-clash!)
    char.prestige = clamp((char.prestige ?? 10) + 10, 0, 100);
    char.reputation = clamp(char.reputation + 8, 0, 100);
    const country = state.countries[char.countryId];
    const profName = formatNameWithDegrees(char.name, char.degrees, char.hasDegree, char.universityMajor, 'functional');
    const headline = `PENGUKUHAN GURU BESAR: ${profName} Resmi Menyandang Jabatan Profesor Dikti!`;
    nextNews = [
      {
        id: `news_${uid()}`,
        year: state.currentYear,
        kind: 'current' as const,
        category: 'public' as const,
        headline,
        summary: `Sidang Senat Akademik resmi mengukuhkan ${profName} sebagai Guru Besar berkat rekam jejak riset, jurnal, dan kontribusi keilmuan nasional.`,
        source: getCountryFlavor(country.id).newspaperTitle,
      },
      ...nextNews,
    ].slice(0, 16);
    const spill = applyNewsToSocialSpillover(char, state.currentYear, headline, true);
    promoTitle = `Pengukuhan Guru Besar: ${profName}`;
    promoMsg = `ORASI ILMIAH & PENGUKUHAN! Anda resmi menyandang jabatan fungsional Profesor (${profName}) — Tunjangan Guru Besar +$12K/thn, Prestise +10, & aksi khusus Profesor kini terbuka!${spill.note}`;
  }

  return {
    ...state,
    character: char,
    news: nextNews,
    lastActionFeedback: promoMsg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'career',
        title: promoTitle,
        detail: `${promoMsg} Gaji tahunan: $${nextTier.salary.toLocaleString()}.`,
        mood: 'good',
      },
      ...state.timeline,
    ],
  };
}

export interface CareerActionMeta {
  difficulty: 'rutin' | 'menengah' | 'tinggi';
  statLabel: string;
  successOdds: number;
  perfGain: number;
  isMajorIssue: boolean;
}

export function getCareerActionMeta(state: GameState, action: CareerAction): CareerActionMeta {
  const char = state.character;
  const country = state.countries[char.countryId];
  const difficulty: 'rutin' | 'menengah' | 'tinggi' =
    action.difficulty ??
    (action.isIllegal || (action.failChanceBase ?? 0) >= 0.24 || (action.minTier ?? 0) >= 7
      ? 'tinggi'
      : (action.failChanceBase ?? 0) >= 0.14 || (action.minTier ?? 0) >= 2
        ? 'menengah'
        : 'rutin');

  const statKey = action.statCheck ?? (['police', 'military', 'athlete'].includes(char.careerId) ? 'fitness' : ['politician', 'artist'].includes(char.careerId) ? 'reputation' : 'smarts');
  const statVal =
    statKey === 'fitness'
      ? (char.fitness ?? char.health)
      : statKey === 'health'
        ? char.health
        : statKey === 'reputation'
          ? char.reputation
          : char.smarts;
  const statLabel =
    statKey === 'fitness' ? 'Kebugaran' : statKey === 'health' ? 'Kesehatan' : statKey === 'reputation' ? 'Reputasi' : 'Smarts';

  const baseFail =
    action.failChanceBase ?? (difficulty === 'tinggi' ? 0.28 : difficulty === 'menengah' ? 0.14 : 0.05);
  let failChance = baseFail - (statVal - 55) * 0.004 + (char.stress >= 85 ? 0.12 : char.stress >= 70 ? 0.05 : 0);
  if (action.isIllegal) {
    failChance += (country.politics.ruleOfLaw - country.politics.corruption) * 0.004;
  }
  const successOdds = clamp(1 - clamp(failChance, 0.04, 0.8), 0.2, 0.96);
  const perfGain = action.isIllegal ? 0 : difficulty === 'tinggi' ? 14 : difficulty === 'menengah' ? 8 : 4;
  const isMajorIssue = action.isMajorIssue ?? (difficulty === 'tinggi' && !action.isIllegal);

  return { difficulty, statLabel, successOdds, perfGain, isMajorIssue };
}

function applyNewsToSocialSpillover(
  char: GameState['character'],
  year: number,
  headline: string,
  isPositive: boolean
): { note: string; followerDelta: number } {
  const sm = char.socialMedia;
  if (!sm || !sm.isActive) return { note: '', followerDelta: 0 };
  if ((char.prisonYearsLeft ?? 0) > 0 && !char.prisonVipCell) return { note: '', followerDelta: 0 };

  const appeal = clamp(
    Math.round(
      35 +
        char.reputation * 0.35 +
        char.smarts * 0.15 +
        (char.looks ?? 55) * 0.1 +
        sm.engagement * 0.25 +
        randRange(-10, 12)
    ),
    15,
    98
  );
  const baseScale = Math.max(40, Math.round(sm.followers * 0.055));
  const rawDelta = Math.round(baseScale * (0.45 + appeal / 90));
  const followerDelta = isPositive ? Math.max(25, rawDelta) : -Math.max(15, Math.round(rawDelta * 0.45));
  const likes = Math.max(18, Math.round((sm.followers * 0.04 + 65) * (appeal / 60)));
  const comments = Math.max(5, Math.round(likes * (isPositive ? 0.12 : 0.28)));
  const reposts = Math.max(3, Math.round(likes * 0.09));

  const nextSm = {
    ...sm,
    followers: Math.max(0, sm.followers + followerDelta),
    engagement: clamp(sm.engagement + (appeal >= 70 ? 8 : 4), 0, 100),
    sentiment: clamp(sm.sentiment + (isPositive ? 6 : -10), 0, 100),
    postsCount: (sm.postsCount ?? 0) + 1,
    recentPosts: [
      {
        id: `post_${uid()}`,
        year,
        style: (isPositive ? 'educational' : 'pr_clarify') as 'educational' | 'pr_clarify',
        caption: isPositive
          ? `[Sorotan Berita] ${headline} — terima kasih atas dukungan publik!`
          : `[Sorotan Berita] Ramai dibahas media soal "${headline}". Publik menuntut penjelasan.`,
        likes,
        comments,
        reposts,
        topCommentHandle: isPositive ? '@warga_nusantara' : '@pengamat_kritis',
        topCommentText: isPositive
          ? 'Keren banget kiprahnya sampai masuk berita nasional! Salut 🔥'
          : 'Wah rame banget di berita hari ini, coba kasih klarifikasi yang jelas dong.',
        mood: (isPositive ? (appeal >= 72 ? 'viral' : 'good') : 'backlash') as 'viral' | 'good' | 'backlash',
      },
      ...(sm.recentPosts ?? []),
    ].slice(0, 15),
    interactions: [
      {
        id: `int_${uid()}`,
        createdYear: year,
        kind: (isPositive ? 'praise' : 'criticism') as 'praise' | 'criticism',
        fromHandle: isPositive ? '@forum_publik_id' : '@kritik_tajam',
        message: isPositive
          ? `Berita tentang "${headline}" sedang trending di lini masa! Banyak pengikut ingin mendengar cerita di baliknya.`
          : `Isu "${headline}" jadi bahan perdebatan panas di komentar Anda. Netizen menunggu respon Anda.`,
      },
      ...(sm.interactions ?? []),
    ].slice(0, 8),
  };
  char.socialMedia = nextSm;

  const sign = followerDelta >= 0 ? '+' : '';
  const note = ` 📱 Imbas ke Sosmed: berita ini ${appeal >= 72 ? 'viral di lini masa' : 'ramai dibahas'} (${sign}${followerDelta.toLocaleString()} follower, ${likes.toLocaleString()} suka).`;
  return { note, followerDelta };
}

function performCareerActionRaw(state: GameState, actionId: string): GameState {
  const def = getCareerDef(state.character.careerId);
  const action = def?.actions.find((a) => a.id === actionId);
  if (!action) return state;
  if (!isCareerActionAllowedForTier(action, state.character.careerTier)) {
    return { ...state, lastActionFeedback: `Aksi "${action.label}" tidak sesuai dengan kewenangan jenjang jabatan Anda saat ini.` };
  }

  const char = {
    ...state.character,
    socialMedia: state.character.socialMedia ? { ...state.character.socialMedia } : undefined,
  };
  const country = state.countries[char.countryId];
  const cost = action.cost ?? 0;
  if (char.money < cost) {
    return { ...state, lastActionFeedback: `Dana tidak cukup ($${cost.toLocaleString()}).` };
  }
  char.money -= cost;

  const meta = getCareerActionMeta(state, action);
  const failed = Math.random() > meta.successOdds;
  let nextNews = state.news ?? [];

  if (failed) {
    if (char.careerId === 'politician') {
      char.approvalRating = clamp((char.approvalRating ?? 55) - randRange(5, 11), 0, 100);
    }
    const perfPenalty = meta.difficulty === 'tinggi' ? 6 : meta.difficulty === 'menengah' ? 4 : 2;
    char.careerPerformance = clamp((char.careerPerformance ?? 50) - perfPenalty, 0, 100);
    char.heat = clamp(char.heat + (action.isIllegal ? randRange(12, 20) : meta.difficulty === 'tinggi' ? randRange(4, 9) : randRange(0, 3)), 0, 100);
    char.reputation = clamp(char.reputation - (meta.difficulty === 'tinggi' ? randRange(5, 10) : randRange(2, 5)), 0, 100);
    char.stress = clamp(char.stress + (meta.difficulty === 'tinggi' ? randRange(6, 10) : randRange(3, 6)), 0, 100);
    if (action.id === 'pol_raid' || action.id === 'pol_anti_cartel' || action.id === 'crim_heist' || action.id === 'mil_special_ops') {
      char.health = clamp(char.health - randRange(4, 10), 0, 100);
      if (Math.random() < 0.35) char.hasScar = true;
    }
    if (char.careerId === 'entrepreneur') {
      if (action.id === 'ent_go_public') {
        char.money -= 65000;
        char.prestige = clamp((char.prestige ?? 10) - 8, 0, 100);
        char.reputation = clamp(char.reputation - 8, 0, 100);
        char.heat = clamp(char.heat + 12, 0, 100);
        char.stress = clamp(char.stress + 8, 0, 100);
      } else if (action.id === 'ent_hostile_ma') {
        char.money -= 35000;
        char.prestige = clamp((char.prestige ?? 10) - 5, 0, 100);
        char.reputation = clamp(char.reputation - 6, 0, 100);
        char.heat = clamp(char.heat + 14, 0, 100);
        char.stress = clamp(char.stress + 6, 0, 100);
      } else if (action.id === 'ent_gov_tender') {
        char.money -= 12000;
        char.heat = clamp(char.heat + 10, 0, 100);
        char.reputation = clamp(char.reputation - 5, 0, 100);
      } else if (action.id === 'ent_expand' || action.id === 'ent_ipo_launch') {
        const extraLoss = randRange(8000, 16000);
        char.money -= extraLoss;
        char.prestige = clamp((char.prestige ?? 10) - 3, 0, 100);
        char.heat = clamp(char.heat + 5, 0, 100);
      }
    }

    let text = action.failText ?? 'Aksi gagal dan menimbulkan konsekuensi!';
    const failSynergy = applyPoliticalActionSynergy(char, action.id, false);
    if (failSynergy.length > 0) text += ` (${failSynergy.join(', ')})`;
    if (meta.isMajorIssue || action.isIllegal) {
      const headline = action.isIllegal
        ? `Skandal! Dugaan Pelanggaran ${char.name} Terbongkar ke Publik`
        : `Sorotan Media: ${action.label} oleh ${char.name} Tuai Evaluasi`;
      const failArt: NewsArticle = {
        id: `news_${uid()}`,
        year: state.currentYear,
        kind: 'current',
        category: char.careerId === 'politician' || action.isIllegal ? 'politics' : 'public',
        headline,
        summary: text,
        source: getCountryFlavor(country.id).newspaperTitle,
      };
      nextNews = [failArt, ...nextNews].slice(0, 16);
      const spill = applyNewsToSocialSpillover(char, state.currentYear, headline, false);
      text += spill.note;
    }

    return {
      ...state,
      character: char,
      news: nextNews,
      currentMood: 'danger',
      lastActionFeedback: text,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'career',
          title: `${action.label} (Gagal)`,
          detail: text,
          mood: 'bad',
        },
        ...state.timeline,
      ],
    };
  }

  if (!action.isIllegal) {
    char.careerPerformance = clamp((char.careerPerformance ?? 50) + meta.perfGain, 0, 100);
  }
  const ef = action.effects;
  if (ef.money) char.money += randRange(ef.money[0], ef.money[1]);
  if (ef.health) char.health = clamp(char.health + randRange(ef.health[0], ef.health[1]), 0, 100);
  if (ef.happiness) char.happiness = clamp(char.happiness + randRange(ef.happiness[0], ef.happiness[1]), 0, 100);
  if (ef.smarts) char.smarts = clamp(char.smarts + randRange(ef.smarts[0], ef.smarts[1]), 0, 100);
  if (ef.stress) {
    const ds = randRange(ef.stress[0], ef.stress[1]);
    char.stress = clamp(char.stress + (ds > 0 ? Math.max(1, Math.round(ds * 0.75)) : ds), 0, 100);
  }
  if (ef.reputation) char.reputation = clamp(char.reputation + randRange(ef.reputation[0], ef.reputation[1]), 0, 100);
  if (ef.heat) char.heat = clamp(char.heat + randRange(ef.heat[0], ef.heat[1]), 0, 100);
  if (ef.addFlag) char.flags = Array.from(new Set([...char.flags, ef.addFlag]));
  if (action.id === 'lec_publish_journal') {
    char.papersPublished = (char.papersPublished ?? 0) + 1;
  }
  let polarNote = '';
  if (char.careerId === 'politician') {
    const curApp = char.approvalRating ?? 35;
    if (action.isIllegal) {
      char.approvalRating = applyApprovalDelta(curApp, -randRange(7, 13), false);
    } else if (!meta.isMajorIssue && Math.random() < 0.18) {
      const dip = -randRange(1, 2);
      char.approvalRating = applyApprovalDelta(curApp, dip, false);
      polarNote = ' (Sebagian pengamat menilai langkah ini sekadar pencitraan, Acceptance sedikit terkoreksi)';
    } else {
      const rawGain = meta.difficulty === 'tinggi' ? randRange(4, 7) : meta.difficulty === 'menengah' ? randRange(2, 5) : randRange(1, 3);
      char.approvalRating = applyApprovalDelta(curApp, rawGain, meta.isMajorIssue);
    }
  }

  const winSynergy = applyPoliticalActionSynergy(char, action.id, true);
  let successMsg = `${action.successText}${meta.perfGain > 0 ? ` (Kinerja +${meta.perfGain})` : ''}${winSynergy.length > 0 ? ` [${winSynergy.join(' · ')}]` : ''}${polarNote}`;
  if (meta.isMajorIssue) {
    const headline = `${char.name} Jadi Sorotan Nasional Lewat "${action.label}"`;
    const newsArt: NewsArticle = {
      id: `news_${uid()}`,
      year: state.currentYear,
      kind: 'current',
      category:
        char.careerId === 'politician'
          ? 'politics'
          : char.careerId === 'entrepreneur'
            ? 'economy'
            : char.careerId === 'doctor'
              ? 'health'
              : 'public',
      headline,
      summary: action.successText,
      source: getCountryFlavor(country.id).newspaperTitle,
    };
    nextNews = [newsArt, ...nextNews].slice(0, 16);
    const spill = applyNewsToSocialSpillover(char, state.currentYear, headline, true);
    successMsg += ` 📰 Masuk Berita Nasional!${spill.note}`;
  }

  return {
    ...state,
    character: char,
    news: nextNews,
    currentMood: 'happy',
    lastActionFeedback: successMsg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'career',
        title: action.label,
        detail: successMsg,
        mood: 'good',
      },
      ...state.timeline,
    ],
  };
}

export function tradeAsset(
  state: GameState,
  assetId: string,
  action: 'buy' | 'sell',
  units: number
): GameState {
  const asset = MARKETS_DATA.find((a) => a.id === assetId);
  if (!asset || units <= 0) return state;
  const country = state.countries[state.character.countryId];
  if (asset.requiresLaw && !country.laws[asset.requiresLaw]) {
    return {
      ...state,
      lastActionFeedback: `Perdagangan ${asset.name} dilarang oleh hukum di ${country.name}!`,
    };
  }

  const price = state.marketPrices[assetId] ?? asset.basePrice;
  const totalCost = price * units;
  const char = { ...state.character };
  const portfolio = state.portfolio.map((p) => ({ ...p }));
  const existingIdx = portfolio.findIndex((p) => p.assetId === assetId);

  if (action === 'buy') {
    if (char.money < totalCost) {
      return { ...state, lastActionFeedback: `Saldo kas tidak cukup untuk membeli ${units} ${asset.symbol}.` };
    }
    char.money -= totalCost;
    if (existingIdx >= 0) {
      const h = portfolio[existingIdx];
      const newUnits = Number((h.units + units).toFixed(2));
      h.avgBuyPrice = Math.round((h.units * h.avgBuyPrice + totalCost) / newUnits);
      h.units = newUnits;
    } else {
      portfolio.push({ assetId, units: Number(units.toFixed(2)), avgBuyPrice: price });
    }
    return {
      ...state,
      character: char,
      portfolio,
      lastActionFeedback: `Membeli ${units} ${asset.symbol} seharga $${totalCost.toLocaleString()}.`,
    };
  } else {
    if (existingIdx < 0 || portfolio[existingIdx].units + 1e-6 < units) {
      return { ...state, lastActionFeedback: `Kepemilikan ${asset.symbol} tidak mencukupi.` };
    }
    char.money += totalCost;
    portfolio[existingIdx].units = Number(Math.max(0, portfolio[existingIdx].units - units).toFixed(2));
    const cleaned = portfolio.filter((p) => p.units > 0.001);
    return {
      ...state,
      character: char,
      portfolio: cleaned,
      lastActionFeedback: `Menjual ${units} ${asset.symbol} senilai $${totalCost.toLocaleString()}.`,
    };
  }
}

export function migrateCountry(state: GameState, targetCountryId: string): GameState {
  if (targetCountryId === state.character.countryId) return state;
  const target = state.countries[targetCountryId];
  if (!target) return state;
  const migrationCost = 8000;
  if (state.character.money < migrationCost) {
    return { ...state, lastActionFeedback: `Butuh $${migrationCost.toLocaleString()} untuk biaya migrasi.` };
  }

  const char = {
    ...state.character,
    countryId: targetCountryId,
    money: state.character.money - migrationCost,
    careerId: 'unemployed' as CareerId,
    careerTier: 0,
    reputation: Math.max(15, Math.round(state.character.reputation * 0.65)),
    heat: Math.max(0, state.character.heat - 35),
  };

  return {
    ...state,
    character: char,
    lastActionFeedback: `Anda resmi bermigrasi ke ${target.name}. Hukum dan ekonomi baru kini berlaku!`,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'politics',
        title: `Migrasi ke ${target.name}`,
        detail: `Berpindah negara dengan biaya $${migrationCost.toLocaleString()}. Karier dimulai ulang di yurisdiksi baru.`,
        mood: 'neutral',
      },
      ...state.timeline,
    ],
  };
}

export function startBillProposal(state: GameState, lawKey: LawKey, billName: string): GameState {
  const country = state.countries[state.character.countryId];
  const targetValue = !country.laws[lawKey];
  const baseSupport = Math.round(
    country.politics.factions.reduce((s, f) => s + (f.loyalty >= 50 ? f.seats : f.seats * 0.3), 0)
  );

  const crisis: ActiveCrisis = {
    type: 'PARLIAMENT_BILL',
    title: `Sidang RUU: ${billName}`,
    description: `Mengubah status hukum menjadi ${targetValue ? 'LEGAL / AKTIF' : 'DILARANG / DICABUT'}. Pilih jalur Sistemis (lobi DPR) atau Non-Sistemis (dekret/suap).`,
    quarter: 1,
    maxQuarters: 4,
    progress: clamp(baseSupport, 15, 70),
    bill: {
      lawKey,
      targetValue,
      billName,
      systemicScore: 100,
      legitimacyCost: 0,
    },
  };

  return {
    ...state,
    timeScale: 'QUARTER',
    currentQuarter: 1,
    activeCrisis: crisis,
    currentMood: 'tense',
    lastActionFeedback: `Dynamic Zoom aktif! Pembahasan RUU "${billName}" dimulai di parlemen.`,
  };
}

export function executeCrisisAction(
  state: GameState,
  action:
    | 'systemic_lobby'
    | 'systemic_concession'
    | 'nonsystemic_decree'
    | 'nonsystemic_bribe'
    | 'election_campaign'
    | 'election_black'
    | 'election_rally'
    | 'election_ad'
    | 'election_coalition'
    | 'election_prep'
    | 'election_noop'
    | 'deputy_complement_base'
    | 'deputy_debate'
    | 'deputy_coalition_guard'
    | 'deputy_damage_control'
    | 'deputy_overshadow'
): GameState {
  if (!state.activeCrisis) return state;
  const crisis = { ...state.activeCrisis };
  const char = { ...state.character };
  const country = JSON.parse(JSON.stringify(state.countries[char.countryId])) as Country;

  let feedback = '';

  if (crisis.type === 'PARLIAMENT_BILL' && crisis.bill) {
    if (action === 'systemic_lobby') {
      const gain = randRange(8, 16) + Math.round((char.smarts - 50) * 0.15);
      crisis.progress = clamp(crisis.progress + gain, 0, 100);
      char.stress = clamp(char.stress + 5, 0, 100);
      feedback = `Lobi konstitusional menambah dukungan fraksi (+${gain}%). Stabilitas terjaga.`;
    } else if (action === 'systemic_concession') {
      const gain = randRange(14, 24);
      crisis.progress = clamp(crisis.progress + gain, 0, 100);
      country.economy.taxRate = clamp(Number((country.economy.taxRate - 0.01).toFixed(3)), 0.08, 0.55);
      feedback = `Konsesi anggaran berhasil mengamankan dukungan besar di DPR (+${gain}%).`;
    } else if (action === 'nonsystemic_decree') {
      crisis.progress = 100;
      country.politics.stability = clamp(country.politics.stability - 18, 0, 100);
      country.politics.publicTrust = clamp(country.politics.publicTrust - 15, 0, 100);
      char.heat = clamp(char.heat + 20, 0, 100);
      char.approvalRating = clamp((char.approvalRating ?? 55) - 18, 0, 100);
      feedback = 'DEKRET DARURAT! Anda memotong prosedur DPR. RUU langsung berlaku, namun stabilitas anjlok dan protes merebak!';
    } else if (action === 'nonsystemic_bribe') {
      const gain = randRange(22, 34);
      crisis.progress = clamp(crisis.progress + gain, 0, 100);
      char.money -= 25000;
      country.politics.corruption = clamp(country.politics.corruption + 6, 0, 100);
      char.heat = clamp(char.heat + 15, 0, 100);
      feedback = `Transaksi gelap mengamankan suara fraksi (+${gain}%), namun korupsi & heat meningkat.`;
    }

    // Check bill resolution
    if (crisis.progress >= 60 || crisis.quarter >= crisis.maxQuarters) {
      const passed = crisis.progress >= 55;
      if (passed) {
        country.laws[crisis.bill.lawKey] = crisis.bill.targetValue;
        char.lawsChangedCount += 1;
        char.reputation = clamp(char.reputation + 6, 0, 100);
        char.approvalRating = clamp((char.approvalRating ?? 55) + 6, 0, 100);
      }
      const nextState = advanceTime({
        ...state,
        character: char,
        countries: { ...state.countries, [country.id]: country },
        activeCrisis: null,
        timeScale: 'YEAR',
      });
      return {
        ...nextState,
        lastActionFeedback: passed
          ? `RUU "${crisis.bill.billName}" RESMI DISAHKAN! (${feedback})`
          : `RUU "${crisis.bill.billName}" GAGAL di parlemen.`,
        timeline: [
          {
            id: uid(),
            year: nextState.currentYear,
            age: nextState.character.age,
            type: 'politics',
            title: passed ? `RUU Disahkan: ${crisis.bill.billName}` : `RUU Ditolak: ${crisis.bill.billName}`,
            detail: feedback,
            mood: passed ? 'good' : 'bad',
          },
          ...nextState.timeline,
        ],
      };
    }
  } else if (crisis.type === 'ELECTION') {
    if (action === 'election_campaign') {
      const gain = randRange(7, 15) + Math.round((char.reputation - 50) * 0.15);
      crisis.progress = clamp(crisis.progress + gain, 0, 100);
      char.money -= 5000;
      char.stress = clamp(char.stress + 5, 0, 100);
      feedback = `Kampanye terbuka sukses menaikkan elektabilitas (+${gain}%).`;
    } else if (action === 'election_black') {
      const gain = randRange(12, 22);
      crisis.progress = clamp(crisis.progress + gain, 0, 100);
      char.money -= 12000;
      char.heat = clamp(char.heat + 12, 0, 100);
      feedback = `Operasi politik uang & kampanye gelap mendongkrak suara (+${gain}%), tapi risiko skandal naik.`;
    } else if (action === 'election_rally') {
      const gain = randRange(6, 12);
      crisis.progress = clamp(crisis.progress + gain, 0, 100);
      char.money -= 2000;
      char.health = clamp(char.health - 3, 0, 100);
      char.stress = clamp(char.stress + 6, 0, 100);
      feedback = `Blusukan menyapa warga menaikkan elektabilitas (+${gain}%), tapi menguras tenaga.`;
    } else if (action === 'election_ad') {
      const uses = crisis.adUses ?? 0;
      const f = [1, 0.6, 0.35][Math.min(uses, 2)];
      const gain = Math.round(randRange(8, 14) * f);
      crisis.progress = clamp(crisis.progress + gain, 0, 100);
      crisis.adUses = uses + 1;
      char.money -= 8000;
      feedback = `Iklan & baliho menambah suara (+${gain}%)${f < 1 ? ' — publik mulai jenuh, efek menurun' : ''}.`;
    } else if (action === 'election_coalition') {
      const gain = randRange(8, 13);
      crisis.progress = clamp(crisis.progress + gain, 0, 100);
      char.publicEthics = clamp((char.publicEthics ?? 85) - 3, 0, 100);
      char.stress = clamp(char.stress + 3, 0, 100);
      if (!char.flags.includes('coalition_debt')) char.flags = [...char.flags, 'coalition_debt'];
      feedback = `Koalisi partai memperluas dukungan (+${gain}%), namun Anda berutang budi politik.`;
    } else if (action === 'election_prep') {
      crisis.prep = Math.min(45, (crisis.prep ?? 0) + 15);
      char.stress = clamp(char.stress + 4, 0, 100);
      char.money -= 1500;
      feedback = `Latihan debat bersama tim ahli (kesiapan debat ${crisis.prep}). Satu kuartal terpakai, suara tidak bertambah.`;
    } else if (action === 'deputy_complement_base') {
      const gain = randRange(5, 9) + Math.round((char.reputation - 50) * 0.08);
      crisis.progress = clamp(crisis.progress + gain, 0, 100);
      crisis.ticketSolidarity = clamp((crisis.ticketSolidarity ?? 75) + 4, 0, 100);
      char.money -= 2500;
      char.stress = clamp(char.stress + 4, 0, 100);
      feedback = `Garap basis suara pelengkap sukses menambal segmen lemah ${crisis.partnerName ?? 'Calon Kepala'} (+${gain}% suara tiket, Soliditas +4).`;
    } else if (action === 'deputy_debate') {
      const gain = randRange(4, 10) + Math.round((char.smarts - 55) * 0.12);
      crisis.progress = clamp(crisis.progress + gain, 0, 100);
      crisis.ticketSolidarity = clamp((crisis.ticketSolidarity ?? 75) + 3, 0, 100);
      char.stress = clamp(char.stress + 5, 0, 100);
      feedback = `Penampilan taktis Anda di Debat Khusus Wakil memperkuat citra pasangan (+${gain}% suara tiket, Soliditas +3).`;
    } else if (action === 'deputy_coalition_guard') {
      const gain = randRange(3, 6);
      crisis.progress = clamp(crisis.progress + gain, 0, 100);
      crisis.ticketSolidarity = clamp((crisis.ticketSolidarity ?? 75) + 10, 0, 100);
      char.money -= 4000;
      char.stress = clamp(char.stress + 3, 0, 100);
      feedback = `Konsolidasi partai pendukung berhasil menjaga mesin koalisi tetap solid (+${gain}% suara, Soliditas +10).`;
    } else if (action === 'deputy_damage_control') {
      const gain = randRange(4, 8);
      crisis.progress = clamp(crisis.progress + gain, 0, 100);
      crisis.ticketSolidarity = clamp((crisis.ticketSolidarity ?? 75) + 12, 0, 100);
      char.heat = clamp(char.heat + 5, 0, 100);
      char.stress = clamp(char.stress + 6, 0, 100);
      feedback = `Anda pasang badan di media meredam serangan terhadap ${crisis.partnerName ?? 'Calon Kepala'} (+${gain}% suara tiket, Soliditas +12, Heat +5).`;
    } else if (action === 'deputy_overshadow') {
      const gain = randRange(2, 5);
      crisis.progress = clamp(crisis.progress + gain, 0, 100);
      crisis.ticketSolidarity = clamp((crisis.ticketSolidarity ?? 75) - 14, 0, 100);
      char.reputation = clamp(char.reputation + 4, 0, 100);
      char.stress = clamp(char.stress + 4, 0, 100);
      feedback = `Manuver panggung pribadi menaikkan profil Anda (Rep +4, +${gain}% suara), tetapi memicu isu "Matahari Kembar" (Soliditas -14)!`;
    } else if (action === 'election_noop') {
      feedback = state.lastActionFeedback ?? '';
    }

    // Tekanan lawan: makin tinggi jabatan makin agresif.
    const solidarityPenalty = crisis.isDeputyRole && (crisis.ticketSolidarity ?? 75) < 45 ? 3 : 0;
    const drift = randRange(1, 2) + Math.floor((crisis.targetTier ?? 2) / 3) + solidarityPenalty;
    crisis.progress = clamp(crisis.progress - drift, 0, 100);

    if (crisis.quarter >= crisis.maxQuarters) {
      const solidarityAdj = crisis.isDeputyRole
        ? (crisis.ticketSolidarity ?? 75) >= 75
          ? 3
          : (crisis.ticketSolidarity ?? 75) < 45
            ? -4
            : 0
        : 0;
      const finalScore = clamp(crisis.progress + solidarityAdj, 0, 100);
      const won = finalScore >= (crisis.winThreshold ?? 51);
      let lostNote = '';
      const def = getCareerDef('politician')!;
      const targetTier = def.tiers.find((t) => t.tier === crisis.targetTier);
      if (won && targetTier) {
        if (char.careerId !== 'politician' && char.careerId !== 'unemployed') {
          char.previousCareers = Array.from(new Set([...char.previousCareers, char.careerId]));
        }
        char.careerId = 'politician';
        char.careerTier = targetTier.tier;
        char.peakPoliticalTier = Math.max(char.peakPoliticalTier ?? 0, targetTier.tier);
        char.peakCareerTitle = getPoliticalTierTitle(char.countryId, targetTier.tier, targetTier.title);
        char.isPoliticalElder = false;
        char.ministerPortfolio = undefined;
        char.reputation = clamp(char.reputation + 10, 0, 100);
        char.approvalRating = clamp(Math.max(char.approvalRating ?? 55, crisis.progress + 5), 40, 92);
        const winCountry = state.countries[char.countryId];
        char.officeTermYearsLeft =
          targetTier.tier >= 8 ? (winCountry.politics.presidentialTermYears ?? 5) : 5;
        char.officeTermsServed = crisis.isReelection ? (char.officeTermsServed ?? 1) + 1 : 1;
        char.kpkStage = 0;
        char.impeachmentRisk = 0;
        char.stateBudget = initStateBudgetForOffice(char, winCountry);
        char.politicalPartner = initPoliticalPartnerForOffice(
          char,
          winCountry,
          crisis.partnerName,
          crisis.partnerPartyName
        );
        char.activeCoalition = initActiveCoalitionForOffice(
          char,
          winCountry,
          crisis.coalitionSeatsPct,
          undefined,
          crisis.coalitionPartyNames
        );
        if (crisis.selectedPromiseIds && crisis.selectedPromiseIds.length > 0) {
          char.campaignPromises = createCampaignPromises(
            crisis.selectedPromiseIds as CampaignPromiseKey[],
            winCountry,
            state.currentYear,
            targetTier.tier
          );
        } else {
          char.campaignPromises = [];
        }
        populateOfficialContacts(char, 3);
      } else if (!won && crisis.isReelection) {
        char.previousCareers = Array.from(new Set([...char.previousCareers, 'politician' as CareerId]));
        char.careerId = 'unemployed';
        char.careerTier = 0;
        char.officeTermYearsLeft = undefined;
        char.officeTermsServed = undefined;
        char.ministerPortfolio = undefined;
        char.isPoliticalElder = true;
        lostNote = ' Anda kehilangan kursi dan purna tugas sebagai Tokoh Politik.';
      }
      const nextState = advanceTime({
        ...state,
        character: char,
        activeCrisis: null,
        timeScale: 'YEAR',
      });
      const localizedWinTitle = targetTier
        ? getPoliticalTierTitle(char.countryId, targetTier.tier, targetTier.title)
        : 'Pejabat Publik';
      const electionMilestone: MilestoneInfo | null = won && targetTier
        ? {
            badge: 'Pelantikan Jabatan',
            title: `Resmi Menjabat: ${localizedWinTitle}`,
            description: `Anda memenangkan kontestasi dengan ${crisis.progress}% suara dan resmi dilantik sebagai ${localizedWinTitle}.`,
            nextSteps: [
              'Masa bakti berjalan selama 5 tahun dengan aksi jabatan baru di menu Karier.',
              'Jaga Reputasi dan Etika Publik untuk mempertahankan dukungan rakyat.',
              'Anda bisa maju ke jabatan lain kapan saja selama syarat terpenuhi, atau pensiun sebagai Tokoh Politik.',
            ],
            ctaLabel: 'Buka Karier',
            ctaTab: 'career',
            ctaSubPage: 'careers',
          }
        : !won && crisis.isReelection
          ? {
              badge: 'Akhir Masa Jabatan',
              title: 'Kalah dalam Pemilu Ulang',
              description: `Perolehan suara Anda (${crisis.progress}%) belum mencapai ambang menang (${crisis.winThreshold ?? 51}%). Anda kini purna tugas sebagai Tokoh Politik.`,
              nextSteps: [
                'Status Tokoh Politik memberi honorarium tahunan & aksi pengaruh sesuai Reputasi Anda.',
                'Anda tetap dapat melakukan Comeback Pemilu atau melobi kursi Menteri di menu Negara.',
              ],
              ctaLabel: 'Lihat Status',
              ctaTab: 'career',
              ctaSubPage: 'careers',
            }
          : null;
      return {
        ...nextState,
        pendingMilestone: electionMilestone ?? nextState.pendingMilestone ?? null,
        lastActionFeedback: won
          ? `MENANG PEMILU (${crisis.progress}% suara)! Anda resmi dilantik sebagai ${targetTier?.title}.`
          : `KALAH PEMILU (${crisis.progress}% suara, butuh ${crisis.winThreshold ?? 51}%).${lostNote || ' Anda tetap di jabatan sebelumnya.'}`,
        timeline: [
          {
            id: uid(),
            year: nextState.currentYear,
            age: nextState.character.age,
            type: 'politics',
            title: won ? `Terpilih: ${targetTier?.title}` : 'Kalah dalam Pemilu',
            detail: `Perolehan suara akhir: ${crisis.progress}% (ambang ${crisis.winThreshold ?? 51}%).${lostNote}`,
            mood: won ? 'good' : 'bad',
          },
          ...nextState.timeline,
        ],
      };
    }
  }

  crisis.quarter += 1;
  const advanced = advanceTime({
    ...state,
    character: char,
    countries: { ...state.countries, [country.id]: country },
    activeCrisis: crisis,
  });

  return {
    ...advanced,
    lastActionFeedback: feedback,
  };
}

export function continueAsHeir(state: GameState, childId?: string): GameState {
  if (!state.obituary) return state;
  const livingChildren = (state.character.children ?? []).filter((c) => c.isAlive !== false);
  const chosenChild = childId ? livingChildren.find((c) => c.id === childId) : livingChildren[0];
  const fallbackHeir = state.character.heir;
  if (!chosenChild && !fallbackHeir) return state;

  const heirName = chosenChild ? chosenChild.name : fallbackHeir!.name;
  const heirGender: 'male' | 'female' = chosenChild ? chosenChild.gender : Math.random() < 0.5 ? 'male' : 'female';
  const heirAge = chosenChild ? chosenChild.age : fallbackHeir!.age;

  const legacyFlags = ['dynasty_heir'];
  if (state.character.peakCareerTitle.includes('Presiden') || state.character.peakCareerTitle.includes('Gubernur')) {
    legacyFlags.push('strong_party_backing');
  }
  const taxRate = state.obituary.inheritanceTaxRate ?? 0;
  const keepRatio = clamp(1 - taxRate, 0.5, 1);
  const inheritedPortfolio: PortfolioHolding[] = (state.portfolio ?? [])
    .map((h) => ({ ...h, units: Number((h.units * keepRatio).toFixed(3)) }))
    .filter((h) => h.units > 0.001);
  const inheritedCash = Math.max(0, Math.round(state.character.money * keepRatio)) + (chosenChild?.savings ?? 0);
  const nextState = createInitialGameState(
    heirName,
    state.character.countryId,
    heirGender,
    state.countries,
    {
      generation: state.generation + 1,
      startYear: state.currentYear,
      inheritedMoney: inheritedCash,
      inheritedPortfolio,
      inheritedMarketPrices: { ...state.marketPrices },
      legacyFlags,
      socialClass: state.obituary.netInheritance > 50000 ? 'upper' : 'middle',
      initialAge: Math.max(0, heirAge),
      dynastyHistory: state.dynastyHistory ?? [],
      forbesDynasties: state.forbesDynasties,
    }
  );

  // Inherit lifestyle assets, personal business network, angel stakes & wealth autopilot across generations
  const inheritedLifestyleAssets = (state.character.ownedLifestyleAssets ?? []).map((a) => ({ ...a }));
  if (inheritedLifestyleAssets.length > 0) {
    nextState.character.ownedLifestyleAssets = inheritedLifestyleAssets;
    nextState.character.prestige = getPrestigeProfile(nextState.character).prestige;
  }
  const inheritedBusinesses = (state.character.personalBusinesses ?? []).map((b) => ({
    ...b,
    managedByPro: true, // otomatis dikelola manajer sementara saat estafet generasi
  }));
  if (inheritedBusinesses.length > 0) {
    nextState.character.personalBusinesses = inheritedBusinesses;
  }
  const inheritedAngels = (state.character.angelInvestments ?? []).map((a) => ({ ...a }));
  if (inheritedAngels.length > 0) {
    nextState.character.angelInvestments = inheritedAngels;
  }
  if (state.character.wealthAutopilot) {
    nextState.character.wealthAutopilot = { ...state.character.wealthAutopilot };
  }
  if (state.character.endgameEmpire) {
    nextState.character.endgameEmpire = {
      ...state.character.endgameEmpire,
      megaprojects: state.character.endgameEmpire.megaprojects.map((m) => ({ ...m })),
      stateContracts: (state.character.endgameEmpire.stateContracts ?? []).map((c) => ({ ...c })),
    };
  }
  if ((state.character.hiredAdvisors ?? []).length > 0) {
    nextState.character.hiredAdvisors = [...(state.character.hiredAdvisors ?? [])];
  }

  // Inherit generational stigma & vendetta rival from previous generation's dark deeds
  const killedRival = (state.character.activeRivals ?? []).find((r) => !r.isAlive);
  if (killedRival) {
    nextState.character.dynastyStigma = `Keluarga ${killedRival.name} menyimpan dendam lintas generasi terhadap dinasti Anda.`;
    nextState.character.activeRivals = [
      {
        id: `riv_gen_${uid()}`,
        name: `Pewaris ${killedRival.name}`,
        role: 'Keluarga Rival Lintas Generasi',
        influence: 65,
        hostility: 72,
        ambition: 85,
        isAlive: true,
      },
    ];
  } else if (state.character.criminalRecord) {
    nextState.character.dynastyStigma = `Nama keluarga membawa bayang-bayang kasus hukum ${state.character.name}.`;
  }

  // Inherit Generational Vendettas (max 2 generations: Orang Tua -> Kakek/Nenek, then expires)
  const inheritedVendettas = (state.character.legacyVendettas ?? [])
    .filter((v) => !v.resolved && v.generationsLeft > 1)
    .map((v) => ({
      ...v,
      generationsLeft: v.generationsLeft - 1,
      victimRelation: 'Kakek/Nenek' as 'Orang Tua' | 'Kakek/Nenek',
      targetName: v.targetName.startsWith('Klan ') ? v.targetName : `Klan ${v.targetName}`,
    }));

  if (state.character.killedByRivalName) {
    inheritedVendettas.unshift({
      id: `vnd_${uid()}`,
      targetName: state.character.killedByRivalName,
      targetRole: 'Dalang Pembunuhan Pendahulu',
      victimName: state.character.name,
      victimRelation: 'Orang Tua',
      reason: `Dalang pembunuhan terencana terhadap orang tua Anda (${state.character.name}).`,
      generationsLeft: 2,
    });
  } else {
    const topHostileRival = (state.character.activeRivals ?? [])
      .filter((r) => r.isAlive && r.hostility >= 65)
      .sort((a, b) => b.hostility - a.hostility)[0];
    if (topHostileRival) {
      inheritedVendettas.unshift({
        id: `vnd_${uid()}`,
        targetName: topHostileRival.name,
        targetRole: topHostileRival.role,
        victimName: state.character.name,
        victimRelation: 'Orang Tua',
        reason: `Rival bebuyutan yang meneror dan menjatuhkan orang tua Anda (${state.character.name}).`,
        generationsLeft: 2,
      });
    }
  }
  if (inheritedVendettas.length > 0) {
    nextState.character.legacyVendettas = inheritedVendettas.slice(0, 3);
  }

  // Hydrate heir's actual parents from the deceased previous-generation character
  const prevChar = state.character;
  const otherName = chosenChild?.otherParentName ?? prevChar.partner?.name;
  const deceasedSpouse = (prevChar.deceasedNpcs ?? []).find(
    (d) => d.role === 'Pasangan' && (!otherName || d.name === otherName)
  );
  const livingPartnerMatches =
    prevChar.partner && (!otherName || prevChar.partner.name === otherName) ? prevChar.partner : null;
  const otherAlive = deceasedSpouse ? false : livingPartnerMatches ? true : Boolean(otherName);
  const otherAge = deceasedSpouse
    ? deceasedSpouse.ageAtDeath
    : livingPartnerMatches
      ? livingPartnerMatches.age
      : Math.max(heirAge + 24, prevChar.age - 1);
  const otherJob = livingPartnerMatches?.job ?? 'Wiraswasta';
  const prevJob = prevChar.peakCareerTitle || 'Tokoh Masyarakat';
  const prevCause = state.obituary.causeOfDeath || 'usia lanjut';

  if (prevChar.gender === 'male') {
    nextState.character.parents = {
      ...nextState.character.parents,
      fatherName: prevChar.name,
      fatherJob: prevJob,
      fatherAge: prevChar.age,
      fatherAlive: false,
      fatherDeathYear: state.currentYear,
      fatherDeathCause: prevCause,
      motherName: otherName ?? nextState.character.parents.motherName,
      motherJob: otherJob,
      motherAge: otherAge,
      motherAlive: otherAlive,
      motherDeathYear: deceasedSpouse?.year,
      motherDeathCause: deceasedSpouse?.cause,
      relationship: chosenChild ? clamp(chosenChild.relationship, 20, 100) : 75,
    };
  } else {
    nextState.character.parents = {
      ...nextState.character.parents,
      motherName: prevChar.name,
      motherJob: prevJob,
      motherAge: prevChar.age,
      motherAlive: false,
      motherDeathYear: state.currentYear,
      motherDeathCause: prevCause,
      fatherName: otherName ?? nextState.character.parents.fatherName,
      fatherJob: otherJob,
      fatherAge: otherAge,
      fatherAlive: otherAlive,
      fatherDeathYear: deceasedSpouse?.year,
      fatherDeathCause: deceasedSpouse?.cause,
      relationship: chosenChild ? clamp(chosenChild.relationship, 20, 100) : 75,
    };
  }

  if (chosenChild) {
    const nc = nextState.character;
    nc.smarts = clamp(chosenChild.smarts, 10, 100);
    nc.health = clamp(chosenChild.health, 20, 100);
    if (chosenChild.educationStage) {
      nc.educationStage = chosenChild.educationStage;
    }
    if (chosenChild.majorId && chosenChild.majorId !== 'none') {
      nc.universityMajor = chosenChild.majorId;
    }
    if ((chosenChild.degrees ?? []).length > 0) {
      nc.degrees = (chosenChild.degrees ?? []).map((title) => ({
        level: 'S1',
        major: chosenChild.majorId ?? 'law_politics',
        title,
        year: Math.max(1980, state.currentYear - Math.max(0, chosenChild.age - 22)),
      }));
    }
    if (chosenChild.careerId && chosenChild.careerId !== 'unemployed') {
      nc.careerId = chosenChild.careerId;
      nc.careerTier = Math.max(1, (chosenChild.careerTier ?? 0) + 1);
      nc.yearsInCareer = Math.max(1, Math.min(15, chosenChild.age - 21));
      if (chosenChild.careerTitle) {
        nc.peakCareerTitle = chosenChild.careerTitle;
      }
    }
    if (chosenChild.relationshipStatus === 'dating' || chosenChild.relationshipStatus === 'married') {
      const pGender: 'male' | 'female' = heirGender === 'male' ? 'female' : 'male';
      nc.partner = {
        name: chosenChild.partnerName ?? (pGender === 'female' ? 'Nadia' : 'Raka'),
        gender: pGender,
        age: chosenChild.partnerAge ?? Math.max(19, heirAge),
        job: 'Profesional',
        status: chosenChild.relationshipStatus,
        affection: randRange(72, 90),
        loyalty: randRange(70, 92),
        mood: randRange(70, 88),
        intimacyOpenness: randRange(45, 78),
        materialism: randRange(25, 65),
        yearsTogether: chosenChild.relationshipStatus === 'married' ? Math.max(1, heirAge - 23) : 1,
        isPregnant: false,
      };
    }
    const kidCount = chosenChild.childrenCount ?? 0;
    if (kidCount > 0) {
      nc.children = Array.from({ length: kidCount }, (_, i) => {
        const g: 'male' | 'female' = Math.random() < 0.5 ? 'male' : 'female';
        const cAge = Math.max(0, Math.min(heirAge - 21, randRange(1, Math.max(2, heirAge - 22)) - i * 2));
        return {
          id: uid(),
          name: `${randomChildFirstName(g)} ${(nc.name.split(' ').slice(-1)[0] || '').trim()}`.trim(),
          gender: g,
          age: Math.max(0, cAge),
          smarts: randRange(45, 80),
          health: randRange(70, 96),
          relationship: randRange(75, 95),
          otherParentName: nc.partner?.name,
          isAlive: true,
        };
      });
    }
  }

  return nextState;
}

export function askParentsForMoney(state: GameState): GameState {
  const char = { ...state.character, parents: { ...state.character.parents } };
  if (char.parents.fatherAlive === false && char.parents.motherAlive === false) {
    return { ...state, lastActionFeedback: 'Kedua orang tua Anda telah tiada.' };
  }
  if (char.age < 6) {
    return {
      ...state,
      lastActionFeedback: 'Kamu masih balita dan belum mengerti soal uang jajan.',
    };
  }
  const cooldownKey = `asked_parents_${state.currentYear}`;
  if (state.eventCooldowns[cooldownKey]) {
    return {
      ...state,
      lastActionFeedback: 'Kamu sudah meminta uang jajan tahun ini. Coba lagi tahun depan.',
    };
  }
  if (char.age > 30) {
    return {
      ...state,
      lastActionFeedback: 'Orang tua menolak dan mengingatkan bahwa di usia ini kamu seharusnya sudah mandiri.',
    };
  }

  const rel = char.parents.relationship;
  // Realistic approval chance by age & status
  let chance = 0.25 + rel * 0.006; // ~64%-80% for school kids
  if (char.age >= 18 && char.educationStage !== 'university') {
    chance -= 0.35; // adult not in uni -> much higher chance of refusal
  }
  if (char.age >= 24) {
    chance -= 0.25; // mature adult -> parents usually refuse
  }
  if (char.careerId !== 'unemployed' && char.money > 10000) {
    chance -= 0.3; // already earning & has savings
  }
  chance = clamp(chance, 0.08, 0.88);

  const nextCooldowns = { ...state.eventCooldowns, [cooldownKey]: state.currentYear };

  if (Math.random() < chance) {
    const ageScale = char.age < 12 ? 0.2 : char.age < 18 ? 0.45 : 0.7;
    const gift = Math.max(5, Math.round(char.parents.annualAllowance * ageScale * (0.4 + Math.random() * 0.5)));
    char.money += gift;
    char.parents.relationship = clamp(rel - 2, 0, 100);
    return {
      ...state,
      character: char,
      eventCooldowns: nextCooldowns,
      lastActionFeedback: `Orang tua memberimu uang tambahan sebesar $${gift.toLocaleString()}!`,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'finance',
          title: 'Uang Jajan / Bantuan Orang Tua',
          detail: `Ayah & Ibu memberimu tambahan $${gift.toLocaleString()}.`,
          mood: 'good',
        },
        ...state.timeline,
      ],
    };
  }

  char.parents.relationship = clamp(rel - 4, 0, 100);
  const refuseMsg =
    char.age >= 18
      ? 'Orang tua menolak. Mereka bilang kamu sudah cukup dewasa untuk mencari penghasilan sendiri.'
      : 'Orang tua menolak memberi uang jajan tambahan kali ini dan memintamu belajar hemat.';
  return {
    ...state,
    character: char,
    eventCooldowns: nextCooldowns,
    lastActionFeedback: refuseMsg,
  };
}

export function setHighSchoolTrack(state: GameState, track: 'ipa' | 'ips' | 'bahasa'): GameState {
  if (state.character.educationStage !== 'sma') {
    return { ...state, lastActionFeedback: 'Peminatan SMA hanya dapat dipilih saat menempuh jenjang SMA.' };
  }
  const labels = { ipa: 'IPA (Sains & Kedokteran)', ips: 'IPS (Hukum & Ekonomi)', bahasa: 'Bahasa & Seni' };
  return {
    ...state,
    character: {
      ...state.character,
      highSchoolTrack: track,
      highSchoolGpa: state.character.highSchoolGpa ?? clamp(Math.round(52 + state.character.smarts * 0.35), 45, 85),
    },
    lastActionFeedback: `Peminatan SMA ditetapkan ke jurusan ${labels[track]}.`,
  };
}

export function getUniversityAdmissionOdds(
  char: GameState['character'],
  majorId: UniversityMajor,
  level: DegreeLevel = 'S1',
  path: 'regular' | 'scholarship' | 'independent' = 'regular'
): number {
  const hsGpa = char.highSchoolGpa ?? clamp(Math.round(52 + char.smarts * 0.35), 45, 85);
  const honors = char.academicHonors ?? 0;
  const papers = char.papersPublished ?? 0;
  const cGpa = char.collegeGpa ?? 3.0;
  const luckBonus = ((char.luck ?? 50) - 50) * 0.12;

  if (level === 'S2' || level === 'S3') {
    const base =
      level === 'S3'
        ? 28 + (char.smarts - 60) * 0.8 + (cGpa - 3.0) * 28 + papers * 10 + luckBonus
        : 45 + (char.smarts - 55) * 0.7 + (cGpa - 2.8) * 22 + papers * 8 + luckBonus;
    const pathMod = path === 'scholarship' ? -18 + papers * 5 : path === 'independent' ? 22 : 0;
    return clamp(Math.round(base + pathMod), 10, 96);
  }

  // S1 selectivity by major
  const reqGpa = majorId === 'medicine' ? 78 : majorId === 'law_politics' || majorId === 'economics' ? 68 : 58;
  const reqSmarts = majorId === 'medicine' ? 72 : majorId === 'law_politics' || majorId === 'economics' ? 60 : 50;
  const trackMatch =
    (char.highSchoolTrack === 'ipa' && majorId === 'medicine') ||
    (char.highSchoolTrack === 'ips' && (majorId === 'law_politics' || majorId === 'economics')) ||
    (char.highSchoolTrack === 'bahasa' && (majorId === 'media_arts' || majorId === 'education'));
  const trackBonus = trackMatch ? 14 : char.highSchoolTrack ? -4 : 0;

  const base =
    52 +
    (hsGpa - reqGpa) * 1.15 +
    (char.smarts - reqSmarts) * 0.75 +
    honors * 7 +
    trackBonus +
    luckBonus;
  const pathMod = path === 'scholarship' ? -22 + honors * 6 : path === 'independent' ? 26 : 0;
  return clamp(Math.round(base + pathMod), 8, 96);
}

export function enrollUniversity(
  state: GameState,
  majorId: UniversityMajor,
  level: DegreeLevel = 'S1',
  path: 'regular' | 'scholarship' | 'independent' = 'regular'
): GameState {
  const major = UNIVERSITY_MAJORS.find((m) => m.id === majorId);
  if (!major) return state;
  const char = { ...state.character, parents: { ...state.character.parents } };
  const country = state.countries[char.countryId];
  const existing = char.degrees ?? (char.hasDegree ? [{ level: 'S1' as DegreeLevel, major: char.universityMajor, title: getDegreeTitle(char.universityMajor, 'S1'), year: state.currentYear }] : []);

  if (char.age < 18) {
    return { ...state, lastActionFeedback: 'Anda harus lulus SMA (usia minimal 18 tahun) untuk masuk kuliah.' };
  }
  if (char.educationStage === 'university') {
    return { ...state, lastActionFeedback: 'Anda sedang menempuh kuliah saat ini.' };
  }
  if (existing.some((d) => d.level === level && d.major === majorId)) {
    return { ...state, lastActionFeedback: `Anda sudah memiliki gelar ${level} untuk jurusan ${major.name}. Pilih jurusan lain atau jenjang lebih tinggi!` };
  }
  const hasS1 = existing.some((d) => d.level === 'S1') || char.hasDegree;
  const hasS2 = existing.some((d) => d.level === 'S2');
  if (level === 'S2' && !hasS1) {
    return { ...state, lastActionFeedback: 'Anda harus lulus S1 (Sarjana) terlebih dahulu sebelum mendaftar S2 (Magister).' };
  }
  if (level === 'S3' && !hasS2) {
    return { ...state, lastActionFeedback: 'Anda harus lulus S2 (Magister) terlebih dahulu sebelum mendaftar S3 (Doktoral).' };
  }

  const subsidyDiscount = 1 - country.economy.educationSubsidy / 130;
  const levelMultiplier = level === 'S3' ? 1.8 : level === 'S2' ? 1.35 : 1.0;
  const pathTuitionMult = path === 'scholarship' ? 0.2 : path === 'independent' ? 2.5 : 1.0;
  const finalTuition = Math.max(0, Math.round(major.tuition * levelMultiplier * subsidyDiscount * pathTuitionMult));

  // Orang tua membantu biaya S1 pertama jalur reguler/beasiswa jika sesuai saran
  const parentHelps =
    level === 'S1' && !hasS1 && path !== 'independent' && char.parents.suggestedMajor === majorId && char.parents.relationship >= 55;
  const playerCost = parentHelps ? 0 : finalTuition;

  if (playerCost > 0 && char.money < playerCost) {
    return {
      ...state,
      lastActionFeedback: `Biaya kuliah ${level} (${path === 'independent' ? 'Jalur Mandiri' : path === 'scholarship' ? 'Beasiswa' : 'Reguler'}) $${playerCost.toLocaleString()} tidak mencukupi.`,
    };
  }

  // Dynamic admission selection roll!
  const odds = getUniversityAdmissionOdds(char, majorId, level, path);
  const admitted = Math.random() * 100 < odds;
  if (!admitted) {
    const regFee = Math.min(char.money, 100);
    char.money -= regFee;
    char.stress = clamp(char.stress + 5, 0, 100);
    const pathName = path === 'scholarship' ? 'Beasiswa Prestasi' : path === 'independent' ? 'Mandiri' : 'Seleksi Reguler';
    const failMsg = `Seleksi ${pathName} ${level} ${major.name} GAGAL (peluang ${odds}%, biaya tes -$${regFee}). Tingkatkan Smarts/Rapor, pilih jurusan lain, atau coba Jalur Mandiri!`;
    return {
      ...state,
      character: char,
      lastActionFeedback: failMsg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'career', title: `Gagal Seleksi: ${major.name}`, detail: failMsg, mood: 'bad' },
        ...state.timeline,
      ],
    };
  }

  const duration = level === 'S1' ? 4 : level === 'S2' ? 2 : 3;
  char.money -= playerCost;
  char.educationStage = 'university';
  char.universityMajor = majorId;
  char.activeDegreeLevel = level;
  char.universityYearsLeft = duration;
  char.collegeGpa = Number(clamp(2.85 + (char.smarts - 50) * 0.008, 2.5, 3.45).toFixed(2));
  char.educator = generateEducatorForStage('university', char.countryId, char.gender);
  if (parentHelps) char.parents.relationship = clamp(char.parents.relationship + 10, 0, 100);

  const degLabel = getDegreeTitle(majorId, level);
  const pathTag = path === 'scholarship' ? 'Jalur Beasiswa 80%' : path === 'independent' ? 'Jalur Mandiri' : 'Seleksi Reguler';
  const msg = parentHelps
    ? `LOLOS (${odds}%)! Resmi kuliah S1 ${major.name} (${pathTag}, target ${degLabel}) — biaya ditanggung penuh orang tua.`
    : `LOLOS (${odds}%)! Resmi masuk ${level} ${major.name} (${pathTag}, target ${degLabel}, durasi ${duration} thn, biaya $${playerCost.toLocaleString()}).`;

  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    pendingMilestone: buildMilestone('university'),
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'career',
        title: `Masuk Kuliah: ${major.name}`,
        detail: msg,
        mood: 'good',
      },
      ...state.timeline,
    ],
  };
}

export function performSideHustle(state: GameState, hustleId: string): GameState {
  const hustle = SIDE_HUSTLES.find((h) => h.id === hustleId);
  if (!hustle) return state;
  const char = {
    ...state.character,
    activeSideHustleIds: [...(state.character.activeSideHustleIds ?? [])],
  };

  // Toggle off if already active
  if (char.activeSideHustleIds.includes(hustleId)) {
    char.activeSideHustleIds = char.activeSideHustleIds.filter((id) => id !== hustleId);
    return {
      ...state,
      character: char,
      lastActionFeedback: `Anda berhenti dari side hustle "${hustle.name}".`,
    };
  }

  const maxHustles = char.careerId === 'unemployed' ? 2 : 1;
  if (char.activeSideHustleIds.length >= maxHustles) {
    return {
      ...state,
      lastActionFeedback:
        char.careerId === 'unemployed'
          ? 'Maksimal 2 Side Hustle sekaligus! Hentikan salah satu terlebih dahulu.'
          : 'Saat sudah punya pekerjaan utama, maksimal hanya bisa menjalankan 1 Side Hustle (dan menguras kesehatan).',
    };
  }

  if (char.age < hustle.minAge) {
    return { ...state, lastActionFeedback: `Usia minimal untuk ${hustle.name} adalah ${hustle.minAge} tahun.` };
  }
  if (hustle.minSmarts && char.smarts < hustle.minSmarts) {
    return { ...state, lastActionFeedback: `Butuh Smarts minimal ${hustle.minSmarts} untuk ${hustle.name}.` };
  }
  const highEthicalOffice =
    (char.careerId === 'politician' && char.careerTier >= 2) ||
    (['judge', 'prosecutor', 'police', 'military'].includes(char.careerId) && char.careerTier >= 2);
  if (highEthicalOffice && (hustle.isIllegal || ['reseller', 'courier', 'content_creator'].includes(hustle.id))) {
    return {
      ...state,
      lastActionFeedback: `Kode etik jabatan Anda melarang menjalankan "${hustle.name}" karena konflik kepentingan. Hanya kegiatan akademik/teknis (Les Privat / Freelance) yang diperbolehkan.`,
    };
  }

  char.activeSideHustleIds.push(hustleId);
  if (hustleId === 'content_creator' && (!char.socialMedia || !char.socialMedia.isActive)) {
    char.socialMedia = {
      isActive: true,
      handle: buildDefaultHandle(char.name),
      niche: getRecommendedNiche(char),
      followers: randRange(40, 160),
      engagement: 65,
      sentiment: 72,
      postsCount: 1,
      verified: false,
      creatorRevenueLastYear: 0,
      interactions: [],
    };
  }
  const overworkWarn =
    char.careerId !== 'unemployed'
      ? ' (Peringatan: sambil kerja utama akan menguras Health tiap tahun!)'
      : char.activeSideHustleIds.length === 2
        ? ' (Peringatan: menjalankan 2 side hustle sekaligus mulai melelahkan!)'
        : '';
  const msg = `Mulai menjalankan "${hustle.name}"! Penghasilan masuk otomatis tiap siklus.${overworkWarn}`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'career',
        title: `Side Hustle Aktif: ${hustle.name}`,
        detail: msg,
        mood: hustle.isIllegal ? 'neutral' : 'good',
      },
      ...state.timeline,
    ],
  };
}

export function findPartner(state: GameState): GameState {
  const char = { ...state.character };
  if (char.age < 14) {
    return { ...state, lastActionFeedback: 'Usia minimal untuk mulai berpacaran adalah 14 tahun.' };
  }
  if (char.partner) {
    return { ...state, lastActionFeedback: `Kamu sudah berpasangan dengan ${char.partner.name}.` };
  }

  // Attractiveness & financial stability check (especially for adult males)
  const looks = char.looks ?? 60;
  let chance = 0.25 + looks * 0.0045 + char.reputation * 0.002;
  if (char.age >= 22) {
    const isStable = char.careerId !== 'unemployed' || char.money >= 15000;
    if (!isStable) {
      chance -= char.gender === 'male' ? 0.35 : 0.15;
    } else {
      chance += 0.12;
    }
  }
  chance = clamp(chance, 0.1, 0.92);

  if (Math.random() > chance) {
    char.happiness = clamp(char.happiness - 4, 0, 100);
    const reason =
      char.age >= 22 && char.careerId === 'unemployed' && char.gender === 'male'
        ? 'Gebetan menolak karena kamu dinilai belum cukup mapan secara karier/finansial.'
        : 'Usaha PDKT ditolak! Tingkatkan daya tarik (Looks), reputasi, atau kemapananmu.';
    return {
      ...state,
      character: char,
      lastActionFeedback: reason,
    };
  }

  const pGender = char.gender === 'male' ? 'female' : 'male';
  const pName = randomFullName(pGender, state.character.countryId);
  const pJobs = char.age < 18 ? ['Pelajar SMA'] : char.age < 22 ? ['Mahasiswa', 'Barista', 'Freelancer'] : ['Desainer', 'Dokter Muda', 'Akuntan', 'Guru', 'Manajer Pemasaran', 'Pengusaha Kafe'];

  const partner: PartnerState = {
    name: pName,
    gender: pGender,
    age: Math.max(14, char.age + randRange(-2, 2)),
    job: pJobs[Math.floor(Math.random() * pJobs.length)],
    status: 'dating',
    affection: randRange(58, 82),
    loyalty: randRange(35, 92),
    mood: randRange(55, 88),
    intimacyOpenness: randRange(25, 85),
    materialism: randRange(20, 85),
    yearsTogether: 0,
  };

  char.partner = partner;
  char.happiness = clamp(char.happiness + 8, 0, 100);
  const msg = `Resmi berpacaran dengan ${partner.name} (${partner.job})!`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Pacaran dengan ${partner.name}`, detail: msg, mood: 'good' },
      ...state.timeline,
    ],
  };
}

export interface DatingCandidate {
  id: string;
  name: string;
  gender: 'male' | 'female';
  age: number;
  job: string;
  careerId: CareerId;
  looks: number;
  loyalty: number;
  bio: string;
}

export function generateDatingCandidates(
  state: GameState,
  minAge?: number,
  maxAge?: number
): DatingCandidate[] {
  const char = state.character;
  const lo = Math.max(18, Math.min(85, minAge ?? Math.max(18, char.age - 3)));
  const hi = Math.max(lo, Math.min(90, maxAge ?? Math.max(lo + 2, char.age + 4)));
  const pGender = char.gender === 'male' ? 'female' : 'male';
  const jobs: { label: string; careerId: CareerId; bio: string }[] = [
    { label: 'Dokter Muda', careerId: 'doctor', bio: 'Sibuk jaga klinik, cari pasangan yang dewasa dan suportif.' },
    { label: 'Jurnalis Media', careerId: 'journalist', bio: 'Suka kopi, diskusi politik, dan jalan-jalan akhir pekan.' },
    { label: 'Pengusaha Kafe', careerId: 'entrepreneur', bio: 'Lagi bangun bisnis kecil, suka pasangan yang punya visi.' },
    { label: 'Guru & Pengajar', careerId: 'teacher', bio: 'Sabar, hangat, dan mendambakan keluarga harmonis.' },
    { label: 'Kreator & Artis', careerId: 'artist', bio: 'Enerjik, kreatif, dan suka mencoba hal-hal baru.' },
    { label: 'Perwira Polisi', careerId: 'police', bio: 'Disiplin dan tegas, mencari pasangan yang setia.' },
  ];

  return [0, 1, 2].map((idx) => {
    const pickJob = jobs[Math.floor(Math.random() * jobs.length)];
    const name = randomFullName(pGender, char.countryId);
    return {
      id: `${uid()}_${idx}`,
      name,
      gender: pGender,
      age: randRange(lo, hi),
      job: pickJob.label,
      careerId: pickJob.careerId,
      looks: randRange(50, 95),
      loyalty: randRange(40, 95),
      bio: pickJob.bio,
    };
  });
}

export function matchWithCandidate(state: GameState, candidate: DatingCandidate): GameState {
  const char = { ...state.character };
  if (char.age < 18) {
    return { ...state, lastActionFeedback: 'Aplikasi Biro Jodoh hanya untuk usia 18 tahun ke atas.' };
  }
  if (char.partner) {
    return { ...state, lastActionFeedback: `Kamu sudah berpasangan dengan ${char.partner.name}.` };
  }

  const looks = char.looks ?? 60;
  let chance = 0.25 + looks * 0.0045 + char.reputation * 0.002 - (candidate.looks - 65) * 0.004;
  if (char.age >= 22) {
    const isStable = char.careerId !== 'unemployed' || char.money >= 15000;
    if (!isStable) chance -= char.gender === 'male' ? 0.32 : 0.12;
    else chance += 0.12;
  }

  if (Math.random() > clamp(chance, 0.12, 0.92)) {
    char.happiness = clamp(char.happiness - 3, 0, 100);
    return {
      ...state,
      character: char,
      lastActionFeedback: `${candidate.name} belum merasa cocok dan melewati profilmu di Biro Jodoh.`,
    };
  }

  char.partner = {
    name: candidate.name,
    gender: candidate.gender,
    age: candidate.age,
    job: candidate.job,
    status: 'dating',
    affection: randRange(60, 84),
    loyalty: candidate.loyalty,
    mood: randRange(60, 90),
    intimacyOpenness: randRange(30, 88),
    materialism: randRange(20, 85),
    yearsTogether: 0,
  };
  char.happiness = clamp(char.happiness + 10, 0, 100);
  const msg = `IT'S A MATCH! Kamu dan ${candidate.name} (${candidate.job}) resmi berpacaran lewat Biro Jodoh!`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Match Biro Jodoh: ${candidate.name}`, detail: msg, mood: 'good' },
      ...state.timeline,
    ],
  };
}

export interface PartnerGift {
  id: string;
  name: string;
  cost: number;
  description: string;
  affectionGain: [number, number];
  moodGain: [number, number];
  opennessGain?: [number, number];
  loyaltyGain?: [number, number];
  luxuryTier?: boolean;
}

export const PARTNER_GIFTS: PartnerGift[] = [
  {
    id: 'love_letter',
    name: 'Surat Cinta & Pujian Tulus',
    cost: 0,
    description: 'Gratis! Sangat disukai pasangan yang romantis & tidak materialistis.',
    affectionGain: [3, 7],
    moodGain: [5, 10],
  },
  {
    id: 'flowers_coffee',
    name: 'Bunga & Kopi Favorit',
    cost: 35,
    description: 'Perhatian kecil yang manis untuk memperbaiki suasana hati.',
    affectionGain: [5, 9],
    moodGain: [8, 14],
  },
  {
    id: 'romantic_dinner',
    name: 'Makan Malam Romantis',
    cost: 250,
    description: 'Malam berkesan yang meningkatkan kedekatan dan keterbukaan.',
    affectionGain: [8, 14],
    moodGain: [10, 16],
    opennessGain: [5, 10],
  },
  {
    id: 'branded_watch',
    name: 'Tas / Jam Tangan Branded',
    cost: 1800,
    description: 'Hadiah mewah! Efek sangat besar untuk pasangan yang suka kemewahan.',
    affectionGain: [12, 18],
    moodGain: [12, 20],
    loyaltyGain: [4, 8],
    luxuryTier: true,
  },
  {
    id: 'luxury_trip',
    name: 'Liburan Mewah & Perhiasan',
    cost: 8500,
    description: 'Kejutan kelas atas yang melambungkan rasa sayang, mood, dan kesetiaan.',
    affectionGain: [18, 28],
    moodGain: [18, 28],
    opennessGain: [8, 15],
    loyaltyGain: [8, 14],
    luxuryTier: true,
  },
];

export function getPartnerStatusHint(p: PartnerState): string {
  const mood = p.mood ?? 70;
  const open = p.intimacyOpenness ?? 50;
  if (mood < 40) return 'Lagi bad mood & sensitif — coba hibur dengan kencan atau beri hadiah dulu.';
  if (p.affection < 45) return 'Merasa kurang diperhatikan — hubungan rawan retak jika dibiarkan.';
  if (p.loyalty < 45) return 'Terlihat agak menjaga jarak — perhatikan kesetiaan & beri perhatian ekstra.';
  if (p.affection >= 75 && p.status === 'dating') return 'Sangat menyayangimu dan tampak siap diajak ke jenjang tunangan!';
  if (mood >= 75 && open >= 65) return 'Suasana hati sedang sangat hangat dan terbuka untuk momen intim.';
  return 'Hubungan berjalan stabil dan nyaman.';
}

function givePartnerGiftRaw(state: GameState, giftId: string): GameState {
  if (!state.character.partner) return state;
  const gift = PARTNER_GIFTS.find((g) => g.id === giftId);
  if (!gift) return state;

  const p: PartnerState = { ...state.character.partner };
  const char = { ...state.character, partner: p as PartnerState | null };
  if (char.money < gift.cost) {
    return { ...state, lastActionFeedback: `Kas tidak cukup! Butuh $${gift.cost.toLocaleString()} untuk ${gift.name}.` };
  }

  char.money -= gift.cost;
  const mat = p.materialism ?? 50;
  const matBonus = gift.luxuryTier ? (mat >= 60 ? 1.35 : 1.0) : mat >= 70 && gift.cost === 0 ? 0.5 : 1.1;

  const affAdd = Math.round(randRange(gift.affectionGain[0], gift.affectionGain[1]) * matBonus);
  const moodAdd = Math.round(randRange(gift.moodGain[0], gift.moodGain[1]) * matBonus);
  p.affection = clamp(p.affection + affAdd, 0, 100);
  p.mood = clamp((p.mood ?? 70) + moodAdd, 0, 100);
  if (gift.opennessGain) {
    p.intimacyOpenness = clamp((p.intimacyOpenness ?? 50) + randRange(gift.opennessGain[0], gift.opennessGain[1]), 0, 100);
  }
  if (gift.loyaltyGain) {
    p.loyalty = clamp(p.loyalty + randRange(gift.loyaltyGain[0], gift.loyaltyGain[1]), 0, 100);
  }
  char.happiness = clamp(char.happiness + 4, 0, 100);

  const msg = `Memberi "${gift.name}" kepada ${p.name}: +${affAdd} Sayang, +${moodAdd} Mood!`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Hadiah untuk ${p.name}`, detail: msg, mood: 'good' },
      ...state.timeline,
    ],
  };
}

const HIGH_SCRUTINY_CAREERS: CareerId[] = ['politician', 'police', 'prosecutor', 'judge', 'military'];

function applyEthicsCareerSanction(
  char: GameState['character'],
  ethicsDrop: number,
  reason: string
): { sanctionNote: string; mood: 'bad' | 'neutral' } {
  const prevEthics = char.publicEthics ?? 85;
  const nextEthics = clamp(prevEthics - ethicsDrop, 0, 100);
  char.publicEthics = nextEthics;

  if (!HIGH_SCRUTINY_CAREERS.includes(char.careerId) || char.careerTier === 0) {
    return { sanctionNote: '', mood: 'neutral' };
  }

  const def = getCareerDef(char.careerId);
  const careerLabel = def?.name ?? 'Instansi';

  if (nextEthics < 35) {
    if (char.careerId === 'politician') {
      char.reputation = clamp(char.reputation - 12, 0, 100);
      char.approvalRating = clamp((char.approvalRating ?? 55) - 12, 0, 100);
      char.impeachmentRisk = clamp((char.impeachmentRisk ?? 0) + 22, 0, 100);
      return {
        sanctionNote: ` KRISIS ETIK (${careerLabel}): Etika publik anjlok akibat ${reason}! Desakan pemakzulan meningkat (Acceptance -12, Risiko Pemakzulan +22%).`,
        mood: 'bad',
      };
    }
    char.previousCareers = Array.from(new Set([...char.previousCareers, char.careerId]));
    char.careerId = 'unemployed';
    char.careerTier = 0;
    char.reputation = clamp(char.reputation - 20, 0, 100);
    return {
      sanctionNote: ` SIDANG ETIK (${careerLabel}): Anda dijatuhi sanksi PTDH / Dipecat Tidak Hormat akibat ${reason}!`,
      mood: 'bad',
    };
  }

  if (nextEthics < 60 && char.careerTier > 1) {
    if (char.careerId === 'politician') {
      char.reputation = clamp(char.reputation - 10, 0, 100);
      char.stress = clamp(char.stress + 8, 0, 100);
      return {
        sanctionNote: ` TEGURAN KERAS ETIK (${careerLabel}): Citra Anda terpukul keras akibat ${reason} — jaga etika atau terancam dimakzulkan/reshuffle!`,
        mood: 'bad',
      };
    }
    char.careerTier -= 1;
    const demotedTier = def?.tiers.find((t) => t.tier === char.careerTier);
    char.reputation = clamp(char.reputation - 10, 0, 100);
    return {
      sanctionNote: ` SIDANG ETIK (${careerLabel}): Anda dikenai DEMOSI / turun pangkat menjadi ${demotedTier?.title ?? 'Tier bawah'} akibat ${reason}!`,
      mood: 'bad',
    };
  }

  if (nextEthics < 70) {
    char.reputation = clamp(char.reputation - 5, 0, 100);
    char.stress = clamp(char.stress + 6, 0, 100);
    return {
      sanctionNote: ` Peringatan Keras Dewan Etik (${careerLabel}) terkait ${reason} — jaga perilaku atau terancam demosi/PTDH!`,
      mood: 'bad',
    };
  }

  return { sanctionNote: '', mood: 'neutral' };
}

function partnerActionRaw(
  state: GameState,
  action: 'date' | 'intimacy_safe' | 'intimacy_unsafe' | 'propose' | 'marry' | 'have_child' | 'weird_request' | 'cheat' | 'breakup'
): GameState {
  if (!state.character.partner) return state;
  const p: PartnerState = { ...state.character.partner };
  const char = {
    ...state.character,
    partner: p as PartnerState | null,
    exPartners: [...(state.character.exPartners ?? [])],
  };

  if (action === 'intimacy_safe' || action === 'intimacy_unsafe') {
    if (char.age < 18 || p.age < 18) {
      return { ...state, lastActionFeedback: 'Aksi keintiman hanya tersedia untuk usia dewasa (18+).' };
    }
    const isSafe = action === 'intimacy_safe';
    const mood = p.mood ?? 70;
    const open = p.intimacyOpenness ?? 50;
    const statusBonus = p.status === 'married' ? 28 : p.status === 'engaged' ? 14 : 0;
    const acceptChance = clamp((mood * 0.35 + p.affection * 0.35 + open * 0.3 + statusBonus - char.stress * 0.15) / 100, 0.08, 0.95);

    if (Math.random() > acceptChance) {
      p.mood = clamp(mood - 6, 0, 100);
      const reason =
        mood < 45
          ? `${p.name} menolak karena sedang lelah dan bad mood. Coba hibur atau beri hadiah dulu.`
          : open < 45 && p.status === 'dating'
            ? `${p.name} menolak karena belum cukup nyaman untuk hubungan intim saat masih pacaran.`
            : `${p.name} menolak ajakanmu kali ini dan ingin suasana yang lebih romantis dulu.`;
      return {
        ...state,
        character: char,
        lastActionFeedback: reason,
        timeline: [
          { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Ajakan Intim Ditolak (${p.name})`, detail: reason, mood: 'neutral' },
          ...state.timeline,
        ],
      };
    }

    const femaleAge = char.gender === 'female' ? char.age : p.age;
    const femaleBaseFert = char.gender === 'female' ? (char.fertility ?? 78) : (p.fertility ?? 78);
    const effFert = getEffectiveFertility(femaleAge, femaleBaseFert);
    const livingKids = (char.children ?? []).filter((c) => c.isAlive).length;
    const marriedBonus = p.status === 'married' ? 0.14 : 0;
    const pregnancyChance = isSafe
      ? clamp((effFert / 100) * 0.03, 0.005, 0.04)
      : clamp((effFert / 100) * 0.72 + marriedBonus, 0.1, 0.85);
    if (!p.isPregnant && livingKids < 6 && Math.random() < pregnancyChance) {
      // Trigger Pregnancy Decision Modal (not instant birth!)
      const pregEvent: GameEvent = {
        id: `pregnancy_${uid()}`,
        title: `Kabar Mengejutkan: Kehamilan!`,
        description: `Hubungan intim ${isSafe ? '(meski pakai pengaman)' : 'tanpa pengaman'} bersama ${p.name} berujung kehamilan. Apa keputusanmu?`,
        category: 'life',
        mood: 'tense',
        weight: 10,
        choices: [
          {
            id: 'pregnancy_keep_marry',
            label:
              p.status === 'married'
                ? 'Pertahankan & Siapkan Kelahiran Tahun Depan'
                : 'Pertahankan & Bertanggung Jawab (Menikah Dulu)',
            hint: 'Bayi akan lahir tahun depan (+1 Tahun); status menikah & tanggung jawab meningkat',
            outcomes: [
              {
                id: 'keep_ok',
                weight: 100,
                narrative:
                  p.status === 'married'
                    ? `Kalian menyambut kehamilan ini dengan penuh harap. Kelahiran diperkirakan tahun depan!`
                    : `Kamu bertanggung jawab dan resmi menikahi ${p.name} terlebih dahulu sambil menanti kelahiran tahun depan.`,
                effects: { happiness: [6, 12], stress: [6, 12], reputation: [3, 6] },
              },
            ],
          },
          {
            id: 'pregnancy_end',
            label: 'Tidak Pertahankan (Akhiri Kehamilan)',
            hint: 'Hindari tanggung jawab saat ini, berdampak berat ke Mood, Sayang, dan Stres',
            outcomes: [
              {
                id: 'end_ok',
                weight: 100,
                narrative: `Keputusan berat diambil. Hubungan dengan ${p.name} menjadi tegang dan penuh beban emosional.`,
                effects: { happiness: [-14, -8], stress: [10, 16] },
              },
            ],
          },
        ],
      };
      return {
        ...state,
        character: char,
        activeEvent: pregEvent,
        currentMood: 'tense',
      };
    }

    // Normal intimacy outcome
    p.affection = clamp(p.affection + randRange(6, 12), 0, 100);
    p.mood = clamp(mood + randRange(10, 16), 0, 100);
    p.intimacyOpenness = clamp(open + randRange(4, 8), 0, 100);
    char.happiness = clamp(char.happiness + randRange(8, 14), 0, 100);
    char.stress = clamp(char.stress - randRange(8, 15), 0, 100);
    const intimMsg = `Momen intim (${isSafe ? 'main aman' : 'tanpa pengaman'}) bersama ${p.name} berjalan hangat! (+Sayang, +Happy, -Stres)`;
    return {
      ...state,
      character: char,
      lastActionFeedback: intimMsg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Momen Intim bersama ${p.name}`, detail: intimMsg, mood: 'good' },
        ...state.timeline,
      ],
    };
  }

  if (action === 'date') {
    const cost = char.age < 18 ? 20 : 250;
    if (char.money < cost) return { ...state, lastActionFeedback: `Butuh $${cost} untuk kencan.` };
    char.money -= cost;
    p.affection = clamp(p.affection + randRange(6, 12), 0, 100);
    p.mood = clamp((p.mood ?? 70) + randRange(6, 12), 0, 100);
    char.happiness = clamp(char.happiness + 5, 0, 100);
    const dateMsg = `Kencan romantis dengan ${p.name} berjalan hangat (+Sayang, +Mood).`;
    return {
      ...state,
      character: char,
      lastActionFeedback: dateMsg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Kencan dengan ${p.name}`, detail: dateMsg, mood: 'good' },
        ...state.timeline,
      ],
    };
  }

  if (action === 'propose') {
    if (char.age < 20) return { ...state, lastActionFeedback: 'Usia minimal untuk melamar tunangan adalah 20 tahun.' };
    if (p.status !== 'dating') return state;
    const isStable = char.careerId !== 'unemployed' || char.money >= 25000;
    let acceptChance = p.affection / 100;
    if (char.gender === 'male' && !isStable) acceptChance -= 0.45;
    if (p.yearsTogether < 1) acceptChance -= 0.2;
    if (Math.random() > clamp(acceptChance, 0.05, 0.95)) {
      p.affection = clamp(p.affection - 10, 0, 100);
      char.happiness = clamp(char.happiness - 10, 0, 100);
      return {
        ...state,
        character: char,
        lastActionFeedback: `${p.name} MENOLAK lamaranmu! ${
          char.gender === 'male' && !isStable
            ? 'Ia ingin kamu lebih mapan dulu sebelum melangkah ke jenjang serius.'
            : 'Ia merasa hubungan kalian belum cukup kuat.'
        }`,
      };
    }
    p.status = 'engaged';
    p.affection = clamp(p.affection + 15, 0, 100);
    char.happiness = clamp(char.happiness + 12, 0, 100);
    const propMsg =
      char.gender === 'female'
        ? `${p.name} menangkap kodemu, berlutut, dan MELAMARMU! Kalian resmi bertunangan.`
        : `${p.name} MENERIMA lamaranmu! Kalian resmi bertunangan.`;
    return {
      ...state,
      character: char,
      lastActionFeedback: propMsg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Bertunangan dengan ${p.name}`, detail: propMsg, mood: 'good' },
        ...state.timeline,
      ],
    };
  }

  if (action === 'marry') {
    if (p.status !== 'engaged') return state;
    const cost = 3500;
    if (char.money < cost) return { ...state, lastActionFeedback: `Butuh $${cost.toLocaleString()} untuk biaya pernikahan.` };
    char.money -= cost;
    p.status = 'married';
    p.affection = clamp(p.affection + 12, 0, 100);
    char.flags = Array.from(new Set([...char.flags, 'is_married']));
    char.happiness = clamp(char.happiness + 15, 0, 100);
    return {
      ...state,
      character: char,
      lastActionFeedback: `Selamat! Kamu resmi MENIKAH dengan ${p.name}!`,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Menikah dengan ${p.name}`, detail: `Pernikahan berlangsung khidmat dengan biaya $${cost.toLocaleString()}.`, mood: 'good' },
        ...state.timeline,
      ],
    };
  }

  if (action === 'have_child') {
    if (p.status !== 'married') return { ...state, lastActionFeedback: 'Menikahlah terlebih dahulu sebelum merencanakan anak.' };
    const livingKids = (char.children ?? []).filter((c) => c.isAlive).length;
    if (livingKids >= 4) return { ...state, lastActionFeedback: 'Keluargamu sudah memiliki 4 anak yang sehat!' };
    if (p.isPregnant) return { ...state, lastActionFeedback: `${p.name} sedang hamil! Kelahiran akan terjadi tahun depan.` };
    p.isPregnant = true;
    char.happiness = clamp(char.happiness + 10, 0, 100);
    return {
      ...state,
      character: char,
      lastActionFeedback: `Kabar bahagia! ${p.name} kini hamil dan anak kalian akan lahir tahun depan (+1 Tahun).`,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Menanti Kelahiran Anak`, detail: `Kamu dan ${p.name} sedang menanti kelahiran buah hati tahun depan.`, mood: 'good' },
        ...state.timeline,
      ],
    };
  }

  if (action === 'weird_request') {
    if (Math.random() < p.affection / 130) {
      p.affection = clamp(p.affection + 5, 0, 100);
      char.happiness = clamp(char.happiness + 6, 0, 100);
      const okMsg = `${p.name} tertawa dan menuruti permintaan anehmu! Hubungan makin cair.`;
      return {
        ...state,
        character: char,
        lastActionFeedback: okMsg,
        timeline: [
          { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Momen Unik bersama ${p.name}`, detail: okMsg, mood: 'good' },
          ...state.timeline,
        ],
      };
    }
    p.affection = clamp(p.affection - 18, 0, 100);
    char.happiness = clamp(char.happiness - 6, 0, 100);
    const { sanctionNote } = applyEthicsCareerSanction(char, 10, 'skandal perilaku pribadi');
    const badMsg = `${p.name} tersinggung dan ilfeel dengan permintaan anehmu! (-18 Sayang)${sanctionNote}`;
    return {
      ...state,
      character: char,
      lastActionFeedback: badMsg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Konflik Asmara (${p.name})`, detail: badMsg, mood: 'bad' },
        ...state.timeline,
      ],
    };
  }

  if (action === 'cheat') {
    if (Math.random() < 0.52) {
      const wasMarried = p.status === 'married';
      char.exPartners.push({ name: p.name, job: p.job, endedBadly: true });
      char.partner = null;
      char.flags = char.flags.filter((f) => f !== 'is_married');
      char.reputation = clamp(char.reputation - 15, 0, 100);
      char.happiness = clamp(char.happiness - 14, 0, 100);
      if (wasMarried) char.money = Math.round(char.money * 0.65);
      const { sanctionNote } = applyEthicsCareerSanction(char, 28, 'skandal perselingkuhan');
      return {
        ...state,
        character: char,
        lastActionFeedback: `KETAHUAN SELINGKUH! ${p.name} langsung memutuskanmu${wasMarried ? ' & menuntut gono-gini 35% kas' : ''}!${sanctionNote}`,
        timeline: [
          { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: 'Skandal Perselingkuhan', detail: `Kamu ketahuan selingkuh dari ${p.name}.${sanctionNote}`, mood: 'bad' },
          ...state.timeline,
        ],
      };
    }
    char.publicEthics = clamp((char.publicEthics ?? 85) - 6, 0, 100);
    char.happiness = clamp(char.happiness + 6, 0, 100);
    char.stress = clamp(char.stress + 6, 0, 100);
    p.loyalty = clamp(p.loyalty - 10, 0, 100);
    const cheatOkMsg = 'Perselingkuhanmu tidak ketahuan kali ini, tapi etika & rasa bersalah tergerus.';
    return {
      ...state,
      character: char,
      lastActionFeedback: cheatOkMsg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: 'Selingkuh Diam-diam', detail: cheatOkMsg, mood: 'neutral' },
        ...state.timeline,
      ],
    };
  }

  // breakup / divorce
  const wasMarried = p.status === 'married';
  const partnerCheated = Boolean(p.cheatedOnPlayer);
  const prenupProtected = Boolean(char.hasPrenup);
  const endedBadly = wasMarried || p.affection < 45;
  char.exPartners.push({ name: p.name, job: p.job, endedBadly });
  char.partner = null;
  char.flags = char.flags.filter((f) => f !== 'is_married');
  if (wasMarried && !partnerCheated && !prenupProtected) char.money = Math.round(char.money * 0.75);
  const { sanctionNote } = wasMarried && !partnerCheated
    ? applyEthicsCareerSanction(char, 12, 'perceraian penuh konflik')
    : { sanctionNote: '' };
  const endMsg = wasMarried
    ? partnerCheated
      ? `Kamu resmi menggugat cerai ${p.name} dengan bukti perselingkuhan — TANPA pembagian harta gono-gini!`
      : prenupProtected
        ? `Kamu resmi bercerai dari ${p.name} — harta terlindungi 100% oleh Perjanjian Pra-Nikah (Prenup)!${sanctionNote}`
        : `Kamu resmi bercerai dari ${p.name} (pembagian harta gono-gini 25%).${sanctionNote}`
    : `Kamu mengakhiri hubungan dengan ${p.name}.`;
  return {
    ...state,
    character: char,
    lastActionFeedback: endMsg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: wasMarried ? `Bercerai dari ${p.name}` : `Putus dengan ${p.name}`, detail: endMsg, mood: wasMarried ? 'bad' : 'neutral' },
      ...state.timeline,
    ],
  };
}

function generateFriendForAge(
  age: number,
  origin: 'school' | 'university' | 'work' | 'neighborhood',
  ctx?: { careerId: CareerId; careerTier: number },
  countryId?: string
): FriendState {
  const gender = Math.random() < 0.5 ? 'male' : 'female';
  const name = randomFullName(gender, countryId ?? 'nusantara');

  let careerId: CareerId = 'unemployed';
  let jobTitle = age < 12 ? 'Pelajar SD' : age < 15 ? 'Pelajar SMP' : age < 18 ? 'Pelajar SMA' : 'Mahasiswa';
  let wealth = age < 18 ? 100 : 1200;

  if (ctx?.careerId === 'politician' && origin === 'work') {
    const t = ctx.careerTier;
    const polPools: Record<string, { id: CareerId; title: string; w: number }[]> = {
      pres: [
        { id: 'politician', title: 'Menteri Keuangan', w: 45000 },
        { id: 'politician', title: 'Menteri Pertahanan', w: 42000 },
        { id: 'politician', title: 'Menteri Dalam Negeri', w: 40000 },
        { id: 'military', title: 'Panglima Angkatan Bersenjata', w: 38000 },
        { id: 'prosecutor', title: 'Jaksa Agung', w: 36000 },
        { id: 'politician', title: 'Ketua Fraksi Parlemen', w: 35000 },
      ],
      minister: [
        { id: 'politician', title: 'Dirjen Kementerian', w: 28000 },
        { id: 'politician', title: 'Menteri Kolega', w: 40000 },
        { id: 'politician', title: 'Gubernur Mitra', w: 34000 },
        { id: 'politician', title: 'Ketua Komisi DPR', w: 30000 },
        { id: 'politician', title: 'Sekretaris Kabinet', w: 32000 },
      ],
      gov: [
        { id: 'politician', title: 'Kepala Dinas Provinsi', w: 22000 },
        { id: 'politician', title: 'Wali Kota', w: 26000 },
        { id: 'politician', title: 'Ketua DPRD Provinsi', w: 24000 },
        { id: 'police', title: 'Komandan Kepolisian Daerah', w: 22000 },
      ],
      mayor: [
        { id: 'politician', title: 'Kepala Dinas Daerah', w: 18000 },
        { id: 'politician', title: 'Sekretaris Daerah', w: 20000 },
        { id: 'politician', title: 'Ketua DPRD Daerah', w: 19000 },
        { id: 'entrepreneur', title: 'Pengusaha Infrastruktur', w: 32000 },
      ],
      dprd: [
        { id: 'politician', title: 'Anggota Fraksi DPRD', w: 16000 },
        { id: 'politician', title: 'Kepala Dinas Daerah', w: 18000 },
        { id: 'journalist', title: 'Jurnalis Politik', w: 12000 },
        { id: 'politician', title: 'Staf Ahli Dewan', w: 11000 },
      ],
      kader: [
        { id: 'politician', title: 'Pengurus Partai', w: 12000 },
        { id: 'politician', title: 'Relawan Kampanye', w: 7000 },
        { id: 'journalist', title: 'Jurnalis Lokal', w: 9000 },
      ],
    };
    const key = t >= 9 ? 'pres' : t >= 7 ? 'minister' : t >= 5 ? 'gov' : t >= 3 ? 'mayor' : t >= 2 ? 'dprd' : 'kader';
    const pool = polPools[key];
    const p = pool[Math.floor(Math.random() * pool.length)];
    careerId = p.id;
    jobTitle = p.title;
    wealth = p.w;
  } else if (age >= 22) {
    const jobs: { id: CareerId; title: string; w: number }[] = [
      { id: 'entrepreneur', title: 'Pengusaha', w: 20000 },
      { id: 'doctor', title: 'Dokter', w: 15000 },
      { id: 'police', title: 'Polisi', w: 9000 },
      { id: 'politician', title: 'Politisi', w: 16000 },
      { id: 'journalist', title: 'Jurnalis', w: 8000 },
      { id: 'teacher', title: 'Guru', w: 6500 },
      { id: 'artist', title: 'Artis / Kreator', w: 17000 },
    ];
    const p = jobs[Math.floor(Math.random() * jobs.length)];
    careerId = p.id;
    jobTitle = p.title;
    wealth = p.w;
  }

  return {
    id: uid(),
    name,
    gender,
    age: Math.max(6, age + randRange(-1, 2)),
    origin,
    careerId,
    jobTitle,
    closeness: randRange(42, 68),
    trust: randRange(45, 75),
    attraction: randRange(15, 65),
    wealth,
    debtOwed: 0,
    rebelliousness: randRange(15, 85),
    fertility: randRange(50, 95),
    isOfficialContact: !!(ctx?.careerId === 'politician' && origin === 'work'),
  };
}

/** Memastikan pejabat (Tier 3+) / pimpinan bisnis (Tier 4+ / punya bisnis) otomatis memiliki Ajudan / Sekretaris Pribadi melekat (tanpa bayar). */
function ensureAttachedPersonalAide(char: GameState['character']): void {
  const isOfficial =
    (char.careerId === 'politician' && char.careerTier >= 3) ||
    (['military', 'police', 'prosecutor', 'judge'].includes(char.careerId) && char.careerTier >= 5);
  const isExec =
    (char.careerId === 'entrepreneur' && char.careerTier >= 4) ||
    (char.personalBusinesses?.length ?? 0) >= 1 ||
    char.money >= 250000;
  if (!isOfficial && !isExec) return;

  const existing = [...(char.friends ?? [])];
  if (existing.some((f) => f.isDiscreetStaff)) return;

  const gender: 'male' | 'female' = char.gender === 'male' ? 'female' : 'male';
  const role = isOfficial ? 'Ajudan Pribadi' : 'Sekretaris Pribadi';
  const aide: FriendState = {
    id: `aide_${uid()}`,
    name: randomFullName(gender, char.countryId),
    gender,
    age: clamp(randRange(23, 33), 22, 36),
    origin: 'work',
    careerId: char.careerId === 'unemployed' ? 'entrepreneur' : char.careerId,
    jobTitle: role,
    closeness: 64,
    trust: 80,
    attraction: randRange(58, 82),
    wealth: 8000,
    debtOwed: 0,
    rebelliousness: 35,
    fertility: 80,
    isOfficialContact: true,
    isDiscreetStaff: true,
  };
  char.friends = [aide, ...existing].slice(0, 14);
}

/** Otomatis menambahkan 2-3 kontak pejabat/bawahan relevan saat player dilantik menjabat. */
function populateOfficialContacts(char: GameState['character'], count = 3): void {
  ensureAttachedPersonalAide(char);
  if (char.careerId !== 'politician' || char.careerTier < 2) return;
  const existing = [...(char.friends ?? [])];
  const usedTitles = new Set(existing.map((f) => f.jobTitle));
  let added = 0;
  for (let attempt = 0; attempt < 12 && added < count; attempt++) {
    const f = generateFriendForAge(Math.max(26, char.age), 'work', {
      careerId: 'politician',
      careerTier: char.careerTier,
    }, char.countryId);
    if (usedTitles.has(f.jobTitle)) continue;
    usedTitles.add(f.jobTitle);
    f.isOfficialContact = true;
    f.closeness = randRange(52, 72);
    f.trust = randRange(55, 78);
    existing.unshift(f);
    added++;
  }
  char.friends = existing.slice(0, 14);
}

export function makeNewFriend(state: GameState): GameState {
  const char = { ...state.character, friends: [...(state.character.friends ?? [])] };
  if (char.age < 6) {
    return { ...state, lastActionFeedback: 'Kamu baru bisa mencari teman sendiri mulai usia 6 tahun (SD).' };
  }
  const personalCount = char.friends.filter((f) => !f.isOfficialContact).length;
  if (personalCount >= 8) {
    return { ...state, lastActionFeedback: 'Lingkaran pertemananmu sudah penuh (maks 8 teman dekat).' };
  }
  const origin =
    char.age < 18 ? 'school' : char.educationStage === 'university' ? 'university' : char.careerId !== 'unemployed' ? 'work' : 'neighborhood';
  const f = generateFriendForAge(char.age, origin, { careerId: char.careerId, careerTier: char.careerTier }, char.countryId);
  char.friends.push(f);
  char.happiness = clamp(char.happiness + 4, 0, 100);
  const msg = `Kamu berkenalan dan berteman dengan ${f.name} (${f.jobTitle})!`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Teman Baru: ${f.name}`, detail: msg, mood: 'good' },
      ...state.timeline,
    ],
  };
}

export function friendAction(
  state: GameState,
  friendId: string,
  action: 'hangout' | 'borrow' | 'repay' | 'flirt' | 'ask_dating' | 'intimacy_safe' | 'intimacy_unsafe' | 'work_collab' | 'directive'
): GameState {
  const friends = (state.character.friends ?? []).map((f) => ({ ...f }));
  const idx = friends.findIndex((f) => f.id === friendId);
  if (idx < 0) return state;

  const f = friends[idx];
  const alreadyInteractedThisYear = f.lastInteractedYear === state.currentYear;
  const char = {
    ...state.character,
    friends,
    exPartners: [...(state.character.exPartners ?? [])],
  };

  if (action === 'directive') {
    if (char.careerId !== 'politician' || char.careerTier < 3) {
      return { ...state, lastActionFeedback: 'Aksi Direktif hanya tersedia bagi pejabat eksekutif (Kepala Daerah, Menteri, Wapres, atau Presiden).' };
    }
    if (f.lastInteractedYear === state.currentYear) {
      return { ...state, lastActionFeedback: `${f.name} sedang menuntaskan instruksi Anda tahun ini.` };
    }
    const country = JSON.parse(JSON.stringify(state.countries[char.countryId])) as Country;
    const obeyChance = clamp(0.45 + (f.trust * 0.35 + f.closeness * 0.25 + char.reputation * 0.2) / 140, 0.2, 0.92);
    f.lastInteractedYear = state.currentYear;
    if (Math.random() < obeyChance) {
      const stabGain = char.careerTier >= 7 ? 4 : 2;
      const repGain = char.careerTier >= 7 ? 4 : 3;
      country.politics.stability = clamp(country.politics.stability + stabGain, 0, 100);
      country.politics.publicTrust = clamp(country.politics.publicTrust + 3, 0, 100);
      country.politics.corruption = clamp(country.politics.corruption - 2, 0, 100);
      char.reputation = clamp(char.reputation + repGain, 0, 100);
      char.approvalRating = clamp((char.approvalRating ?? 55) + 4, 0, 100);
      char.stress = clamp(char.stress + 4, 0, 100);
      f.closeness = clamp(f.closeness - 3, 0, 100);
      const msg = `Direktif Anda kepada ${f.name} (${f.jobTitle}) dijalankan tuntas! Stabilitas +${stabGain}, Korupsi -2, Rep +${repGain} (Stres +4).`;
      return {
        ...state,
        character: char,
        countries: { ...state.countries, [country.id]: country },
        lastActionFeedback: msg,
        timeline: [
          {
            id: uid(),
            year: state.currentYear,
            age: char.age,
            type: 'politics',
            title: `Direktif: ${f.name} (${f.jobTitle})`,
            detail: msg,
            mood: 'good',
            statChanges: [
              { label: `Stabilitas +${stabGain}`, tone: 'pos' },
              { label: `Rep +${repGain}`, tone: 'pos' },
              { label: 'Stres +4', tone: 'neg' },
            ],
          },
          ...state.timeline,
        ],
      };
    }
    f.closeness = clamp(f.closeness - 6, 0, 100);
    char.stress = clamp(char.stress + 6, 0, 100);
    const failMsg = `${f.name} (${f.jobTitle}) menunda direktif Anda karena koordinasi tersendat (Dekat -6, Stres +6).`;
    return {
      ...state,
      character: char,
      lastActionFeedback: failMsg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: `Direktif Tersendat (${f.name})`, detail: failMsg, mood: 'bad', statChanges: [{ label: 'Stres +6', tone: 'neg' }] },
        ...state.timeline,
      ],
    };
  }

  if (action === 'hangout') {
    let acceptChance = 0.42 + (f.closeness / 100) * 0.38 + (f.trust / 100) * 0.1;
    if (alreadyInteractedThisYear) acceptChance -= 0.48;
    if (char.heat > 50) acceptChance -= 0.28;
    if (char.reputation < 30) acceptChance -= 0.15;
    if (f.debtOwed > 0) acceptChance -= 0.15;
    acceptChance = clamp(acceptChance, 0.08, 0.85);

    if (Math.random() > acceptChance) {
      let reason = '';
      if (alreadyInteractedThisYear) {
        reason = `${f.name} menolak: "Kita kan baru ketemu, aku lagi perlu bereskan urusan lain dulu ya."`;
      } else if (char.heat > 50) {
        reason = `${f.name} menolak halus: "Maaf, namamu lagi ramai disorot aparat. Aku jaga jarak dulu ya."`;
      } else if (f.debtOwed > 0) {
        reason = `${f.name} menghindar: "Lagi sibuk banget nih." (Suasana agak canggung karena utangmu belum lunas).`;
      } else {
        const busyReasons = [
          `${f.name} tidak bisa ikut: "Maaf banget, lagi banyak kerjaan/tugas menumpuk."`,
          `${f.name} menolak: "Lagi capek berat & ada urusan keluarga, lain kali ya."`,
          `${f.name} batalin ajakan: "Hari ini lagi nggak mood keluar, pengen istirahat di rumah."`,
          `${f.name} sedang sibuk dengan agenda ${f.jobTitle}-nya dan tidak sempat nongkrong.`,
        ];
        reason = busyReasons[Math.floor(Math.random() * busyReasons.length)];
      }
      char.happiness = clamp(char.happiness - 2, 0, 100);
      return {
        ...state,
        character: char,
        lastActionFeedback: reason,
      };
    }

    f.lastInteractedYear = state.currentYear;
    const dClose = randRange(6, 12);
    const dTrust = randRange(3, 6);
    f.closeness = clamp(f.closeness + dClose, 0, 100);
    f.trust = clamp(f.trust + dTrust, 0, 100);
    char.happiness = clamp(char.happiness + 5, 0, 100);
    char.stress = clamp(char.stress - 5, 0, 100);
    char.health = clamp(char.health - 2, 0, 100);
    const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [
      { label: `Akrab +${dClose}`, tone: 'pos' },
      { label: 'Happy +5', tone: 'pos' },
      { label: 'Stres -5', tone: 'pos' },
      { label: 'Health -2', tone: 'neg' },
    ];
    let costNote = 'Health -2';
    if (char.age >= 13 && char.money >= 25) {
      const outingCost = randRange(10, 35);
      char.money -= outingCost;
      costNote = `-$${outingCost}, Health -2`;
      statChanges.push({ label: `-$${outingCost}`, tone: 'neg' });
    } else if (char.age < 18) {
      char.smarts = clamp(char.smarts - 1, 0, 100);
      costNote = 'Health -2, Smarts -1';
      statChanges.push({ label: 'Smarts -1', tone: 'neg' });
    }
    const msg = `Nongkrong bersama ${f.name} (${f.jobTitle}) bikin pikiran segar! (Pengorbanan: ${costNote})`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Nongkrong bersama ${f.name}`, detail: `Nongkrong dan bercanda bersama ${f.name} (${f.jobTitle}).`, mood: 'good', statChanges },
        ...state.timeline,
      ],
    };
  }

  if (action === 'borrow') {
    if (char.age < 17) return { ...state, lastActionFeedback: 'Pinjam uang dalam jumlah besar baru realistis mulai usia 17 tahun.' };
    if (f.debtOwed > 0) return { ...state, lastActionFeedback: `Lunasi dulu utangmu sebesar $${f.debtOwed.toLocaleString()} ke ${f.name}!` };
    if (f.closeness < 50 || f.trust < 50) {
      return { ...state, lastActionFeedback: `${f.name} menolak meminjamkan uang karena belum cukup akrab/percaya (butuh Akrab & Percaya >= 50).` };
    }
    let lendChance = 0.4 + (f.trust / 100) * 0.35 + (char.reputation / 100) * 0.15;
    if (char.heat > 40) lendChance -= 0.3;
    if (f.wealth < 1500) lendChance -= 0.25;
    lendChance = clamp(lendChance, 0.12, 0.85);

    if (Math.random() > lendChance) {
      f.trust = clamp(f.trust - 2, 0, 100);
      char.happiness = clamp(char.happiness - 2, 0, 100);
      const rejectMsg =
        char.heat > 40
          ? `${f.name} menolak meminjamkan uang karena khawatir terlibat masalah hukummu.`
          : `${f.name} menolak dengan berat hati: "Maaf, keuanganku juga lagi ketat buat kebutuhan sendiri."`;
      return { ...state, character: char, lastActionFeedback: rejectMsg };
    }

    f.lastInteractedYear = state.currentYear;
    const maxLoan = Math.max(200, Math.round(f.wealth * 0.25));
    char.money += maxLoan;
    f.debtOwed = maxLoan;
    f.trust = clamp(f.trust - 8, 0, 100);
    const msg = `${f.name} meminjamkanmu uang sebesar $${maxLoan.toLocaleString()}! Jangan lupa dilunasi agar kepercayaan terjaga.`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'finance', title: `Pinjam Uang ke ${f.name}`, detail: msg, mood: 'neutral' },
        ...state.timeline,
      ],
    };
  }

  if (action === 'repay') {
    if (f.debtOwed <= 0) return state;
    if (char.money < f.debtOwed) return { ...state, lastActionFeedback: `Kas tidak cukup untuk melunasi $${f.debtOwed.toLocaleString()}.` };
    f.lastInteractedYear = state.currentYear;
    const paid = f.debtOwed;
    char.money -= paid;
    f.debtOwed = 0;
    f.trust = clamp(f.trust + 15, 0, 100);
    f.closeness = clamp(f.closeness + 8, 0, 100);
    const msg = `Kamu melunasi utang $${paid.toLocaleString()} ke ${f.name}! Kepercayaannya meningkat pesat.`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'finance', title: `Lunasi Utang ke ${f.name}`, detail: msg, mood: 'good' },
        ...state.timeline,
      ],
    };
  }

  if (action === 'work_collab') {
    if ((char.prisonYearsLeft ?? 0) > 0) {
      return { ...state, lastActionFeedback: 'Anda sedang menjalani hukuman penjara — tidak bisa menjalankan kolaborasi di luar.' };
    }
    if (char.age < 18 || f.careerId === 'unemployed') {
      return { ...state, lastActionFeedback: `Kolaborasi kerja baru bisa dilakukan saat kalian sudah dewasa dan ${f.name} sudah berkarier.` };
    }
    let collabChance = 0.35 + (f.trust / 100) * 0.35 + (char.reputation / 100) * 0.2;
    if (alreadyInteractedThisYear) collabChance -= 0.45;
    if (char.heat > 35) collabChance -= 0.35;
    if (f.trust < 45) collabChance -= 0.25;
    collabChance = clamp(collabChance, 0.1, 0.85);

    if (Math.random() > collabChance) {
      char.stress = clamp(char.stress + 2, 0, 100);
      let reason = `${f.name} menolak ajakan kolaborasi: "Jadwal proyekku lagi penuh banget tahun ini."`;
      if (char.heat > 35) {
        reason = `${f.name} menolak kolaborasi: "Maaf, reputasimu lagi berisiko buat karierku sekarang."`;
      } else if (f.trust < 45) {
        reason = `${f.name} belum yakin berkolaborasi secara profesional karena tingkat kepercayaan masih rendah.`;
      }
      return { ...state, character: char, lastActionFeedback: reason };
    }

    f.lastInteractedYear = state.currentYear;
    const bonus = randRange(800, 3200);
    const annualReturn = randRange(1400, 4800);
    const dRep = randRange(2, 5);
    const sCost = randRange(6, 10);
    const hCost = randRange(3, 5);
    char.money += bonus;
    char.reputation = clamp(char.reputation + dRep, 0, 100);
    char.stress = clamp(char.stress + sCost, 0, 100);
    char.health = clamp(char.health - hCost, 0, 100);
    f.closeness = clamp(f.closeness + 5, 0, 100);
    char.activeCollaborations = [
      {
        id: `col_${uid()}`,
        title: `Proyek ${f.jobTitle} Bersama`,
        partnerName: f.name,
        partnerRole: f.jobTitle,
        yearsLeft: 3,
        annualReturn,
        startedYear: state.currentYear,
      },
      ...(char.activeCollaborations ?? []),
    ].slice(0, 5);
    const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [
      { label: `+$${bonus.toLocaleString()}`, tone: 'pos' },
      { label: `Rep +${dRep}`, tone: 'pos' },
      { label: `Stres +${sCost}`, tone: 'neg' },
      { label: `Health -${hCost}`, tone: 'neg' },
    ];
    const msg = `Kolaborasi profesional dengan ${f.name} (${f.jobTitle}) menghasilkan +$${bonus.toLocaleString()} & +Reputasi! (Pengorbanan: Stres +${sCost}, Health -${hCost})`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'career', title: `Kolaborasi dengan ${f.name}`, detail: `Kolaborasi profesional bersama ${f.name} (${f.jobTitle}).`, mood: 'good', statChanges },
        ...state.timeline,
      ],
    };
  }

  if (action === 'flirt') {
    if (char.age < 14) return { ...state, lastActionFeedback: 'Usia minimal untuk flirt adalah 14 tahun.' };
    if (f.gender === char.gender) return { ...state, lastActionFeedback: 'Opsi flirt ini untuk teman lawan jenis.' };
    f.lastInteractedYear = state.currentYear;
    const relPenalty = f.relationshipStatus === 'married' ? 0.38 : f.relationshipStatus === 'dating' ? 0.2 : 0;
    const chance = clamp((f.closeness * 0.4 + (char.looks ?? 60) * 0.5) / 100 - relPenalty, 0.08, 0.85);
    if (Math.random() < chance) {
      f.attraction = clamp(f.attraction + randRange(12, 22), 0, 100);
      f.closeness = clamp(f.closeness + 5, 0, 100);
      const msg =
        f.relationshipStatus === 'married' || f.relationshipStatus === 'dating'
          ? `${f.name} sempat ragu karena sudah bersama ${f.partnerName ?? 'pasangannya'}, tapi akhirnya membalas godaanmu! (+Ketertarikan)`
          : `${f.name} tersipu dan membalas godaanmu! (+Ketertarikan)`;
      return {
        ...state,
        character: char,
        lastActionFeedback: msg,
        timeline: [
          { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Flirt dengan ${f.name}`, detail: msg, mood: 'good' },
          ...state.timeline,
        ],
      };
    }
    f.closeness = clamp(f.closeness - (f.relationshipStatus === 'married' ? 10 : 6), 0, 100);
    const rejMsg =
      f.relationshipStatus === 'married'
        ? `${f.name} menolak tegas: "Tolong jaga batas, aku sudah menikah dengan ${f.partnerName ?? 'pasangan'}."`
        : f.relationshipStatus === 'dating'
          ? `${f.name} menolak halus: "Maaf, aku lagi pacaran sama ${f.partnerName ?? 'seseorang'}."`
          : `${f.name} merasa canggung dan menganggapmu hanya teman biasa.`;
    return { ...state, character: char, lastActionFeedback: rejMsg };
  }

  if (action === 'ask_dating') {
    if (char.age < 15) return { ...state, lastActionFeedback: 'Minimal usia 15 tahun untuk mulai berpacaran.' };
    if (char.partner) return { ...state, lastActionFeedback: `Kamu sudah menjalin hubungan dengan ${char.partner.name}!` };
    if (f.gender === char.gender) return { ...state, lastActionFeedback: 'Opsi ini untuk teman lawan jenis.' };
    if (f.closeness < 60 || f.attraction < 55) {
      return {
        ...state,
        lastActionFeedback: `${f.name} belum siap jadian. Bangun Keakraban (>= 60) & Ketertarikan (>= 55) dulu!`,
      };
    }

    const relPenalty = f.relationshipStatus === 'married' ? 0.5 : f.relationshipStatus === 'dating' ? 0.28 : 0;
    const acceptChance = clamp((f.attraction * 0.45 + f.closeness * 0.35 + (char.looks ?? 60) * 0.2) / 100 - relPenalty, 0.08, 0.9);
    if (Math.random() > acceptChance) {
      f.closeness = clamp(f.closeness - (f.relationshipStatus === 'married' ? 14 : 8), 0, 100);
      char.happiness = clamp(char.happiness - 4, 0, 100);
      const rejectMsg =
        f.relationshipStatus === 'married'
          ? `${f.name} menolak keras: "Aku sudah menikah dengan ${f.partnerName ?? 'pasangan'}, jangan rusak rumah tanggaku!"`
          : f.relationshipStatus === 'dating'
            ? `${f.name} menolak: "Aku masih bersama ${f.partnerName ?? 'pacarku'}, aku nggak bisa ninggalin begitu saja."`
            : `${f.name} menolak halus: "Aku nyaman bersahabat denganmu, jangan sampai rusak ya."`;
      return {
        ...state,
        character: char,
        lastActionFeedback: rejectMsg,
      };
    }

    const wasMarried = f.relationshipStatus === 'married';
    const wasDating = f.relationshipStatus === 'dating';
    if (wasMarried) {
      char.reputation = clamp(char.reputation - 8, 0, 100);
      char.heat = clamp(char.heat + 4, 0, 100);
      char.stress = clamp(char.stress + 6, 0, 100);
    } else if (wasDating) {
      char.reputation = clamp(char.reputation - 3, 0, 100);
      char.stress = clamp(char.stress + 3, 0, 100);
    }

    // Convert friend into Partner!
    char.partner = {
      name: f.name,
      age: f.age,
      gender: f.gender,
      job: f.jobTitle,
      status: 'dating',
      affection: clamp(Math.round((f.closeness + f.attraction) / 2) + 8, 60, 95),
      loyalty: clamp(f.trust + (wasMarried ? -10 : 5), 40, 95),
      mood: randRange(70, 90),
      intimacyOpenness: randRange(35, 75),
      materialism: randRange(25, 70),
      yearsTogether: 0,
      isPregnant: false,
    };
    char.friends = friends.filter((fr) => fr.id !== f.id);
    char.happiness = clamp(char.happiness + 12, 0, 100);
    const msg = wasMarried
      ? `Kontroversial! ${f.name} meninggalkan pernikahannya dengan ${f.partnerName ?? 'pasangannya'} demi bersamamu (Rep -8, Stres +6).`
      : wasDating
        ? `${f.name} memutuskan hubungannya dengan ${f.partnerName ?? 'pacarnya'} dan resmi berpacaran denganmu! (Rep -3)`
        : `Resmi! ${f.name} (${f.jobTitle}) menerima pernyataan cintamu dan kini menjadi pacarmu!`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Resmi Berpacaran dengan ${f.name}`, detail: msg, mood: wasMarried ? 'neutral' : 'good' },
        ...state.timeline,
      ],
    };
  }

  // intimacy_safe / intimacy_unsafe with friend (18+, opposite gender -> counts as CHEATING if player has partner!)
  const isSafe = action === 'intimacy_safe';
  if (char.age < 18 || f.age < 18) return { ...state, lastActionFeedback: 'Momen intim hanya untuk usia 18+.' };
  if (f.gender === char.gender) return { ...state, lastActionFeedback: 'Opsi ini untuk teman lawan jenis.' };
  if (f.attraction < 55 && f.closeness < 65) {
    return { ...state, lastActionFeedback: `${f.name} menolak ajakan intimmu. Bangun keakraban dan ketertarikan (Flirt) terlebih dahulu.` };
  }

  let intimacyChance = clamp((f.attraction * 0.5 + f.closeness * 0.3 + (char.looks ?? 60) * 0.2) / 100, 0.2, 0.88);
  if (char.partner) intimacyChance -= 0.28; // Friend may refuse to be an affair partner
  if (f.relationshipStatus === 'married') intimacyChance -= 0.35;
  else if (f.relationshipStatus === 'dating') intimacyChance -= 0.18;
  if (!isSafe) intimacyChance -= 0.12; // Unsafe intimacy is slightly more likely to be refused
  if (Math.random() > intimacyChance) {
    f.closeness = clamp(f.closeness - 5, 0, 100);
    char.happiness = clamp(char.happiness - 3, 0, 100);
    const refuseMsg =
      f.relationshipStatus === 'married'
        ? `${f.name} menolak tegas: "Aku sudah menikah dengan ${f.partnerName ?? 'pasangan'}, aku nggak mau mengkhianati rumah tanggaku."`
        : f.relationshipStatus === 'dating'
          ? `${f.name} menolak: "Aku lagi punya pasangan (${f.partnerName ?? 'pacar'}), maaf nggak bisa."`
          : char.partner
            ? `${f.name} menolak tegas: "Kamu kan sudah punya pasangan, aku nggak mau merusak hubungan orang."`
            : !isSafe
              ? `${f.name} menolak: "Kalau tanpa pengaman aku nggak berani, terlalu berisiko hamil!"`
              : `${f.name} menolak halus: "Maaf, aku lagi nggak nyaman kalau sejauh itu sekarang."`;
    return { ...state, character: char, lastActionFeedback: refuseMsg };
  }

  f.lastInteractedYear = state.currentYear;
  const femaleAgeF = char.gender === 'female' ? char.age : f.age;
  const femaleBaseFertF = char.gender === 'female' ? (char.fertility ?? 78) : (f.fertility ?? 75);
  const effFertF = getEffectiveFertility(femaleAgeF, femaleBaseFertF);
  const pregnancyRisk = isSafe
    ? clamp((effFertF / 100) * 0.035, 0.005, 0.045)
    : clamp((effFertF / 100) * 0.45, 0.02, 0.52);
  const gotPregnant = char.gender !== f.gender && Math.random() < pregnancyRisk;

  if (char.partner) {
    // Cheating with a friend!
    const p = { ...char.partner };
    const newborn = gotPregnant ? createChildForCharacter(char, f.name) : null;
    const caught = Math.random() < (gotPregnant ? 0.8 : 0.55);
    if (caught) {
      const wasMarried = p.status === 'married';
      const forgiveScore = p.affection * 0.5 + p.loyalty * 0.5;
      const rollSp = Math.random() * 100;
      const { sanctionNote } = applyEthicsCareerSanction(char, gotPregnant ? 30 : 22, `perselingkuhan dengan teman (${f.name})`);
      const pregNote = newborn ? ` Anak hasil hubungan ini (${newborn.name}) resmi masuk ke daftar anak Anda.` : '';
      let spouseOutcome = '';

      if (forgiveScore >= 68 && rollSp < 40) {
        // Memaafkan & menerima anak
        p.affection = clamp(p.affection - 20, 0, 100);
        p.loyalty = clamp(p.loyalty - 15, 0, 100);
        p.mood = clamp((p.mood ?? 70) - 25, 0, 100);
        char.partner = p;
        char.reputation = clamp(char.reputation - 10, 0, 100);
        char.stress = clamp(char.stress + 10, 0, 100);
        spouseOutcome = `${p.name} terpukul berat, namun dengan hati terluka ia memilih memaafkan${newborn ? ` dan menerima ${newborn.name}` : ''} demi mempertahankan hubungan.`;
      } else if (forgiveScore >= 45 && rollSp < 75) {
        // Konflik berat / pisah ranjang sementara (belum cerai)
        p.affection = clamp(p.affection - 35, 0, 100);
        p.loyalty = clamp(p.loyalty - 25, 0, 100);
        p.mood = clamp((p.mood ?? 70) - 40, 0, 100);
        char.partner = p;
        char.reputation = clamp(char.reputation - 15, 0, 100);
        char.stress = clamp(char.stress + 15, 0, 100);
        spouseOutcome = `${p.name} sangat murka dan meminta pisah ranjang sementara; hubungan di ujung tanduk namun belum bercerai.`;
      } else {
        // Gugat cerai / putus
        char.exPartners.push({ name: p.name, job: p.job, endedBadly: true });
        char.partner = null;
        char.flags = char.flags.filter((fl) => fl !== 'is_married');
        char.reputation = clamp(char.reputation - (gotPregnant ? 22 : 16), 0, 100);
        char.happiness = clamp(char.happiness - 15, 0, 100);
        if (wasMarried) char.money = Math.round(char.money * 0.7);
        spouseOutcome = wasMarried
          ? `${p.name} tidak bisa menerima dan resmi MENGGUGAT CERAI (gono-gini 30%)!`
          : `${p.name} tidak terima dan langsung memutuskan hubungan denganmu!`;
      }

      const msg = `SKANDAL! ${p.name} mengetahui hubunganmu dengan ${f.name}!${pregNote} ${spouseOutcome}${sanctionNote}`;
      return {
        ...state,
        character: char,
        lastActionFeedback: msg,
        timeline: [
          { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Skandal Perselingkuhan dengan ${f.name}`, detail: msg, mood: 'bad' },
          ...state.timeline,
        ],
      };
    }
    char.publicEthics = clamp((char.publicEthics ?? 85) - (gotPregnant ? 15 : 8), 0, 100);
    char.happiness = clamp(char.happiness + (gotPregnant ? -4 : 6), 0, 100);
    char.stress = clamp(char.stress + (gotPregnant ? 18 : 8), 0, 100);
    f.attraction = clamp(f.attraction + 10, 0, 100);
    const msg = newborn
      ? `GAWAT! Hubungan diam-diam ${isSafe ? '(pengaman bocor!)' : 'tanpa pengaman'} dengan ${f.name} berujung kelahiran ${newborn.name} (masuk daftar anak)! Pasanganmu belum tahu, tapi stres melonjak.`
      : `Kamu berhubungan intim (${isSafe ? 'dengan pengaman' : 'tanpa pengaman'}) secara diam-diam dengan ${f.name}. Pasanganmu belum tahu, tapi stres & etika tergerus.`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Selingkuh dengan Teman (${f.name})`, detail: msg, mood: gotPregnant ? 'bad' : 'neutral' },
        ...state.timeline,
      ],
    };
  }

  // Single player intimacy with friend
  f.attraction = clamp(f.attraction + 12, 0, 100);
  f.closeness = clamp(f.closeness + 8, 0, 100);
  if (gotPregnant) {
    char.stress = clamp(char.stress + 14, 0, 100);
    char.reputation = clamp(char.reputation - 5, 0, 100);
    char.publicEthics = clamp((char.publicEthics ?? 85) - 6, 0, 100);
    const { sanctionNote } = applyEthicsCareerSanction(char, 10, `kehamilan di luar nikah bersama ${f.name}`);
    createChildForCharacter(char, f.name);
    const msg = `KEHAMILAN! Hubungan ${isSafe ? 'meski pakai pengaman (bocor!)' : 'tanpa pengaman'} bersama ${f.name} berujung kehamilan di luar nikah. Tanggung jawab & stres meningkat.${sanctionNote}`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Kehamilan di Luar Nikah (${f.name})`, detail: msg, mood: 'bad' },
        ...state.timeline,
      ],
    };
  }

  char.happiness = clamp(char.happiness + 9, 0, 100);
  char.stress = clamp(char.stress - 8, 0, 100);
  const msg = isSafe
    ? `Momen intim aman (dengan pengaman) bersama ${f.name} berjalan hangat tanpa risiko kehamilan.`
    : `Momen intim tanpa pengaman bersama ${f.name} berjalan hangat. Beruntung kali ini tidak terjadi kehamilan.`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Momen Intim bersama ${f.name}`, detail: msg, mood: 'good' },
      ...state.timeline,
    ],
  };
}

export function saveGameState(state: GameState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function loadGameState(): GameState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GameState;
  } catch {
    return null;
  }
}

export function clearGameState(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(SAVE_KEY);
}

// ===== Anti-spam: cooldown + diminishing returns =====
const STREAK_RESET_TICKS = 8;
const DIMINISH = [1, 0.6, 0.35];

function actionTick(state: GameState): number {
  return state.currentYear * 4 + ((state.currentQuarter || 1) - 1);
}

function partnerActionKey(action: string): { key: string; cd: number } {
  if (action === 'date') return { key: 'partner:date', cd: 2 };
  if (action === 'weird_request') return { key: 'partner:weird', cd: 4 };
  if (action.startsWith('intimacy')) return { key: 'partner:intimacy', cd: 2 };
  return { key: '', cd: 0 };
}

export function getActionStatus(
  state: GameState,
  key: string,
  cd: number
): { blocked: boolean; availableLabel: string | null; factor: number } {
  const entry = state.actionLog?.[key];
  const tick = actionTick(state);
  if (!entry) return { blocked: false, availableLabel: null, factor: 1 };
  const since = tick - entry.tick;
  const streak = since >= STREAK_RESET_TICKS ? 0 : entry.streak;
  const factor = DIMINISH[Math.min(streak, DIMINISH.length - 1)];
  if (since < cd) {
    const at = entry.tick + cd;
    return { blocked: true, availableLabel: `Q${(at % 4) + 1} ${Math.floor(at / 4)}`, factor };
  }
  return { blocked: false, availableLabel: null, factor };
}

export function getCareerActionStatus(state: GameState, actionId: string) {
  return getActionStatus(state, `career:${actionId}`, 2);
}
export function getPartnerActionStatus(state: GameState, action: string) {
  const { key, cd } = partnerActionKey(action);
  return getActionStatus(state, key, cd);
}

function guardedAction(state: GameState, key: string, cd: number, label: string, run: () => GameState): GameState {
  const st = getActionStatus(state, key, cd);
  if (st.blocked) {
    return { ...state, lastActionFeedback: `${label} baru bisa diulang pada ${st.availableLabel}. Terlalu sering dipaksakan malah tidak efektif.` };
  }
  const result = run();
  if (result === state || result.timeline.length <= state.timeline.length) return result;

  // Diminishing returns: shrink gains, amplify stress/heat on repeated use.
  const f = st.factor;
  const before = state.character;
  const after = { ...result.character } as typeof before;
  let notes: string[] = [];
  if (f < 1) {
    const gainKeys = ['happiness', 'smarts', 'reputation', 'health'] as const;
    for (const k of gainKeys) {
      const d = (after[k] as number) - (before[k] as number);
      if (d > 0) after[k] = clamp((before[k] as number) + Math.round(d * f), 0, 100);
    }
    const dm = after.money - before.money;
    if (dm > 0) after.money = before.money + Math.round(dm * f);
    for (const k of ['stress', 'heat'] as const) {
      const d = (after[k] as number) - (before[k] as number);
      if (d > 0) after[k] = clamp((before[k] as number) + Math.round(d * (2 - f)), 0, 100);
    }
    if (after.partner && before.partner) {
      const np = { ...after.partner };
      for (const k of ['affection', 'mood'] as const) {
        const d = ((np[k] as number) ?? 0) - ((before.partner[k] as number) ?? 0);
        if (d > 0) (np as Record<string, unknown>)[k] = clamp(((before.partner[k] as number) ?? 0) + Math.round(d * f), 0, 100);
      }
      after.partner = np;
    }
    notes.push(`Dipaksakan berulang: hasil hanya ${Math.round(f * 100)}% dan tekanan bertambah.`);
  }

  const prev = state.actionLog?.[key];
  const tick = actionTick(state);
  const streak = prev && tick - prev.tick < STREAK_RESET_TICKS ? prev.streak + 1 : 0;
  const timeline = notes.length
    ? [{ ...result.timeline[0], detail: `${result.timeline[0].detail} (${notes.join(' ')})` }, ...result.timeline.slice(1)]
    : result.timeline;
  return {
    ...result,
    character: after,
    timeline,
    lastActionFeedback: notes.length && result.lastActionFeedback ? `${result.lastActionFeedback} ${notes.join(' ')}` : result.lastActionFeedback,
    actionLog: { ...(state.actionLog ?? {}), [key]: { tick, streak } },
  };
}

export function performCareerAction(state: GameState, actionId: string): GameState {
  return guardedAction(state, `career:${actionId}`, 2, 'Aksi ini', () => performCareerActionRaw(state, actionId));
}

export function partnerAction(state: GameState, action: Parameters<typeof partnerActionRaw>[1]): GameState {
  const { key, cd } = partnerActionKey(action);
  if (!key) return partnerActionRaw(state, action);
  return guardedAction(state, key, cd, 'Aksi ini', () => partnerActionRaw(state, action));
}

export function givePartnerGift(state: GameState, giftId: string): GameState {
  return guardedAction(state, 'partner:gift', 0, 'Hadiah', () => givePartnerGiftRaw(state, giftId));
}

export function getPromotionOdds(state: GameState): number | null {
  return getPromotionChecklist(state)?.odds ?? null;
}

export function attemptPromotion(state: GameState): GameState {
  const key = `promo:${state.character.careerId}:${state.character.careerTier}`;
  return guardedAction(state, key, 4, 'Ujian kenaikan', () => attemptPromotionRaw(state));
}

// ===== Fitur Kesehatan =====
export interface HealthRoutine {
  id: 'gym' | 'diet' | 'sleep' | 'therapy' | 'rest' | 'clinic';
  label: string;
  desc: string;
  cost: number;
  cd: number;
}
export const HEALTH_ROUTINES: HealthRoutine[] = [
  { id: 'rest', label: 'Istirahat Total', desc: 'Health +10, Stres -12, Tidur +15 (Gratis)', cost: 0, cd: 4 },
  { id: 'clinic', label: 'Klinik & Vitamin', desc: 'Health +12 cepat (diskon 50% dengan Asuransi)', cost: 350, cd: 2 },
  { id: 'gym', label: 'Olahraga & Gym', desc: 'Health +6, Kebugaran +22, Stres -6', cost: 250, cd: 2 },
  { id: 'diet', label: 'Pola Makan Sehat', desc: 'Health +5, Gizi +22', cost: 300, cd: 2 },
  { id: 'sleep', label: 'Atur Jam Tidur', desc: 'Health +4, Tidur +24, Stres -10 (Gratis)', cost: 0, cd: 2 },
  { id: 'therapy', label: 'Konseling & Terapi', desc: 'Stres -18, Health +3, Happy +6, Tidur +10', cost: 500, cd: 4 },
];

function healthEntry(state: GameState, title: string, detail: string, mood: TimelineEntry['mood']): TimelineEntry {
  return { id: uid(), year: state.currentYear, age: state.character.age, type: 'decision', title, detail, mood };
}

export function healthRoutine(state: GameState, id: HealthRoutine['id']): GameState {
  const r = HEALTH_ROUTINES.find((x) => x.id === id);
  if (!r) return state;
  const minAges: Record<HealthRoutine['id'], number> = { rest: 6, sleep: 6, gym: 10, diet: 12, clinic: 12, therapy: 12 };
  if (state.character.age < minAges[id]) {
    return { ...state, lastActionFeedback: `${r.label} baru tersedia mulai usia ${minAges[id]} tahun.` };
  }
  return guardedAction(state, `health:${id}`, r.cd, r.label, () => {
    const char = { ...state.character };
    ensureHealthDefaults(char);
    const actualCost = id === 'clinic' && char.hasInsurance ? Math.round(r.cost * 0.5) : r.cost;
    if (char.money < actualCost) return { ...state, lastActionFeedback: `Dana tidak cukup ($${actualCost.toLocaleString()}).` };
    char.money -= actualCost;
    if (id === 'rest') {
      char.health = clamp(char.health + 10, 0, 100);
      char.stress = clamp(char.stress - 16, 0, 100);
      char.sleepQuality = clamp((char.sleepQuality ?? 60) + 15, 0, 100);
    } else if (id === 'clinic') {
      char.health = clamp(char.health + 12, 0, 100);
    } else if (id === 'gym') {
      char.fitness = clamp((char.fitness ?? 55) + 22, 0, 100);
      char.health = clamp(char.health + 6, 0, 100);
      char.stress = clamp(char.stress - 10, 0, 100);
    } else if (id === 'diet') {
      char.diet = clamp((char.diet ?? 55) + 22, 0, 100);
      char.health = clamp(char.health + 5, 0, 100);
    } else if (id === 'sleep') {
      char.health = clamp(char.health + 4, 0, 100);
      char.sleepQuality = clamp((char.sleepQuality ?? 60) + 24, 0, 100);
      char.stress = clamp(char.stress - 14, 0, 100);
    } else {
      char.stress = clamp(char.stress - 22, 0, 100);
      char.health = clamp(char.health + 3, 0, 100);
      char.happiness = clamp(char.happiness + 6, 0, 100);
      char.sleepQuality = clamp((char.sleepQuality ?? 60) + 10, 0, 100);
    }
    const msg = `${r.label}: ${r.desc}.`;
    return { ...state, character: char, lastActionFeedback: msg, timeline: [healthEntry(state, r.label, msg, 'good'), ...state.timeline] };
  });
}

export function checkupCost(state: GameState): number {
  return state.character.hasInsurance ? 200 : 400;
}

export function healthCheckup(state: GameState): GameState {
  if (state.character.age < 12) {
    return { ...state, lastActionFeedback: 'Kesehatan anak di bawah 12 tahun masih ditanggung rutin oleh orang tua.' };
  }
  return guardedAction(state, 'health:checkup', 4, 'Cek kesehatan', () => {
    const char = { ...state.character };
    ensureHealthDefaults(char);
    const cost = checkupCost(state);
    if (char.money < cost) return { ...state, lastActionFeedback: `Dana tidak cukup untuk cek kesehatan ($${cost}).` };
    char.money -= cost;
    char.lastCheckupYear = state.currentYear;
    const found = (char.conditions ?? []).filter((c) => !c.detected);
    char.conditions = (char.conditions ?? []).map((c) => ({ ...c, detected: true }));
    const msg = (char.conditions ?? []).length
      ? `Hasil cek: terdeteksi ${(char.conditions ?? []).map((c) => c.label).join(', ')}${found.length ? ' (temuan baru!)' : ''}. Segera obati sebelum kritis.`
      : 'Hasil cek kesehatan: semua normal. Pertahankan gaya hidup sehat!';
    if (!(char.conditions ?? []).length) char.health = clamp(char.health + 1, 0, 100);
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [healthEntry(state, 'Cek Kesehatan', `${msg} (biaya $${cost})`, (char.conditions ?? []).length ? 'bad' : 'good'), ...state.timeline],
    };
  });
}

export function treatmentCost(state: GameState, id: string): number {
  const c = (state.character.conditions ?? []).find((x) => x.id === id);
  if (!c) return 0;
  const base = Math.round(c.earlyCost * (1 + Math.max(0, 4 - c.yearsToCritical) * 0.5));
  return state.character.hasInsurance ? Math.round(base * 0.5) : base;
}

export function treatCondition(state: GameState, id: string): GameState {
  const c = (state.character.conditions ?? []).find((x) => x.id === id);
  if (!c || !c.detected) return { ...state, lastActionFeedback: 'Kondisi belum terdiagnosis. Lakukan cek kesehatan dulu.' };
  const cost = treatmentCost(state, id);
  const char = { ...state.character };
  if (char.money < cost) return { ...state, lastActionFeedback: `Dana tidak cukup untuk pengobatan ($${cost.toLocaleString()}).` };
  char.money -= cost;
  char.conditions = (char.conditions ?? []).filter((x) => x.id !== id);
  char.health = clamp(char.health + 4, 0, 100);
  char.stress = clamp(char.stress - 3, 0, 100);
  const msg = `${c.label} ditangani lebih dini (biaya $${cost.toLocaleString()}). Anda terhindar dari krisis.`;
  return { ...state, character: char, lastActionFeedback: msg, timeline: [healthEntry(state, `Pengobatan: ${c.label}`, msg, 'good'), ...state.timeline] };
}

export function toggleInsurance(state: GameState): GameState {
  if (state.character.age < 18) {
    return { ...state, lastActionFeedback: 'Asuransi kesehatan mandiri baru dapat dibuka mulai usia 18 tahun.' };
  }
  const char = { ...state.character };
  char.hasInsurance = !char.hasInsurance;
  const msg = char.hasInsurance
    ? 'Asuransi kesehatan aktif: premi $600/tahun, biaya cek & pengobatan ditanggung 50%.'
    : 'Asuransi kesehatan dihentikan.';
  return { ...state, character: char, lastActionFeedback: msg, timeline: [healthEntry(state, 'Asuransi Kesehatan', msg, 'neutral'), ...state.timeline] };
}

export function getLifestyleScore(state: GameState): number {
  return lifestyleScore(state.character);
}

// ===== Interaksi Anak & Fitur Sosial Media =====
export { childStageLabel, SOCIAL_NICHES, getSocialContext, formatFollowers };

export function interactWithChild(
  state: GameState,
  childId: string,
  action: 'spend_time' | 'tutor' | 'allowance' | 'checkup'
): GameState {
  const labels = {
    spend_time: 'Bermain / Ngobrol',
    tutor: 'Bimbing Belajar / Les',
    allowance: 'Beri Uang Jajan',
    checkup: 'Cek Kesehatan Anak',
  };
  return guardedAction(state, `child:${childId}:${action}`, 2, labels[action], () => {
    const char = { ...state.character, children: (state.character.children ?? []).map((c) => ({ ...c })) };
    ensureFamilyDefaults(char);
    const child = (char.children ?? []).find((c) => c.id === childId && c.isAlive);
    if (!child) return { ...state, lastActionFeedback: 'Data anak tidak ditemukan.' };

    let msg = '';
    const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [];

    if (action === 'spend_time') {
      const relGain = randRange(10, 15);
      child.relationship = clamp(child.relationship + relGain, 0, 100);
      char.happiness = clamp(char.happiness + 4, 0, 100);
      char.stress = clamp(char.stress + 2, 0, 100);
      msg = `Menghabiskan waktu bersama ${child.name}: hubungan makin erat (+${relGain}%), meski waktu istirahat tersita.`;
      statChanges.push({ label: `Dekat +${relGain}`, tone: 'pos' }, { label: 'Happy +4', tone: 'pos' }, { label: 'Stres +2', tone: 'neg' });
    } else if (action === 'tutor') {
      if (child.age < 5 || child.age > 21) return { ...state, lastActionFeedback: 'Les belajar hanya relevan untuk anak usia 5–21 tahun.' };
      const cost = 300;
      if (char.money < cost) return { ...state, lastActionFeedback: `Dana tidak cukup ($${cost}).` };
      char.money -= cost;
      const smGain = randRange(5, 9);
      child.smarts = clamp(child.smarts + smGain, 0, 100);
      child.relationship = clamp(child.relationship - 2, 0, 100);
      char.stress = clamp(char.stress + 3, 0, 100);
      msg = `Membiayai les & mendampingi belajar ${child.name}: Smarts anak +${smGain}, tapi ia sedikit kelelahan.`;
      statChanges.push({ label: `Smarts Anak +${smGain}`, tone: 'pos' }, { label: `-$${cost}`, tone: 'neg' }, { label: 'Stres +3', tone: 'neg' });
    } else if (action === 'allowance') {
      if (child.age < 5) return { ...state, lastActionFeedback: `${child.name} masih terlalu kecil (${child.age} thn) untuk diberi uang jajan.` };
      const cost = 200;
      if (char.money < cost) return { ...state, lastActionFeedback: `Dana tidak cukup ($${cost}).` };
      char.money -= cost;
      const relGain = randRange(8, 12);
      child.relationship = clamp(child.relationship + relGain, 0, 100);
      char.happiness = clamp(char.happiness + 2, 0, 100);
      msg = `Memberi uang jajan & hadiah untuk ${child.name} ($${cost}): ia sangat senang!`;
      statChanges.push({ label: `Dekat +${relGain}`, tone: 'pos' }, { label: `-$${cost}`, tone: 'neg' });
    } else {
      const cost = char.hasInsurance ? 175 : 350;
      if (char.money < cost) return { ...state, lastActionFeedback: `Dana tidak cukup ($${cost}).` };
      char.money -= cost;
      const hpGain = randRange(12, 18);
      child.health = clamp(child.health + hpGain, 0, 100);
      child.relationship = clamp(child.relationship + 4, 0, 100);
      msg = `Membawa ${child.name} pemeriksaan kesehatan & vitamin ($${cost}): Health anak +${hpGain}.`;
      statChanges.push({ label: `Health Anak +${hpGain}`, tone: 'pos' }, { label: `-$${cost}`, tone: 'neg' });
    }

    syncHeirFromChildren(char);
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'decision',
          title: `${labels[action]}: ${child.name}`,
          detail: msg,
          mood: 'good',
          statChanges,
        },
        ...state.timeline,
      ],
    };
  });
}

export function createSocialAccount(state: GameState, niche?: SocialNiche): GameState {
  const char = { ...state.character };
  if (char.age < 13) {
    return { ...state, lastActionFeedback: 'Akun Sosial Media baru bisa dibuat mulai usia 13 tahun.' };
  }
  if (char.socialMedia?.isActive) {
    return { ...state, lastActionFeedback: `Akun ${char.socialMedia.handle} sudah aktif.` };
  }
  const chosenNiche = niche ?? getRecommendedNiche(char);
  const startFollowers = Math.max(25, Math.round(char.reputation * 2 + (char.friends?.length ?? 0) * 12 + randRange(10, 50)));
  const handle = buildDefaultHandle(char.name);
  char.socialMedia = {
    isActive: true,
    handle,
    niche: chosenNiche,
    followers: startFollowers,
    engagement: 60,
    sentiment: 70,
    postsCount: 0,
    verified: false,
    creatorRevenueLastYear: 0,
    interactions: [generateFollowerInteraction(char, state.currentYear)],
    feed: [],
  };
  char.socialMedia.feed = generateAnnualSocialFeed(char, state.countries[char.countryId], state.currentYear);
  const msg = `Akun Sosial Media ${handle} resmi aktif dengan ${startFollowers} follower awal!`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: `Buat Akun Sosmed (${handle})`, detail: msg, mood: 'good' },
      ...state.timeline,
    ],
  };
}

export function changeSocialNiche(state: GameState, niche: SocialNiche): GameState {
  if (!state.character.socialMedia?.isActive) return state;
  if (state.character.socialMedia.niche === niche) return state;
  const char = {
    ...state.character,
    socialMedia: {
      ...state.character.socialMedia,
      niche,
      engagement: clamp(state.character.socialMedia.engagement - 8, 10, 100),
    },
  };
  const meta = SOCIAL_NICHES.find((n) => n.id === niche);
  return {
    ...state,
    character: char,
    lastActionFeedback: `Lingkup konten diubah ke "${meta?.label ?? niche}" (Engagement -8 sementara audiens beradaptasi).`,
  };
}

export function postSocialContent(
  state: GameState,
  style: 'educational' | 'lifestyle' | 'hot_take' | 'live_stream' | 'pr_clarify'
): GameState {
  const labels = {
    educational: 'Konten Edukasi & Profesi',
    lifestyle: 'Daily Vlog & Hiburan',
    hot_take: 'Opini Panas & Sensasi',
    live_stream: 'Live Stream & Q&A',
    pr_clarify: 'Klarifikasi & PR Krisis',
  };
  return guardedAction(state, `social:post:${style}`, 2, labels[style], () => {
    if ((state.character.prisonYearsLeft ?? 0) > 0 && !state.character.prisonVipCell) {
      return {
        ...state,
        lastActionFeedback: 'Akses Sosial Media diblokir selama di penjara! (Bisa dibuka diam-diam lewat Sel VIP & ponsel selundupan).',
      };
    }
    const sm0 = state.character.socialMedia;
    if (!sm0 || !sm0.isActive) return { ...state, lastActionFeedback: 'Buat akun Sosial Media terlebih dahulu.' };

    const char = {
      ...state.character,
      parents: { ...state.character.parents },
      socialMedia: {
        ...sm0,
        interactions: [...(sm0.interactions ?? [])],
        recentPosts: [...(sm0.recentPosts ?? [])],
        digitalFootprintFlags: [...(sm0.digitalFootprintFlags ?? [])],
      },
    };
    const sm = char.socialMedia;
    const ctx = getSocialContext(char);
    const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [];
    let msg = '';
    let mood: TimelineEntry['mood'] = 'good';
    let postMood: 'viral' | 'good' | 'neutral' | 'backlash' = 'good';

    sm.postsCount += 1;
    const scale = Math.max(1, Math.round((40 + sm.followers * 0.08) * ctx.growthMultiplier));

    if (style === 'pr_clarify') {
      const sentGain = randRange(10, 16);
      sm.sentiment = clamp(sm.sentiment + sentGain, 0, 100);
      sm.engagement = clamp(sm.engagement + randRange(3, 6), 0, 100);
      char.heat = clamp(char.heat - 4, 0, 100);
      char.stress = clamp(char.stress + 4, 0, 100);
      const clearedRival = sm.ongoingRivalHandle ? ` Perseteruan dengan ${sm.ongoingRivalHandle} mereda.` : '';
      sm.ongoingRivalHandle = undefined;
      postMood = 'good';
      msg = `Klarifikasi terbuka & PR Krisis diterima publik: Sentimen +${sentGain}, Heat -4 (Stres +4).${clearedRival}`;
      statChanges.push({ label: `Sentimen +${sentGain}`, tone: 'pos' }, { label: 'Heat -4', tone: 'pos' }, { label: 'Stres +4', tone: 'neg' });
    } else if (style === 'educational') {
      const fGain = Math.round(scale * (0.6 + char.smarts / 140));
      const repGain = randRange(1, 3);
      sm.followers += fGain;
      sm.engagement = clamp(sm.engagement + randRange(3, 6), 0, 100);
      sm.sentiment = clamp(sm.sentiment + randRange(3, 6), 0, 100);
      char.reputation = clamp(char.reputation + repGain, 0, 100);
      char.stress = clamp(char.stress + 4, 0, 100);
      postMood = char.smarts >= 80 && Math.random() < 0.3 ? 'viral' : 'good';
      msg = `Konten edukasi/profesi mendapat respons positif: +${fGain.toLocaleString()} follower, Reputasi +${repGain}, tapi risetnya bikin Stres +4.`;
      statChanges.push({ label: `Follower +${fGain.toLocaleString()}`, tone: 'pos' }, { label: `Rep +${repGain}`, tone: 'pos' }, { label: 'Stres +4', tone: 'neg' });
    } else if (style === 'lifestyle') {
      const fGain = Math.round(scale * (0.65 + (char.looks ?? 55) / 130));
      sm.followers += fGain;
      sm.engagement = clamp(sm.engagement + randRange(4, 8), 0, 100);
      sm.sentiment = clamp(sm.sentiment + randRange(1, 4), 0, 100);
      char.happiness = clamp(char.happiness + 3, 0, 100);
      char.stress = clamp(char.stress + 3, 0, 100);
      let extra = '';
      if (char.careerId === 'criminal') {
        char.heat = clamp(char.heat + 8, 0, 100);
        extra = ' Pamer gaya hidup memancing kecurigaan aparat (Heat +8)!';
        statChanges.push({ label: 'Heat +8', tone: 'neg' });
      }
      msg = `Daily vlog & hiburan menarik +${fGain.toLocaleString()} follower.${extra}`;
      statChanges.unshift({ label: `Follower +${fGain.toLocaleString()}`, tone: 'pos' }, { label: 'Happy +3', tone: 'pos' }, { label: 'Stres +3', tone: 'neg' });
    } else if (style === 'hot_take') {
      const viralOk = Math.random() < (0.45 + char.smarts / 260 - (ctx.highScrutiny ? 0.15 : 0));
      if (viralOk) {
        const fGain = Math.round(scale * randRange(22, 38) / 10);
        sm.followers += fGain;
        sm.engagement = clamp(sm.engagement + randRange(10, 16), 0, 100);
        sm.sentiment = clamp(sm.sentiment - randRange(2, 6), 0, 100);
        char.heat = clamp(char.heat + 5, 0, 100);
        char.stress = clamp(char.stress + 6, 0, 100);
        postMood = 'viral';
        msg = `VIRAL! Opini panasmu memicu perdebatan luas: +${fGain.toLocaleString()} follower, tapi sebagian netizen geram (Heat +5, Stres +6).`;
        statChanges.push({ label: `Follower +${fGain.toLocaleString()}`, tone: 'pos' }, { label: 'Heat +5', tone: 'neg' }, { label: 'Stres +6', tone: 'neg' });
      } else {
        const fLoss = Math.min(sm.followers, Math.round(Math.max(15, sm.followers * 0.08)));
        sm.followers = Math.max(0, sm.followers - fLoss);
        sm.sentiment = clamp(sm.sentiment - randRange(12, 20), 0, 100);
        char.reputation = clamp(char.reputation - 5, 0, 100);
        char.heat = clamp(char.heat + 10, 0, 100);
        char.stress = clamp(char.stress + 9, 0, 100);
        mood = 'bad';
        postMood = 'backlash';
        sm.digitalFootprintFlags = [
          `Blunder Opini Panas (${state.currentYear})`,
          ...(sm.digitalFootprintFlags ?? []),
        ].slice(0, 5);
        let extra = '';
        if (char.age < 18) {
          char.parents.obedience = clamp((char.parents.obedience ?? 75) - 8, 0, 100);
          extra = ' Orang tua & guru menegurmu karena drama medsos.';
        } else if (ctx.highScrutiny) {
          const { sanctionNote } = applyEthicsCareerSanction(char, 10, 'konten kontroversial di media sosial');
          extra = sanctionNote;
        }
        msg = `BLUNDER & DICANCEL! Postinganmu diserbu hujatan (-${fLoss.toLocaleString()} follower, Rep -5, Heat +10). Jejak digital tercatat!${extra}`;
        statChanges.push({ label: `Follower -${fLoss.toLocaleString()}`, tone: 'neg' }, { label: 'Rep -5', tone: 'neg' }, { label: 'Heat +10', tone: 'neg' });
      }
    } else {
      const fGain = Math.round(scale * 1.2);
      const giftMoney = sm.followers >= 400 ? clamp(Math.round((sm.followers / 45) * (ctx.isCreatorHustle ? 1.5 : 0.8)), 30, 3500) : 0;
      sm.followers += fGain;
      sm.engagement = clamp(sm.engagement + randRange(8, 14), 0, 100);
      sm.sentiment = clamp(sm.sentiment + randRange(2, 5), 0, 100);
      char.money += giftMoney;
      char.health = clamp(char.health - 3, 0, 100);
      char.stress = clamp(char.stress + 6, 0, 100);
      postMood = fGain >= 250 ? 'viral' : 'good';
      msg = `Live stream & Q&A ramai penonton: +${fGain.toLocaleString()} follower${giftMoney > 0 ? `, saweran/gift +$${giftMoney.toLocaleString()}` : ''}, tapi melelahkan (Health -3, Stres +6).`;
      statChanges.push({ label: `Follower +${fGain.toLocaleString()}`, tone: 'pos' });
      if (giftMoney > 0) statChanges.push({ label: `+$${giftMoney.toLocaleString()}`, tone: 'pos' });
      statChanges.push({ label: 'Health -3', tone: 'neg' }, { label: 'Stres +6', tone: 'neg' });
    }

    const postRec = buildSocialPostRecord(char, style, state.currentYear, postMood);
    sm.recentPosts = [postRec, ...(sm.recentPosts ?? [])].slice(0, 8);
    sm.feed = [
      {
        id: postRec.id,
        year: state.currentYear,
        actorType: 'self' as const,
        authorName: char.name,
        handle: sm.handle,
        roleBadge: char.peakCareerTitle || undefined,
        verified: sm.verified ? ('blue' as const) : undefined,
        content: postRec.caption,
        mentionsPlayer: true,
        likes: postRec.likes,
        comments: postRec.comments,
        reposts: postRec.reposts,
        mood: postRec.mood,
      },
      ...(sm.feed ?? []),
    ].slice(0, 24);
    sm.verified = sm.followers >= 50000;
    if (sm.interactions.length < 5) {
      sm.interactions = [generateFollowerInteraction(char, state.currentYear), ...sm.interactions].slice(0, 5);
    }

    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'decision',
          title: `Sosmed: ${labels[style]}`,
          detail: msg,
          mood,
          statChanges,
        },
        ...state.timeline,
      ],
    };
  });
}

export function interactWithSocialFeed(
  state: GameState,
  itemId: string,
  action: 'like' | 'quote' | 'repost' | 'reply_warm' | 'reply_casual' | 'reply_calm' | 'reply_savage'
): GameState {
  if ((state.character.prisonYearsLeft ?? 0) > 0 && !state.character.prisonVipCell) {
    return { ...state, lastActionFeedback: 'Akses Sosial Media diblokir selama di penjara.' };
  }
  const sm0 = state.character.socialMedia;
  if (!sm0?.isActive) return state;
  const feed = [...(sm0.feed ?? [])];
  const idx = feed.findIndex((x) => x.id === itemId);
  if (idx === -1) return state;
  const item = { ...feed[idx] };
  if (item.actorType === 'self' || item.playerAction) {
    return { ...state, lastActionFeedback: 'Anda sudah menanggapi unggahan ini.' };
  }

  const char = {
    ...state.character,
    friends: [...(state.character.friends ?? [])],
    activeRivals: [...(state.character.activeRivals ?? [])],
    socialMedia: { ...sm0, feed },
  };
  const sm = char.socialMedia;
  const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [];
  let msg = '';
  let mood: TimelineEntry['mood'] = 'good';

  if (action === 'reply_warm') {
    item.playerAction = 'reply_warm';
    item.comments += 1;
    item.playerReplySummary = 'Dibalas Hangat';
    const fGain = Math.max(8, Math.round(sm.followers * 0.03) + randRange(10, 45));
    sm.followers += fGain;
    sm.sentiment = clamp(sm.sentiment + 4, 0, 100);
    sm.engagement = clamp(sm.engagement + 2, 0, 100);
    char.reputation = clamp(char.reputation + 2, 0, 100);
    char.stress = clamp(char.stress - 1, 0, 100);
    if (item.relatedFriendId) {
      const fIdx = char.friends.findIndex((f) => f.id === item.relatedFriendId);
      if (fIdx !== -1) {
        char.friends[fIdx] = { ...char.friends[fIdx], closeness: clamp(char.friends[fIdx].closeness + 5, 0, 100) };
      }
    }
    statChanges.push({ label: `+${formatFollowers(fGain)} pengikut`, tone: 'pos' }, { label: 'Sentimen +4', tone: 'pos' }, { label: 'Rep +2', tone: 'pos' });
    msg = `BALASAN HANGAT! Anda mengapresiasi unggahan ${item.authorName} dengan ramah (+${formatFollowers(fGain)} pengikut, Sentimen +4, Rep +2).`;
  } else if (action === 'reply_casual') {
    item.playerAction = 'reply_casual';
    item.comments += 1;
    item.playerReplySummary = 'Dibalas Santai/Gaul';
    const fGain = Math.max(15, Math.round(sm.followers * 0.05) + randRange(25, 85));
    sm.followers += fGain;
    sm.sentiment = clamp(sm.sentiment + 2, 0, 100);
    sm.engagement = clamp(sm.engagement + 5, 0, 100);
    statChanges.push({ label: `+${formatFollowers(fGain)} pengikut`, tone: 'pos' }, { label: 'Eng +5', tone: 'pos' });
    msg = `BALASAN SANTAI! Gaya akrab Anda membalas ${item.authorName} disukai anak muda (+${formatFollowers(fGain)} pengikut, Engagement +5).`;
  } else if (action === 'reply_calm') {
    item.playerAction = 'reply_calm';
    item.comments += 1;
    item.playerReplySummary = 'Dibalas Elegan';
    const fGain = Math.max(12, Math.round(sm.followers * 0.04) + randRange(15, 65));
    sm.followers += fGain;
    sm.sentiment = clamp(sm.sentiment + 3, 0, 100);
    sm.engagement = clamp(sm.engagement + 3, 0, 100);
    char.reputation = clamp(char.reputation + 2, 0, 100);
    char.stress = clamp(char.stress + 2, 0, 100);
    statChanges.push({ label: `+${formatFollowers(fGain)} pengikut`, tone: 'pos' }, { label: 'Rep +2', tone: 'pos' }, { label: 'Sentimen +3', tone: 'pos' });
    msg = `KLARIFIKASI ELEGAN! Jawaban berbasis data Anda meredam kritik ${item.authorName} dengan dingin (+${formatFollowers(fGain)} pengikut, Rep +2, tanpa Heat).`;
  } else if (action === 'reply_savage') {
    item.playerAction = 'reply_savage';
    item.comments += 1;
    item.playerReplySummary = 'Serang Balik Keras!';
    const fGain = Math.max(40, Math.round(sm.followers * 0.11) + randRange(60, 260));
    sm.followers += fGain;
    sm.engagement = clamp(sm.engagement + 10, 0, 100);
    sm.sentiment = clamp(sm.sentiment - 4, 0, 100);
    char.heat = clamp(char.heat + 7, 0, 100);
    char.publicEthics = clamp((char.publicEthics ?? 70) - 3, 0, 100);
    char.stress = clamp(char.stress + 5, 0, 100);
    if (item.relatedRivalId) {
      const rIdx = char.activeRivals.findIndex((r) => r.id === item.relatedRivalId);
      if (rIdx !== -1) {
        char.activeRivals[rIdx] = { ...char.activeRivals[rIdx], hostility: clamp(char.activeRivals[rIdx].hostility + 12, 0, 100) };
      }
    }
    mood = 'neutral';
    statChanges.push({ label: `+${formatFollowers(fGain)} pengikut`, tone: 'pos' }, { label: 'Eng +10', tone: 'pos' }, { label: 'Heat +7', tone: 'neg' }, { label: 'Sentimen -4', tone: 'neg' });
    msg = `SERANGAN BALIK KERAS! Adu mulut panas Anda dengan ${item.authorName} langsung trending (+${formatFollowers(fGain)} pengikut, Eng +10, tapi Sentimen -4 & Heat +7)!`;
  } else if (action === 'like') {
    item.playerAction = 'like';
    item.likes += 1;
    sm.sentiment = clamp(sm.sentiment + 2, 0, 100);
    sm.engagement = clamp(sm.engagement + 1, 0, 100);
    let realNote = '';
    if (item.relatedFriendId) {
      const fIdx = char.friends.findIndex((f) => f.id === item.relatedFriendId);
      if (fIdx >= 0) {
        char.friends[fIdx] = { ...char.friends[fIdx], closeness: clamp(char.friends[fIdx].closeness + 5, 0, 100) };
        realNote = ` Kedekatan nyata dengan ${char.friends[fIdx].name} naik (+5)!`;
        statChanges.push({ label: `Dekat ${char.friends[fIdx].name} +5`, tone: 'pos' });
      }
    }
    item.playerReplySummary = 'Disukai';
    msg = `Anda menyukai unggahan ${item.authorName} (${item.handle}). Sentimen +2.${realNote}`;
  } else if (action === 'repost') {
    item.playerAction = 'repost';
    item.reposts += 1;
    const fGain = Math.max(8, Math.round((sm.followers * 0.018 + 15) * (0.7 + sm.engagement / 120)));
    sm.followers += fGain;
    sm.engagement = clamp(sm.engagement + randRange(3, 6), 0, 100);
    let realNote = '';
    if (item.relatedFriendId) {
      const fIdx = char.friends.findIndex((f) => f.id === item.relatedFriendId);
      if (fIdx >= 0) {
        char.friends[fIdx] = { ...char.friends[fIdx], closeness: clamp(char.friends[fIdx].closeness + 3, 0, 100) };
        realNote = ` ${char.friends[fIdx].name} senang unggahannya dibagikan (+3 dekat).`;
      }
    }
    item.playerReplySummary = `Repost · +${fGain} follower`;
    msg = `Anda membagikan ulang unggahan ${item.authorName}: +${fGain.toLocaleString()} follower, Engagement naik.${realNote}`;
    statChanges.push({ label: `Follower +${fGain.toLocaleString()}`, tone: 'pos' });
  } else {
    // Quote-Reply Tajam -> Dampak nyata ke Rival, Media, Pejabat, & Citra!
    item.playerAction = 'quote';
    item.comments += 1;
    const appeal = clamp(
      Math.round(char.smarts * 0.4 + char.reputation * 0.3 + sm.engagement * 0.2 + randRange(-14, 16)),
      15,
      99
    );
    const won = appeal >= 58;
    const baseScale = Math.max(30, Math.round(sm.followers * 0.045));

    if (won) {
      const fGain = Math.max(25, Math.round(baseScale * (0.9 + (appeal - 55) / 50)));
      sm.followers += fGain;
      sm.engagement = clamp(sm.engagement + randRange(6, 11), 0, 100);
      char.reputation = clamp(char.reputation + randRange(2, 4), 0, 100);
      if (char.careerId === 'politician') {
        char.approvalRating = applyApprovalDelta(char.approvalRating ?? 35, 3, false);
      }
      let rivalNote = '';
      if (item.relatedRivalId) {
        const rIdx = char.activeRivals.findIndex((r) => r.id === item.relatedRivalId);
        if (rIdx >= 0) {
          char.activeRivals[rIdx] = {
            ...char.activeRivals[rIdx],
            influence: clamp(char.activeRivals[rIdx].influence - 10, 5, 100),
          };
          rivalNote = ` Argumen Anda mematahkan sindiran ${char.activeRivals[rIdx].name} (Pengaruh Rival -10)!`;
          statChanges.push({ label: 'Pengaruh Rival -10', tone: 'pos' });
        }
      }
      item.playerReplySummary = `Viral · +${fGain} follower`;
      msg = `BALASAN TAJAM VIRAL! Kutipan Anda ke ${item.authorName} menuai dukungan luas (+${fGain.toLocaleString()} follower, Rep naik).${rivalNote}`;
      statChanges.push({ label: `Follower +${fGain.toLocaleString()}`, tone: 'pos' }, { label: 'Rep +3', tone: 'pos' });
    } else {
      const fLoss = Math.min(sm.followers, Math.max(10, Math.round(baseScale * 0.35)));
      sm.followers = Math.max(0, sm.followers - fLoss);
      sm.sentiment = clamp(sm.sentiment - 8, 0, 100);
      char.heat = clamp(char.heat + 5, 0, 100);
      char.stress = clamp(char.stress + 6, 0, 100);
      mood = 'bad';
      let extraNote = '';
      if (item.relatedRivalId) {
        const rIdx = char.activeRivals.findIndex((r) => r.id === item.relatedRivalId);
        if (rIdx >= 0) {
          char.activeRivals[rIdx] = {
            ...char.activeRivals[rIdx],
            influence: clamp(char.activeRivals[rIdx].influence + 6, 5, 100),
            hostility: clamp(char.activeRivals[rIdx].hostility + 8, 0, 100),
          };
          extraNote = ` ${char.activeRivals[rIdx].name} membalikkan narasi (Pengaruh Rival +6)!`;
        }
      } else if (['police', 'judge', 'prosecutor', 'military', 'politician'].includes(char.careerId) && char.careerTier >= 2) {
        char.publicEthics = clamp((char.publicEthics ?? 80) - 5, 0, 100);
        extraNote = ' Debat terbuka ini dinilai kurang etis bagi pejabat (Etika -5).';
      }
      item.playerReplySummary = `Kena kecam · -${fLoss} follower`;
      msg = `BACKLASH DI LINI MASA! Balasan Anda ke ${item.authorName} justru memicu hujatan (-${fLoss.toLocaleString()} follower, Heat +5, Stres +6).${extraNote}`;
      statChanges.push({ label: `Follower -${fLoss.toLocaleString()}`, tone: 'neg' }, { label: 'Heat +5', tone: 'neg' });
    }
  }

  feed[idx] = item;
  sm.feed = feed;

  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'decision',
        title: `Sosmed (${action === 'like' ? 'Suka' : action === 'repost' ? 'Repost' : 'Balas Tajam'}): ${item.authorName}`,
        detail: msg,
        mood,
        statChanges,
      },
      ...state.timeline,
    ],
  };
}

export function respondSocialInteraction(
  state: GameState,
  interactionId: string,
  response: 'warm' | 'data' | 'firm' | 'accept' | 'ignore'
): GameState {
  const sm0 = state.character.socialMedia;
  if (!sm0 || !sm0.isActive) return state;
  const item = (sm0.interactions ?? []).find((i) => i.id === interactionId);
  if (!item) return state;

  const char = {
    ...state.character,
    socialMedia: {
      ...sm0,
      interactions: sm0.interactions.filter((i) => i.id !== interactionId),
      activeBrandDeals: [...(sm0.activeBrandDeals ?? [])],
    },
  };
  const sm = char.socialMedia;
  const ctx = getSocialContext(char);
  let msg = '';
  let mood: TimelineEntry['mood'] = 'neutral';
  const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [];

  if (item.kind === 'endorse') {
    if (response === 'accept') {
      const pay = item.offerMoney ?? 300;
      char.money += pay;
      sm.sentiment = clamp(sm.sentiment - 4, 0, 100);
      char.stress = clamp(char.stress + 3, 0, 100);
      let extra = '';
      if (ctx.highScrutiny) {
        char.publicEthics = clamp((char.publicEthics ?? 85) - 5, 0, 100);
        char.reputation = clamp(char.reputation - 3, 0, 100);
        char.heat = clamp(char.heat + 3, 0, 100);
        if (char.careerId === 'politician' && char.approvalRating !== undefined) {
          char.approvalRating = clamp(char.approvalRating - 4, 0, 100);
        }
        extra = ` Sorotan Etik: Publik mengkritik pejabat/aparat yang menerima endorse komersial (Etika -5, Rep -3, Heat +3).`;
      } else if (sm.followers >= 1000 && (sm.activeBrandDeals ?? []).length < 3) {
        const tier = sm.followers >= 150000 ? 'ambassador' : sm.followers >= 25000 ? 'nasional' : 'umkm';
        const annualPay = Math.round(pay * (tier === 'ambassador' ? 1.8 : tier === 'nasional' ? 1.3 : 0.9));
        sm.activeBrandDeals = [
          ...(sm.activeBrandDeals ?? []),
          {
            id: `deal_${uid()}`,
            brandName: item.fromHandle.replace(/^@/, ''),
            tier,
            annualPay,
            yearsLeft: tier === 'ambassador' ? 3 : 2,
            minSentiment: tier === 'ambassador' ? 50 : 35,
          },
        ];
        extra = ` Kontrak brand (${tier.toUpperCase()}) aktif selama ${tier === 'ambassador' ? 3 : 2} thn (+$${annualPay.toLocaleString()}/thn)!`;
      }
      msg = `Menerima endorse dari ${item.fromHandle}: +$${pay.toLocaleString()}, namun sebagian audiens merasa akunmu makin komersial.${extra}`;
      mood = ctx.highScrutiny ? 'bad' : 'good';
      statChanges.push({ label: `+$${pay.toLocaleString()}`, tone: 'pos' }, { label: 'Sentimen -4', tone: 'neg' }, { label: 'Stres +3', tone: 'neg' });
    } else {
      sm.sentiment = clamp(sm.sentiment + 3, 0, 100);
      msg = `Menolak endorse ${item.fromHandle} demi menjaga idealisme konten (Sentimen +3).`;
      statChanges.push({ label: 'Sentimen +3', tone: 'pos' });
    }
  } else if (item.kind === 'collab') {
    if (response === 'accept') {
      const fGain = Math.max(60, Math.round((120 + sm.followers * 0.12) * ctx.growthMultiplier));
      sm.followers += fGain;
      sm.engagement = clamp(sm.engagement + 8, 0, 100);
      char.stress = clamp(char.stress + 5, 0, 100);
      char.happiness = clamp(char.happiness + 3, 0, 100);
      msg = `Kolaborasi dengan ${item.fromHandle} sukses! +${fGain.toLocaleString()} follower, Engagement +8, tapi menyita tenaga (Stres +5).`;
      mood = 'good';
      statChanges.push({ label: `Follower +${fGain.toLocaleString()}`, tone: 'pos' }, { label: 'Stres +5', tone: 'neg' });
    } else {
      msg = `Menolak tawaran kolaborasi ${item.fromHandle} untuk menghemat energi.`;
    }
  } else if (item.kind === 'criticism') {
    if (response === 'warm') {
      sm.sentiment = clamp(sm.sentiment + 6, 0, 100);
      sm.engagement = clamp(sm.engagement + 3, 0, 100);
      char.stress = clamp(char.stress + 4, 0, 100);
      if (sm.ongoingRivalHandle === item.fromHandle) sm.ongoingRivalHandle = undefined;
      msg = `Mengklarifikasi kritik ${item.fromHandle} dengan kepala dingin. Netizen menghargai sikap dewasamu (Sentimen +6, Stres +4).`;
      mood = 'good';
      statChanges.push({ label: 'Sentimen +6', tone: 'pos' }, { label: 'Stres +4', tone: 'neg' });
    } else if (response === 'data') {
      const smartOk = Math.random() < clamp(0.3 + char.smarts / 120, 0.25, 0.92);
      if (smartOk) {
        const fGain = Math.max(35, Math.round(sm.followers * 0.05));
        sm.followers += fGain;
        sm.sentiment = clamp(sm.sentiment + 5, 0, 100);
        char.reputation = clamp(char.reputation + 3, 0, 100);
        char.stress = clamp(char.stress + 4, 0, 100);
        if (sm.ongoingRivalHandle === item.fromHandle) sm.ongoingRivalHandle = undefined;
        msg = `Balasan berbasis data membungkam ${item.fromHandle}! Netizen terpukau (+${fGain} follower, Rep +3, Sentimen +5).`;
        mood = 'good';
        statChanges.push({ label: `Follower +${fGain}`, tone: 'pos' }, { label: 'Rep +3', tone: 'pos' });
      } else {
        sm.sentiment = clamp(sm.sentiment - 4, 0, 100);
        char.stress = clamp(char.stress + 5, 0, 100);
        msg = `Argumen datamu terhadap ${item.fromHandle} kurang kuat dan malah dikoreksi netizen (Sentimen -4, Stres +5).`;
        mood = 'bad';
        statChanges.push({ label: 'Sentimen -4', tone: 'neg' }, { label: 'Stres +5', tone: 'neg' });
      }
    } else if (response === 'firm') {
      const fGain = Math.max(35, Math.round(sm.followers * 0.06));
      sm.followers += fGain;
      sm.engagement = clamp(sm.engagement + 10, 0, 100);
      sm.sentiment = clamp(sm.sentiment - 4, 0, 100);
      sm.ongoingRivalHandle = item.fromHandle;
      char.heat = clamp(char.heat + 3, 0, 100);
      char.stress = clamp(char.stress + 5, 0, 100);
      msg = `Serang balik ${item.fromHandle}! Engagement meledak (+${fGain} follower), tapi rivalitas dengan ${item.fromHandle} kini memanas (Heat +3, Stres +5).`;
      statChanges.push({ label: `Follower +${fGain}`, tone: 'pos' }, { label: 'Heat +3', tone: 'neg' });
    } else {
      sm.sentiment = clamp(sm.sentiment - 2, 0, 100);
      char.stress = clamp(char.stress - 1, 0, 100);
      msg = `Memblokir ${item.fromHandle}. Pikiran lebih tenang, meski sebagian menganggapmu antikritik.`;
    }
  } else {
    if (response === 'warm') {
      sm.engagement = clamp(sm.engagement + 5, 0, 100);
      sm.sentiment = clamp(sm.sentiment + 4, 0, 100);
      char.happiness = clamp(char.happiness + 2, 0, 100);
      char.stress = clamp(char.stress + 2, 0, 100);
      msg = `Membalas ramah ${item.fromHandle}: follower merasa dihargai (Engagement +5, Sentimen +4).`;
      mood = 'good';
      statChanges.push({ label: 'Engagement +5', tone: 'pos' }, { label: 'Stres +2', tone: 'neg' });
    } else {
      sm.engagement = clamp(sm.engagement - 2, 0, 100);
      msg = `Mengabaikan pesan ${item.fromHandle} demi menghemat waktu.`;
    }
  }

  sm.verified = sm.followers >= 50000;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'decision',
        title: `Interaksi Follower (${item.fromHandle})`,
        detail: msg,
        mood,
        statChanges: statChanges.length ? statChanges : undefined,
      },
      ...state.timeline,
    ],
  };
}

// ===== Aksi Berita & Ruang Redaksi =====
export { NEWS_CATEGORY_LABELS, NEWSROOM_TOPICS, getNewsDecisionOptions, canSeeNewsAccuracy };

export function shareNewsToSocial(
  state: GameState,
  articleId: string,
  stance: 'analytical' | 'bold' | 'empathetic'
): GameState {
  const sm = state.character.socialMedia;
  if (!sm?.isActive) {
    return { ...state, lastActionFeedback: 'Aktifkan akun Sosial Media terlebih dahulu untuk membagikan berita.' };
  }
  if ((state.character.prisonYearsLeft ?? 0) > 0 && !state.character.prisonVipCell) {
    return { ...state, lastActionFeedback: 'Akses Sosial Media diblokir selama di penjara.' };
  }
  const articles = [...(state.news ?? [])];
  const idx = articles.findIndex((a) => a.id === articleId);
  if (idx === -1) return state;
  const article = { ...articles[idx] };
  if (article.sharedToSocial) {
    return { ...state, lastActionFeedback: 'Berita ini sudah pernah Anda bagikan ke Sosial Media.' };
  }

  const char = {
    ...state.character,
    socialMedia: { ...sm },
  };

  // Hitung kesesuaian isu berita dengan niche sosmed & profesi karakter
  let relevanceBonus = 0;
  if (
    (article.category === 'politics' && (sm.niche === 'politics_public' || char.careerId === 'politician' || char.careerId === 'journalist')) ||
    (article.category === 'health' && (sm.niche === 'career_edu' || char.careerId === 'doctor')) ||
    ((article.category === 'economy' || article.category === 'market') && (sm.niche === 'entertainment' || char.careerId === 'entrepreneur')) ||
    (article.category === 'public' && (sm.niche === 'career_edu' || sm.niche === 'politics_public' || char.careerId === 'artist'))
  ) {
    relevanceBonus = 16;
  } else if (sm.niche === 'underground' && stance === 'bold') {
    relevanceBonus = 12;
  }

  // Hitung Daya Tarik (Appeal 0-100) berdasarkan gaya respon & stat karakter
  const statScore =
    stance === 'analytical'
      ? char.smarts * 0.45 + char.reputation * 0.25
      : stance === 'bold'
        ? char.reputation * 0.35 + (char.looks ?? 55) * 0.2 + sm.engagement * 0.2
        : char.happiness * 0.25 + (char.publicEthics ?? 80) * 0.25 + (char.looks ?? 55) * 0.2;

  const appeal = clamp(
    Math.round(statScore + relevanceBonus + sm.engagement * 0.15 + randRange(-16, 18)),
    10,
    99
  );

  const isViral = appeal >= 74;
  const isActive = appeal >= 48 && appeal < 74;
  const isBacklash = stance === 'bold' && appeal < 44;

  const baseScale = Math.max(35, Math.round(sm.followers * 0.05));
  let followerDelta = 0;
  let likes = 0;
  let comments = 0;
  let reposts = 0;
  let engDelta = 0;
  let sentDelta = 0;
  let postMood: 'viral' | 'good' | 'neutral' | 'backlash' = 'neutral';
  let topCommentHandle = '@warga_net';
  let topCommentText = '';
  let vibeLabel = '';

  if (isViral) {
    followerDelta = Math.max(45, Math.round(baseScale * (1.2 + (appeal - 70) / 35)));
    likes = Math.max(120, Math.round((sm.followers * 0.08 + 140) * (appeal / 55)));
    comments = Math.max(25, Math.round(likes * 0.16));
    reposts = Math.max(15, Math.round(likes * 0.14));
    engDelta = randRange(7, 13);
    sentDelta = stance === 'bold' ? randRange(-2, 8) : randRange(5, 10);
    postMood = 'viral';
    vibeLabel = 'RAMAI & VIRAL';
    topCommentHandle = stance === 'analytical' ? '@analis_muda' : stance === 'bold' ? '@debat_publik' : '@komunitas_peduli';
    topCommentText =
      stance === 'analytical'
        ? 'Akhirnya ada yang bahas isu ini pakai data dan akal sehat! Langsung repost 🙌'
        : stance === 'bold'
          ? 'Pernyataan paling berani hari ini! Lini masa langsung pecah pro-kontra 🔥'
          : 'Terima kasih sudah bersuara untuk publik, sangat menyentuh & relevan!';
  } else if (isActive) {
    followerDelta = Math.max(12, Math.round(baseScale * 0.45));
    likes = Math.max(28, Math.round((sm.followers * 0.035 + 45) * (appeal / 60)));
    comments = Math.max(6, Math.round(likes * 0.12));
    reposts = Math.max(3, Math.round(likes * 0.07));
    engDelta = randRange(2, 6);
    sentDelta = randRange(2, 5);
    postMood = 'good';
    vibeLabel = 'CUKUP RAMAI';
    topCommentHandle = '@pengikut_setia';
    topCommentText = 'Setuju banget sama poinnya, semoga isu ini segera ada tindak lanjut.';
  } else if (isBacklash) {
    followerDelta = -Math.max(10, Math.round(baseScale * 0.35));
    likes = Math.max(10, Math.round(sm.followers * 0.015 + 18));
    comments = Math.max(14, Math.round(likes * 0.9));
    reposts = Math.max(4, Math.round(likes * 0.2));
    engDelta = randRange(1, 4);
    sentDelta = -randRange(8, 14);
    postMood = 'backlash';
    vibeLabel = 'MENUAI KECAMAN';
    topCommentHandle = '@netizen_julid';
    topCommentText = 'Pernyataan kurang empati & terkesan cari panggung di tengah isu sensitif.';
  } else {
    followerDelta = randRange(0, Math.max(5, Math.round(baseScale * 0.1)));
    likes = Math.max(3, Math.round(sm.followers * 0.008 + randRange(2, 12)));
    comments = randRange(0, 3);
    reposts = randRange(0, 1);
    engDelta = -randRange(1, 3);
    sentDelta = 0;
    postMood = 'neutral';
    vibeLabel = 'SEPI PEMINAT';
    topCommentHandle = '@akun_lewat';
    topCommentText = 'Sepi banget lini masanya... mungkin topiknya kurang cocok sama audiens sini.';
  }

  const stanceLabel =
    stance === 'analytical' ? 'Analisis' : stance === 'bold' ? 'Opini Tajam' : 'Empati Publik';
  const postStyle: 'educational' | 'hot_take' | 'lifestyle' =
    stance === 'analytical' ? 'educational' : stance === 'bold' ? 'hot_take' : 'lifestyle';

  char.socialMedia.followers = Math.max(0, char.socialMedia.followers + followerDelta);
  char.socialMedia.engagement = clamp(char.socialMedia.engagement + engDelta, 0, 100);
  char.socialMedia.sentiment = clamp(char.socialMedia.sentiment + sentDelta, 0, 100);
  char.socialMedia.postsCount = (char.socialMedia.postsCount ?? 0) + 1;
  char.socialMedia.recentPosts = [
    {
      id: `post_${uid()}`,
      year: state.currentYear,
      style: postStyle,
      caption: `[Respon Isu · ${stanceLabel}] "${article.headline}" — ${
        stance === 'analytical'
          ? 'Melihat duduk perkaranya secara objektif agar publik tak terseret rumor.'
          : stance === 'bold'
            ? 'Sudah saatnya kita bicara blak-blakan tanpa basa-basi soal masalah ini!'
            : 'Semoga semua pihak terdampak diberi kekuatan dan solusi nyata segera hadir.'
      }`,
      likes,
      comments,
      reposts,
      topCommentHandle,
      topCommentText,
      mood: postMood,
    },
    ...(char.socialMedia.recentPosts ?? []),
  ].slice(0, 15);

  if (isViral || isBacklash) {
    char.socialMedia.interactions = [
      {
        id: `int_${uid()}`,
        createdYear: state.currentYear,
        kind: (isBacklash ? 'criticism' : 'praise') as 'criticism' | 'praise',
        fromHandle: topCommentHandle,
        message: isBacklash
          ? `Respon tajam Anda soal "${article.headline}" memicu gelombang kritik di kolom komentar.`
          : `Utas Anda soal "${article.headline}" ramai dibagikan ulang! Pengikut ingin diskusi lanjutan.`,
      },
      ...(char.socialMedia.interactions ?? []),
    ].slice(0, 8);
  }

  if (stance === 'bold') {
    char.heat = clamp(char.heat + (isBacklash ? 6 : 3), 0, 100);
  }
  if (isViral) {
    char.reputation = clamp(char.reputation + 2, 0, 100);
  }
  char.stress = clamp(char.stress + (isBacklash ? 5 : 2), 0, 100);

  article.sharedToSocial = true;
  articles[idx] = article;

  const sign = followerDelta >= 0 ? '+' : '';
  const msg = `Respon "${stanceLabel}" dibagikan ke Sosmed — ${vibeLabel} (Daya Tarik ${appeal}/100): ${sign}${followerDelta.toLocaleString()} follower, ${likes.toLocaleString()} suka, ${comments.toLocaleString()} komentar.`;
  const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [
    { label: `Follower ${sign}${followerDelta.toLocaleString()}`, tone: followerDelta > 0 ? 'pos' : followerDelta < 0 ? 'neg' : 'neutral' },
    { label: `Daya Tarik ${appeal}`, tone: isViral ? 'pos' : isActive ? 'neutral' : 'neg' },
  ];
  if (stance === 'bold') statChanges.push({ label: `Heat +${isBacklash ? 6 : 3}`, tone: 'neg' });

  return {
    ...state,
    character: char,
    news: articles,
    lastActionFeedback: msg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'decision',
        title: `Sosmed (${vibeLabel}): ${article.headline.slice(0, 42)}`,
        detail: msg,
        mood: isViral || isActive ? 'good' : isBacklash ? 'bad' : 'neutral',
        statChanges,
      },
      ...state.timeline,
    ],
  };
}

export function resolveNewsDecision(state: GameState, articleId: string, optionId: string): GameState {
  if (state.character.age < 12) {
    return { ...state, lastActionFeedback: 'Anda masih terlalu kecil untuk menanggapi berita (terbuka mulai usia 12 tahun).' };
  }
  const articles = [...(state.news ?? [])];
  const idx = articles.findIndex((a) => a.id === articleId);
  if (idx === -1) return state;
  const article = { ...articles[idx] };
  if (article.responded) {
    return { ...state, lastActionFeedback: 'Anda sudah mengambil keputusan untuk berita ini.' };
  }

  const char = {
    ...state.character,
    socialMedia: state.character.socialMedia ? { ...state.character.socialMedia } : undefined,
  };
  const country = JSON.parse(JSON.stringify(state.countries[char.countryId])) as Country;
  const scheduled = [...(state.scheduledEvents ?? [])];
  const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [];
  let msg = '';
  let mood: TimelineEntry['mood'] = 'neutral';

  if (optionId === 'study_prepare') {
    char.smarts = clamp(char.smarts + 2, 0, 100);
    char.stress = clamp(char.stress + 2, 0, 100);
    msg = `Mempelajari berita "${article.headline}" untuk menyusun langkah antisipasi.`;
    mood = 'good';
    statChanges.push({ label: 'Smarts +2', tone: 'pos' }, { label: 'Stres +2', tone: 'neg' });
  } else if (optionId === 'hedge_cash') {
    char.money += 250;
    char.happiness = clamp(char.happiness - 3, 0, 100);
    msg = 'Menahan belanja & menghemat pengeluaran sebagai dana darurat (+$250, Happy -3).';
    mood = 'good';
    statChanges.push({ label: '+$250', tone: 'pos' }, { label: 'Happy -3', tone: 'neg' });
  } else if (optionId === 'health_prep') {
    if (char.money < 200) return { ...state, lastActionFeedback: 'Dana tidak cukup ($200).' };
    char.money -= 200;
    char.health = clamp(char.health + 5, 0, 100);
    char.fitness = clamp((char.fitness ?? 55) + 8, 0, 100);
    msg = 'Membeli vitamin & memperkuat daya tahan tubuh menjelang potensi wabah.';
    mood = 'good';
    statChanges.push({ label: 'Health +5', tone: 'pos' }, { label: '-$200', tone: 'neg' });
  } else if (optionId === 'public_solidarity') {
    if (char.money < 300) return { ...state, lastActionFeedback: 'Dana tidak cukup ($300).' };
    char.money -= 300;
    char.reputation = clamp(char.reputation + 3, 0, 100);
    char.happiness = clamp(char.happiness + 3, 0, 100);
    msg = 'Berpartisipasi dalam solidaritas warga & donasi sosial (+Rep, +Happy, -$300).';
    mood = 'good';
    statChanges.push({ label: 'Rep +3', tone: 'pos' }, { label: 'Happy +3', tone: 'pos' }, { label: '-$300', tone: 'neg' });
  } else if (optionId === 'social_comment' && char.socialMedia?.isActive) {
    const fGain = Math.max(30, Math.round((60 + char.socialMedia.followers * 0.06) * (0.8 + char.smarts / 180)));
    char.socialMedia.followers += fGain;
    char.socialMedia.engagement = clamp(char.socialMedia.engagement + 6, 0, 100);
    char.heat = clamp(char.heat + 3, 0, 100);
    char.stress = clamp(char.stress + 4, 0, 100);
    msg = `Mengulas berita ini di Sosial Media: +${fGain.toLocaleString()} follower, Engagement +6, tapi memicu perdebatan (Heat +3, Stres +4).`;
    mood = 'good';
    statChanges.push({ label: `Follower +${fGain.toLocaleString()}`, tone: 'pos' }, { label: 'Heat +3', tone: 'neg' }, { label: 'Stres +4', tone: 'neg' });
  } else if (optionId === 'pr_clarify') {
    char.heat = clamp(char.heat - 10, 0, 100);
    char.reputation = clamp(char.reputation + 3, 0, 100);
    char.stress = clamp(char.stress + 7, 0, 100);
    msg = 'Anda menggelar klarifikasi terbuka dan memaparkan fakta ke media (Heat -10, Rep +3, Stres +7).';
    mood = 'good';
    statChanges.push({ label: 'Heat -10', tone: 'pos' }, { label: 'Rep +3', tone: 'pos' }, { label: 'Stres +7', tone: 'neg' });
  } else if (optionId === 'pr_agency') {
    if (char.money < 400) return { ...state, lastActionFeedback: 'Dana tidak cukup ($400).' };
    char.money -= 400;
    char.heat = clamp(char.heat - 16, 0, 100);
    char.stress = clamp(char.stress - 3, 0, 100);
    msg = 'Konsultan PR profesional berhasil meredam sorotan media terhadap Anda (Heat -16, Stres -3, -$400).';
    mood = 'good';
    statChanges.push({ label: 'Heat -16', tone: 'pos' }, { label: 'Stres -3', tone: 'pos' }, { label: '-$400', tone: 'neg' });
  } else if (optionId === 'defiant_response') {
    const odds = clamp(0.35 + char.smarts * 0.004 + char.reputation * 0.003 + luckShift(char.luck), 0.2, 0.85);
    char.stress = clamp(char.stress + 6, 0, 100);
    if (Math.random() < odds) {
      char.reputation = clamp(char.reputation + 6, 0, 100);
      char.heat = clamp(char.heat - 4, 0, 100);
      msg = 'Bantahan tajam Anda membalikkan opini publik! (Rep +6, Heat -4, Stres +6).';
      mood = 'good';
      statChanges.push({ label: 'Rep +6', tone: 'pos' }, { label: 'Heat -4', tone: 'pos' }, { label: 'Stres +6', tone: 'neg' });
    } else {
      char.heat = clamp(char.heat + 8, 0, 100);
      char.reputation = clamp(char.reputation - 3, 0, 100);
      msg = 'Bantahan keras Anda justru memicu polemik baru di media (Heat +8, Rep -3, Stres +6).';
      mood = 'bad';
      statChanges.push({ label: 'Heat +8', tone: 'neg' }, { label: 'Rep -3', tone: 'neg' }, { label: 'Stres +6', tone: 'neg' });
    }
  } else if (optionId === 'lay_low') {
    char.heat = clamp(char.heat - 6, 0, 100);
    char.stress = clamp(char.stress - 5, 0, 100);
    char.reputation = clamp(char.reputation - 2, 0, 100);
    msg = 'Anda memilih menahan diri dan menjauh dari sorotan sementara (Heat -6, Stres -5, Rep -2).';
    statChanges.push({ label: 'Heat -6', tone: 'pos' }, { label: 'Stres -5', tone: 'pos' }, { label: 'Rep -2', tone: 'neg' });
  } else if (optionId === 'scandal_critique') {
    char.reputation = clamp(char.reputation + 4, 0, 100);
    char.publicEthics = clamp((char.publicEthics ?? 80) + 3, 0, 100);
    char.heat = clamp(char.heat + 2, 0, 100);
    if (char.socialMedia?.isActive) {
      char.socialMedia.followers += Math.max(120, Math.round(char.socialMedia.followers * 0.06));
    }
    msg = 'Ulasan & kritik tajam Anda terhadap skandal tokoh tersebut ramai dikutip media dan warganet (Rep +4, Etika +3, Heat +2).';
    mood = 'good';
    statChanges.push({ label: 'Rep +4', tone: 'pos' }, { label: 'Etika +3', tone: 'pos' }, { label: 'Heat +2', tone: 'neg' });
  } else if (optionId === 'scandal_sympathy') {
    char.publicEthics = clamp((char.publicEthics ?? 80) + 4, 0, 100);
    char.reputation = clamp(char.reputation + 2, 0, 100);
    char.stress = clamp(char.stress - 2, 0, 100);
    msg = 'Komentar bijak Anda yang menghormati proses hukum & privasi mendapat apresiasi luas (Etika +4, Rep +2, Stres -2).';
    mood = 'good';
    statChanges.push({ label: 'Etika +4', tone: 'pos' }, { label: 'Rep +2', tone: 'pos' });
  } else if (optionId === 'scandal_exploit') {
    char.reputation = clamp(char.reputation + 6, 0, 100);
    char.careerPerformance = clamp((char.careerPerformance ?? 50) + 4, 0, 100);
    char.publicEthics = clamp((char.publicEthics ?? 80) - 4, 0, 100);
    char.heat = clamp(char.heat + 4, 0, 100);
    if (char.careerId === 'politician' && char.approvalRating !== undefined) {
      char.approvalRating = clamp(char.approvalRating + 3, 0, 100);
    }
    msg = 'Anda memanfaatkan momentum skandal tokoh tersebut untuk mencuri panggung publik (Rep +6, Kinerja +4, Etika -4, Heat +4).';
    mood = 'neutral';
    statChanges.push({ label: 'Rep +6', tone: 'pos' }, { label: 'Etika -4', tone: 'neg' }, { label: 'Heat +4', tone: 'neg' });
  } else if (optionId === 'scandal_ignore') {
    char.stress = clamp(char.stress - 3, 0, 100);
    msg = 'Anda memilih menyimak berita skandal tersebut tanpa ikut berkomentar (Stres -3).';
    statChanges.push({ label: 'Stres -3', tone: 'pos' });
  } else if (optionId === 'celebrate_inspire') {
    char.reputation = clamp(char.reputation + 5, 0, 100);
    char.happiness = clamp(char.happiness + 6, 0, 100);
    char.stress = clamp(char.stress + 2, 0, 100);
    if (char.socialMedia?.isActive) {
      char.socialMedia.followers += Math.max(80, Math.round(char.socialMedia.followers * 0.08));
    }
    msg = 'Kisah inspiratif Anda disambut hangat publik dan memperluas pengaruh positif (Rep +5, Happy +6).';
    mood = 'good';
    statChanges.push({ label: 'Rep +5', tone: 'pos' }, { label: 'Happy +6', tone: 'pos' });
  } else if (optionId === 'scholarship_fund') {
    if (char.money < 500) return { ...state, lastActionFeedback: 'Dana tidak cukup ($500).' };
    char.money -= 500;
    char.reputation = clamp(char.reputation + 7, 0, 100);
    char.publicEthics = clamp((char.publicEthics ?? 85) + 4, 0, 100);
    char.happiness = clamp(char.happiness + 4, 0, 100);
    msg = 'Beasiswa dan donasi komunitas Anda mendapat pujian luas di media nasional (Rep +7, Etika +4, -$500).';
    mood = 'good';
    statChanges.push({ label: 'Rep +7', tone: 'pos' }, { label: 'Etika +4', tone: 'pos' }, { label: '-$500', tone: 'neg' });
  } else if (optionId === 'humble_focus') {
    char.smarts = clamp(char.smarts + 3, 0, 100);
    char.careerPerformance = clamp((char.careerPerformance ?? 50) + 4, 0, 100);
    char.stress = clamp(char.stress - 4, 0, 100);
    msg = 'Anda tetap rendah hati dan fokus menyiapkan karya berikutnya (Smarts +3, Kinerja +4, Stres -4).';
    mood = 'good';
    statChanges.push({ label: 'Smarts +3', tone: 'pos' }, { label: 'Kinerja +4', tone: 'pos' }, { label: 'Stres -4', tone: 'pos' });
  } else if (optionId === 'business_opportunity') {
    if (char.money < 400) return { ...state, lastActionFeedback: 'Dana tidak cukup ($400).' };
    char.money -= 400;
    char.stress = clamp(char.stress + 5, 0, 100);
    const odds = clamp(0.4 + char.smarts * 0.004 + luckShift(char.luck), 0.25, 0.85);
    if (Math.random() < odds) {
      char.money += 900;
      msg = 'Langkah cepat Anda membaca tren ekonomi membuahkan laba bersih +$500 (omzet $900, modal $400)!';
      mood = 'good';
      statChanges.push({ label: '+$500 bersih', tone: 'pos' }, { label: 'Stres +5', tone: 'neg' });
    } else {
      msg = 'Tren pasar berbalik arah sebelum modal kembali; Anda merugi -$400 (Stres +5).';
      mood = 'bad';
      statChanges.push({ label: '-$400', tone: 'neg' }, { label: 'Stres +5', tone: 'neg' });
    }
  } else if (optionId === 'community_health') {
    char.health = clamp(char.health + 4, 0, 100);
    char.fitness = clamp((char.fitness ?? 55) + 6, 0, 100);
    char.reputation = clamp(char.reputation + 2, 0, 100);
    char.stress = clamp(char.stress - 3, 0, 100);
    msg = 'Anda ikut kampanye hidup sehat & olahraga komunitas (Health +4, Kebugaran +6, Rep +2, Stres -3).';
    mood = 'good';
    statChanges.push({ label: 'Health +4', tone: 'pos' }, { label: 'Rep +2', tone: 'pos' }, { label: 'Stres -3', tone: 'pos' });
  } else if (optionId === 'civic_petition') {
    char.publicEthics = clamp((char.publicEthics ?? 85) + 4, 0, 100);
    char.reputation = clamp(char.reputation + 3, 0, 100);
    char.heat = clamp(char.heat + 4, 0, 100);
    char.stress = clamp(char.stress + 3, 0, 100);
    msg = 'Anda menandatangani petisi transparansi & reformasi (Etika +4, Rep +3, Heat +4, Stres +3).';
    mood = 'good';
    statChanges.push({ label: 'Etika +4', tone: 'pos' }, { label: 'Rep +3', tone: 'pos' }, { label: 'Heat +4', tone: 'neg' });
  } else if (optionId === 'lobby_elite') {
    if (char.money < 350) return { ...state, lastActionFeedback: 'Dana tidak cukup ($350).' };
    char.money -= 350;
    char.reputation = clamp(char.reputation + 4, 0, 100);
    char.publicEthics = clamp((char.publicEthics ?? 85) - 2, 0, 100);
    country.politics.stability = clamp(country.politics.stability + 2, 0, 100);
    msg = 'Lobi tenang ke lingkaran kebijakan berhasil meredam ketegangan (Rep +4, Stabilitas +2, Etika -2, -$350).';
    mood = 'neutral';
    statChanges.push({ label: 'Rep +4', tone: 'pos' }, { label: 'Etika -2', tone: 'neg' }, { label: '-$350', tone: 'neg' });
  } else if (optionId === 'ignore_news') {
    char.stress = clamp(char.stress - 2, 0, 100);
    msg = 'Memilih fokus pada urusan pribadi dan tidak terpengaruh hiruk pikuk berita (Stres -2).';
    statChanges.push({ label: 'Stres -2', tone: 'pos' });
  } else if (optionId === 'pro_journalist_verify') {
    const ev = scheduled.find((e) => e.id === article.scheduledEventId);
    char.smarts = clamp(char.smarts + 3, 0, 100);
    char.reputation = clamp(char.reputation + 3, 0, 100);
    char.stress = clamp(char.stress + 6, 0, 100);
    article.verified = true;
    if (ev) {
      ev.verifiedByJournalist = true;
      article.verifiedNote = ev.willHappen
        ? 'HASIL INVESTIGASI: Sumber A1 mengonfirmasi sinyal ini HAMPIR PASTI TERJADI!'
        : 'HASIL INVESTIGASI: Sumber dalam memastikan rumor ini HANYA SPEKULASI / TIDAK AKAN TERJADI.';
    } else {
      article.verifiedNote = 'HASIL INVESTIGASI: Fakta lapangan telah diverifikasi.';
    }
    msg = `[Jurnalis] ${article.verifiedNote}`;
    mood = 'good';
    statChanges.push({ label: 'Smarts +3', tone: 'pos' }, { label: 'Rep +3', tone: 'pos' }, { label: 'Stres +6', tone: 'neg' });
  } else if (optionId === 'pro_journalist_expose') {
    char.reputation = clamp(char.reputation + 5, 0, 100);
    char.smarts = clamp(char.smarts + 2, 0, 100);
    char.stress = clamp(char.stress + 6, 0, 100);
    char.heat = clamp(char.heat + 3, 0, 100);
    country.politics.publicTrust = clamp(country.politics.publicTrust + 3, 0, 100);
    msg = '[Jurnalis] Liputan mendalam Anda menjadi rujukan publik (+Rep 5, +Kepercayaan Publik, +Heat 3).';
    mood = 'good';
    statChanges.push({ label: 'Rep +5', tone: 'pos' }, { label: 'Heat +3', tone: 'neg' }, { label: 'Stres +6', tone: 'neg' });
  } else if (optionId === 'pro_politician_statement') {
    char.reputation = clamp(char.reputation + 5, 0, 100);
    if (char.careerId === 'politician') char.approvalRating = clamp((char.approvalRating ?? 55) + 4, 0, 100);
    char.heat = clamp(char.heat + 4, 0, 100);
    char.stress = clamp(char.stress + 6, 0, 100);
    country.politics.publicTrust = clamp(country.politics.publicTrust + 2, 0, 100);
    msg = '[Politisi] Konferensi pers Anda mencuri panggung media (+Rep 5, lawan politik mulai membidik: Heat +4).';
    mood = 'good';
    statChanges.push({ label: 'Rep +5', tone: 'pos' }, { label: 'Heat +4', tone: 'neg' }, { label: 'Stres +6', tone: 'neg' });
  } else if (optionId === 'pro_open_case') {
    if (state.activeCase) {
      return { ...state, lastActionFeedback: 'Anda masih memiliki Kasus Aktif yang belum selesai di menu Karier.' };
    }
    const newCase = createTriggeredCase(char, country, `Tindak Lanjut Berita: ${article.headline.slice(0, 36)}`);
    char.stress = clamp(char.stress + 3, 0, 100);
    article.responded = true;
    article.respondedSummary = `Kasus Aktif dibuka: "${newCase.title}". Lanjutkan penyelidikan di menu Karier!`;
    articles[idx] = article;
    return {
      ...state,
      character: char,
      news: articles,
      activeCase: newCase,
      lastActionFeedback: `Kasus Aktif dibuka: "${newCase.title}"! Buka menu Karier untuk menjalankan proses penyelidikan bertahap.`,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'career',
          title: `Kasus Dibuka: ${newCase.title}`,
          detail: `Menindaklanjuti berita "${article.headline}".`,
          mood: 'neutral',
          statChanges: [{ label: 'Stres +3', tone: 'neg' }],
        },
        ...state.timeline,
      ],
    };
  } else if (optionId === 'pro_law_action') {
    country.politics.corruption = clamp(country.politics.corruption - 4, 0, 100);
    char.reputation = clamp(char.reputation + 5, 0, 100);
    char.heat = clamp(char.heat + 4, 0, 100);
    char.stress = clamp(char.stress + 7, 0, 100);
    msg = '[Penegak Hukum] Langkah penyelidikan tegas menekan Korupsi negara (-4) dan menaikkan Reputasi (+5), namun memicu tekanan balik.';
    mood = 'good';
    statChanges.push({ label: 'Rep +5', tone: 'pos' }, { label: 'Korupsi -4', tone: 'pos' }, { label: 'Heat +4', tone: 'neg' });
  } else if (optionId === 'pro_military_alert') {
    country.politics.stability = clamp(country.politics.stability + 5, 0, 100);
    char.reputation = clamp(char.reputation + 3, 0, 100);
    char.health = clamp(char.health - 2, 0, 100);
    char.stress = clamp(char.stress + 6, 0, 100);
    msg = '[Militer] Kesiagaan penuh menjaga Stabilitas negara (+5), meski fisik & mental terkuras.';
    mood = 'good';
    statChanges.push({ label: 'Stabilitas +5', tone: 'pos' }, { label: 'Rep +3', tone: 'pos' }, { label: 'Stres +6', tone: 'neg' });
  } else if (optionId === 'pro_doctor_briefing') {
    char.reputation = clamp(char.reputation + 6, 0, 100);
    char.money += 1200;
    char.stress = clamp(char.stress + 7, 0, 100);
    char.health = clamp(char.health - 2, 0, 100);
    msg = '[Dokter] Anda memimpin edukasi medis & siaga RS (+Rep 6, honorarium +$1.200, tapi jadwal jaga melelahkan).';
    mood = 'good';
    statChanges.push({ label: 'Rep +6', tone: 'pos' }, { label: '+$1.200', tone: 'pos' }, { label: 'Stres +7', tone: 'neg' });
  } else if (optionId === 'pro_teacher_forum') {
    char.smarts = clamp(char.smarts + 3, 0, 100);
    char.reputation = clamp(char.reputation + 3, 0, 100);
    char.happiness = clamp(char.happiness + 2, 0, 100);
    char.stress = clamp(char.stress + 4, 0, 100);
    msg = '[Pendidik] Diskusi ilmiah Anda membuka wawasan publik & murid (+Smarts 3, +Rep 3).';
    mood = 'good';
    statChanges.push({ label: 'Smarts +3', tone: 'pos' }, { label: 'Rep +3', tone: 'pos' }, { label: 'Stres +4', tone: 'neg' });
  } else if (optionId === 'pro_entrepreneur_hedge') {
    const ok = Math.random() < 0.72;
    if (ok) {
      const gain = randRange(1800, 4500);
      char.money += gain;
      char.stress = clamp(char.stress + 7, 0, 100);
      msg = `[Pengusaha] Reposisi bisnis tepat sasaran! Profit ekstra +$${gain.toLocaleString()} (Stres +7).`;
      mood = 'good';
      statChanges.push({ label: `+$${gain.toLocaleString()}`, tone: 'pos' }, { label: 'Stres +7', tone: 'neg' });
    } else {
      const loss = randRange(700, 1600);
      char.money -= loss;
      char.stress = clamp(char.stress + 9, 0, 100);
      msg = `[Pengusaha] Kalkulasi pasar meleset; biaya reposisi menggerus kas -$${loss.toLocaleString()}.`;
      mood = 'bad';
      statChanges.push({ label: `-$${loss.toLocaleString()}`, tone: 'neg' }, { label: 'Stres +9', tone: 'neg' });
    }
  } else if (optionId === 'pro_celebrity_campaign') {
    char.reputation = clamp(char.reputation + 4, 0, 100);
    char.stress = clamp(char.stress + 5, 0, 100);
    let fNote = '';
    if (char.socialMedia?.isActive) {
      const fGain = Math.max(120, Math.round(char.socialMedia.followers * 0.14));
      char.socialMedia.followers += fGain;
      fNote = ` & +${fGain.toLocaleString()} follower sosmed`;
    }
    msg = `[Figur Publik] Kampanye Anda viral di media (+Rep 4${fNote}, Stres +5).`;
    mood = 'good';
    statChanges.push({ label: 'Rep +4', tone: 'pos' }, { label: 'Stres +5', tone: 'neg' });
  } else if (optionId === 'pro_criminal_laylow') {
    if (char.money < 800) return { ...state, lastActionFeedback: 'Dana tidak cukup ($800).' };
    char.money -= 800;
    char.heat = clamp(char.heat - 14, 0, 100);
    msg = '[Kriminal] Anda tiarap dan menghapus jejak sebelum razia berlangsung (Heat -14, -$800).';
    mood = 'good';
    statChanges.push({ label: 'Heat -14', tone: 'pos' }, { label: '-$800', tone: 'neg' });
  }

  article.responded = true;
  article.respondedSummary = msg;
  articles[idx] = article;

  return {
    ...state,
    character: char,
    countries: { ...state.countries, [country.id]: country },
    news: articles,
    scheduledEvents: scheduled,
    lastActionFeedback: msg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'decision',
        title: `Tanggapi Berita: ${article.headline.slice(0, 42)}`,
        detail: msg,
        mood,
        statChanges: statChanges.length ? statChanges : undefined,
      },
      ...state.timeline,
    ],
  };
}

export function publishJournalistArticle(
  state: GameState,
  topicId: 'expose_corruption' | 'market_analysis' | 'social_feature'
): GameState {
  if (state.character.careerId !== 'journalist') {
    return { ...state, lastActionFeedback: 'Ruang Redaksi hanya tersedia untuk profesi Jurnalis.' };
  }
  const topic = NEWSROOM_TOPICS.find((t) => t.id === topicId);
  if (!topic) return state;

  return guardedAction(state, `newsroom:${topicId}`, 2, topic.label, () => {
    const char = {
      ...state.character,
      socialMedia: state.character.socialMedia ? { ...state.character.socialMedia } : undefined,
    };
    const country = JSON.parse(JSON.stringify(state.countries[char.countryId])) as Country;
    const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [];
    let headline = '';
    let summary = '';
    let msg = '';

    if (topicId === 'expose_corruption') {
      country.politics.corruption = clamp(country.politics.corruption - 5, 0, 100);
      country.politics.publicTrust = clamp(country.politics.publicTrust + 4, 0, 100);
      char.reputation = clamp(char.reputation + 6, 0, 100);
      const heatHit = Math.round(7 * getCountryFlavor(country.id).pressHeatMultiplier);
      char.heat = clamp(char.heat + heatHit, 0, 100);
      char.stress = clamp(char.stress + 8, 0, 100);
      headline = `Investigasi ${char.name}: Dugaan Mark-Up Anggaran Terbongkar`;
      summary = 'Laporan investigasi mendalam memaksa parlemen dan penegak hukum turun tangan menurunkan indeks korupsi.';
      msg = 'Liputan investigasi Anda terbit di halaman depan! Korupsi -5, Rep +6, tapi ancaman somasi menaikkan Heat +7.';
      statChanges.push({ label: 'Rep +6', tone: 'pos' }, { label: 'Korupsi -5', tone: 'pos' }, { label: 'Heat +7', tone: 'neg' });
    } else if (topicId === 'market_analysis') {
      char.smarts = clamp(char.smarts + 3, 0, 100);
      char.reputation = clamp(char.reputation + 4, 0, 100);
      char.money += 900;
      char.stress = clamp(char.stress + 5, 0, 100);
      headline = `Analisis ${char.name}: Membaca Arah Ekonomi ${country.name} Tahun ${state.currentYear}`;
      summary = `Laporan data mendalam mengenai pajak (${Math.round(country.economy.taxRate * 100)}%) dan prospek investasi nasional.`;
      msg = 'Laporan khusus ekonomi Anda terbit! Smarts +3, Rep +4, honorarium +$900, Stres +5.';
      statChanges.push({ label: 'Smarts +3', tone: 'pos' }, { label: 'Rep +4', tone: 'pos' }, { label: '+$900', tone: 'pos' }, { label: 'Stres +5', tone: 'neg' });
    } else {
      country.politics.publicTrust = clamp(country.politics.publicTrust + 4, 0, 100);
      char.happiness = clamp(char.happiness + 4, 0, 100);
      char.reputation = clamp(char.reputation + 3, 0, 100);
      char.stress = clamp(char.stress + 4, 0, 100);
      headline = `Suara Warga oleh ${char.name}: Realita Kehidupan di ${country.name}`;
      summary = 'Liputan humanis yang menyentuh publik dan meningkatkan kepercayaan warga terhadap jurnalisme independen.';
      msg = 'Liputan humanis Anda menuai pujian luas! Kepercayaan Publik +4, Happy +4, Rep +3.';
      statChanges.push({ label: 'Rep +3', tone: 'pos' }, { label: 'Happy +4', tone: 'pos' }, { label: 'Stres +4', tone: 'neg' });
    }

    if (char.socialMedia?.isActive) {
      char.socialMedia.followers += Math.max(80, Math.round(char.socialMedia.followers * 0.1));
    }

    const newArticle = {
      id: `news_${uid()}`,
      year: state.currentYear,
      kind: 'current' as const,
      category: topic.category,
      headline,
      summary,
      source: `Karya ${char.name}`,
      authoredByPlayer: true,
      responded: true,
      respondedSummary: 'Diterbitkan langsung oleh Anda melalui Ruang Redaksi.',
    };

    return {
      ...state,
      character: char,
      countries: { ...state.countries, [country.id]: country },
      news: [newArticle, ...(state.news ?? [])].slice(0, 16),
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'career',
          title: `Ruang Redaksi: ${topic.label}`,
          detail: msg,
          mood: 'good',
          statChanges,
        },
        ...state.timeline,
      ],
    };
  });
}

// ===== Politisi Fleksibel, Kabinet NPC Presiden, Tokoh Politik & Kasus Profesi =====
export {
  CASE_LABELS,
  isCaseCareer,
  ensureCountryPresident,
  isElectionWindow,
  getCabinetFitScore,
  getMinisterEligibility,
  getElderStatus,
  getPortfolioTitleForCountry,
  getCountryFlavor,
  getPoliticalTierTitle,
  PORTFOLIO_LABELS,
};

export { getCampaignLogisticsCost, getPartiesForCountry, getPartyById, getPresidentPartyId };

export function joinPoliticalParty(state: GameState, partyId: string): GameState {
  const char = { ...state.character, flags: [...state.character.flags] };
  const party = getPartyById(char.countryId, partyId);
  if (!party) return state;
  if (char.partyId === partyId) {
    return { ...state, lastActionFeedback: `Anda sudah tergabung di ${party.name}.` };
  }

  const isSwitching = Boolean(char.partyId);
  const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [];
  let note = `Resmi bergabung dengan ${party.name} (${party.ideology}).`;

  if (isSwitching) {
    char.reputation = clamp(char.reputation - 6, 0, 100);
    char.heat = clamp(char.heat + 5, 0, 100);
    char.flags = char.flags.filter((f) => f !== 'strong_party_backing');
    statChanges.push({ label: 'Rep -6', tone: 'neg' }, { label: 'Heat +5', tone: 'neg' });
    note = `Anda pindah ke ${party.name}. Langkah ini memicu isu kutu loncat (Rep -6, Heat +5) dan dukungan internal partai direset.`;
  } else if (party.ethicsBonus !== 0) {
    char.publicEthics = clamp((char.publicEthics ?? 85) + party.ethicsBonus, 0, 100);
    statChanges.push({
      label: `Etika ${party.ethicsBonus > 0 ? '+' : ''}${party.ethicsBonus}`,
      tone: party.ethicsBonus > 0 ? 'pos' : 'neg',
    });
  }

  char.partyId = party.id;
  return {
    ...state,
    character: char,
    lastActionFeedback: note,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'politics',
        title: isSwitching ? `Pindah Partai: ${party.shortName}` : `Gabung Partai: ${party.shortName}`,
        detail: note,
        mood: isSwitching ? 'neutral' : 'good',
        statChanges,
      },
      ...state.timeline,
    ],
  };
}

export function startPoliticalElection(state: GameState, targetTierNum: number, useSponsor = false): GameState {
  const def = getCareerDef('politician');
  if (!def) return state;
  const targetTier = def.tiers.find((t) => t.tier === targetTierNum);
  if (!targetTier || !targetTier.isPoliticalOffice) {
    return { ...state, lastActionFeedback: 'Target jabatan tidak valid untuk Pemilu.' };
  }
  if (targetTier.isAppointive) {
    return { ...state, lastActionFeedback: 'Menteri bukan dipilih lewat Pemilu, melainkan penunjukan Presiden (cek menu Negara).' };
  }

  const char = { ...state.character, flags: [...state.character.flags] };
  if (char.careerId !== 'politician' && !char.isPoliticalElder) {
    return { ...state, lastActionFeedback: 'Daftar sebagai Kader Partai atau jadilah Tokoh Politik terlebih dahulu.' };
  }
  if (!char.partyId) {
    return { ...state, lastActionFeedback: 'Pilih identitas Partai Politik terlebih dahulu di kartu karier Politik Anda.' };
  }
  if (!char.isPoliticalElder && char.careerTier === 1 && char.yearsInCareer < 1) {
    return { ...state, lastActionFeedback: 'Butuh minimal 1 tahun pengalaman sebagai Kader Partai sebelum maju Pemilu.' };
  }
  if (!char.isPoliticalElder && !char.flags.includes('strong_party_backing') && char.careerTier < 2) {
    return { ...state, lastActionFeedback: 'Anda belum mengantongi Tiket / Rekomendasi Partai. Lakukan Konsolidasi Kader atau Lobi Koalisi dulu!' };
  }
  if (char.criminalRecord) {
    return { ...state, lastActionFeedback: 'Catatan kriminal menghalangi Anda maju dalam Pemilu.' };
  }
  if (targetTier.minAge && char.age < targetTier.minAge) {
    return { ...state, lastActionFeedback: `Usia minimal untuk ${targetTier.title} adalah ${targetTier.minAge} tahun.` };
  }
  if (char.smarts < targetTier.minSmarts) {
    return { ...state, lastActionFeedback: `Butuh Smarts minimal ${targetTier.minSmarts} untuk mencalonkan diri sebagai ${targetTier.title}.` };
  }
  if (targetTier.minReputation && char.reputation < targetTier.minReputation) {
    return { ...state, lastActionFeedback: `Butuh Reputasi minimal ${targetTier.minReputation} untuk maju sebagai ${targetTier.title}.` };
  }
  if (char.careerId === 'politician' && char.careerTier === targetTier.tier) {
    return { ...state, lastActionFeedback: `Anda sedang menjabat sebagai ${targetTier.title}.` };
  }
  const peakPol = Math.max(char.peakPoliticalTier ?? 0, char.careerId === 'politician' ? char.careerTier : 0);
  if (peakPol >= 8 && targetTier.tier < 8) {
    return {
      ...state,
      lastActionFeedback: 'Sebagai mantan pimpinan puncak negara (Wapres/Presiden), Anda tidak lagi mencalonkan diri ke jabatan daerah.',
    };
  }
  if (peakPol >= 5 && targetTier.tier < 5) {
    return {
      ...state,
      lastActionFeedback: 'Setelah pernah mencapai tingkat Gubernur/Menteri, jalur wajar Anda adalah jabatan setara atau lebih tinggi.',
    };
  }
  if (targetTier.tier >= 9 && peakPol < 5) {
    return {
      ...state,
      lastActionFeedback: 'Untuk maju sebagai Presiden, Anda harus pernah menjabat minimal tingkat Gubernur / Pimpinan Parlemen / Menteri (Tier 5+).',
    };
  }
  if (targetTier.tier === 8 && peakPol < 4) {
    return {
      ...state,
      lastActionFeedback: 'Untuk maju sebagai Wakil Presiden, Anda harus pernah menjabat minimal Kepala Daerah / Pimpinan Wilayah (Tier 4+).',
    };
  }
  if (targetTier.tier >= 5 && targetTier.tier <= 6 && peakPol < 2) {
    return {
      ...state,
      lastActionFeedback: 'Untuk maju ke tingkat Gubernur / Pimpinan Parlemen, Anda harus memiliki pengalaman jabatan publik minimal Anggota Dewan (Tier 2+) terlebih dahulu.',
    };
  }

  const country = state.countries[char.countryId];
  const flavor = getCountryFlavor(char.countryId);
  const ew = isElectionWindow(country);
  if (!ew.open) {
    return {
      ...state,
      lastActionFeedback: `Belum masuk jadwal ${flavor.contestLabel}! Hanya dibuka pada Tahun ${ew.termLength - 1}–${ew.termLength} masa jabatan (saat ini Tahun ${ew.termYear}/${ew.termLength}).`,
    };
  }

  const party = getPartyById(char.countryId, char.partyId);
  const logisticsCost = getCampaignLogisticsCost(targetTier.tier, party);
  let sponsorNote = '';
  if (useSponsor) {
    if (!char.flags.includes('coalition_debt')) char.flags.push('coalition_debt');
    char.heat = clamp(char.heat + 6, 0, 100);
    char.publicEthics = clamp((char.publicEthics ?? 85) - 4, 0, 100);
    sponsorNote = ' (Sponsor · Utang Budi Politik + Heat +6)';
  } else {
    if (char.money < logisticsCost) {
      return {
        ...state,
        lastActionFeedback: `Dana logistik kampanye kurang (butuh $${logisticsCost.toLocaleString()}). Gunakan opsi Maju via Sponsor jika kas tidak cukup.`,
      };
    }
    char.money -= logisticsCost;
  }

  const localizedTitle = getPoliticalTierTitle(char.countryId, targetTier.tier, targetTier.title);
  const jump = Math.max(0, targetTier.tier - (char.careerId === 'politician' ? char.careerTier : 2) - 1);
  const crisis = makeElectionCrisis(char, targetTier.tier, `${flavor.contestLabel}: Menuju ${localizedTitle}`, false);
  const rivalFirst = flavor.leaderFirstNames[Math.floor(Math.random() * flavor.leaderFirstNames.length)];
  const rivalLast = flavor.leaderLastNames[Math.floor(Math.random() * flavor.leaderLastNames.length)];
  const rivalStyles = ['Petahana Berduit', 'Figur Populis Media', 'Teknokrat Senior', 'Aktivis Bersih'];
  crisis.rivalName = `${rivalFirst} ${rivalLast}`;
  crisis.rivalStyle = rivalStyles[Math.floor(Math.random() * rivalStyles.length)];
  crisis.progress = clamp(crisis.progress + (party?.electionBonus ?? 0), 15, 70);
  if (jump > 0) {
    crisis.winThreshold = clamp((crisis.winThreshold ?? 55) + Math.min(8, jump * 2), 50, 78);
  }

  return {
    ...state,
    character: char,
    timeScale: 'QUARTER',
    currentQuarter: 1,
    activeCrisis: crisis,
    currentMood: 'tense',
    lastActionFeedback: `${flavor.contestLabel} menuju ${localizedTitle} dimulai! Lawan utama: ${crisis.rivalName} (${crisis.rivalStyle}).${sponsorNote}`,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        quarter: 1,
        type: 'politics',
        title: `Maju ${flavor.contestLabel}: ${localizedTitle}`,
        detail: `Diusung ${party?.name ?? 'Partai'} melawan ${crisis.rivalName} (${crisis.rivalStyle}). Target suara ${crisis.winThreshold}%.${sponsorNote}`,
        mood: 'crisis',
      },
      ...state.timeline,
    ],
  };
}

export function retireAsPoliticalElder(state: GameState): GameState {
  const char = { ...state.character };
  const eligible =
    (char.careerId === 'politician' && char.careerTier >= 2) ||
    char.previousCareers.includes('politician');
  if (!eligible) {
    return { ...state, lastActionFeedback: 'Anda harus pernah menjabat posisi politik minimal 1 kali untuk pensiun sebagai Tokoh Politik.' };
  }
  if (char.careerId === 'politician') {
    char.previousCareers = Array.from(new Set([...char.previousCareers, 'politician' as CareerId]));
  }
  char.careerId = 'unemployed';
  char.careerTier = 0;
  char.officeTermYearsLeft = undefined;
  char.officeTermsServed = undefined;
  char.ministerPortfolio = undefined;
  char.isPoliticalElder = true;
  const elder = getElderStatus(char.reputation);
  const msg = `Anda resmi pensiun sebagai ${elder.title} (honorarium $${elder.annualHonorarium.toLocaleString()}/thn). ${elder.influenceNote}`;
  const nextCountries = { ...state.countries };
  const curCountry = nextCountries[char.countryId];
  if (curCountry && (state.character.careerTier === 9 || curCountry.president?.name === char.name)) {
    const cloned = JSON.parse(JSON.stringify(curCountry)) as Country;
    cloned.president = generatePresidentProfile(cloned);
    nextCountries[char.countryId] = cloned;
  }
  return {
    ...state,
    character: char,
    countries: nextCountries,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: `Pensiun: ${elder.title}`, detail: msg, mood: 'good' },
      ...state.timeline,
    ],
  };
}

export function elderPoliticalAction(state: GameState, action: 'advise' | 'endorse'): GameState {
  if (!state.character.isPoliticalElder) return state;
  const label = action === 'advise' ? 'Beri Nasihat Kebijakan' : 'Endorse Kandidat / Lobi Elite';
  return guardedAction(state, `elder:${action}`, 2, label, () => {
    const char = { ...state.character };
    const country = JSON.parse(JSON.stringify(state.countries[char.countryId])) as Country;
    const repFactor = char.reputation >= 75 ? 1.5 : char.reputation >= 45 ? 1.0 : 0.4;
    const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [];
    let msg = '';

    if (action === 'advise') {
      const stabGain = Math.max(1, Math.round(4 * repFactor));
      const repGain = Math.max(1, Math.round(3 * repFactor));
      country.politics.stability = clamp(country.politics.stability + stabGain, 0, 100);
      country.politics.publicTrust = clamp(country.politics.publicTrust + stabGain, 0, 100);
      char.reputation = clamp(char.reputation + repGain, 0, 100);
      char.stress = clamp(char.stress + 3, 0, 100);
      msg = `Masukan kenegaraan Anda didengar publik (Stabilitas +${stabGain}, Rep +${repGain}, Stres +3).`;
      statChanges.push({ label: `Stabilitas +${stabGain}`, tone: 'pos' }, { label: `Rep +${repGain}`, tone: 'pos' }, { label: 'Stres +3', tone: 'neg' });
    } else {
      const pay = Math.round(randRange(2500, 6000) * repFactor);
      char.money += pay;
      char.reputation = clamp(char.reputation + (repFactor >= 1 ? 2 : -2), 0, 100);
      char.stress = clamp(char.stress + 4, 0, 100);
      msg = `Endorse politik & konsultasi strategis menghasilkan honorarium +$${pay.toLocaleString()} (Stres +4).`;
      statChanges.push({ label: `+$${pay.toLocaleString()}`, tone: 'pos' }, { label: 'Stres +4', tone: 'neg' });
    }

    return {
      ...state,
      character: char,
      countries: { ...state.countries, [country.id]: country },
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: `Tokoh Politik: ${label}`, detail: msg, mood: 'good', statChanges },
        ...state.timeline,
      ],
    };
  });
}

export function lobbyForMinister(state: GameState): GameState {
  return guardedAction(state, 'politics:lobby_minister', 4, 'Lobi Kursi Menteri', () => {
    const char = { ...state.character };
    const country = JSON.parse(JSON.stringify(state.countries[char.countryId])) as Country;
    const pres = ensureCountryPresident(country);

    if (char.careerId === 'politician' && char.careerTier >= 7) {
      return { ...state, lastActionFeedback: 'Anda sudah berada di jajaran puncak pemerintahan.' };
    }
    const elig = getMinisterEligibility(char, country, state.currentYear);
    if (elig.cooldownYearsLeft > 0) {
      return {
        ...state,
        lastActionFeedback: `Istana masih memberlakukan jeda seleksi (${elig.cooldownYearsLeft} thn lagi) setelah penolakan sebelumnya.`,
      };
    }
    if (!elig.eligible) {
      const missing = elig.checks.filter((c) => !c.met).map((c) => c.label).slice(0, 2).join('; ');
      return { ...state, lastActionFeedback: `Belum memenuhi syarat seleksi Menteri: ${missing}.` };
    }

    const fit = getCabinetFitScore(char, country);
    const chance = clamp((fit.score - 48) / 65, 0.12, 0.78);
    char.stress = clamp(char.stress + 8, 0, 100);
    if (Math.random() < chance) {
      if (char.careerId !== 'politician' && char.careerId !== 'unemployed') {
        char.previousCareers = Array.from(new Set([...char.previousCareers, char.careerId]));
      }
      const flavor = getCountryFlavor(country.id);
      const pTitle = getPortfolioTitleForCountry(country.id, pres.neededPortfolio);
      char.careerId = 'politician';
      char.careerTier = 7;
      char.peakCareerTitle = pTitle;
      char.ministerPortfolio = pres.neededPortfolio;
      char.isPoliticalElder = false;
      char.officeTermYearsLeft = undefined;
      char.reputation = clamp(char.reputation + 8, 0, 100);
      char.approvalRating = clamp(Math.round(char.reputation * 0.25 + 32), 42, 58);
      populateOfficialContacts(char, 3);
      const msg = `BERHASIL! ${flavor.leaderTitle} ${pres.name} menunjuk Anda sebagai ${pTitle} setelah uji kelayakan Istana (kecocokan ${fit.score}%).`;
      return {
        ...state,
        character: char,
        countries: { ...state.countries, [country.id]: country },
        pendingMilestone: {
          badge: 'Pelantikan Kabinet',
          title: `Resmi Menjabat: ${pTitle}`,
          description: `${flavor.leaderTitle} ${pres.name} menunjuk Anda masuk ke dalam ${flavor.cabinetLabel}. Jejaring pejabat kementerian otomatis masuk daftar Pertemanan Anda.`,
          nextSteps: [
            'Jabatan Menteri mengikuti masa bakti Kepala Negara aktif (bukan lewat Pemilu).',
            'Jaga Reputasi, Acceptance Rate, & Etika Publik agar tidak terkena Reshuffle.',
          ],
          ctaLabel: 'Buka Karier',
          ctaTab: 'career',
          ctaSubPage: 'careers',
        },
        lastActionFeedback: msg,
        timeline: [
          {
            id: uid(),
            year: state.currentYear,
            age: char.age,
            type: 'politics',
            title: `Dilantik: ${pTitle}`,
            detail: msg,
            mood: 'good',
            statChanges: [{ label: 'Rep +8', tone: 'pos' }, { label: 'Stres +8', tone: 'neg' }],
          },
          ...state.timeline,
        ],
      };
    }

    char.reputation = clamp(char.reputation - 2, 0, 100);
    char.lastMinisterRejectYear = state.currentYear;
    const failMsg = `Seleksi kabinet oleh ${pres.name} belum lolos (kecocokan ${fit.score}%, peluang ${Math.round(chance * 100)}%). Jeda seleksi 2 tahun.`;
    return {
      ...state,
      character: char,
      lastActionFeedback: failMsg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: 'Seleksi Kabinet Ditolak', detail: failMsg, mood: 'neutral', statChanges: [{ label: 'Rep -2', tone: 'neg' }, { label: 'Stres +8', tone: 'neg' }] },
        ...state.timeline,
      ],
    };
  });
}

export function respondPoliticalOffer(state: GameState, choice: 'accept' | 'independent' | 'decline'): GameState {
  const offer = state.pendingPoliticalOffer;
  if (!offer) return state;
  const char = { ...state.character };

  if (choice === 'decline') {
    char.reputation = clamp(char.reputation + 4, 0, 100);
    const msg = `Anda menolak secara halus tawaran ${offer.kind === 'minister' ? offer.portfolioTitle : 'Calon Wakil Presiden'}. Publik menghargai sikap elegan Anda (+Rep 4).`;
    return {
      ...state,
      character: char,
      pendingPoliticalOffer: null,
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: 'Menolak Tawaran Politik', detail: msg, mood: 'good', statChanges: [{ label: 'Rep +4', tone: 'pos' }] },
        ...state.timeline,
      ],
    };
  }

  if (offer.kind === 'minister') {
    if (char.careerId !== 'politician' && char.careerId !== 'unemployed') {
      char.previousCareers = Array.from(new Set([...char.previousCareers, char.careerId]));
    }
    char.careerId = 'politician';
    char.careerTier = 7;
    char.peakCareerTitle = offer.portfolioTitle ?? 'Menteri Kabinet';
    char.ministerPortfolio = offer.portfolio;
    char.isPoliticalElder = false;
    char.officeTermYearsLeft = undefined;
    char.reputation = clamp(char.reputation + 8, 0, 100);
    char.approvalRating = clamp(Math.round(char.reputation * 0.25 + 32), 42, 58);
    populateOfficialContacts(char, 3);
    if (choice === 'independent') {
      char.publicEthics = clamp((char.publicEthics ?? 85) + 6, 0, 100);
    }
    const msg =
      choice === 'independent'
        ? `Anda menerima kursi ${char.peakCareerTitle} dengan syarat independensi penuh (+Rep 8, +Etika 6)!`
        : `Presiden ${offer.presidentName} resmi melantik Anda sebagai ${char.peakCareerTitle} (+Rep 8)!`;
    return {
      ...state,
      character: char,
      pendingPoliticalOffer: null,
      pendingMilestone: {
        badge: 'Pelantikan Kabinet',
        title: `Resmi Menjabat: ${char.peakCareerTitle}`,
        description: msg,
        nextSteps: [
          'Jabatan Menteri mengikuti masa bakti Kepala Negara aktif.',
          'Jaga Reputasi & Etika Publik agar tetap dipertahankan di kabinet.',
        ],
        ctaLabel: 'Buka Karier',
        ctaTab: 'career',
        ctaSubPage: 'careers',
      },
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: `Dilantik: ${char.peakCareerTitle}`, detail: msg, mood: 'good', statChanges: [{ label: 'Rep +8', tone: 'pos' }] },
        ...state.timeline,
      ],
    };
  }

  const isMayorMate = offer.kind === 'mayor_running_mate';
  const targetTierNum = isMayorMate ? 3 : 8;
  const roleLabel = isMayorMate ? 'Wakil Wali Kota' : 'Calon Wakil Presiden';
  const crisis = makeElectionCrisis(char, targetTierNum, `Pemilu: ${roleLabel} (Pendamping ${offer.presidentName})`, false);
  crisis.progress = clamp(crisis.progress + (offer.coalitionBonus ?? 12), 25, 72);
  crisis.isDeputyRole = true;
  crisis.partnerName = offer.presidentName;
  crisis.partnerPartyName = 'Koalisi Pengusung';
  crisis.ticketSolidarity = 78;
  crisis.coalitionSeatsPct = isMayorMate ? 24 : 28;
  let extra = '';
  if (choice === 'independent') {
    const fund = isMayorMate ? 8000 : 15000;
    char.money += fund;
    char.publicEthics = clamp((char.publicEthics ?? 85) - 6, 0, 100);
    extra = ` Anda juga mendapat dukungan dana kampanye +$${fund.toLocaleString()} (Etika -6).`;
  }
  const msg = `Anda menerima pinangan ${offer.presidentName} maju sebagai ${roleLabel}! Kontestasi Pemilu dimulai.${extra}`;
  return {
    ...state,
    character: char,
    pendingPoliticalOffer: null,
    timeScale: 'QUARTER',
    currentQuarter: 1,
    activeCrisis: crisis,
    currentMood: 'tense',
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, quarter: 1, type: 'politics', title: 'Maju Pemilu: Cawapres', detail: msg, mood: 'crisis' },
      ...state.timeline,
    ],
  };
}

export function performRoutineInspection(state: GameState): GameState {
  const career = state.character.careerId;
  if (!isCaseCareer(career)) return state;
  const labels = CASE_LABELS[career];
  return guardedAction(state, `routine:${career}`, 2, labels.routineLabel, () => {
    const char = { ...state.character };
    const country = state.countries[char.countryId];
    char.stress = clamp(char.stress + 3, 0, 100);
    char.smarts = clamp(char.smarts + 1, 0, 100);

    const triggerChance = clamp(
      0.28 + char.smarts / 320 + country.politics.corruption / 280 + (100 - country.politics.stability) / 350,
      0.25,
      0.72
    );
    if (!state.activeCase && Math.random() < triggerChance) {
      const newCase = createTriggeredCase(char, country, labels.routineLabel);
      const msg = `TEMUAN MENCURIGAKAN! Saat ${labels.routineLabel.toLowerCase()}, Anda menemukan indikasi "${newCase.title}". Kasus Aktif kini terbuka!`;
      return {
        ...state,
        character: char,
        activeCase: newCase,
        lastActionFeedback: msg,
        timeline: [
          {
            id: uid(),
            year: state.currentYear,
            age: char.age,
            type: 'career',
            title: `Temuan Kasus: ${newCase.title}`,
            detail: msg,
            mood: 'neutral',
            statChanges: [{ label: 'Smarts +1', tone: 'pos' }, { label: 'Stres +3', tone: 'neg' }],
          },
          ...state.timeline,
        ],
      };
    }

    char.reputation = clamp(char.reputation + 1, 0, 100);
    const msg = `${labels.routineLabel} selesai: situasi terpantau normal, tidak ada kejanggalan besar (+Rep 1, +Smarts 1, Stres +3).`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'career',
          title: labels.routineLabel,
          detail: msg,
          mood: 'good',
          statChanges: [{ label: 'Rep +1', tone: 'pos' }, { label: 'Stres +3', tone: 'neg' }],
        },
        ...state.timeline,
      ],
    };
  });
}

export function executeCaseAction(
  state: GameState,
  action: 'gather' | 'witness' | 'bribe' | 'compromise' | 'execute'
): GameState {
  const ac = state.activeCase;
  if (!ac) return state;
  const char = { ...state.character };
  const country = JSON.parse(JSON.stringify(state.countries[char.countryId])) as Country;
  const labels = CASE_LABELS[ac.careerId] ?? CASE_LABELS.police;
  const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [];
  const isBurnout = char.stress >= 90;

  if (action === 'bribe' && ac.bribeOffered) {
    const pay = ac.bribeAmount ?? 6000;
    char.money += pay;
    char.heat = clamp(char.heat + 16, 0, 100);
    char.stress = clamp(char.stress - 4, 0, 100);
    country.politics.corruption = clamp(country.politics.corruption + 4, 0, 100);
    const { sanctionNote } = applyEthicsCareerSanction(char, 22, `menerima suap untuk menutup kasus "${ac.title}"`);
    const msg = `Anda menerima suap +$${pay.toLocaleString()} dan menutup kasus "${ac.title}". Etika anjlok & Heat +16!${sanctionNote}`;
    statChanges.push({ label: `+$${pay.toLocaleString()}`, tone: 'pos' }, { label: 'Heat +16', tone: 'neg' }, { label: 'Etika -22', tone: 'neg' });
    return {
      ...state,
      character: char,
      countries: { ...state.countries, [country.id]: country },
      activeCase: null,
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'career', title: `Kasus Ditutup (Suap): ${ac.title}`, detail: msg, mood: 'bad', statChanges },
        ...state.timeline,
      ],
    };
  }

  if (action === 'gather' || action === 'witness') {
    if (ac.progress >= 100) {
      return {
        ...state,
        lastActionFeedback: 'Progres sudah mencapai 100%! Langsung pilih opsi eksekusi akhir di bawah.',
      };
    }
    if (ac.stepsLeft <= 0) {
      return {
        ...state,
        lastActionFeedback: 'Sisa langkah habis (0)! Anda wajib langsung mengambil keputusan eksekusi akhir.',
      };
    }

    const nextCase = { ...ac };
    let gain =
      action === 'gather'
        ? randRange(22, 34) + Math.round((char.smarts - 50) * 0.18) - (ac.difficulty - 1) * 4
        : randRange(16, 28) + Math.round((char.reputation - 50) * 0.14);

    let obstacleNote = '';
    if (isBurnout) {
      gain = Math.round(gain * 0.65);
      obstacleNote += ' (Burnout: efektivitas turun!)';
    }
    if (Math.random() < 0.24) {
      gain = Math.max(6, Math.round(gain * 0.5));
      char.stress = clamp(char.stress + 3, 0, 100);
      obstacleNote += ' Hambatan mendadak: saksi/sumber sempat bungkam (Stres +3).';
    }

    nextCase.progress = clamp(nextCase.progress + Math.max(6, gain), 0, 100);
    nextCase.stepsLeft = Math.max(0, nextCase.stepsLeft - 1);
    char.stress = clamp(char.stress + (action === 'gather' ? 6 : 4), 0, 100);
    if (action === 'gather') char.health = clamp(char.health - 2, 0, 100);
    if (action === 'witness') char.heat = clamp(char.heat + 2, 0, 100);

    if (nextCase.stepsLeft <= 0 && nextCase.progress < 70) {
      char.reputation = clamp(char.reputation - 5, 0, 100);
      char.careerPerformance = clamp((char.careerPerformance ?? 50) - 5, 0, 100);
      const expMsg = `Waktu penanganan "${ac.title}" habis sebelum kesiapan cukup (${nextCase.progress}%). Misi menguap (Rep -5, Kinerja -5).`;
      return {
        ...state,
        character: char,
        activeCase: null,
        lastActionFeedback: expMsg,
        timeline: [
          { id: uid(), year: state.currentYear, age: char.age, type: 'career', title: `Kasus Kedaluwarsa: ${ac.title}`, detail: expMsg, mood: 'bad', statChanges: [{ label: 'Rep -5', tone: 'neg' }, { label: 'Kinerja -5', tone: 'neg' }] },
          ...state.timeline,
        ],
      };
    }

    const actLabel = action === 'gather' ? labels.gatherLabel : labels.witnessLabel;
    const msg = `${actLabel}: progres naik ke ${nextCase.progress}% (sisa ${nextCase.stepsLeft} langkah).${obstacleNote}`;
    return {
      ...state,
      character: char,
      activeCase: nextCase,
      lastActionFeedback: msg,
    };
  }

  if (action === 'compromise') {
    const compOdds = clamp(ac.progress / 100 + 0.16 - (isBurnout ? 0.14 : 0), 0.35, 0.96);
    const ok = Math.random() < compOdds;
    if (ok) {
      const repGain = randRange(3, 5);
      char.reputation = clamp(char.reputation + repGain, 0, 100);
      char.careerPerformance = clamp((char.careerPerformance ?? 50) + 6, 0, 100);
      char.stress = clamp(char.stress + 2, 0, 100);
      char.casesSolved = (char.casesSolved ?? 0) + 1;
      const msg = `Tuntas Terukur! Anda menyelesaikan "${ac.title}" lewat pendekatan kompromi yang aman. Rep +${repGain}, Kinerja +6 (Stres +2).`;
      statChanges.push({ label: `Rep +${repGain}`, tone: 'pos' }, { label: 'Kinerja +6', tone: 'pos' }, { label: 'Stres +2', tone: 'neg' });
      return {
        ...state,
        character: char,
        activeCase: null,
        lastActionFeedback: msg,
        timeline: [
          { id: uid(), year: state.currentYear, age: char.age, type: 'career', title: `Tuntas Terukur: ${ac.title}`, detail: msg, mood: 'good', statChanges },
          ...state.timeline,
        ],
      };
    }
    char.reputation = clamp(char.reputation - 3, 0, 100);
    char.careerPerformance = clamp((char.careerPerformance ?? 50) - 3, 0, 100);
    char.stress = clamp(char.stress + 4, 0, 100);
    const failC = `Pendekatan kompromi untuk "${ac.title}" dinilai kurang tegas dan tidak memuaskan (Rep -3, Kinerja -3).`;
    return {
      ...state,
      character: char,
      activeCase: null,
      lastActionFeedback: failC,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'career', title: `Kompromi Gagal: ${ac.title}`, detail: failC, mood: 'bad', statChanges: [{ label: 'Rep -3', tone: 'neg' }] },
        ...state.timeline,
      ],
    };
  }

  const successOdds = clamp(
    ac.progress / 100 + (char.smarts - 50) * 0.002 - (ac.difficulty - 1) * 0.05 - (isBurnout ? 0.18 : 0),
    0.15,
    0.96
  );
  const won = Math.random() < successOdds;
  if (won) {
    const repGain = randRange(8, 13);
    char.reputation = clamp(char.reputation + repGain, 0, 100);
    char.smarts = clamp(char.smarts + 2, 0, 100);
    char.stress = clamp(char.stress + 5, 0, 100);
    country.politics.corruption = clamp(country.politics.corruption - 5, 0, 100);
    country.politics.ruleOfLaw = clamp(country.politics.ruleOfLaw + 4, 0, 100);
    country.politics.stability = clamp(country.politics.stability + 3, 0, 100);
    const msg = `SUKSES! ${labels.executeLabel} untuk "${ac.title}" berhasil (bukti ${ac.progress}%). Rep +${repGain}, Korupsi negara -5, Hukum +4!`;
    statChanges.push({ label: `Rep +${repGain}`, tone: 'pos' }, { label: 'Korupsi -5', tone: 'pos' }, { label: 'Stres +5', tone: 'neg' });
    const newsArticle = {
      id: `news_${uid()}`,
      year: state.currentYear,
      kind: 'current' as const,
      category: 'politics' as const,
      headline: `${char.name} Sukses Tuntaskan Kasus "${ac.title}"`,
      summary: `${labels.executeLabel} berjalan sukses dengan bukti kuat (${ac.progress}%), meningkatkan kepercayaan publik pada hukum.`,
      source: getCountryFlavor(country.id).newspaperTitle,
      responded: true,
      respondedSummary: 'Berita ini berasal dari keberhasilan kasus Anda.',
    };
    char.casesSolved = (char.casesSolved ?? 0) + 1;
    char.careerPerformance = clamp((char.careerPerformance ?? 50) + 12, 0, 100);
    let backfireNote = '';
    if (Math.random() < 0.28) {
      char.heat = clamp(char.heat + 6, 0, 100);
      char.stress = clamp(char.stress + 6, 0, 100);
      statChanges.push({ label: 'Heat +6', tone: 'neg' }, { label: 'Stres +6', tone: 'neg' });
      backfireNote = ' Namun jaringan pihak yang terseret melancarkan serangan balik di media (Heat +6, Stres +6)!';
    }
    const spill = applyNewsToSocialSpillover(char, state.currentYear, newsArticle.headline, true);
    return {
      ...state,
      character: char,
      countries: { ...state.countries, [country.id]: country },
      news: [newsArticle, ...(state.news ?? [])].slice(0, 16),
      activeCase: null,
      lastActionFeedback: `${msg}${backfireNote}${spill.note}`,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'career', title: `Kasus Tuntas: ${ac.title}`, detail: `${msg}${backfireNote}${spill.note}`, mood: 'good', statChanges },
        ...state.timeline,
      ],
    };
  }

  char.reputation = clamp(char.reputation - 6, 0, 100);
  char.stress = clamp(char.stress + 8, 0, 100);
  char.careerPerformance = clamp((char.careerPerformance ?? 50) - 8, 0, 100);
  let sanction = '';
  if (ac.progress < 55) {
    const sRes = applyEthicsCareerSanction(char, 10, `memaksakan eksekusi kasus "${ac.title}" tanpa bukti memadai`);
    sanction = sRes.sanctionNote;
  }
  const failMsg = `GAGAL! ${labels.executeLabel} untuk "${ac.title}" dipatahkan karena bukti kurang kuat (${ac.progress}%). Rep -6, Stres +8.${sanction}`;
  statChanges.push({ label: 'Rep -6', tone: 'neg' }, { label: 'Stres +8', tone: 'neg' });
  return {
    ...state,
    character: char,
    activeCase: null,
    lastActionFeedback: failMsg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'career', title: `Kasus Gagal: ${ac.title}`, detail: failMsg, mood: 'bad', statChanges },
      ...state.timeline,
    ],
  };
}

// ===== Aksi Pendidikan (SD–Kuliah) & Interaksi Guru/Dosen =====
export { getEducationActionsForStage, getEducatorActionsForStage, formatNameWithDegrees, getDegreeTitle };

export function performEducationAction(state: GameState, actionId: EducationActionId): GameState {
  const stage = state.character.educationStage;
  const actions = getEducationActionsForStage(stage);
  const def = actions.find((a) => a.id === actionId);
  if (!def) return { ...state, lastActionFeedback: 'Aksi ini tidak tersedia di jenjang pendidikan Anda saat ini.' };

  return guardedAction(state, `edu:${actionId}`, 2, def.label, () => {
    const char = {
      ...state.character,
      parents: { ...state.character.parents },
      friends: [...(state.character.friends ?? [])],
      educator: state.character.educator ? { ...state.character.educator } : generateEducatorForStage(stage, state.character.countryId, state.character.gender),
    };
    const ed = char.educator;
    const luck = char.luck ?? 50;
    const strict = ed?.strictness ?? 55;
    const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [];
    let msg = '';
    let mood: TimelineEntry['mood'] = 'good';

    const isBurnout = char.stress >= 85;

    if (actionId === 'academic_journal') {
      const reviewOdds = clamp(Math.round(42 + (char.smarts - 50) * 0.65 + ((char.collegeGpa ?? 3.0) - 3.0) * 18 + (luck - 50) * 0.2 - (isBurnout ? 18 : 0)), 20, 92);
      const accepted = Math.random() * 100 < reviewOdds;
      if (accepted) {
        const smGain = randRange(2, 5);
        const repGain = randRange(2, 5);
        const gpaGain = Number((0.1 + Math.random() * 0.12).toFixed(2));
        char.smarts = clamp(char.smarts + smGain, 0, 100);
        char.reputation = clamp(char.reputation + repGain, 0, 100);
        char.stress = clamp(char.stress + randRange(5, 8), 0, 100);
        char.papersPublished = (char.papersPublished ?? 0) + 1;
        char.collegeGpa = Number(clamp((char.collegeGpa ?? 3.0) + gpaGain, 0, 4.0).toFixed(2));
        if (ed) ed.warmth = clamp(ed.warmth + randRange(4, 8), 0, 100);
        let grantNote = '';
        if (Math.random() < 0.55) {
          const grant = randRange(400, 1500);
          char.money += grant;
          grantNote = ` Anda juga memenangkan Hibah Riset +$${grant.toLocaleString()}!`;
          statChanges.push({ label: `Hibah +$${grant.toLocaleString()}`, tone: 'pos' });
        }
        msg = `LOLOS PEER-REVIEW (${reviewOdds}%)! Paper Anda terbit (Total ${char.papersPublished} paper · IPK ${char.collegeGpa.toFixed(2)}). Smarts +${smGain}, Rep +${repGain}.${grantNote}`;
        statChanges.unshift({ label: `Paper +1`, tone: 'pos' }, { label: `IPK +${gpaGain.toFixed(2)}`, tone: 'pos' }, { label: `Smarts +${smGain}`, tone: 'pos' });
      } else {
        const smGain = randRange(1, 2);
        const gpaGain = Number((0.02 + Math.random() * 0.04).toFixed(2));
        const stAdd = randRange(6, 10);
        char.smarts = clamp(char.smarts + smGain, 0, 100);
        char.collegeGpa = Number(clamp((char.collegeGpa ?? 3.0) + gpaGain, 0, 4.0).toFixed(2));
        char.stress = clamp(char.stress + stAdd, 0, 100);
        mood = 'neutral';
        msg = `REVISI / DITOLAK (${reviewOdds}%): Reviewer meminta perbaikan metodologi. Pengalaman riset tetap naik (Smarts +${smGain}, IPK +${gpaGain.toFixed(2)}, Stres +${stAdd}).`;
        statChanges.push({ label: `Smarts +${smGain}`, tone: 'pos' }, { label: `Stres +${stAdd}`, tone: 'neg' });
      }
    } else if (actionId === 'academic_seminar') {
      if (char.money < 200) return { ...state, lastActionFeedback: 'Butuh $200 untuk pendaftaran seminar kampus.' };
      char.money -= 200;
      const smGain = randRange(1, 4);
      const repGain = randRange(2, 5);
      const gpaGain = Number((0.04 + Math.random() * 0.07).toFixed(2));
      char.smarts = clamp(char.smarts + smGain, 0, 100);
      char.reputation = clamp(char.reputation + repGain, 0, 100);
      char.collegeGpa = Number(clamp((char.collegeGpa ?? 3.0) + gpaGain, 0, 4.0).toFixed(2));
      char.stress = clamp(char.stress + randRange(3, 5), 0, 100);
      msg = `Menjadi pembicara di seminar akademik memperluas jejaring ilmuwan (IPK ${char.collegeGpa.toFixed(2)}, Smarts +${smGain}, Rep +${repGain}, -$200).`;
      statChanges.push({ label: `IPK +${gpaGain.toFixed(2)}`, tone: 'pos' }, { label: `Rep +${repGain}`, tone: 'pos' }, { label: '-$200', tone: 'neg' });
    } else if (actionId === 'study_hard' || actionId === 'uni_prep' || actionId === 'uni_research') {
      let gain = actionId === 'study_hard' ? randRange(2, 4) : randRange(3, 6);
      if (isBurnout) gain = Math.max(1, Math.round(gain * 0.6));
      const stressAdd = actionId === 'uni_research' ? randRange(5, 7) : randRange(3, 5);
      char.smarts = clamp(char.smarts + gain, 0, 100);
      char.stress = clamp(char.stress + stressAdd, 0, 100);
      let extraNote = '';
      if (stage === 'sma') {
        const hsGain = isBurnout ? randRange(1, 3) : randRange(3, 8);
        char.highSchoolGpa = clamp((char.highSchoolGpa ?? 62) + hsGain, 0, 100);
        extraNote = ` Rapor SMA naik ke ${char.highSchoolGpa}/100.`;
        statChanges.push({ label: `Rapor +${hsGain}`, tone: 'pos' });
      } else if (stage === 'university') {
        const gpaGain = Number(((isBurnout ? 0.03 : 0.06) + Math.random() * 0.08).toFixed(2));
        char.collegeGpa = Number(clamp((char.collegeGpa ?? 3.0) + gpaGain, 0, 4.0).toFixed(2));
        extraNote = ` IPK naik ke ${char.collegeGpa.toFixed(2)}.`;
        statChanges.push({ label: `IPK +${gpaGain.toFixed(2)}`, tone: 'pos' });
      }
      if (actionId === 'uni_research') {
        char.reputation = clamp(char.reputation + randRange(1, 3), 0, 100);
        statChanges.push({ label: 'Rep +2', tone: 'pos' });
      }
      if (ed) ed.warmth = clamp(ed.warmth + randRange(2, 4), 0, 100);
      msg = `${def.label} meningkatkan pemahaman Anda (Smarts +${gain}, Stres +${stressAdd}).${extraNote}`;
      statChanges.unshift({ label: `Smarts +${gain}`, tone: 'pos' }, { label: `Stres +${stressAdd}`, tone: 'neg' });
    } else if (actionId === 'competition' || actionId === 'extracurricular' || actionId === 'student_org' || actionId === 'uni_bem') {
      const repGain = actionId === 'student_org' || actionId === 'uni_bem' ? randRange(3, 6) : randRange(2, 4);
      const smGain = actionId === 'competition' ? randRange(2, 4) : randRange(0, 2);
      char.reputation = clamp(char.reputation + repGain, 0, 100);
      char.smarts = clamp(char.smarts + smGain, 0, 100);
      char.stress = clamp(char.stress + randRange(4, 6), 0, 100);
      char.health = clamp(char.health - 2, 0, 100);
      let extra = '';
      if (stage === 'sma' && (actionId === 'competition' || actionId === 'student_org')) {
        const honorOdds = clamp(38 + (char.smarts - 50) * 0.5 + (luck - 50) * 0.25, 25, 85);
        if (Math.random() * 100 < honorOdds) {
          char.academicHonors = (char.academicHonors ?? 0) + 1;
          char.highSchoolGpa = clamp((char.highSchoolGpa ?? 62) + randRange(2, 5), 0, 100);
          extra = ` Meraih Prestasi SMA #${char.academicHonors} (mendongkrak peluang Beasiswa kuliah)!`;
          statChanges.push({ label: 'Prestasi +1', tone: 'pos' });
        }
      }
      if (actionId === 'uni_bem') {
        const orgGain = randRange(10, 22);
        char.campusOrgScore = clamp((char.campusOrgScore ?? 0) + orgGain, 0, 100);
        char.flags = Array.from(new Set([...char.flags, 'strong_party_backing']));
        extra += ` Skor Aktivis BEM ${char.campusOrgScore}% (modal kuat masuk Politik).`;
        if (char.stress >= 68) {
          const gpaDrop = Number((0.05 + Math.random() * 0.09).toFixed(2));
          char.collegeGpa = Number(clamp((char.collegeGpa ?? 3.0) - gpaDrop, 1.5, 4.0).toFixed(2));
          extra += ` Jadwal padat menurunkan IPK -${gpaDrop.toFixed(2)}.`;
          statChanges.push({ label: `IPK -${gpaDrop.toFixed(2)}`, tone: 'neg' });
        }
      }
      msg = `Aktif di ${def.label}: Reputasi +${repGain}, Smarts +${smGain} (Stres naik, Health -2).${extra}`;
      statChanges.unshift({ label: `Rep +${repGain}`, tone: 'pos' }, { label: `Smarts +${smGain}`, tone: 'pos' });
    } else if (actionId === 'teen_intern' || actionId === 'uni_intern') {
      const pay = actionId === 'uni_intern' ? randRange(700, 1100) : randRange(260, 440);
      const smGain = actionId === 'uni_intern' ? randRange(2, 3) : 1;
      char.money += pay;
      char.smarts = clamp(char.smarts + smGain, 0, 100);
      char.reputation = clamp(char.reputation + 2, 0, 100);
      char.stress = clamp(char.stress + 4, 0, 100);
      msg =
        actionId === 'uni_intern'
          ? `Magang & Asisten Dosen selesai: +$${pay.toLocaleString()}, Smarts +${smGain}, Rep +2 (modal pengalaman kerja).`
          : `Magang Paruh Waktu SMA selesai: tabungan +$${pay.toLocaleString()}, Smarts +${smGain}, Rep +2.`;
      statChanges.push({ label: `+$${pay.toLocaleString()}`, tone: 'pos' }, { label: `Smarts +${smGain}`, tone: 'pos' });
    } else if (actionId === 'find_classmate') {
      if (char.friends.length >= 10) {
        return { ...state, lastActionFeedback: 'Daftar pertemanan Anda sudah penuh (maks 10 teman).' };
      }
      const origin = stage === 'university' ? 'university' : 'school';
      const nf = generateFriendForAge(char.age, origin, undefined, char.countryId);
      nf.lastInteractedYear = state.currentYear;
      char.friends.push(nf);
      char.happiness = clamp(char.happiness + 4, 0, 100);
      char.stress = clamp(char.stress + 1, 0, 100);
      msg = `Anda berkenalan dengan ${nf.name} (${nf.jobTitle}) dan masuk ke daftar Pertemanan!`;
      statChanges.push({ label: 'Teman +1', tone: 'pos' }, { label: 'Happy +4', tone: 'pos' });
    } else if (actionId === 'play_friends' || actionId === 'hangout') {
      char.happiness = clamp(char.happiness + 7, 0, 100);
      char.stress = clamp(char.stress - 6, 0, 100);
      char.smarts = clamp(char.smarts - 1, 0, 100);
      for (const f of char.friends.slice(0, 2)) f.closeness = clamp(f.closeness + 4, 0, 100);
      msg = `${def.label} bersama teman membuat pikiran segar (Happy +7, Stres -6, tapi waktu belajar berkurang).`;
      statChanges.push({ label: 'Happy +7', tone: 'pos' }, { label: 'Stres -6', tone: 'pos' }, { label: 'Smarts -1', tone: 'neg' });
    } else if (actionId === 'peer_flirt') {
      const okChance = clamp(0.42 + ((char.looks ?? 55) - 50) * 0.005 + luckShift(luck), 0.15, 0.88);
      if (Math.random() < okChance) {
        char.happiness = clamp(char.happiness + 8, 0, 100);
        char.reputation = clamp(char.reputation + 2, 0, 100);
        char.stress = clamp(char.stress + 2, 0, 100);
        msg = 'PDKT dengan teman sebaya disambut hangat! Percaya diri naik (Happy +8, Rep +2).';
        statChanges.push({ label: 'Happy +8', tone: 'pos' }, { label: 'Rep +2', tone: 'pos' });
      } else {
        char.happiness = clamp(char.happiness - 5, 0, 100);
        char.stress = clamp(char.stress + 4, 0, 100);
        mood = 'bad';
        msg = 'PDKT Anda ditolak halus — agak canggung di kelas (Happy -5, Stres +4).';
        statChanges.push({ label: 'Happy -5', tone: 'neg' }, { label: 'Stres +4', tone: 'neg' });
      }
    } else {
      // Aksi negatif: dipengaruhi Luck & Strictness guru/dosen!
      if (actionId === 'plagiarism') {
        if (char.money < 150) return { ...state, lastActionFeedback: 'Butuh $150 untuk menggunakan joki tugas.' };
        char.money -= 150;
      }
      const caughtChance = clamp(0.32 + (strict - 50) * 0.005 - luckShift(luck), 0.1, 0.85);
      const caught = Math.random() < caughtChance;
      if (!caught) {
        char.happiness = clamp(char.happiness + 6, 0, 100);
        char.stress = clamp(char.stress - 5, 0, 100);
        if (actionId === 'cheat_exam' || actionId === 'plagiarism') {
          char.smarts = clamp(char.smarts + 2, 0, 100);
          statChanges.push({ label: 'Nilai Aman', tone: 'pos' });
        }
        if (actionId === 'teen_rebel') {
          char.health = clamp(char.health - 3, 0, 100);
          statChanges.push({ label: 'Health -3', tone: 'neg' });
        }
        if (actionId === 'vandalism') {
          char.heat = clamp(char.heat + 4, 0, 100);
          statChanges.push({ label: 'Heat +4', tone: 'neg' });
        }
        msg = `Beruntung! Aksi ${def.label.toLowerCase()} berjalan mulus tanpa ketahuan ${ed?.name ?? 'pengajar'} (Happy +6, Stres -5).`;
        statChanges.unshift({ label: 'Happy +6', tone: 'pos' }, { label: 'Stres -5', tone: 'pos' });
      } else {
        mood = 'bad';
        char.reputation = clamp(char.reputation - 5, 0, 100);
        char.stress = clamp(char.stress + 8, 0, 100);
        if (stage !== 'university') {
          char.parents.obedience = clamp((char.parents.obedience ?? 75) - 10, 0, 100);
          char.parents.relationship = clamp(char.parents.relationship - 5, 0, 100);
        }
        if (actionId === 'vandalism' || actionId === 'plagiarism') {
          char.heat = clamp(char.heat + 8, 0, 100);
        }
        if (ed) ed.warmth = clamp(ed.warmth - 10, 0, 100);
        msg = `APES! Anda dipergoki ${ed?.name ?? 'pengajar'} saat ${def.label.toLowerCase()}! Kena teguran keras (Rep -5, Stres +8${stage !== 'university' ? ', Nurut -10' : ''}).`;
        statChanges.push({ label: 'Rep -5', tone: 'neg' }, { label: 'Stres +8', tone: 'neg' });
      }
    }

    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'decision',
          title: `Pendidikan: ${def.label}`,
          detail: msg,
          mood,
          statChanges: statChanges.length ? statChanges : undefined,
        },
        ...state.timeline,
      ],
    };
  });
}

export function interactWithEducator(state: GameState, action: EducatorActionId): GameState {
  const stage = state.character.educationStage;
  const defs = getEducatorActionsForStage(stage, state.character.age);
  const def = defs.find((d) => d.id === action);
  if (!def) return { ...state, lastActionFeedback: 'Interaksi ini tidak tersedia pada jenjang atau usia Anda saat ini.' };
  if (action === 'flirt_prof' && (stage !== 'university' || state.character.age < 18)) {
    return { ...state, lastActionFeedback: 'Interaksi ini khusus untuk mahasiswa dewasa (18+).' };
  }

  return guardedAction(state, `educator:${action}`, 2, def.label, () => {
    const char = {
      ...state.character,
      educator: state.character.educator
        ? { ...state.character.educator }
        : generateEducatorForStage(stage, state.character.countryId, state.character.gender),
    };
    const ed = char.educator;
    if (!ed) return state;

    const luck = char.luck ?? 50;
    const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [];
    let msg = '';
    let mood: TimelineEntry['mood'] = 'good';

    if (action === 'consult') {
      const gain = randRange(2, 4);
      char.smarts = clamp(char.smarts + gain, 0, 100);
      char.stress = clamp(char.stress + 3, 0, 100);
      ed.warmth = clamp(ed.warmth + 6, 0, 100);
      msg = `Berdiskusi dengan ${ed.name}: pemahaman bertambah (Smarts +${gain}, Kedekatan +6, Stres +3).`;
      statChanges.push({ label: `Smarts +${gain}`, tone: 'pos' }, { label: 'Stres +3', tone: 'neg' });
    } else if (action === 'help_teacher') {
      ed.warmth = clamp(ed.warmth + 8, 0, 100);
      char.reputation = clamp(char.reputation + 2, 0, 100);
      char.stress = clamp(char.stress + 3, 0, 100);
      msg = `Membantu tugas ${ed.name}: hubungan makin dekat (+8) dan Reputasi +2.`;
      statChanges.push({ label: 'Rep +2', tone: 'pos' }, { label: 'Stres +3', tone: 'neg' });
    } else if (action === 'lobby_grade') {
      const okChance = clamp(0.45 + (ed.warmth - ed.integrity) * 0.005 + luckShift(luck), 0.1, 0.85);
      if (Math.random() < okChance) {
        char.smarts = clamp(char.smarts + 2, 0, 100);
        char.stress = clamp(char.stress - 4, 0, 100);
        msg = `${ed.name} memberi keringanan dan tambahan nilai berkat kedekatan Anda (Smarts +2, Stres -4).`;
        statChanges.push({ label: 'Smarts +2', tone: 'pos' }, { label: 'Stres -4', tone: 'pos' });
      } else {
        mood = 'bad';
        ed.warmth = clamp(ed.warmth - 8, 0, 100);
        char.reputation = clamp(char.reputation - 3, 0, 100);
        char.stress = clamp(char.stress + 6, 0, 100);
        msg = `${ed.name} menolak tegas karena menjunjung integritas! (Kedekatan -8, Rep -3, Stres +6).`;
        statChanges.push({ label: 'Rep -3', tone: 'neg' }, { label: 'Stres +6', tone: 'neg' });
      }
    } else {
      // flirt_prof (university 18+ only)
      const acceptChance = clamp(
        0.25 + (100 - ed.integrity) * 0.004 + (ed.warmth - 50) * 0.004 + ((char.looks ?? 55) - 50) * 0.004 + luckShift(luck),
        0.08,
        0.78
      );
      if (Math.random() < acceptChance) {
        ed.warmth = clamp(ed.warmth + 14, 0, 100);
        char.smarts = clamp(char.smarts + 3, 0, 100);
        char.happiness = clamp(char.happiness + 5, 0, 100);
        char.publicEthics = clamp((char.publicEthics ?? 85) - 8, 0, 100);
        char.heat = clamp(char.heat + 6, 0, 100);
        msg = `Pendekatan dewasa Anda disambut ${ed.name}! Nilai akademik melesat, tapi gosip kampus mulai beredar (Etika -8, Heat +6).`;
        statChanges.push({ label: 'Smarts +3', tone: 'pos' }, { label: 'Etika -8', tone: 'neg' }, { label: 'Heat +6', tone: 'neg' });
      } else {
        mood = 'bad';
        ed.warmth = clamp(ed.warmth - 20, 0, 100);
        char.reputation = clamp(char.reputation - 10, 0, 100);
        char.stress = clamp(char.stress + 12, 0, 100);
        char.heat = clamp(char.heat + 8, 0, 100);
        msg = `${ed.name} menolak keras dan melaporkannya ke komite etik kampus! (Rep -10, Stres +12, Heat +8).`;
        statChanges.push({ label: 'Rep -10', tone: 'neg' }, { label: 'Stres +12', tone: 'neg' }, { label: 'Heat +8', tone: 'neg' });
      }
    }

    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'decision',
          title: `${def.label} (${ed.name})`,
          detail: msg,
          mood,
          statChanges: statChanges.length ? statChanges : undefined,
        },
        ...state.timeline,
      ],
    };
  });
}

export function resignCareer(state: GameState): GameState {
  const char = { ...state.character };
  if (char.careerId === 'unemployed') {
    return { ...state, lastActionFeedback: 'Anda sedang tidak memiliki pekerjaan utama.' };
  }
  const curDef = getCareerDef(char.careerId);
  const curTier = curDef?.tiers.find((t) => t.tier === char.careerTier);
  const oldTitle =
    char.careerId === 'politician' && curTier
      ? getPoliticalTierTitle(char.countryId, curTier.tier, curTier.title)
      : curTier?.title ?? curDef?.name ?? char.careerId;

  const wasOfficeHolder = char.careerId === 'politician' && char.careerTier >= 2;
  char.previousCareers = Array.from(new Set([...char.previousCareers, char.careerId]));
  char.careerId = 'unemployed';
  char.careerTier = 0;
  char.yearsInCareer = 0;
  char.officeTermYearsLeft = undefined;
  char.officeTermsServed = undefined;
  char.ministerPortfolio = undefined;
  if (wasOfficeHolder) char.isPoliticalElder = true;
  char.stress = clamp(char.stress - 5, 0, 100);

  const msg = `Anda resmi mengundurkan diri (Resign) dari ${oldTitle}. Kini Anda bebas melamar profesi lain.`;
  const nextCountries = { ...state.countries };
  const curCountry = nextCountries[char.countryId];
  if (curCountry && (state.character.careerTier === 9 || curCountry.president?.name === char.name)) {
    const cloned = JSON.parse(JSON.stringify(curCountry)) as Country;
    cloned.president = generatePresidentProfile(cloned);
    nextCountries[char.countryId] = cloned;
  }
  return {
    ...state,
    character: char,
    countries: nextCountries,
    activeCase: null,
    lastActionFeedback: msg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'career',
        title: `Resign: ${oldTitle}`,
        detail: msg,
        mood: 'neutral',
        statChanges: [{ label: 'Stres -5', tone: 'pos' }],
      },
      ...state.timeline,
    ],
  };
}

export interface BookGenreOption {
  id: BookGenre;
  label: string;
  desc: string;
  suggestedTitle: string;
  riskTag: string;
}

export interface BookPublisherMeta {
  id: BookPublisher;
  label: string;
  cost: number;
  desc: string;
  minRep?: number;
  allowPostgradBypass?: boolean;
}

export const BOOK_PUBLISHERS: BookPublisherMeta[] = [
  { id: 'indie', label: 'Indie / Self-Pub', cost: 400, desc: 'Langsung terbit · bergantung Sosmed & Reputasi' },
  { id: 'major', label: 'Penerbit Mayor', cost: 1800, desc: 'Seleksi naskah · peluang Bestseller & Koran tinggi' },
  {
    id: 'international',
    label: 'Edisi Internasional',
    cost: 4500,
    desc: 'Prestise tinggi & royalti besar (Rep ≥ 75 atau S2/S3)',
    minRep: 75,
    allowPostgradBypass: true,
  },
];

export function getAvailableBookGenres(char: GameState['character']): BookGenreOption[] {
  const name = char.name;
  const titled = formatNameWithDegrees(char.name, char.degrees, undefined, undefined, char.professorStatus);
  const hasDegree = (char.degrees ?? []).length > 0;
  const isFormerInmate = char.criminalRecord || (char.prisonYearsLeft ?? 0) > 0;
  const cid = char.careerId;
  const tier = char.careerTier;
  const opts: BookGenreOption[] = [];

  if (cid === 'politician' && tier >= 2 || char.isPoliticalElder) {
    opts.push(
      {
        id: 'memoir',
        label: 'Memoar & Visi Kenegaraan',
        desc: 'Kisah kepemimpinan, dilema kekuasaan, dan visi bangsa.',
        suggestedTitle: `Jejak Pengabdian & Visi Negara: ${titled}`,
        riskTag: 'Daya tarik tinggi di publik',
      },
      {
        id: 'academic',
        label: 'Kajian Kebijakan & Tata Negara',
        desc: 'Analisis reformasi birokrasi, fiskal, dan pemerintahan.',
        suggestedTitle: `Arsitektur Kebijakan Publik Modern`,
        riskTag: 'Naikkan Smarts & citra teknokrat',
      },
      {
        id: 'critique',
        label: 'Polemik & Kritik Politik',
        desc: 'Sorotan tajam atas dinamika kekuasaan dan oligarki.',
        suggestedTitle: `Di Balik Panggung Kekuasaan: Catatan Terbuka`,
        riskTag: 'Potensi viral / Heat +8',
      }
    );
    return opts;
  }

  if (cid === 'police' || cid === 'military' || cid === 'judge' || cid === 'prosecutor') {
    opts.push({
      id: 'academic',
      label: cid === 'military' || cid === 'police' ? 'Doktrin & Strategi Keamanan' : 'Ilmu Hukum & Yurisprudensi',
      desc: 'Referensi profesional dan kajian sistem hukum/keamanan nasional.',
      suggestedTitle:
        cid === 'military'
          ? `Doktrin Pertahanan & Stabilitas Wilayah`
          : cid === 'police'
            ? `Strategi Penegakan Hukum & Kamtibmas`
            : `Integritas Peradilan & Keadilan Publik`,
      riskTag: 'Kuatkan Reputasi & Smarts',
    });
    if (tier >= 2 || char.age >= 35) {
      opts.push({
        id: 'memoir',
        label: 'Memoar Pengabdian',
        desc: 'Catatan kasus besar dan perjalanan karier di garda depan.',
        suggestedTitle: `Dari Lapangan ke Puncak Tugas: Catatan ${name}`,
        riskTag: 'Populer jika Reputasi tinggi',
      });
    }
    opts.push({
      id: 'critique',
      label: 'Esai Reformasi Institusi',
      desc: 'Gagasan pembenahan internal dan transparansi aparat.',
      suggestedTitle: `Menjaga Marwah Institusi di Era Baru`,
      riskTag: 'Sorotan media / rawan polemik',
    });
    return opts;
  }

  if (cid === 'doctor' || cid === 'teacher' || cid === 'lecturer') {
    opts.push(
      {
        id: 'academic',
        label: cid === 'doctor' ? 'Buku Ilmiah & Riset Klinis' : cid === 'lecturer' ? 'Monograf Ilmiah & Kajian Dikti' : 'Buku Ilmiah & Pendidikan',
        desc: 'Karya ilmiah rujukan akademisi dan praktisi.',
        suggestedTitle:
          cid === 'doctor'
            ? `Pendekatan Klinis & Kesehatan Masyarakat`
            : cid === 'lecturer'
              ? `Epistemologi & Inovasi Riset Nasional: ${titled}`
              : `Transformasi Pendidikan & Kurikulum Modern`,
        riskTag: 'Naikkan Smarts & Prestise',
      },
      {
        id: 'guide',
        label: cid === 'doctor' ? 'Panduan Kesehatan Populer' : cid === 'lecturer' ? 'Buku Ajar & Metodologi Riset' : 'Panduan Belajar & Karier',
        desc: 'Buku praktis yang mudah diakses masyarakat luas dan mahasiswa.',
        suggestedTitle:
          cid === 'doctor'
            ? `Hidup Sehat & Pencegahan Dini untuk Keluarga`
            : cid === 'lecturer'
              ? `Metodologi Riset & Penulisan Jurnal Ilmiah`
              : `Peta Jalan Meraih Prestasi Akademik`,
        riskTag: 'Royalti pasif stabil',
      }
    );
    if (char.age >= 35 || tier >= 2) {
      opts.push({
        id: 'memoir',
        label: 'Memoar Pengabdian',
        desc: 'Kisah nyata menyelamatkan nyawa atau mendidik generasi.',
        suggestedTitle: `Catatan Pengabdian ${titled}`,
        riskTag: 'Sentimen publik positif',
      });
    }
    return opts;
  }

  if (cid === 'entrepreneur') {
    opts.push(
      {
        id: 'guide',
        label: 'Strategi Bisnis & Manajemen',
        desc: 'Panduan membangun usaha, modal, dan kepemimpinan.',
        suggestedTitle: `Membangun Imperium Bisnis dari Nol`,
        riskTag: 'Royalti pasif konsisten',
      },
      {
        id: 'academic',
        label: 'Analisis Ekonomi & Pasar',
        desc: 'Kajian tren investasi dan ketahanan ekonomi nasional.',
        suggestedTitle: `Membaca Arah Pasar & Peluang Masa Depan`,
        riskTag: 'Citra teknokrat & Smarts',
      }
    );
    if (tier >= 2 || char.age >= 30) {
      opts.push({
        id: 'memoir',
        label: 'Memoar Pengusaha',
        desc: 'Jatuh bangun merintis bisnis hingga skala besar.',
        suggestedTitle: `Jalan Terjal Menuju Puncak Usaha: ${name}`,
        riskTag: 'Daya tarik tinggi',
      });
    }
    return opts;
  }

  if (cid === 'journalist') {
    opts.push(
      {
        id: 'critique',
        label: 'Buku Investigasi & Kritik Tajam',
        desc: 'Laporan mendalam membongkar isu publik dan skandal.',
        suggestedTitle: `Di Balik Berita: Jejak Investigasi ${name}`,
        riskTag: 'Peluang viral / Heat +8',
      },
      {
        id: 'memoir',
        label: 'Antologi Reportase & Memoar',
        desc: 'Kumpulan liputan bersejarah dari berbagai peristiwa.',
        suggestedTitle: `Saksi Sejarah: Catatan Ruang Redaksi`,
        riskTag: 'Naikkan Reputasi & Follower',
      }
    );
    return opts;
  }

  // Artist, Athlete, Politician Tier 1, Student, General Citizen, Former Inmate
  if (isFormerInmate) {
    opts.push({
      id: 'memoir',
      label: 'Memoar dari Balik Jeruji',
      desc: 'Refleksi tajam tentang kejatuhan, penjara, dan kebangkitan.',
      suggestedTitle: `Catatan dari Balik Jeruji: Kisah ${name}`,
      riskTag: 'Sangat menarik perhatian media',
    });
  }
  if (cid === 'artist' || cid === 'unemployed' || cid === 'politician') {
    opts.push({
      id: 'fiction',
      label: 'Novel & Karya Fiksi',
      desc: 'Karya sastra dan cerita populer untuk pembaca umum.',
      suggestedTitle: `Senja di Republik: Sebuah Novel oleh ${name}`,
      riskTag: 'Potensi Bestseller / bisa sepi',
    });
  }
  if (cid === 'athlete' || cid === 'artist') {
    opts.push({
      id: 'guide',
      label: cid === 'athlete' ? 'Panduan Latihan & Mental Juara' : 'Panduan Kreativitas & Karya',
      desc: 'Berbagi disiplin, teknik, dan proses kreatif.',
      suggestedTitle: cid === 'athlete' ? `Disiplin Podium: Mentalitas Atlet Profesional` : `Seni Berkarya & Menjaga Orisinalitas`,
      riskTag: 'Stabil & ramah penggemar',
    });
  }
  if (hasDegree || char.smarts >= 68) {
    opts.push({
      id: 'academic',
      label: 'Buku Ilmiah & Esai Pemikiran',
      desc: 'Tulisan berbobot berdasarkan riset dan latar pendidikan.',
      suggestedTitle: `Gagasan & Pemikiran Kritis: ${titled}`,
      riskTag: 'Naikkan Smarts & Reputasi',
    });
  }
  if (!isFormerInmate && (char.age >= 30 || cid === 'athlete' || cid === 'artist')) {
    opts.push({
      id: 'memoir',
      label: 'Otobiografi & Kisah Perjuangan',
      desc: 'Perjalanan hidup dan pelajaran berharga bagi pembaca.',
      suggestedTitle: `Langkah Panjang ${name}`,
      riskTag: 'Dipengaruhi Reputasi',
    });
  }

  return opts;
}

export function publishBook(
  state: GameState,
  options?: { genre: BookGenre; publisher: BookPublisher; customTitle?: string }
): GameState {
  const char = state.character;
  const eligibleCareers: CareerId[] = ['teacher', 'lecturer', 'journalist', 'doctor', 'politician', 'judge', 'artist', 'entrepreneur', 'police', 'military', 'prosecutor', 'athlete'];
  if (char.age < 18) {
    return { ...state, lastActionFeedback: 'Publikasi buku baru tersedia mulai usia 18 tahun.' };
  }
  if (char.smarts < 55 && !eligibleCareers.includes(char.careerId) && !char.isPoliticalElder) {
    return { ...state, lastActionFeedback: 'Butuh Smarts minimal 55 atau profesi relevan untuk menerbitkan buku.' };
  }

  const availGenres = getAvailableBookGenres(char);
  const chosenGenreOpt =
    availGenres.find((g) => g.id === options?.genre) ?? availGenres[0];
  if (!chosenGenreOpt) {
    return { ...state, lastActionFeedback: 'Belum ada genre buku yang sesuai dengan profil Anda saat ini.' };
  }

  const pubMeta = BOOK_PUBLISHERS.find((p) => p.id === (options?.publisher ?? 'indie')) ?? BOOK_PUBLISHERS[0];
  const hasPostgrad = (char.degrees ?? []).some((d) => d.level === 'S2' || d.level === 'S3');
  const isProfessor = char.professorStatus === 'functional' || char.professorStatus === 'honorary';
  if (pubMeta.minRep && char.reputation < pubMeta.minRep && !(pubMeta.allowPostgradBypass && (hasPostgrad || isProfessor))) {
    return {
      ...state,
      lastActionFeedback: `${pubMeta.label} membutuhkan Reputasi minimal ${pubMeta.minRep}% atau gelar S2/S3/Profesor.`,
    };
  }
  if (char.money < pubMeta.cost) {
    return { ...state, lastActionFeedback: `Dana tidak cukup ($${pubMeta.cost.toLocaleString()} untuk ${pubMeta.label}).` };
  }

  return guardedAction(state, 'career:publish_book', 3, 'Terbitkan Buku', () => {
    const ch = {
      ...state.character,
      socialMedia: state.character.socialMedia ? { ...state.character.socialMedia } : undefined,
      publishedBooks: [...(state.character.publishedBooks ?? [])],
    };
    const country = state.countries[ch.countryId];
    ch.money -= pubMeta.cost;

    const bookTitle = (options?.customTitle ?? '').trim().slice(0, 70) || chosenGenreOpt.suggestedTitle;

    // Seleksi naskah untuk Penerbit Mayor (bisa ditolak jika Smarts & Rep rendah)
    if (pubMeta.id === 'major') {
      const acceptOdds = clamp(0.42 + (ch.smarts - 50) * 0.008 + (ch.reputation - 40) * 0.006 + (isProfessor ? 0.12 : 0), 0.25, 0.96);
      if (Math.random() > acceptOdds) {
        const refund = Math.round(pubMeta.cost * 0.7);
        ch.money += refund;
        ch.stress = clamp(ch.stress + 5, 0, 100);
        const rejMsg = `Naskah "${bookTitle}" ditolak oleh dewan redaksi Penerbit Mayor (uang muka dikembalikan $${refund.toLocaleString()}). Tingkatkan Smarts/Reputasi atau coba jalur Indie.`;
        return {
          ...state,
          character: ch,
          lastActionFeedback: rejMsg,
          timeline: [
            {
              id: uid(),
              year: state.currentYear,
              age: ch.age,
              type: 'career',
              title: `Naskah Ditolak: ${bookTitle}`,
              detail: rejMsg,
              mood: 'bad',
              statChanges: [{ label: `-$${(pubMeta.cost - refund).toLocaleString()}`, tone: 'neg' }, { label: 'Stres +5', tone: 'neg' }],
            },
            ...state.timeline,
          ],
        };
      }
    }

    // Hitung skor kualitas & daya tarik pasar (0-100)
    const smFollowers = ch.socialMedia?.isActive ? ch.socialMedia.followers : 0;
    const socialBoost = Math.min(18, Math.round(Math.log10(Math.max(10, smFollowers)) * 3.2));
    const pubBonus = pubMeta.id === 'international' ? 18 : pubMeta.id === 'major' ? 10 : 0;
    const dramaBonus = chosenGenreOpt.id === 'memoir' && (ch.criminalRecord || ch.isPoliticalElder || ch.careerTier >= 4) ? 12 : 0;
    const profBonus = isProfessor ? 8 : 0;
    const score = clamp(
      Math.round(ch.smarts * 0.35 + ch.reputation * 0.3 + socialBoost + pubBonus + dramaBonus + profBonus + randRange(-14, 16)),
      15,
      99
    );

    let outcome: PublishedBookRecord['outcome'] = 'solid';
    if ((chosenGenreOpt.id === 'critique' || chosenGenreOpt.id === 'memoir') && score >= 52 && Math.random() < 0.28) {
      outcome = 'controversial';
    } else if (score >= 76) {
      outcome = 'bestseller';
    } else if (score < 45) {
      outcome = 'flop';
    }

    const scale = pubMeta.id === 'international' ? 2.6 : pubMeta.id === 'major' ? 1.55 : 0.85;
    let initialRoyalty = 0;
    let annualRoyalty = 0;
    let yearsLeft = 0;
    let repDelta = 0;
    let heatDelta = 0;
    let prestigeDelta = 0;
    let outcomeLabel = '';

    if (outcome === 'bestseller') {
      initialRoyalty = Math.round(randRange(2800, 5600) * scale);
      annualRoyalty = Math.round(randRange(900, 2200) * scale);
      yearsLeft = randRange(3, 5);
      repDelta = randRange(6, 10);
      prestigeDelta = pubMeta.id === 'international' ? 8 : 4;
      outcomeLabel = 'BESTSELLER NASIONAL';
    } else if (outcome === 'controversial') {
      initialRoyalty = Math.round(randRange(2400, 4800) * scale);
      annualRoyalty = Math.round(randRange(700, 1600) * scale);
      yearsLeft = randRange(2, 4);
      repDelta = randRange(2, 5);
      heatDelta = randRange(7, 12);
      outcomeLabel = 'KONTROVERSIAL & RAMAI DIBAHAS';
    } else if (outcome === 'solid') {
      initialRoyalty = Math.round(randRange(1100, 2400) * scale);
      annualRoyalty = Math.round(randRange(400, 950) * scale);
      yearsLeft = randRange(2, 3);
      repDelta = randRange(3, 5);
      prestigeDelta = 2;
      outcomeLabel = 'DITERIMA BAIK';
    } else {
      initialRoyalty = Math.round(randRange(180, 650) * scale);
      annualRoyalty = 0;
      yearsLeft = 0;
      repDelta = -1;
      outcomeLabel = 'SEPI PEMINAT';
    }

    ch.money += initialRoyalty;
    ch.reputation = clamp(ch.reputation + repDelta, 0, 100);
    ch.smarts = clamp(ch.smarts + (chosenGenreOpt.id === 'academic' ? 3 : 2), 0, 100);
    ch.stress = clamp(ch.stress + (outcome === 'flop' ? 7 : 5), 0, 100);
    if (heatDelta > 0) ch.heat = clamp(ch.heat + heatDelta, 0, 100);
    if (prestigeDelta > 0) ch.prestige = clamp((ch.prestige ?? 10) + prestigeDelta, 0, 100);
    if (ch.careerId === 'politician' && outcome !== 'flop') {
      ch.approvalRating = applyApprovalDelta(ch.approvalRating ?? 35, outcome === 'bestseller' ? 4 : 2, outcome === 'bestseller');
    }

    const record: PublishedBookRecord = {
      id: `book_${uid()}`,
      title: bookTitle,
      genre: chosenGenreOpt.id,
      publisher: pubMeta.id,
      year: state.currentYear,
      outcome,
      totalRoyalty: initialRoyalty,
      annualRoyalty,
      yearsLeft,
    };
    ch.publishedBooks = [record, ...ch.publishedBooks].slice(0, 20);

    let nextNews = state.news ?? [];
    let mediaNote = '';
    if (outcome === 'bestseller' || outcome === 'controversial') {
      const headline =
        outcome === 'bestseller'
          ? `Buku "${bookTitle}" Karya ${ch.name} Tembus Bestseller!`
          : `Buku "${bookTitle}" Karya ${ch.name} Picu Polemik Panas di Publik`;
      nextNews = [
        {
          id: `news_${uid()}`,
          year: state.currentYear,
          kind: 'current' as const,
          category: (chosenGenreOpt.id === 'critique' ? 'politics' : 'public') as 'politics' | 'public',
          headline,
          summary: `Terbit lewat ${pubMeta.label}, karya terbaru ${ch.name} menyedot perhatian luas pembaca dan pengamat.`,
          source: getCountryFlavor(country.id).newspaperTitle,
        },
        ...nextNews,
      ].slice(0, 16);
      const spill = applyNewsToSocialSpillover(ch, state.currentYear, headline, outcome === 'bestseller');
      mediaNote = ` 📰 Masuk Koran!${spill.note}`;
    }

    const net = initialRoyalty - pubMeta.cost;
    const netSign = net >= 0 ? '+' : '-';
    const passiveNote = annualRoyalty > 0 ? ` · Royalti pasif +$${annualRoyalty.toLocaleString()}/thn (${yearsLeft} thn)` : '';
    const msg = `[${outcomeLabel}] "${bookTitle}" terbit (${pubMeta.label}): hasil bersih ${netSign}$${Math.abs(net).toLocaleString()}${passiveNote}.${mediaNote}`;
    const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [
      { label: `${netSign}$${Math.abs(net).toLocaleString()}`, tone: net >= 0 ? 'pos' : 'neg' },
      { label: `Rep ${repDelta >= 0 ? '+' : ''}${repDelta}`, tone: repDelta >= 0 ? 'pos' : 'neg' },
    ];
    if (heatDelta > 0) statChanges.push({ label: `Heat +${heatDelta}`, tone: 'neg' });

    return {
      ...state,
      character: ch,
      news: nextNews,
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: ch.age,
          type: 'career',
          title: `Buku (${outcomeLabel}): ${bookTitle}`,
          detail: msg,
          mood: outcome === 'flop' ? 'bad' : 'good',
          statChanges,
        },
        ...state.timeline,
      ],
    };
  });
}

// ===== Fitur Entertainment & Undangan Media (Podcast, Wawancara TV, Talkshow) =====
export { buildEntertainmentSession, isEligibleForMediaShow, SHOW_META };

export function requestMediaShow(state: GameState, kind: MediaShowKind): GameState {
  if (!isEligibleForMediaShow(state.character)) {
    return {
      ...state,
      lastActionFeedback: 'Belum ada sorotan publik. Butuh 25K+ follower (10K+ Kreator), Pejabat/Artis/Atlet Tier 3+, Karier Tier 5+, 2+ kasus tuntas, Doktor S3, atau tokoh bisnis $500K+.',
    };
  }
  return guardedAction(state, `media_show:${kind}`, 4, SHOW_META[kind].label, () => {
    const invite = buildMediaInvite(state.character, state.countries[state.character.countryId], kind);
    return {
      ...state,
      pendingMediaInvite: invite,
      lastActionFeedback: `Undangan ${invite.showTitle} siap dimulai!`,
    };
  });
}

export function declineMediaInvite(state: GameState): GameState {
  if (!state.pendingMediaInvite) return state;
  return {
    ...state,
    pendingMediaInvite: null,
    lastActionFeedback: `Anda menolak undangan tampil di ${state.pendingMediaInvite.showTitle}.`,
  };
}

export function completeMediaShow(
  state: GameState,
  invite: MediaShowInvite,
  picks: EntertainmentAnswerStyle[]
): GameState {
  const char = {
    ...state.character,
    socialMedia: state.character.socialMedia ? { ...state.character.socialMedia } : undefined,
  };
  const country = state.countries[char.countryId];
  const res = evaluateEntertainmentShow(char, country, invite, picks, state.currentYear);

  char.money += res.honorarium;
  char.reputation = clamp(char.reputation + res.repDelta, 0, 100);
  char.happiness = clamp(char.happiness + res.happyDelta, 0, 100);
  char.stress = clamp(char.stress + res.stressDelta, 0, 100);
  char.heat = clamp(char.heat + res.heatDelta, 0, 100);
  if (char.careerId === 'politician' && res.approvalDelta !== 0) {
    char.approvalRating = clamp((char.approvalRating ?? 55) + res.approvalDelta, 0, 100);
  }
  if (char.socialMedia?.isActive && res.followerDelta > 0) {
    char.socialMedia.followers += res.followerDelta;
    char.socialMedia.engagement = clamp(char.socialMedia.engagement + 5, 0, 100);
  }

  const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [
    { label: `+$${res.honorarium.toLocaleString()}`, tone: 'pos' },
  ];
  if (res.repDelta !== 0) statChanges.push({ label: `Rep ${res.repDelta > 0 ? '+' : ''}${res.repDelta}`, tone: res.repDelta > 0 ? 'pos' : 'neg' });
  if (res.followerDelta > 0 && char.socialMedia?.isActive) statChanges.push({ label: `Follower +${res.followerDelta.toLocaleString()}`, tone: 'pos' });
  if (res.heatDelta > 0) statChanges.push({ label: `Heat +${res.heatDelta}`, tone: 'neg' });
  statChanges.push({ label: `Stres +${res.stressDelta}`, tone: 'neg' });

  const nextNews = res.viralNews ? [res.viralNews, ...(state.news ?? [])].slice(0, 16) : state.news;

  return {
    ...state,
    character: char,
    pendingMediaInvite: null,
    news: nextNews,
    lastActionFeedback: res.summary,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'decision',
        title: `Tampil Media: ${invite.showTitle}`,
        detail: res.summary,
        mood: res.repDelta >= 0 ? 'good' : 'bad',
        statChanges,
      },
      ...state.timeline,
    ],
  };
}

// ===== Fitur Beri Hadiah (Barang & Uang) ke Teman / Jejaring Pejabat =====
export type FriendGiftId = 'treat' | 'luxury' | 'cash_small' | 'cash_large';

export interface FriendGiftDef {
  id: FriendGiftId;
  label: string;
  cost: number;
  closeness: number;
  trust: number;
  attraction: number;
  happy: number;
  isCash?: boolean;
  gratificationRisk?: boolean;
}

export const FRIEND_GIFTS: FriendGiftDef[] = [
  { id: 'treat', label: 'Traktir ($100)', cost: 100, closeness: 6, trust: 4, attraction: 2, happy: 2 },
  { id: 'cash_small', label: 'Uang $500', cost: 500, closeness: 10, trust: 8, attraction: 2, happy: 3, isCash: true },
  { id: 'luxury', label: 'Hadiah Mewah ($800)', cost: 800, closeness: 12, trust: 8, attraction: 6, happy: 3, gratificationRisk: true },
  { id: 'cash_large', label: 'Uang $2.500', cost: 2500, closeness: 18, trust: 12, attraction: 4, happy: 4, isCash: true, gratificationRisk: true },
];

export function giveFriendGift(state: GameState, friendId: string, giftId: FriendGiftId): GameState {
  const gift = FRIEND_GIFTS.find((g) => g.id === giftId);
  if (!gift) return state;
  return guardedAction(state, `friend:gift:${friendId}`, 2, 'Beri hadiah', () => {
    const char = { ...state.character, friends: [...(state.character.friends ?? [])] };
    const idx = char.friends.findIndex((f) => f.id === friendId);
    if (idx < 0) return state;
    if (char.money < gift.cost) {
      return { ...state, lastActionFeedback: `Dana tidak cukup ($${gift.cost.toLocaleString()}).` };
    }

    const fr = { ...char.friends[idx] };
    char.money -= gift.cost;
    const isRichFriend = fr.wealth >= 25000;
    const trustGain = gift.isCash && !isRichFriend ? gift.trust + 4 : gift.trust;
    fr.closeness = clamp(fr.closeness + gift.closeness, 0, 100);
    fr.trust = clamp(fr.trust + trustGain, 0, 100);
    if (char.age >= 18 && fr.gender !== char.gender) {
      fr.attraction = clamp(fr.attraction + gift.attraction, 0, 100);
    }
    if (gift.isCash) {
      fr.wealth += gift.cost;
    }
    fr.lastInteractedYear = state.currentYear;
    char.friends[idx] = fr;
    char.happiness = clamp(char.happiness + gift.happy, 0, 100);

    const statChanges: { label: string; tone: 'pos' | 'neg' | 'neutral' }[] = [
      { label: `-$${gift.cost.toLocaleString()}`, tone: 'neg' },
      { label: `Akrab +${gift.closeness}`, tone: 'pos' },
      { label: `Trust +${trustGain}`, tone: 'pos' },
    ];

    let riskNote = '';
    if (fr.isOfficialContact && gift.gratificationRisk) {
      const heatGain = char.countryId === 'nordland' ? randRange(9, 14) : randRange(6, 10);
      const ethicsLoss = char.countryId === 'nordland' ? 6 : 4;
      char.heat = clamp(char.heat + heatGain, 0, 100);
      char.publicEthics = clamp((char.publicEthics ?? 85) - ethicsLoss, 0, 100);
      statChanges.push({ label: `Heat +${heatGain}`, tone: 'neg' }, { label: `Etika -${ethicsLoss}`, tone: 'neg' });
      riskNote = ` Pemberian bernilai besar ke pejabat memicu sorotan gratifikasi (Heat +${heatGain}, Etika -${ethicsLoss}).`;
    }

    const msg = `Anda memberi ${gift.label} kepada ${fr.name} (${fr.jobTitle}). Hubungan makin erat (Akrab ${fr.closeness}%, Trust ${fr.trust}%).${riskNote}`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'decision',
          title: `Hadiah untuk ${fr.name}`,
          detail: msg,
          mood: riskNote ? 'neutral' : 'good',
          statChanges,
        },
        ...state.timeline,
      ],
    };
  });
}

// ===== PHASE 1–3: PRESTIGE ASSETS, STATE BUDGET, POLICY LEDGER, CONSTITUTION, RIVALS & TIERED JUSTICE =====

export {
  LIFESTYLE_ASSETS,
  CONSTITUTIONAL_AMENDMENTS,
  getPrestigeProfile,
  getPolicyProposalsForOffice,
  getConstitutionalOdds,
  getJusticeTier,
};

export function buyLifestyleAsset(state: GameState, assetId: string): GameState {
  const def = LIFESTYLE_ASSETS.find((a) => a.id === assetId);
  if (!def) return state;
  if (state.character.age < 18) {
    return { ...state, lastActionFeedback: 'Usia minimal 18 tahun untuk membeli aset properti atau kendaraan.' };
  }
  if (state.character.money < def.price) {
    return { ...state, lastActionFeedback: `Dana belum cukup ($${def.price.toLocaleString()} dibutuhkan).` };
  }
  const char = {
    ...state.character,
    money: state.character.money - def.price,
    ownedLifestyleAssets: [
      ...(state.character.ownedLifestyleAssets ?? []),
      {
        id: `la_${uid()}`,
        assetId: def.id,
        name: def.name,
        category: def.category,
        purchasePrice: def.price,
        currentValue: def.price,
        annualMaintenance: def.annualMaintenance,
        prestigeBonus: def.prestigeBonus,
        hedonScore: def.hedonScore,
        purchaseYear: state.currentYear,
      },
    ],
  };
  const prof = getPrestigeProfile(char);
  char.prestige = prof.prestige;
  char.happiness = clamp(char.happiness + 8, 0, 100);
  const lhkpnWarn = prof.lhkpnRisk ? ' (Peringatan: gaya hidup hedon mulai disorot LHKPN!)' : '';
  const msg = `Anda membeli ${def.name} (-$${def.price.toLocaleString()}). Prestise kini ${prof.prestige}% · ${prof.lifestyleLabel}.${lhkpnWarn}`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'finance',
        title: `Membeli Aset: ${def.name}`,
        detail: msg,
        mood: 'good',
        statChanges: [
          { label: `-$${def.price.toLocaleString()}`, tone: 'neg' },
          { label: `Prestise ${prof.prestige}%`, tone: 'pos' },
        ],
      },
      ...state.timeline,
    ],
  };
}

export function sellLifestyleAsset(state: GameState, ownedId: string): GameState {
  const list = state.character.ownedLifestyleAssets ?? [];
  const target = list.find((a) => a.id === ownedId);
  if (!target) return state;
  const salePrice = Math.round(target.currentValue * 0.94); // 6% biaya transaksi
  const char = {
    ...state.character,
    money: state.character.money + salePrice,
    ownedLifestyleAssets: list.filter((a) => a.id !== ownedId),
  };
  const prof = getPrestigeProfile(char);
  char.prestige = prof.prestige;
  const msg = `Anda menjual ${target.name} seharga +$${salePrice.toLocaleString()}. Prestise kini ${prof.prestige}%.`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'finance',
        title: `Menjual Aset: ${target.name}`,
        detail: msg,
        mood: 'neutral',
        statChanges: [{ label: `+$${salePrice.toLocaleString()}`, tone: 'pos' }],
      },
      ...state.timeline,
    ],
  };
}

export function setSecurityLevel(state: GameState, level: 0 | 1 | 2 | 3): GameState {
  const labels = ['Tanpa Pengawal ($0/thn)', 'Pengawal Pribadi ($3.5K/thn)', 'Tim Keamanan Elit ($12K/thn)', 'Pengamanan Maksimal ($32K/thn)'];
  const char = { ...state.character, securityLevel: level };
  return {
    ...state,
    character: char,
    lastActionFeedback: `Tingkat pengamanan pribadi diatur ke: ${labels[level]}.`,
  };
}

export function performBudgetCorruption(
  state: GameState,
  kind: 'markup' | 'bansos' | 'kickback' | 'siluman'
): GameState {
  const char0 = state.character;
  if (char0.careerId !== 'politician' || char0.careerTier < 3) {
    return { ...state, lastActionFeedback: 'Hanya pejabat eksekutif (Tier 3+) yang mengelola Kas Pemerintahan.' };
  }
  return guardedAction(state, `budget:corrupt:${kind}`, 1, 'Penyimpangan Anggaran', () => {
    const country = JSON.parse(JSON.stringify(state.countries[char0.countryId])) as Country;
    const budget = char0.stateBudget ? { ...char0.stateBudget } : initStateBudgetForOffice(char0, country);
    if (!budget) return state;

    const cfg = {
      markup: { label: 'Mark-Up Proyek Infrastruktur', cutPct: 0.04, minCut: 18000, maxCut: 180000, risk: 18, heat: 12, ethics: 14, corr: 5 },
      bansos: { label: 'Potong Dana Bansos & Subsidi', cutPct: 0.03, minCut: 14000, maxCut: 140000, risk: 24, heat: 16, ethics: 20, corr: 6 },
      kickback: { label: 'Kickback Tender Pengadaan', cutPct: 0.05, minCut: 22000, maxCut: 240000, risk: 22, heat: 14, ethics: 16, corr: 5 },
      siluman: { label: 'Dana Taktis & Anggaran Siluman', cutPct: 0.06, minCut: 30000, maxCut: 300000, risk: 28, heat: 18, ethics: 22, corr: 7 },
    }[kind];

    const cut = clamp(Math.round(budget.treasury * cfg.cutPct), cfg.minCut, cfg.maxCut);
    if (budget.treasury < cut) {
      return { ...state, lastActionFeedback: `Kas ${budget.scopeLabel} tidak mencukupi untuk skema ini.` };
    }

    budget.treasury -= cut;
    budget.auditRisk = clamp(budget.auditRisk + cfg.risk, 0, 100);
    country.politics.corruption = clamp(country.politics.corruption + cfg.corr, 0, 100);
    country.politics.publicTrust = clamp(country.politics.publicTrust - 4, 0, 100);

    const char = {
      ...char0,
      money: char0.money + cut,
      heat: clamp(char0.heat + cfg.heat, 0, 100),
      stress: clamp(char0.stress + 6, 0, 100),
      publicEthics: clamp((char0.publicEthics ?? 80) - cfg.ethics, 0, 100),
      stateBudget: budget,
    };

    const msg = `${cfg.label} dari ${budget.scopeLabel}: +$${cut.toLocaleString()} masuk ke kas pribadi! Risiko Audit kini ${budget.auditRisk}%, Heat +${cfg.heat}.`;
    return {
      ...state,
      character: char,
      countries: { ...state.countries, [country.id]: country },
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'politics',
          title: `Korupsi Anggaran: ${cfg.label}`,
          detail: msg,
          mood: 'bad',
          statChanges: [
            { label: `+$${cut.toLocaleString()}`, tone: 'pos' },
            { label: `Audit ${budget.auditRisk}%`, tone: 'neg' },
            { label: `Heat +${cfg.heat}`, tone: 'neg' },
          ],
        },
        ...state.timeline,
      ],
    };
  });
}

export function enactOriginPolicy(state: GameState, proposalId: string): GameState {
  const char0 = state.character;
  const country0 = state.countries[char0.countryId];
  const proposals = getPolicyProposalsForOffice(char0, country0);
  const prop = proposals.find((p) => p.id === proposalId);
  if (!prop) return state;

  const alreadyActive = (char0.enactedPolicies ?? []).find(
    (ep) => ep.title === prop.title && (ep.yearsRemaining > 0 || ep.yearsRemaining === -1)
  );
  if (alreadyActive) {
    return {
      ...state,
      lastActionFeedback: `Kebijakan "${prop.title}" masih aktif berlaku (sisa ${alreadyActive.yearsRemaining} thn).`,
    };
  }

  return guardedAction(state, `policy:enact:${proposalId}`, 1, prop.title, () => {
    const country = JSON.parse(JSON.stringify(country0)) as Country;
    const budget = char0.stateBudget ? { ...char0.stateBudget } : initStateBudgetForOffice(char0, country);
    if (budget && budget.treasury < prop.budgetCost) {
      return { ...state, lastActionFeedback: `Kas ${budget.scopeLabel} tidak cukup ($${prop.budgetCost.toLocaleString()} dibutuhkan).` };
    }

    // Voting Parlemen (berdasarkan kursi & kepuasan koalisi + penerimaan publik)
    const vote = getParliamentVoteOdds(char0, country, prop);
    if (Math.random() * 100 > vote.odds) {
      const lobbyLoss = Math.round(prop.budgetCost * 0.2);
      if (budget) budget.treasury = Math.max(0, budget.treasury - lobbyLoss);
      const charFail = {
        ...char0,
        stress: clamp(char0.stress + 5, 0, 100),
        approvalRating: clamp((char0.approvalRating ?? 55) - 2, 0, 100),
        stateBudget: budget,
      };
      const failMsg = `DITOLAK PARLEMEN! Usulan "${prop.title}" kalah voting (peluang lolos ${vote.odds}% · ${vote.reason}). Lobi koalisi atau tingkatkan Acceptance sebelum mengajukan ulang.`;
      return {
        ...state,
        character: charFail,
        lastActionFeedback: failMsg,
        timeline: [
          {
            id: uid(),
            year: state.currentYear,
            age: charFail.age,
            type: 'politics',
            title: `Kebijakan Ditolak Parlemen: ${prop.title}`,
            detail: failMsg,
            mood: 'bad',
          },
          ...state.timeline,
        ],
      };
    }

    if (budget) budget.treasury -= prop.budgetCost;

    const e = prop.effects;
    const char = {
      ...char0,
      reputation: clamp(char0.reputation + (e.reputation ?? 0), 0, 100),
      approvalRating: clamp((char0.approvalRating ?? 55) + (e.approval ?? 0), 0, 100),
      stress: clamp(char0.stress + (e.stress ?? 4), 0, 100),
      heat: clamp(char0.heat + (e.heat ?? 0), 0, 100),
      lawsChangedCount: (char0.lawsChangedCount ?? 0) + 1,
      stateBudget: budget,
      enactedPolicies: [
        {
          id: `pol_${uid()}`,
          title: prop.title,
          level: prop.level,
          originIssue: prop.originIssue,
          yearEnacted: state.currentYear,
          yearsRemaining: prop.durationYears,
          summary: prop.longTermSummary,
        },
        ...(char0.enactedPolicies ?? []),
      ].slice(0, 10),
    };

    if (e.stability) country.politics.stability = clamp(country.politics.stability + e.stability, 0, 100);
    if (e.corruption) country.politics.corruption = clamp(country.politics.corruption + e.corruption, 0, 100);
    if (e.publicTrust) country.politics.publicTrust = clamp(country.politics.publicTrust + e.publicTrust, 0, 100);
    if (e.inflation) country.economy.inflation = clamp(Number((country.economy.inflation + e.inflation).toFixed(1)), 0.5, 25);
    if (e.healthcare) country.economy.healthcareSubsidy = clamp(country.economy.healthcareSubsidy + e.healthcare, 0, 100);

    const msg = `Kebijakan disahkan: "${prop.title}" (Asal-usul: ${prop.originIssue}). ${prop.longTermSummary}.`;
    return {
      ...state,
      character: char,
      countries: { ...state.countries, [country.id]: country },
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'politics',
          title: `Kebijakan Disahkan: ${prop.title}`,
          detail: msg,
          mood: 'good',
          statChanges: [
            ...(e.approval ? [{ label: `Acceptance ${e.approval > 0 ? '+' : ''}${e.approval}`, tone: (e.approval > 0 ? 'pos' : 'neg') as 'pos' | 'neg' }] : []),
            ...(e.reputation ? [{ label: `Rep +${e.reputation}`, tone: 'pos' as const }] : []),
            ...(e.heat ? [{ label: `Heat +${e.heat}`, tone: 'neg' as const }] : []),
          ],
        },
        ...state.timeline,
      ],
    };
  });
}

export function attemptConstitutionalAmendment(state: GameState, amendmentId: string): GameState {
  const char0 = state.character;
  if (char0.careerId !== 'politician' || char0.careerTier < 8) {
    return { ...state, lastActionFeedback: 'Amandemen Konstitusi hanya dapat diajukan oleh Presiden atau Wakil Presiden.' };
  }
  const am = CONSTITUTIONAL_AMENDMENTS.find((a) => a.id === amendmentId);
  if (!am) return state;

  return guardedAction(state, `constitution:${amendmentId}`, 1, am.title, () => {
    const country = JSON.parse(JSON.stringify(state.countries[char0.countryId])) as Country;
    const odds = getConstitutionalOdds(char0, country, am);
    const passed = Math.random() * 100 < odds;
    const char = {
      ...char0,
      stress: clamp(char0.stress + 12, 0, 100),
      enactedPolicies: [...(char0.enactedPolicies ?? [])],
    };

    if (passed) {
      char.lawsChangedCount = (char.lawsChangedCount ?? 0) + 1;
      char.enactedPolicies.unshift({
        id: `const_${uid()}`,
        title: am.title,
        level: 'constitution',
        originIssue: `Sidang Paripurna Konstitusi (${am.difficultyLabel})`,
        yearEnacted: state.currentYear,
        yearsRemaining: -1,
        isConstitutional: true,
        summary: am.effectSummary,
      });

      if (am.id === 'const_fiscal_autonomy') {
        country.politics.stability = clamp(country.politics.stability + 6, 0, 100);
        country.politics.publicTrust = clamp(country.politics.publicTrust + 6, 0, 100);
        if (char.stateBudget) char.stateBudget = { ...char.stateBudget, annualRevenue: Math.round(char.stateBudget.annualRevenue * 1.15) };
      } else if (am.id === 'const_term_extension') {
        const nextTermLen = Math.min(13, (country.politics.presidentialTermYears ?? 5) + 4);
        country.politics.presidentialTermYears = nextTermLen;
        if (country.president) country.president.termLength = nextTermLen;
        char.officeTermYearsLeft = (char.officeTermYearsLeft ?? 5) + 4;
        country.politics.ruleOfLaw = clamp(country.politics.ruleOfLaw - 12, 5, 100);
        char.heat = clamp(char.heat + 12, 0, 100);
      } else if (am.id === 'const_regime_shift') {
        country.governmentType =
          country.governmentType === 'authoritarian_one_party' ? 'presidential_democracy' : 'authoritarian_one_party';
        country.politics.ruleOfLaw =
          country.governmentType === 'authoritarian_one_party'
            ? clamp(country.politics.ruleOfLaw - 20, 5, 100)
            : clamp(country.politics.ruleOfLaw + 15, 5, 100);
        char.reputation = clamp(char.reputation + 8, 0, 100);
      }

      const msg = `SEJARAH TERCIPTA! "${am.title}" disahkan MPR/Parlemen (peluang ${odds}%)! ${am.effectSummary}`;
      return {
        ...state,
        character: char,
        countries: { ...state.countries, [country.id]: country },
        lastActionFeedback: msg,
        timeline: [
          { id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: `Amandemen Konstitusi Disahkan`, detail: msg, mood: 'good' },
          ...state.timeline,
        ],
      };
    }

    // Failed amendment
    if (am.difficulty === 3 && Math.random() < 0.45) {
      // Impeachment!
      char.careerId = 'unemployed';
      char.careerTier = 0;
      char.isPoliticalElder = true;
      char.stateBudget = null;
      char.approvalRating = clamp((char.approvalRating ?? 50) - 25, 0, 100);
      char.heat = clamp(char.heat + 25, 0, 100);
      const impMsg = `PEMAKZULAN (IMPEACHMENT)! Upaya merombak dasar negara gagal total (peluang ${odds}%). Parlemen memakzulkan Anda dari kursi puncak!`;
      return {
        ...state,
        character: char,
        countries: { ...state.countries, [country.id]: country },
        lastActionFeedback: impMsg,
        timeline: [
          { id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: 'Pemakzulan Parlemen!', detail: impMsg, mood: 'bad' },
          ...state.timeline,
        ],
      };
    }

    const appLoss = am.difficulty === 1 ? 5 : 15;
    const heatGain = am.difficulty === 1 ? 4 : 18;
    char.approvalRating = clamp((char.approvalRating ?? 55) - appLoss, 0, 100);
    char.heat = clamp(char.heat + heatGain, 0, 100);
    const failMsg = `Amandemen "${am.title}" DITOLAK parlemen (peluang ${odds}%). Acceptance -${appLoss}, Heat +${heatGain}.`;
    return {
      ...state,
      character: char,
      lastActionFeedback: failMsg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: `Amandemen Ditolak`, detail: failMsg, mood: 'bad' },
        ...state.timeline,
      ],
    };
  });
}

export function performRivalIntrigue(
  state: GameState,
  rivalId: string,
  mode: 'reconcile' | 'intimidate' | 'smear' | 'assassinate_direct' | 'assassinate_fixer'
): GameState {
  const rivals = (state.character.activeRivals ?? []).map((r) => ({ ...r }));
  const idx = rivals.findIndex((r) => r.id === rivalId && r.isAlive);
  if (idx < 0) return state;
  const r = rivals[idx];

  const char = { ...state.character, activeRivals: rivals };
  const country = JSON.parse(JSON.stringify(state.countries[char.countryId])) as Country;

  if (mode === 'reconcile') {
    const cost = 4000;
    if (char.money < cost) return { ...state, lastActionFeedback: `Butuh $${cost.toLocaleString()} untuk jamuan & lobi rekonsiliasi.` };
    char.money -= cost;
    char.stress = clamp(char.stress - 3, 0, 100);
    r.hostility = clamp(r.hostility - 25, 10, 100);
    const msg = `Lobi rekonsiliasi dengan ${r.name} menurunkan ketegangan (Permusuhan -25%, Stres -3).`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [{ id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: `Rekonsiliasi: ${r.name}`, detail: msg, mood: 'good' }, ...state.timeline],
    };
  }

  if (mode === 'intimidate') {
    char.stress = clamp(char.stress + 5, 0, 100);
    char.heat = clamp(char.heat + 4, 0, 100);
    r.influence = clamp(r.influence - 18, 5, 100);
    r.hostility = clamp(r.hostility + 12, 0, 100);
    const msg = `Anda menekan sponsor & jejaring ${r.name}! Pengaruh rival -18%, tapi permusuhan +12% & Heat +4.`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [{ id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: `Tekan Sponsor: ${r.name}`, detail: msg, mood: 'neutral' }, ...state.timeline],
    };
  }

  if (mode === 'smear') {
    const cost = 6000;
    if (char.money < cost) return { ...state, lastActionFeedback: `Butuh $${cost.toLocaleString()} untuk operasi black campaign.` };
    char.money -= cost;
    char.stress = clamp(char.stress + 5, 0, 100);
    if (Math.random() < 0.68) {
      r.influence = clamp(r.influence - 25, 5, 100);
      r.hostility = clamp(r.hostility + 15, 0, 100);
      char.reputation = clamp(char.reputation + 4, 0, 100);
      const msg = `Skandal pajak & bocoran media berhasil menjatuhkan pengaruh ${r.name} (-25 Pengaruh), tapi permusuhannya meningkat!`;
      return {
        ...state,
        character: char,
        lastActionFeedback: msg,
        timeline: [{ id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: `Intrik: ${r.name}`, detail: msg, mood: 'good' }, ...state.timeline],
      };
    }
    r.hostility = clamp(r.hostility + 22, 0, 100);
    char.heat = clamp(char.heat + 8, 0, 100);
    const failMsg = `Operasi black campaign terhadap ${r.name} terbongkar! Permusuhannya melonjak (Heat +8).`;
    return {
      ...state,
      character: char,
      lastActionFeedback: failMsg,
      timeline: [{ id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: `Intrik Terbongkar`, detail: failMsg, mood: 'bad' }, ...state.timeline],
    };
  }

  // Assassination plot (direct vs fixer)
  const isFixer = mode === 'assassinate_fixer';
  const fixerCost = Math.round(35000 + r.influence * 650);
  if (isFixer && char.money < fixerCost) {
    return { ...state, lastActionFeedback: `Biaya perantara/eksekutor untuk ${r.name} adalah $${fixerCost.toLocaleString()}.` };
  }
  if (isFixer) char.money -= fixerCost;
  char.stress = clamp(char.stress + 14, 0, 100);
  char.publicEthics = clamp((char.publicEthics ?? 75) - 30, 0, 100);

  const successChance = isFixer
    ? clamp(0.72 - r.influence * 0.003, 0.35, 0.78)
    : clamp(0.45 + (char.fitness ?? 50) * 0.003 - r.influence * 0.004, 0.18, 0.62);
  const detectedChance = isFixer
    ? clamp(0.16 + country.politics.ruleOfLaw * 0.002, 0.12, 0.42)
    : clamp(0.58 + country.politics.ruleOfLaw * 0.003, 0.45, 0.9);

  const killed = Math.random() < successChance;
  const detected = Math.random() < detectedChance;

  if (killed) {
    r.isAlive = false;
    r.fixerUsed = isFixer;
  } else {
    r.hostility = 100;
    if (!isFixer) char.health = clamp(char.health - randRange(12, 28), 10, 100);
  }

  if (detected) {
    const jTier = getJusticeTier(char);
    char.heat = clamp(char.heat + 35, 0, 100);
    char.criminalRecord = true;
    if (jTier === 'high_official') {
      char.careerId = 'unemployed';
      char.careerTier = 0;
      char.stateBudget = null;
      char.politicalRightsRevoked = true;
      char.prisonYearsLeft = randRange(6, 12);
      const msg = `SKANDAL NASIONAL! Keterlibatan Anda dalam plot eliminasi ${r.name} terbongkar! Anda dimakzulkan, hak politik dicabut, dan divonis ${char.prisonYearsLeft} tahun penjara!`;
      return {
        ...state,
        character: char,
        lastActionFeedback: msg,
        timeline: [{ id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: 'Skandal Eliminasi Terbongkar!', detail: msg, mood: 'bad' }, ...state.timeline],
      };
    }
    char.prisonYearsLeft = randRange(5, 10);
    const msg = `TERTANGKAP! Upaya eliminasi terhadap ${r.name} terungkap aparat. Anda divonis ${char.prisonYearsLeft} tahun penjara!`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [{ id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: 'Ditangkap Aparat!', detail: msg, mood: 'bad' }, ...state.timeline],
    };
  }

  const msg = killed
    ? isFixer
      ? `Operasi perantara tuntas: ${r.name} tewas dalam insiden misterius (-$${fixerCost.toLocaleString()}). Waspadai potensi pemerasan di masa depan.`
      : `Aksi langsung berhasil menyingkirkan ${r.name} tanpa terdeteksi. Stres +14, Etika anjlok.`
    : `Upaya eliminasi ${r.name} GAGAL! Target selamat dan kini permusuhannya mencapai 100% — waspadai serangan balik!`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: killed ? `Rival Dieliminasi: ${r.name}` : `Plot Eliminasi Gagal`, detail: msg, mood: killed ? 'neutral' : 'bad' },
      ...state.timeline,
    ],
  };
}

export type ActiveCrimeKind = 'petty' | 'fraud' | 'bribe_scheme' | 'launder';

export interface CrimeEligibilityInfo {
  id: ActiveCrimeKind;
  level: number;
  title: string;
  desc: string;
  payLabel: string;
  heat: number;
  baseRiskPct: number;
  unlocked: boolean;
  requirement: string;
}

export function getCrimeEligibility(state: GameState, crimeKind: ActiveCrimeKind): CrimeEligibilityInfo {
  const char = state.character;
  const cred = char.underworldCred ?? (char.careerId === 'criminal' ? 40 : 0);
  const eliteFriends = (char.friends ?? []).filter(
    (f) => f.careerId === 'politician' || f.careerId === 'entrepreneur' || f.careerId === 'judge' || f.careerId === 'prosecutor'
  ).length;
  const nw = getNetWorth(state);

  if (crimeKind === 'petty') {
    const unlocked = char.age >= 18 && (cred >= 10 || char.careerId === 'criminal');
    return {
      id: 'petty',
      level: 1,
      title: 'Pasar Gelap & Penadah',
      desc: 'Perdagangan barang selundupan & penadahan skala jalanan.',
      payLabel: '+$1.2K–$4.5K',
      heat: 10,
      baseRiskPct: 30,
      unlocked,
      requirement: 'Usia 18+ & Koneksi Bawah Tanah ≥ 10',
    };
  }
  if (crimeKind === 'fraud') {
    const hasJob = char.careerId !== 'unemployed' && char.careerTier >= 1 && char.yearsInCareer >= 1;
    const unlocked = char.age >= 18 && hasJob;
    return {
      id: 'fraud',
      level: 2,
      title: 'Penggelapan Dana Kantor',
      desc: 'Menggelapkan anggaran/kas dari tempat Anda bekerja (rawan PTDH jika ketahuan).',
      payLabel: '+$8.5K–$32K',
      heat: 16,
      baseRiskPct: 36,
      unlocked,
      requirement: 'Punya pekerjaan aktif minimal 1 tahun',
    };
  }
  if (crimeKind === 'bribe_scheme') {
    const hasAccess =
      (char.careerId === 'politician' && char.careerTier >= 2) ||
      (char.careerId === 'entrepreneur' && char.careerTier >= 2) ||
      eliteFriends >= 2;
    const unlocked = char.age >= 18 && hasAccess && cred >= 25;
    return {
      id: 'bribe_scheme',
      level: 3,
      title: 'Makelar & Pengaturan Proyek',
      desc: 'Mengatur komisi tender dan proyek gelap lewat jejaring pejabat/pengusaha.',
      payLabel: '+$16K–$58K',
      heat: 19,
      baseRiskPct: 38,
      unlocked,
      requirement: 'Politisi/Pengusaha Tier 2+ (atau ≥2 teman elit) & Koneksi ≥ 25',
    };
  }
  const hasBigFlow =
    nw >= 50000 ||
    (char.careerId === 'politician' && char.careerTier >= 4) ||
    (char.careerId === 'entrepreneur' && char.careerTier >= 3);
  const unlocked = char.age >= 18 && hasBigFlow && cred >= 45;
  return {
    id: 'launder',
    level: 4,
    title: 'Sindikat Pencucian Uang',
    desc: 'Mengalirkan dana ilegal skala besar lewat aset & rekening berlapis.',
    payLabel: '+$28K–$95K',
    heat: 24,
    baseRiskPct: 42,
    unlocked,
    requirement: 'Net Worth ≥ $50K (atau Pejabat Tier 4+ / Pengusaha Tier 3+) & Koneksi ≥ 45',
  };
}

export function buildUnderworldContact(state: GameState): GameState {
  if (state.character.age < 18) {
    return { ...state, lastActionFeedback: 'Minimal usia 18 tahun untuk masuk jaringan Dunia Gelap.' };
  }
  if ((state.character.prisonYearsLeft ?? 0) > 0) {
    return { ...state, lastActionFeedback: `Anda sedang di penjara (sisa ${state.character.prisonYearsLeft} thn).` };
  }
  return guardedAction(state, 'crime:contact', 1, 'Cari Kontak Bawah Tanah', () => {
    const char = { ...state.character };
    const gain = randRange(12, 18);
    char.underworldCred = clamp((char.underworldCred ?? 0) + gain, 0, 100);
    char.heat = clamp(char.heat + 3, 0, 100);
    char.publicEthics = clamp((char.publicEthics ?? 80) - 4, 0, 100);
    char.stress = clamp(char.stress + 3, 0, 100);
    const msg = `Anda menjalin kontak dengan perantara dunia bawah (+${gain} Koneksi Bawah Tanah, kini ${char.underworldCred}/100 · Heat +3, Etika -4).`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'career',
          title: 'Jejaring Dunia Gelap',
          detail: msg,
          mood: 'neutral',
          statChanges: [{ label: `Koneksi +${gain}`, tone: 'pos' }, { label: 'Heat +3', tone: 'neg' }],
        },
        ...state.timeline,
      ],
    };
  });
}

export function performActiveCrime(
  state: GameState,
  crimeKind: ActiveCrimeKind,
  useMiddleman = false
): GameState {
  if (state.character.age < 18) return { ...state, lastActionFeedback: 'Minimal usia 18 tahun.' };
  if ((state.character.prisonYearsLeft ?? 0) > 0) {
    return { ...state, lastActionFeedback: `Anda sedang di penjara (sisa ${state.character.prisonYearsLeft} thn).` };
  }
  const elig = getCrimeEligibility(state, crimeKind);
  if (!elig.unlocked) {
    return { ...state, lastActionFeedback: `Terkunci! Syarat ${elig.title}: ${elig.requirement}.` };
  }
  return guardedAction(state, `crime:${crimeKind}`, 1, elig.title, () => {
    const char = {
      ...state.character,
      socialMedia: state.character.socialMedia ? { ...state.character.socialMedia } : undefined,
    };
    const country = state.countries[char.countryId];
    const cfg = {
      petty: { label: 'Pasar Gelap & Penadah', pay: [1200, 4500] as [number, number], risk: 0.30, heat: 10, credGain: 6 },
      fraud: { label: 'Penggelapan Dana Kantor', pay: [8500, 32000] as [number, number], risk: 0.36, heat: 16, credGain: 7 },
      bribe_scheme: { label: 'Makelar & Pengaturan Proyek', pay: [16000, 58000] as [number, number], risk: 0.38, heat: 19, credGain: 8 },
      launder: { label: 'Sindikat Pencucian Uang', pay: [28000, 95000] as [number, number], risk: 0.42, heat: 24, credGain: 10 },
    }[crimeKind];

    const riskMult = useMiddleman ? 0.65 : 1.0;
    const caughtChance = clamp((cfg.risk + country.politics.ruleOfLaw * 0.002 - char.smarts * 0.0015) * riskMult, 0.12, 0.78);
    const betrayed = useMiddleman && Math.random() < 0.09;

    if (!betrayed && Math.random() > caughtChance) {
      const rawGain = randRange(cfg.pay[0], cfg.pay[1]);
      const gain = useMiddleman ? Math.round(rawGain * 0.75) : rawGain;
      const heatGain = useMiddleman ? Math.max(4, Math.round(cfg.heat * 0.6)) : cfg.heat;
      char.money += gain;
      char.heat = clamp(char.heat + heatGain, 0, 100);
      char.underworldCred = clamp((char.underworldCred ?? 0) + cfg.credGain, 0, 100);
      char.stress = clamp(char.stress + 5, 0, 100);
      char.publicEthics = clamp((char.publicEthics ?? 75) - 10, 0, 100);
      const viaNote = useMiddleman ? ' (lewat perantara -25% potongan)' : ' (eksekusi langsung)';
      const msg = `${cfg.label} berhasil${viaNote}! Anda meraup +$${gain.toLocaleString()} (Heat +${heatGain}, Koneksi +${cfg.credGain}).`;
      return {
        ...state,
        character: char,
        lastActionFeedback: msg,
        timeline: [
          {
            id: uid(),
            year: state.currentYear,
            age: char.age,
            type: 'career',
            title: `Dunia Gelap: ${cfg.label}`,
            detail: msg,
            mood: 'neutral',
            statChanges: [
              { label: `+$${gain.toLocaleString()}`, tone: 'pos' },
              { label: `Heat +${heatGain}`, tone: 'neg' },
            ],
          },
          ...state.timeline,
        ],
      };
    }

    // Caught -> Tiered Justice based on social status!
    const jTier = getJusticeTier(char);
    char.heat = clamp(char.heat + 22, 0, 100);
    const betrayNote = betrayed ? ' Perantara yang Anda pakai ternyata membocorkan jejak Anda ke aparat!' : '';
    let nextNews = state.news ?? [];

    if (jTier === 'high_official') {
      const intervensiOk = country.politics.ruleOfLaw < 58 && Math.random() < 0.52;
      if (intervensiOk) {
        const fine = Math.min(char.money, randRange(15000, 45000));
        char.money -= fine;
        char.approvalRating = clamp((char.approvalRating ?? 55) - 15, 0, 100);
        const msg = `IMUNITAS & INTERVENSI!${betrayNote} Kasus ${cfg.label} Anda sempat diusut KPK, namun berhasil diredam lewat lobi kekuasaan (-$${fine.toLocaleString()}, Acceptance -15).`;
        return {
          ...state,
          character: char,
          lastActionFeedback: msg,
          timeline: [{ id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: 'Kasus Hukum Diredam', detail: msg, mood: 'bad' }, ...state.timeline],
        };
      }
      const forfeit = Math.round(char.money * 0.35);
      char.money = Math.max(0, char.money - forfeit);
      char.careerId = 'unemployed';
      char.careerTier = 0;
      char.stateBudget = null;
      char.criminalRecord = true;
      char.politicalRightsRevoked = true;
      char.prisonYearsLeft = randRange(3, 7);
      const headline = `OTT & PEMAKZULAN! Pejabat ${char.name} Ditangkap dalam Kasus ${cfg.label}`;
      nextNews = [
        {
          id: `news_${uid()}`,
          year: state.currentYear,
          kind: 'current' as const,
          category: 'politics' as const,
          headline,
          summary: `Aparat menyita aset -$${forfeit.toLocaleString()} dan menjatuhkan vonis ${char.prisonYearsLeft} tahun penjara.`,
          source: getCountryFlavor(country.id).newspaperTitle,
        },
        ...nextNews,
      ].slice(0, 16);
      const spill = applyNewsToSocialSpillover(char, state.currentYear, headline, false);
      const msg = `OTT & PEMAKZULAN!${betrayNote} Sebagai pejabat tinggi, Anda gagal membendung penyidikan ${cfg.label}. Harta disita -$${forfeit.toLocaleString()}, dicopot dari jabatan & dipenjara ${char.prisonYearsLeft} thn!${spill.note}`;
      return {
        ...state,
        character: char,
        news: nextNews,
        lastActionFeedback: msg,
        timeline: [{ id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: 'Pejabat Tinggi Ditangkap!', detail: msg, mood: 'bad' }, ...state.timeline],
      };
    }

    if (jTier === 'wealthy') {
      const lawyerFee = Math.min(char.money, randRange(18000, 55000));
      char.money -= lawyerFee;
      char.reputation = clamp(char.reputation - 10, 0, 100);
      if (crimeKind === 'fraud') {
        char.careerId = 'unemployed';
        char.careerTier = 0;
      }
      const msg = `PENGACARA ELIT & JAMINAN!${betrayNote} Anda tertangkap dalam kasus ${cfg.label}, tetapi tim pengacara mahal membebaskan Anda dengan jaminan -$${lawyerFee.toLocaleString()} (tanpa penjara, Rep -10${crimeKind === 'fraud' ? ', dipecat dari pekerjaan' : ''}).`;
      return {
        ...state,
        character: char,
        lastActionFeedback: msg,
        timeline: [{ id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: 'Bebas Bersyarat (Pengacara Elit)', detail: msg, mood: 'bad' }, ...state.timeline],
      };
    }

    // Citizen -> Direct arrest & full sentence
    char.criminalRecord = true;
    char.prisonYearsLeft = randRange(2, 5);
    char.careerId = 'unemployed';
    char.careerTier = 0;
    char.reputation = clamp(char.reputation - 16, 0, 100);
    const msg = `DITANGKAP & DIPENJARA!${betrayNote} Sebagai warga biasa, Anda langsung divonis ${char.prisonYearsLeft} tahun penjara akibat ${cfg.label} (dipecat & catatan kriminal tercatat).`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [{ id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: 'Vonis Penjara', detail: msg, mood: 'bad' }, ...state.timeline],
    };
  });
}

export function performPrisonAction(
  state: GameState,
  action: 'workout' | 'library' | 'good_behavior' | 'vip_cell' | 'appeal_grasi'
): GameState {
  const char0 = state.character;
  if ((char0.prisonYearsLeft ?? 0) <= 0) {
    return { ...state, lastActionFeedback: 'Anda tidak sedang menjalani masa hukuman penjara.' };
  }
  return guardedAction(state, `prison:${action}`, 1, 'Aksi Penjara', () => {
    const char = { ...char0 };
    const country = state.countries[char.countryId];
    let msg = '';
    let mood: TimelineEntry['mood'] = 'good';

    if (action === 'workout') {
      const hGain = randRange(3, 7);
      const fitGain = randRange(5, 10);
      char.health = clamp(char.health + hGain, 0, 100);
      char.fitness = clamp((char.fitness ?? 50) + fitGain, 0, 100);
      char.stress = clamp(char.stress - 5, 0, 100);
      msg = `Olahraga di lapangan Lapas menjaga ketahanan fisik Anda (Health +${hGain}, Kebugaran +${fitGain}, Stres -5).`;
    } else if (action === 'library') {
      const sGain = randRange(2, 5);
      char.smarts = clamp(char.smarts + sGain, 0, 100);
      char.stress = clamp(char.stress - 4, 0, 100);
      char.prisonGoodBehavior = clamp((char.prisonGoodBehavior ?? 30) + 8, 0, 100);
      msg = `Membaca & menulis di perpustakaan Lapas mempertajam wawasan (Smarts +${sGain}, Kelakuan Baik +8%).`;
    } else if (action === 'good_behavior') {
      const gbGain = randRange(18, 28);
      char.prisonGoodBehavior = clamp((char.prisonGoodBehavior ?? 30) + gbGain, 0, 100);
      char.stress = clamp(char.stress + 3, 0, 100);
      msg = `Mengikuti pembinaan & kerja bakti Lapas: Kelakuan Baik kini ${char.prisonGoodBehavior}% (>=70% berpeluang Remisi -1 thn tiap tahun).`;
    } else if (action === 'vip_cell') {
      if (char.prisonVipCell) {
        return { ...state, lastActionFeedback: 'Fasilitas Sel VIP & ponsel selundupan Anda sudah aktif.' };
      }
      const bribe = 25000;
      if (char.money < bribe) {
        return { ...state, lastActionFeedback: `Butuh $${bribe.toLocaleString()} untuk menyuap sipir demi Sel VIP & ponsel selundupan.` };
      }
      char.money -= bribe;
      char.prisonVipCell = true;
      char.happiness = clamp(char.happiness + 14, 0, 100);
      char.heat = clamp(char.heat + 10, 0, 100);
      mood = 'neutral';
      msg = `SEL VIP AKTIF (-$${bribe.toLocaleString()})! Anda menikmati fasilitas mewah & akses ponsel selundupan (Sosmed terbuka), tapi waspadai Sidak Lapas!`;
    } else {
      // appeal_grasi
      const fee = 35000;
      if (char.money < fee) {
        return { ...state, lastActionFeedback: `Butuh $${fee.toLocaleString()} untuk menyewa pengacara kasasi / mengajukan PK & Grasi.` };
      }
      char.money -= fee;
      const odds = clamp(Math.round(35 + char.reputation * 0.35 - country.politics.ruleOfLaw * 0.2), 18, 72);
      if (Math.random() * 100 < odds) {
        const cut = Math.min(char.prisonYearsLeft ?? 1, randRange(2, 4));
        char.prisonYearsLeft = Math.max(0, (char.prisonYearsLeft ?? 0) - cut);
        if (char.prisonYearsLeft === 0) {
          char.prisonVipCell = false;
          char.isFallenElite = true;
        }
        msg = `PK / GRASI DIKABULKAN (${odds}%)! Masa tahanan dipotong -${cut} tahun${char.prisonYearsLeft === 0 ? ' — Anda LANGSUNG BEBAS!' : ` (sisa ${char.prisonYearsLeft} thn).`}`;
      } else {
        char.stress = clamp(char.stress + 8, 0, 100);
        mood = 'bad';
        msg = `Permohonan PK / Grasi DITOLAK pengadilan (${odds}%, biaya -$${fee.toLocaleString()}).`;
      }
    }

    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [{ id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: 'Aktivitas di Lapas', detail: msg, mood }, ...state.timeline],
    };
  });
}

export function performPostPrisonArc(
  state: GameState,
  mode: 'philanthropy' | 'shadow_oligarch'
): GameState {
  const char0 = state.character;
  if (!char0.isFallenElite || (char0.prisonYearsLeft ?? 0) > 0) return state;

  return guardedAction(state, `post_prison:${mode}`, 1, 'Babak Baru Mantan Elit', () => {
    const char = { ...char0 };
    if (mode === 'philanthropy') {
      const cost = 20000;
      if (char.money < cost) return { ...state, lastActionFeedback: `Butuh $${cost.toLocaleString()} untuk mendirikan yayasan & aksi filantropi.` };
      char.money -= cost;
      char.reputation = clamp(char.reputation + 14, 0, 100);
      char.heat = clamp(char.heat - 18, 0, 100);
      char.publicEthics = clamp((char.publicEthics ?? 40) + 15, 0, 100);
      char.isFallenElite = false;
      const msg = `JALAN TOBAT & FILANTROPI! Yayasan sosial Anda (-$${cost.toLocaleString()}) mulai memulihkan kepercayaan publik (Rep +14, Heat -18).`;
      return {
        ...state,
        character: char,
        lastActionFeedback: msg,
        timeline: [{ id: uid(), year: state.currentYear, age: char.age, type: 'decision', title: 'Comeback: Filantropi & Rehabilitasi', detail: msg, mood: 'good' }, ...state.timeline],
      };
    }

    // shadow_oligarch
    const gain = randRange(25000, 75000);
    char.money += gain;
    char.heat = clamp(char.heat + 12, 0, 100);
    char.reputation = clamp(char.reputation - 4, 0, 100);
    char.flags = Array.from(new Set([...char.flags, 'strong_party_backing']));
    const msg = `OLIGARKI BAYANGAN! Anda mengendalikan proyek & lobi politik dari balik layar (+$${gain.toLocaleString()}, pengaruh partai menguat, Heat +12).`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [{ id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: 'Oligarki Bayangan', detail: msg, mood: 'neutral' }, ...state.timeline],
    };
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// GURU BESAR / PROFESOR: AKSI AKTIF & BERBASIS DEMAND NEGARA
// ═══════════════════════════════════════════════════════════════════════════

export function respondExpertInvite(
  state: GameState,
  choice: 'independent' | 'biased' | 'decline'
): GameState {
  const char0 = state.character;
  const invite = char0.pendingExpertInvite;
  if (!invite) {
    return { ...state, lastActionFeedback: 'Tidak ada undangan Saksi Ahli atau Konsultan yang aktif saat ini.' };
  }
  if ((char0.prisonYearsLeft ?? 0) > 0) {
    return { ...state, lastActionFeedback: 'Tidak dapat memenuhi undangan Saksi Ahli saat sedang menjalani masa tahanan.' };
  }

  const char = {
    ...char0,
    socialMedia: char0.socialMedia ? { ...char0.socialMedia } : undefined,
    pendingExpertInvite: null,
  };
  const titled = formatNameWithDegrees(char.name, char.degrees, undefined, undefined, char.professorStatus);

  if (choice === 'decline') {
    const msg = `Anda menolak undangan ${invite.requester} (${invite.topic}) demi menjaga fokus riset dan waktu istirahat.`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'career', title: 'Tolak Undangan Saksi Ahli', detail: msg, mood: 'neutral' },
        ...state.timeline,
      ],
    };
  }

  if (choice === 'independent') {
    char.money += invite.fee;
    char.reputation = clamp(char.reputation + 5, 0, 100);
    char.prestige = clamp((char.prestige ?? 0) + 3, 0, 100);
    char.publicEthics = clamp((char.publicEthics ?? 50) + 4, 0, 100);
    char.stress = clamp(char.stress + 4, 0, 100);
    const headline = `${titled} Beri Keterangan Ahli Independen di ${invite.requester}`;
    const spill = applyNewsToSocialSpillover(char, state.currentYear, headline, true);
    const msg = `SAKSI AHLI INDEPENDEN! Paparan objektif Anda di ${invite.requester} dipuji publik (+$${invite.fee.toLocaleString()}, Rep +5, Prestise +3, Stres +4).${spill.note}`;
    const newsArticle: NewsArticle = {
      id: `news_exp_${uid()}`,
      year: state.currentYear,
      kind: 'current',
      category: 'politics',
      headline,
      summary: `Keterangan ilmiah ${titled} mengenai ${invite.topic} menjadi rujukan kunci dalam pengambilan keputusan negara.`,
      source: 'Warta Nasional',
    };
    return {
      ...state,
      character: char,
      news: [newsArticle, ...(state.news ?? [])].slice(0, 40),
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'career',
          title: `Saksi Ahli: ${invite.requester}`,
          detail: msg,
          mood: 'good',
          statChanges: [
            { label: `+$${invite.fee.toLocaleString()}`, tone: 'pos' },
            { label: 'Rep +5', tone: 'pos' },
            { label: 'Prestise +3', tone: 'pos' },
          ],
        },
        ...state.timeline,
      ],
    };
  }

  // choice === 'biased' (Titipan / Pesanan Elit)
  const totalPay = invite.fee + invite.bribeBonus;
  char.money += totalPay;
  char.publicEthics = clamp((char.publicEthics ?? 50) - 8, 0, 100);
  char.stress = clamp(char.stress + 6, 0, 100);
  const leaked = Math.random() < 0.42;
  if (leaked) {
    char.reputation = clamp(char.reputation - 9, 0, 100);
    char.prestige = clamp((char.prestige ?? 0) - 5, 0, 100);
    char.heat = clamp(char.heat + 12, 0, 100);
    const headline = `Kontroversi: Kajian Ahli ${titled} Dituding Pesanan Kelompok Kepentingan`;
    const spill = applyNewsToSocialSpillover(char, state.currentYear, headline, false);
    const msg = `KAJIAN TITIPAN BOCOR! Anda menerima +$${totalPay.toLocaleString()}, tetapi media mengendus konflik kepentingan (Rep -9, Prestise -5, Heat +12).${spill.note}`;
    const newsArticle: NewsArticle = {
      id: `news_exp_leak_${uid()}`,
      year: state.currentYear,
      kind: 'current',
      category: 'politics',
      headline,
      summary: `Sejumlah akademisi dan pengamat mengkritik keterangan ahli ${titled} di ${invite.requester} yang dinilai bias.`,
      source: 'Investigasi Media',
    };
    return {
      ...state,
      character: char,
      news: [newsArticle, ...(state.news ?? [])].slice(0, 40),
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'career',
          title: 'Skandal Kajian Ahli Titipan',
          detail: msg,
          mood: 'bad',
          statChanges: [
            { label: `+$${totalPay.toLocaleString()}`, tone: 'pos' },
            { label: 'Rep -9', tone: 'neg' },
            { label: 'Heat +12', tone: 'neg' },
          ],
        },
        ...state.timeline,
      ],
    };
  }

  char.heat = clamp(char.heat + 7, 0, 100);
  char.reputation = clamp(char.reputation - 2, 0, 100);
  const msg = `KAJIAN PESANAN BERHASIL! Lobi berjalan senyap; Anda menerima honor & bonus +$${totalPay.toLocaleString()} (Heat +7, Etika Publik -8).`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'career',
        title: `Konsultan Elit: ${invite.requester}`,
        detail: msg,
        mood: 'neutral',
        statChanges: [
          { label: `+$${totalPay.toLocaleString()}`, tone: 'pos' },
          { label: 'Heat +7', tone: 'neg' },
        ],
      },
      ...state.timeline,
    ],
  };
}

export function proposeResearchGrant(state: GameState): GameState {
  const char0 = state.character;
  const isProf = char0.professorStatus === 'functional' || char0.professorStatus === 'honorary';
  if (!isProf) {
    return { ...state, lastActionFeedback: 'Hibah Riset Strategis Nasional khusus untuk penyandang gelar Profesor.' };
  }
  if ((char0.prisonYearsLeft ?? 0) > 0) {
    return { ...state, lastActionFeedback: 'Tidak dapat mengajukan proposal riset saat berada di penjara.' };
  }
  if (char0.activeResearchGrant) {
    return { ...state, lastActionFeedback: `Anda masih memiliki riset aktif: "${char0.activeResearchGrant.title}". Selesaikan terlebih dahulu.` };
  }

  return guardedAction(state, 'prof:propose_grant', 2, 'Ajukan Proposal Riset Nasional', () => {
    const char = { ...char0 };
    const papers = char.papersPublished ?? 0;
    const odds = clamp(0.46 + (char.smarts - 70) * 0.01 + papers * 0.035 + (char.reputation - 60) * 0.005, 0.30, 0.92);
    if (Math.random() > odds) {
      char.stress = clamp(char.stress + 5, 0, 100);
      const msg = `Proposal hibah riset Anda belum lolos seleksi panel Dikti tahun ini (peluang ${Math.round(odds * 100)}%, Stres +5). Perkuat publikasi jurnal & Smarts lalu ajukan lagi.`;
      return {
        ...state,
        character: char,
        lastActionFeedback: msg,
        timeline: [
          { id: uid(), year: state.currentYear, age: char.age, type: 'career', title: 'Proposal Hibah Belum Lolos', detail: msg, mood: 'bad' },
          ...state.timeline,
        ],
      };
    }

    const topics = [
      'Arsitektur Ketahanan Energi & Transisi Hijau Nasional',
      'Model Mitigasi Inflasi & Stabilitas Fiskal Jangka Panjang',
      'Kedaulatan Digital, AI Publik & Keamanan Siber Negara',
      'Reformasi Sistem Kesehatan & Pencegahan Wabah Terpadu',
      'Peta Jalan Hilirisasi Industri & Daya Saing Global',
    ];
    const title = topics[Math.floor(Math.random() * topics.length)];
    const grantAmount = randRange(16000, 36000);
    const grant: ActiveResearchGrant = {
      id: `grant_${uid()}`,
      title,
      grantAmount,
      startedYear: state.currentYear,
    };
    char.activeResearchGrant = grant;
    char.stress = clamp(char.stress + 3, 0, 100);
    const msg = `PROPOSAL HIBAH LOLOS! Panel Dikti menyetujui riset "${title}" dengan pendanaan $${grantAmount.toLocaleString()}. Lanjutkan eksekusi & publikasi di Panel Profesor!`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'career', title: 'Hibah Riset Nasional Disetujui', detail: msg, mood: 'good' },
        ...state.timeline,
      ],
    };
  });
}

export function completeResearchGrant(state: GameState): GameState {
  const char0 = state.character;
  const grant = char0.activeResearchGrant;
  if (!grant) {
    return { ...state, lastActionFeedback: 'Belum ada proyek riset aktif. Ajukan proposal hibah terlebih dahulu.' };
  }
  if ((char0.prisonYearsLeft ?? 0) > 0) {
    return { ...state, lastActionFeedback: 'Tidak dapat memublikasikan riset saat berada di penjara.' };
  }

  return guardedAction(state, 'prof:complete_grant', 1, 'Selesaikan Riset Nasional', () => {
    const char = {
      ...char0,
      socialMedia: char0.socialMedia ? { ...char0.socialMedia } : undefined,
      activeResearchGrant: null,
    };
    const titled = formatNameWithDegrees(char.name, char.degrees, undefined, undefined, char.professorStatus);
    char.money += grant.grantAmount;
    char.papersPublished = (char.papersPublished ?? 0) + 1;
    char.smarts = clamp(char.smarts + 3, 0, 100);
    char.reputation = clamp(char.reputation + 5, 0, 100);
    char.prestige = clamp((char.prestige ?? 0) + 4, 0, 100);
    char.stress = clamp(char.stress + 6, 0, 100);
    if (char.careerId === 'lecturer') {
      char.careerPerformance = clamp((char.careerPerformance ?? 50) + 10, 0, 100);
    }

    const headline = `Riset Strategis ${titled} "${grant.title}" Resmi Dipublikasikan`;
    const spill = applyNewsToSocialSpillover(char, state.currentYear, headline, true);
    const msg = `RISET NASIONAL SELESAI! "${grant.title}" terbit di jurnal bereputasi (+$${grant.grantAmount.toLocaleString()}, Paper +1, Smarts +3, Rep +5, Prestise +4).${spill.note}`;
    const newsArticle: NewsArticle = {
      id: `news_grant_${uid()}`,
      year: state.currentYear,
      kind: 'current',
      category: 'public',
      headline,
      summary: `Temuan strategis tim riset yang dipimpin ${titled} menjadi rujukan baru kementerian dan komunitas ilmiah internasional.`,
      source: 'Jurnal & Warta Dikti',
    };
    return {
      ...state,
      character: char,
      news: [newsArticle, ...(state.news ?? [])].slice(0, 40),
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'career',
          title: 'Publikasi Riset Strategis Nasional',
          detail: msg,
          mood: 'good',
          statChanges: [
            { label: `+$${grant.grantAmount.toLocaleString()}`, tone: 'pos' },
            { label: 'Paper +1', tone: 'pos' },
            { label: 'Rep +5', tone: 'pos' },
            { label: 'Prestise +4', tone: 'pos' },
          ],
        },
        ...state.timeline,
      ],
    };
  });
}

export function guideDoctoralStudent(state: GameState): GameState {
  const char0 = state.character;
  if (char0.professorStatus !== 'functional') {
    return { ...state, lastActionFeedback: 'Hanya Guru Besar Fungsional (Prof. Dr.) yang dapat menjadi Promotor Disertasi S3.' };
  }
  if ((char0.prisonYearsLeft ?? 0) > 0) {
    return { ...state, lastActionFeedback: 'Tidak dapat membimbing mahasiswa doktoral saat berada di penjara.' };
  }

  return guardedAction(state, 'prof:promotor_s3', 2, 'Promotor Disertasi S3', () => {
    const char = {
      ...char0,
      friends: [...(char0.friends ?? [])],
    };
    char.doctoralStudentsGuided = (char.doctoralStudentsGuided ?? 0) + 1;
    char.reputation = clamp(char.reputation + 3, 0, 100);
    char.prestige = clamp((char.prestige ?? 0) + 2, 0, 100);
    char.stress = clamp(char.stress + 4, 0, 100);
    if (char.careerId === 'lecturer') {
      char.careerPerformance = clamp((char.careerPerformance ?? 50) + 8, 0, 100);
    }

    let networkNote = '';
    if (char.friends.length < 10 && Math.random() < 0.45) {
      const protegeCareer: CareerId = Math.random() < 0.5 ? 'lecturer' : 'politician';
      const protege = generateFriendForAge(
        Math.max(27, char.age - randRange(6, 15)),
        'work',
        { careerId: protegeCareer, careerTier: 2 },
        char.countryId
      );
      char.friends.push(protege);
      networkNote = ` Lulusan doktoral Anda, Dr. ${protege.name}, bergabung ke lingkaran jejaring Anda!`;
    }

    const msg = `PROMOTOR S3 BERHASIL! Kandidat doktor bimbingan Anda resmi lulus (total ${char.doctoralStudentsGuided} doktor bimbingan; Rep +3, Prestise +2).${networkNote}`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'career',
          title: `Promotor S3 (Ke-${char.doctoralStudentsGuided})`,
          detail: msg,
          mood: 'good',
          statChanges: [
            { label: 'Rep +3', tone: 'pos' },
            { label: 'Prestise +2', tone: 'pos' },
          ],
        },
        ...state.timeline,
      ],
    };
  });
}

export function issueAcademicManifesto(state: GameState): GameState {
  const char0 = state.character;
  const isProf = char0.professorStatus === 'functional' || char0.professorStatus === 'honorary';
  if (!isProf) {
    return { ...state, lastActionFeedback: 'Maklumat Akademik Nasional hanya dapat dirilis oleh penyandang gelar Profesor.' };
  }
  if ((char0.prisonYearsLeft ?? 0) > 0) {
    return { ...state, lastActionFeedback: 'Tidak dapat merilis maklumat akademik dari dalam penjara.' };
  }

  return guardedAction(state, 'prof:manifesto', 2, 'Maklumat Akademik Nasional', () => {
    const char = {
      ...char0,
      socialMedia: char0.socialMedia ? { ...char0.socialMedia } : undefined,
    };
    const country = state.countries[char.countryId];
    const titled = formatNameWithDegrees(char.name, char.degrees, undefined, undefined, char.professorStatus);
    const highTension = country.politics.corruption >= 55 || country.politics.stability <= 55;
    const lowRuleOfLaw = country.politics.ruleOfLaw < 60;

    let repDelta = highTension ? 7 : 3;
    let prestigeDelta = highTension ? 4 : 2;
    let heatDelta = highTension && lowRuleOfLaw ? 8 : 0;

    char.reputation = clamp(char.reputation + repDelta, 0, 100);
    char.prestige = clamp((char.prestige ?? 0) + prestigeDelta, 0, 100);
    char.heat = clamp(char.heat + heatDelta, 0, 100);
    char.stress = clamp(char.stress + 5, 0, 100);
    if (!highTension) {
      char.smarts = clamp(char.smarts + 1, 0, 100);
    }

    const headline = highTension
      ? `Maklumat Kampus: ${titled} Kritik Tajam Korupsi & Arah Kebijakan ${country.name}`
      : `${titled} Rilis Maklumat Akademik Dorong Akselerasi Inovasi ${country.name}`;
    const spill = applyNewsToSocialSpillover(char, state.currentYear, headline, true);
    const msg = highTension
      ? `MAKLUMAT MENGGEMA! Kritik tajam Anda terhadap kondisi negara mendapat dukungan luas publik (Rep +${repDelta}, Prestise +${prestigeDelta}${heatDelta ? `, namun penguasa mulai menyorot Anda: Heat +${heatDelta}` : ''}).${spill.note}`
      : `MAKLUMAT AKADEMIK DIRILIS! Gagasan strategis Anda disambut positif kalangan intelektual (Rep +${repDelta}, Prestise +${prestigeDelta}, Smarts +1).${spill.note}`;

    const newsArticle: NewsArticle = {
      id: `news_manif_${uid()}`,
      year: state.currentYear,
      kind: 'current',
      category: 'politics',
      headline,
      summary: highTension
        ? `Seruan moral ${titled} memicu perdebatan hangat di parlemen dan ruang publik ${country.name}.`
        : `Naskah akademik ${titled} menyoroti arah pembangunan jangka panjang dan tata kelola modern.`,
      source: 'Suara Akademia & Nasional',
    };

    return {
      ...state,
      character: char,
      news: [newsArticle, ...(state.news ?? [])].slice(0, 40),
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'politics',
          title: 'Maklumat Akademik Nasional',
          detail: msg,
          mood: 'good',
          statChanges: [
            { label: `Rep +${repDelta}`, tone: 'pos' },
            { label: `Prestise +${prestigeDelta}`, tone: 'pos' },
            ...(heatDelta ? [{ label: `Heat +${heatDelta}`, tone: 'neg' as const }] : []),
          ],
        },
        ...state.timeline,
      ],
    };
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// BURSA PENCALONAN, KOALISI PARTAI & NEGOSIASI PASANGAN (KEPALA / WAKIL)
// ═══════════════════════════════════════════════════════════════════════════

export function createCoalitionDraft(
  state: GameState,
  targetTierNum: number
): { draft: CoalitionDraft | null; error?: string } {
  const def = getCareerDef('politician');
  if (!def) return { draft: null, error: 'Definisi karier politik tidak ditemukan.' };
  const targetTier = def.tiers.find((t) => t.tier === targetTierNum);
  if (!targetTier || !targetTier.isPoliticalOffice || targetTier.isAppointive) {
    return { draft: null, error: 'Target jabatan tidak valid untuk Pemilu.' };
  }

  const char = state.character;
  if (char.careerId !== 'politician' && !char.isPoliticalElder) {
    return { draft: null, error: 'Daftar sebagai Kader Partai atau jadilah Tokoh Politik terlebih dahulu.' };
  }
  if (!char.partyId) {
    return { draft: null, error: 'Pilih identitas Partai Politik terlebih dahulu di kartu karier Politik Anda.' };
  }
  if (!char.isPoliticalElder && char.careerTier === 1 && char.yearsInCareer < 1) {
    return { draft: null, error: 'Butuh minimal 1 tahun pengalaman sebagai Kader Partai sebelum maju Pemilu.' };
  }
  if (!char.isPoliticalElder && !char.flags.includes('strong_party_backing') && char.careerTier < 2) {
    return { draft: null, error: 'Anda belum mengantongi Tiket / Rekomendasi Partai. Lakukan Konsolidasi Kader dulu.' };
  }
  if (char.criminalRecord) {
    return { draft: null, error: 'Catatan kriminal menghalangi Anda maju dalam Pemilu.' };
  }

  const peakPol = Math.max(char.careerId === 'politician' ? char.careerTier : 0, char.peakPoliticalTier ?? 0);
  if (targetTier.tier === 9 && peakPol < 6) {
    return { draft: null, error: 'Untuk maju sebagai Presiden, Anda harus pernah menjabat minimal Gubernur / Menteri / Wakil Presiden (Tier 6+).' };
  }
  if (targetTier.tier === 8 && peakPol < 4) {
    return { draft: null, error: 'Untuk maju sebagai Wakil Presiden, Anda harus pernah menjabat minimal Wali Kota / Kepala Daerah (Tier 4+).' };
  }
  if (targetTier.tier >= 5 && targetTier.tier <= 6 && peakPol < 2) {
    return { draft: null, error: 'Untuk maju ke tingkat Gubernur / Wakil Gubernur, Anda harus punya pengalaman minimal Anggota DPRD (Tier 2+).' };
  }

  const country = state.countries[char.countryId];
  const flavor = getCountryFlavor(char.countryId);
  const ew = isElectionWindow(country);
  if (!ew.open) {
    return {
      draft: null,
      error: `Belum masuk jadwal ${flavor.contestLabel}! Dibuka pada Tahun ${ew.termLength - 1}–${ew.termLength} (saat ini Tahun ${ew.termYear}/${ew.termLength}).`,
    };
  }

  const parties = getPartiesForCountry(char.countryId);
  const myParty = getPartyById(char.countryId, char.partyId) ?? parties[0];
  const isDeputyRole = targetTier.tier === 3 || targetTier.tier === 5 || targetTier.tier === 8;
  const thresholdPct = targetTier.tier >= 8 ? 25 : 20;
  const baseSeats = clamp(10 + Math.round((myParty?.electionBonus ?? 2) * 1.4), 10, 17);
  const baseLogisticsCost = getCampaignLogisticsCost(targetTier.tier, myParty);
  const localizedTitle = getPoliticalTierTitle(char.countryId, targetTier.tier, targetTier.title);

  // Generate 3 NPC candidates (either Calon Kepala if isDeputyRole, or Calon Wakil if Head)
  const otherParties = parties.filter((p) => p.id !== myParty?.id);
  const archetypes: Array<{ key: RunningMateCandidate['archetype']; label: string }> = isDeputyRole
    ? [
        { key: 'party', label: 'Tokoh Senior Partai' },
        { key: 'technocrat', label: 'Petahana / Teknokrat' },
        { key: 'business', label: 'Figur Populis & Pemodal' },
      ]
    : [
        { key: 'party', label: 'Kader Partai Koalisi' },
        { key: 'technocrat', label: 'Teknokrat / Akademisi' },
        { key: 'business', label: 'Pengusaha / Tokoh Publik' },
      ];

  const isProf = char.professorStatus === 'functional' || char.professorStatus === 'honorary';
  const candidatePool: RunningMateCandidate[] = archetypes.map((arc, idx) => {
    const p = otherParties[idx % Math.max(1, otherParties.length)] ?? myParty;
    const fName = flavor.leaderFirstNames[(idx * 3 + state.currentYear) % flavor.leaderFirstNames.length];
    const lName = flavor.leaderLastNames[(idx * 2 + char.age) % flavor.leaderLastNames.length];
    const electability = clamp(46 + idx * 7 + randRange(-4, 6) + (targetTier.tier >= 8 ? 6 : 0), 38, 82);
    const seatBoost = arc.key === 'party' ? randRange(9, 14) : randRange(5, 9);
    const costDiscount = arc.key === 'business' ? 0.25 : arc.key === 'party' ? 0.12 : 0.05;
    const requiredContribution =
      isDeputyRole && arc.key === 'party'
        ? Math.round(baseLogisticsCost * 0.35)
        : isDeputyRole && arc.key === 'technocrat'
          ? Math.round(baseLogisticsCost * 0.2)
          : 0;

    // Hitung kecocokan & kesediaan NPC
    const heatPenalty = char.heat >= 45 ? 25 : char.heat >= 25 ? 10 : 0;
    const profBonus = isProf ? 10 : 0;
    const fitScore = clamp(
      Math.round(
        char.reputation * 0.45 +
          (char.approvalRating ?? 45) * 0.3 +
          char.smarts * 0.15 +
          profBonus +
          (p?.id === myParty?.id ? 10 : 0) -
          heatPenalty -
          (idx === 2 ? 4 : 0)
      ),
      15,
      98
    );

    const minFitNeeded = isDeputyRole ? 52 + idx * 5 : 45 + idx * 4;
    const willing = fitScore >= minFitNeeded && char.heat < 65;
    const willingnessNote = !willing
      ? char.heat >= 65
        ? 'Menolak: Heat / risiko skandal Anda terlalu tinggi.'
        : isDeputyRole
          ? `Ragu: Butuh daya tarik / Reputasi lebih tinggi (Fit ${fitScore}/${minFitNeeded}).`
          : `Menolak dipinang: Elektabilitas & Reputasi Anda belum meyakinkan (Fit ${fitScore}/${minFitNeeded}).`
      : requiredContribution > 0
        ? `Bersedia dengan syarat patungan logistik $${requiredContribution.toLocaleString()}.`
        : isDeputyRole
          ? 'Bersedia menggandeng Anda sebagai Wakil pendamping!'
          : 'Bersedia menjadi Wakil Anda di koalisi ini.';

    return {
      id: `rm_${idx}_${uid()}`,
      name: `${fName} ${lName}`,
      partyId: p?.id ?? 'ind',
      partyName: p?.shortName ?? 'Independen',
      ideology: p?.ideology ?? 'Independen',
      archetype: arc.key,
      archetypeLabel: arc.label,
      electability,
      seatBoost,
      costDiscount,
      requiredContribution,
      fitScore,
      willing,
      willingnessNote,
    };
  });

  return {
    draft: {
      targetTier: targetTier.tier,
      targetTitle: localizedTitle,
      isDeputyRole,
      thresholdPct,
      coalitionPartyIds: myParty ? [myParty.id] : [],
      totalSeatsPct: baseSeats,
      baseLogisticsCost,
      candidatePool,
      selectedPartnerId: null,
      partnerAccepted: false,
      contributionRequired: 0,
      statusNote: isDeputyRole
        ? `Pilih Calon Kepala yang bersedia menggandeng Anda & penuhi ambang koalisi ${thresholdPct}%.`
        : `Galang dukungan partai hingga ${thresholdPct}% kursi & pilih Calon Wakil Anda.`,
    },
  };
}

export function lobbyCoalitionParty(
  state: GameState,
  draft: CoalitionDraft,
  partyId: string
): { state: GameState; draft: CoalitionDraft } {
  if (draft.coalitionPartyIds.includes(partyId)) {
    return { state, draft: { ...draft, statusNote: 'Partai tersebut sudah bergabung dalam koalisi Anda.' } };
  }
  const party = getPartyById(state.character.countryId, partyId);
  if (!party) return { state, draft };

  const lobbyCost = draft.targetTier >= 8 ? 15000 : draft.targetTier >= 5 ? 7000 : 3500;
  if (state.character.money < lobbyCost) {
    return {
      state,
      draft: { ...draft, statusNote: `Dana lobi koalisi kurang (butuh $${lobbyCost.toLocaleString()}).` },
    };
  }

  const char = { ...state.character, money: state.character.money - lobbyCost };
  const odds = clamp(0.45 + (char.reputation - 50) * 0.008 + (char.smarts - 50) * 0.004 - (char.heat >= 40 ? 0.18 : 0), 0.25, 0.92);
  if (Math.random() > odds) {
    return {
      state: { ...state, character: char, lastActionFeedback: `Lobi ke ${party.shortName} gagal (-$${lobbyCost.toLocaleString()}).` },
      draft: {
        ...draft,
        statusNote: `${party.name} (${party.shortName}) belum sepakat bergabung. Coba lobi partai lain atau ulangi.`,
      },
    };
  }

  const addedSeats = clamp(7 + Math.round((party.electionBonus ?? 2) * 1.1), 7, 13);
  const nextDraft: CoalitionDraft = {
    ...draft,
    coalitionPartyIds: [...draft.coalitionPartyIds, party.id],
    totalSeatsPct: Math.min(85, draft.totalSeatsPct + addedSeats),
    statusNote: `${party.shortName} resmi bergabung ke koalisi! (+${addedSeats}% kursi → total ${Math.min(85, draft.totalSeatsPct + addedSeats)}%).`,
  };
  return {
    state: { ...state, character: char, lastActionFeedback: nextDraft.statusNote ?? null },
    draft: nextDraft,
  };
}

export function negotiateRunningMate(
  state: GameState,
  draft: CoalitionDraft,
  candidateId: string
): { state: GameState; draft: CoalitionDraft } {
  const cand = draft.candidatePool.find((c) => c.id === candidateId);
  if (!cand) return { state, draft };

  if (!cand.willing) {
    return {
      state,
      draft: { ...draft, statusNote: `${cand.name} (${cand.partyName}) menolak: ${cand.willingnessNote}` },
    };
  }

  const partyAlreadyIn = draft.coalitionPartyIds.includes(cand.partyId);
  const nextCoalitionIds = partyAlreadyIn ? draft.coalitionPartyIds : [...draft.coalitionPartyIds, cand.partyId];
  const seatAdd = partyAlreadyIn ? Math.round(cand.seatBoost * 0.4) : cand.seatBoost;
  const nextSeats = Math.min(88, draft.totalSeatsPct + seatAdd);

  const nextDraft: CoalitionDraft = {
    ...draft,
    coalitionPartyIds: nextCoalitionIds,
    totalSeatsPct: nextSeats,
    selectedPartnerId: cand.id,
    partnerAccepted: true,
    contributionRequired: cand.requiredContribution,
    statusNote: draft.isDeputyRole
      ? `SEPAKAT! ${cand.name} (${cand.partyName}) resmi menggandeng Anda sebagai Wakil! (+${seatAdd}% kursi koalisi).`
      : `SEPAKAT! ${cand.name} (${cand.partyName}) bersedia menjadi Calon Wakil Anda (+${seatAdd}% kursi koalisi).`,
  };
  return {
    state: { ...state, lastActionFeedback: nextDraft.statusNote ?? null },
    draft: nextDraft,
  };
}

export function startElectionFromCoalition(
  state: GameState,
  draft: CoalitionDraft,
  useSponsor = false
): GameState {
  const partner = draft.candidatePool.find((c) => c.id === draft.selectedPartnerId) ?? null;
  if (!draft.partnerAccepted || !partner) {
    return { ...state, lastActionFeedback: 'Pilih dan sepakati pasangan calon terlebih dahulu sebelum deklarasi!' };
  }
  if (!draft.independentMode && draft.totalSeatsPct < draft.thresholdPct) {
    return {
      ...state,
      lastActionFeedback: `Dukungan kursi koalisi baru ${draft.totalSeatsPct}% (butuh minimal ${draft.thresholdPct}%). Lobi partai koalisi dulu!`,
    };
  }

  const char = { ...state.character, flags: [...state.character.flags] };
  const partyRank = getEffectivePartyRank(char);
  const rankMeta = PARTY_RANK_META[partyRank];
  const discount = clamp((partner.costDiscount ?? 0) + rankMeta.campaignDiscount, 0, 0.55);
  const totalCost = Math.round(draft.baseLogisticsCost * (1 - discount)) + (draft.contributionRequired ?? 0);
  let sponsorNote = '';
  if (useSponsor) {
    if (!char.flags.includes('coalition_debt')) char.flags.push('coalition_debt');
    char.heat = clamp(char.heat + 6, 0, 100);
    char.publicEthics = clamp((char.publicEthics ?? 85) - 4, 0, 100);
    sponsorNote = ' (Sponsor Koalisi · Utang Politik + Heat +6)';
  } else {
    if (char.money < totalCost) {
      return {
        ...state,
        lastActionFeedback: `Dana logistik & patungan pasangan kurang (butuh $${totalCost.toLocaleString()}).`,
      };
    }
    char.money -= totalCost;
  }

  const flavor = getCountryFlavor(char.countryId);
  const party = getPartyById(char.countryId, char.partyId);
  const allCountryParties = getPartiesForCountry(char.countryId);
  const crisis = makeElectionCrisis(
    char,
    draft.targetTier,
    draft.isDeputyRole
      ? `${flavor.contestLabel}: Pendamping ${partner.name} (${draft.targetTitle})`
      : `${flavor.contestLabel}: ${char.name} & ${partner.name} (${draft.targetTitle})`,
    false
  );
  const rivalFirst = flavor.leaderFirstNames[Math.floor(Math.random() * flavor.leaderFirstNames.length)];
  const rivalLast = flavor.leaderLastNames[Math.floor(Math.random() * flavor.leaderLastNames.length)];
  const rivalStyles = ['Petahana Berduit', 'Figur Populis Media', 'Teknokrat Senior', 'Aktivis Bersih'];
  crisis.rivalName = `${rivalFirst} ${rivalLast}`;
  crisis.rivalStyle = rivalStyles[Math.floor(Math.random() * rivalStyles.length)];

  // Mekanik Petahana / Pecah Kongsi: jika mantan Wakil maju mencalonkan diri jadi Kepala, peluang 75% mantan Kepala jadi lawan!
  let pecahKongsiNote = '';
  let nextNews = state.news ?? [];
  const formerBoss = char.politicalPartner?.isPlayerDeputy ? char.politicalPartner : null;
  if (!draft.isDeputyRole && formerBoss && Math.random() < 0.75) {
    crisis.rivalName = formerBoss.name;
    crisis.rivalStyle = 'Mantan Kepala / Petahana ("Pecah Kongsi")';
    const wasHarmonious = formerBoss.harmony >= 65;
    char.reputation = clamp(char.reputation + 3, 0, 100);
    if (wasHarmonious) {
      char.heat = clamp(char.heat + 4, 0, 100);
      pecahKongsiNote = ` DRAMA PECAH KONGSI! Mantan atasan Anda (${formerBoss.name}) merasa dikhianati dan maju sebagai petahana melawan Anda!`;
    } else {
      pecahKongsiNote = ` PERANG TERBUKA! Setelah lama berseberangan, Anda resmi menantang mantan Kepala Anda (${formerBoss.name}) di panggung pemilu!`;
    }
    const pkHeadline = `PECAH KONGSI! ${char.name} Tantang Mantan Kepala ${formerBoss.name} di ${draft.targetTitle}`;
    nextNews = [
      {
        id: `news_${uid()}`,
        year: state.currentYear,
        kind: 'current' as const,
        category: 'politics' as const,
        headline: pkHeadline,
        summary: `Mantan pasangan pemerintahan resmi berhadapan langsung di kontestasi ${draft.targetTitle}. Pengamat menyebut ini duel paling panas dekade ini!`,
        source: flavor.newspaperTitle,
      },
      ...nextNews,
    ].slice(0, 16);
  }

  crisis.isDeputyRole = draft.isDeputyRole;
  crisis.partnerName = partner.name;
  crisis.partnerPartyName = partner.partyName;
  crisis.partnerArchetype = partner.archetype;
  crisis.partnerElectability = partner.electability;
  crisis.ticketSolidarity = 76;
  crisis.coalitionSeatsPct = clamp(draft.totalSeatsPct + rankMeta.seatBonus, 15, 88);
  crisis.coalitionPartyNames = draft.coalitionPartyIds.map(
    (pid) => allCountryParties.find((p) => p.id === pid)?.shortName ?? pid
  );
  crisis.selectedPromiseIds = (draft.selectedPromiseIds ?? []).slice(0, 2);

  const promiseAdj = getPromiseElectionBonus(char);
  const coalitionBonus = Math.min(10, Math.round(((crisis.coalitionSeatsPct ?? draft.totalSeatsPct) - draft.thresholdPct) * 0.25));
  const incumbentDrag = pecahKongsiNote ? -3 : 0;
  if (draft.isDeputyRole) {
    // 65% bobot dari Calon Kepala (NPC) + 35% dari kontribusi Anda sebagai Wakil
    const playerBase = clamp(Math.round((char.reputation + (char.approvalRating ?? 45)) / 2), 20, 85);
    crisis.progress = clamp(Math.round(partner.electability * 0.65 + playerBase * 0.35 + coalitionBonus + promiseAdj.bonus - 12), 20, 68);
  } else {
    const partnerBoost = Math.round((partner.electability - 45) * 0.18);
    crisis.progress = clamp(crisis.progress + (party?.electionBonus ?? 0) + coalitionBonus + partnerBoost + promiseAdj.bonus + incumbentDrag, 18, 72);
  }

  return {
    ...state,
    character: char,
    news: nextNews,
    timeScale: 'QUARTER',
    currentQuarter: 1,
    activeCrisis: crisis,
    currentMood: 'tense',
    lastActionFeedback: draft.isDeputyRole
      ? `DEKLARASI PASANGAN! Anda resmi maju sebagai ${draft.targetTitle} mendampingi ${partner.name} (${partner.partyName}) dengan koalisi ${draft.totalSeatsPct}% kursi.${sponsorNote}`
      : `DEKLARASI PASANGAN! Anda & ${partner.name} resmi maju menuju ${draft.targetTitle} dengan koalisi ${draft.totalSeatsPct}% kursi.${sponsorNote}${pecahKongsiNote}`,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        quarter: 1,
        type: 'politics',
        title: pecahKongsiNote ? `Pecah Kongsi: ${draft.targetTitle}` : `Deklarasi ${draft.targetTitle}`,
        detail: `Pasangan ${draft.isDeputyRole ? `${partner.name} – ${char.name}` : `${char.name} – ${partner.name}`} resmi mendaftar (${draft.totalSeatsPct}% kursi koalisi). Lawan utama: ${crisis.rivalName} (${crisis.rivalStyle}).${pecahKongsiNote}`,
        mood: 'neutral',
      },
      ...state.timeline,
    ],
  };
}

export function rebalanceStateBudget(
  state: GameState,
  allocations: StateBudget['allocations'],
  presetLabel?: string
): GameState {
  const char0 = state.character;
  if (char0.careerId !== 'politician' || char0.careerTier < 4 || isDeputyPoliticalTier(char0.careerTier)) {
    return { ...state, lastActionFeedback: 'Hanya Kepala Eksekutif / Menteri yang berwenang mengatur alokasi anggaran.' };
  }
  const country = state.countries[char0.countryId];
  const budget0 = char0.stateBudget ?? initStateBudgetForOffice(char0, country);
  if (!budget0) return state;

  const total = allocations.welfare + allocations.health + allocations.infrastructure + allocations.security;
  if (total !== 100) {
    return { ...state, lastActionFeedback: `Total alokasi anggaran harus 100% (saat ini ${total}%).` };
  }

  const nextBudget: StateBudget = {
    ...budget0,
    allocations: { ...allocations },
  };
  const label = presetLabel ? `Prioritas "${presetLabel}"` : 'Komposisi Anggaran';
  const msg = `${label} diterapkan untuk ${nextBudget.scopeLabel}: Bansos ${allocations.welfare}%, Kesehatan ${allocations.health}%, Infrastruktur ${allocations.infrastructure}%, Keamanan ${allocations.security}%.`;

  return {
    ...state,
    character: {
      ...char0,
      stateBudget: nextBudget,
    },
    lastActionFeedback: msg,
  };
}

export function attemptPartyPromotion(state: GameState): GameState {
  const char0 = state.character;
  if (!char0.partyId) {
    return { ...state, lastActionFeedback: 'Anda belum bergabung dengan partai politik.' };
  }
  const curRank = getEffectivePartyRank(char0);
  const meta = PARTY_RANK_META[curRank];
  if (!meta.nextRank) {
    return { ...state, lastActionFeedback: 'Anda sudah menduduki posisi puncak sebagai Ketua Umum Partai!' };
  }
  const nextRank = meta.nextRank;
  const nextMeta = PARTY_RANK_META[nextRank];
  const inf = char0.partyInfluence ?? 20;
  const reqInf = meta.reqInfluence ?? 35;
  const reqRep = meta.reqRep ?? 35;
  const cost = meta.cost ?? 6000;

  if (inf < reqInf || char0.reputation < reqRep) {
    return {
      ...state,
      lastActionFeedback: `Syarat belum cukup untuk maju ${nextMeta.shortLabel}: butuh Pengaruh Partai >= ${reqInf} (kini ${inf}) & Reputasi >= ${reqRep} (kini ${char0.reputation}).`,
    };
  }
  if (char0.money < cost) {
    return { ...state, lastActionFeedback: `Dana konsolidasi Munas/Kongres tidak cukup (butuh $${cost.toLocaleString()}).` };
  }
  if (char0.lastPartyCongressYear && state.currentYear - char0.lastPartyCongressYear < 2) {
    return { ...state, lastActionFeedback: 'Kongres/Munas Partai hanya bisa diikuti tiap 2 tahun sekali.' };
  }

  const char = { ...char0, money: char0.money - cost, lastPartyCongressYear: state.currentYear };
  const odds = clamp(0.45 + (inf - reqInf) * 0.012 + (char.reputation - reqRep) * 0.008, 0.35, 0.92);
  const won = Math.random() < odds;

  if (won) {
    char.partyRank = nextRank;
    char.reputation = clamp(char.reputation + 6, 0, 100);
    char.prestige = clamp((char.prestige ?? 10) + 6, 0, 100);
    char.stress = clamp(char.stress + 6, 0, 100);
    const msg = `TERPILIH DI KONGRES PARTAI! Anda resmi menjabat ${nextMeta.label} (Diskon kampanye ${Math.round(nextMeta.campaignDiscount * 100)}%, +${nextMeta.seatBonus}% kursi koalisi).`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'politics',
          title: `Naik Struktur Partai: ${nextMeta.shortLabel}`,
          detail: msg,
          mood: 'good',
        },
        ...state.timeline,
      ],
    };
  }

  char.stress = clamp(char.stress + 8, 0, 100);
  char.partyInfluence = clamp(inf - 6, 0, 100);
  const failMsg = `Kalah suara di Munas/Kongres Partai untuk posisi ${nextMeta.shortLabel}. Perkuat konsolidasi kader & lobi sebelum mencoba lagi.`;
  return {
    ...state,
    character: char,
    lastActionFeedback: failMsg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'politics',
        title: `Gagal di Kongres Partai (${nextMeta.shortLabel})`,
        detail: failMsg,
        mood: 'bad',
      },
      ...state.timeline,
    ],
  };
}

export function resolvePoliticalDecision(state: GameState, optionId: string): GameState {
  const dec = state.pendingPoliticalDecision;
  if (!dec) return state;

  const char = {
    ...state.character,
    flags: [...state.character.flags],
    politicalPartner: state.character.politicalPartner ? { ...state.character.politicalPartner } : null,
    activeCoalition: state.character.activeCoalition ? { ...state.character.activeCoalition } : null,
    stateBudget: state.character.stateBudget ? { ...state.character.stateBudget } : null,
  };
  let msg = '';
  let mood: 'good' | 'bad' | 'neutral' = 'neutral';

  if (dec.kind === 'coalition_demand') {
    if (optionId === 'grant_demand') {
      if (char.activeCoalition) {
        char.activeCoalition.satisfaction = clamp(char.activeCoalition.satisfaction + 18, 0, 100);
        char.activeCoalition.broken = false;
      }
      if (char.stateBudget) char.stateBudget.auditRisk = clamp(char.stateBudget.auditRisk + 14, 0, 100);
      char.heat = clamp(char.heat + 8, 0, 100);
      char.publicEthics = clamp((char.publicEthics ?? 75) - 8, 0, 100);
      msg = `Anda memenuhi tuntutan ${dec.partyName ?? 'partai koalisi'}. Koalisi kembali solid (+18), tapi risiko audit (+14%) & Heat (+8) meningkat.`;
    } else if (optionId === 'compromise_demand') {
      if (char.activeCoalition) {
        char.activeCoalition.satisfaction = clamp(char.activeCoalition.satisfaction + 5, 0, 100);
      }
      if (char.stateBudget) char.stateBudget.auditRisk = clamp(char.stateBudget.auditRisk + 4, 0, 100);
      char.stress = clamp(char.stress + 4, 0, 100);
      msg = `Kompromi tender terbuka diterima ${dec.partyName ?? 'koalisi'} secara dingin. Koalisi +5, posisi hukum tetap terkendali.`;
      mood = 'good';
    } else {
      if (char.activeCoalition) {
        char.activeCoalition.satisfaction = clamp(char.activeCoalition.satisfaction - 20, 0, 100);
        if (char.activeCoalition.satisfaction <= 22) char.activeCoalition.broken = true;
      }
      char.publicEthics = clamp((char.publicEthics ?? 75) + 8, 0, 100);
      char.approvalRating = clamp((char.approvalRating ?? 55) + 5, 0, 100);
      msg = `Anda menolak tegas tuntutan balas budi ${dec.partyName ?? 'koalisi'}. Publik memuji (Acceptance +5, Etika +8), tapi koalisi memanas (-20)!`;
      mood = 'good';
    }
  } else if (dec.kind === 'duet_dilemma') {
    if (optionId === 'defend_boss') {
      if (char.politicalPartner) {
        char.politicalPartner.harmony = clamp(char.politicalPartner.harmony + 14, 0, 100);
        char.politicalPartner.loyalty = clamp(char.politicalPartner.loyalty + 10, 0, 100);
      }
      char.approvalRating = clamp((char.approvalRating ?? 55) - 3, 0, 100);
      msg = `Anda pasang badan membela ${dec.partnerName ?? 'Kepala'}. Harmoni Duet menguat (+14), meski publik sedikit kecewa (-3 Acceptance).`;
      mood = 'good';
    } else if (optionId === 'diplomatic_neutral') {
      if (char.politicalPartner) {
        char.politicalPartner.harmony = clamp(char.politicalPartner.harmony + 4, 0, 100);
      }
      char.reputation = clamp(char.reputation + 3, 0, 100);
      char.smarts = clamp(char.smarts + 1, 0, 100);
      msg = `Jawaban diplomatis Anda dipuji pengamat sebagai sikap teknokratis yang matang (Harmoni +4, Rep +3).`;
      mood = 'good';
    } else {
      if (char.politicalPartner) {
        char.politicalPartner.harmony = clamp(char.politicalPartner.harmony - 18, 0, 100);
      }
      char.reputation = clamp(char.reputation + 8, 0, 100);
      char.approvalRating = clamp((char.approvalRating ?? 55) + 6, 0, 100);
      msg = `Komentar kritis Anda viral dan mendongkrak popularitas (Rep +8, Acceptance +6), namun hubungan dengan ${dec.partnerName ?? 'Kepala'} merenggang (-18 Harmoni)!`;
    }
  } else if (dec.kind === 'kpk_investigation') {
    const isStage2 = char.kpkStage === 2;
    if (optionId === 'cooperate_return') {
      const fee = isStage2 ? 60000 : 18000;
      char.money -= fee;
      char.heat = clamp(char.heat - (isStage2 ? 16 : 12), 0, 100);
      if (char.stateBudget) char.stateBudget.auditRisk = clamp(char.stateBudget.auditRisk - 22, 5, 100);
      char.kpkStage = isStage2 ? 1 : 0;
      char.approvalRating = clamp((char.approvalRating ?? 55) - (isStage2 ? 10 : 4), 0, 100);
      msg = isStage2
        ? `Anda kooperatif & mengembalikan kerugian negara (-$${fee.toLocaleString()}). Status turun ke Penyelidikan dan Anda lolos dari OTT!`
        : `Klarifikasi & audit transparan selesai (-$${fee.toLocaleString()}). Penyelidikan KPK dihentikan!`;
      mood = 'good';
    } else if (optionId === 'legal_team') {
      char.money -= 30000;
      const won = Math.random() < 0.6;
      if (won) {
        char.kpkStage = 0;
        char.heat = clamp(char.heat - 14, 0, 100);
        msg = 'Tim pengacara elit memenangkan praperadilan! Status pemeriksaan KPK gugur (-$30K).';
        mood = 'good';
      } else if (isStage2) {
        char.prisonYearsLeft = 4;
        char.careerId = 'unemployed';
        char.careerTier = 0;
        char.isFallenElite = true;
        char.politicalRightsRevoked = true;
        char.kpkStage = 0;
        char.stateBudget = null;
        char.politicalPartner = null;
        char.activeCoalition = null;
        msg = 'OTT & VONIS PENJARA! Praperadilan ditolak—Anda langsung ditahan KPK (penjara 4 tahun, dicopot dari jabatan, hak politik dicabut)!';
        mood = 'bad';
      } else {
        char.kpkStage = 2;
        char.heat = clamp(char.heat + 10, 0, 100);
        msg = 'Praperadilan kandas! Penyidik menaikkan status Anda menjadi TERSANGKA KPK (Tahap 2).';
        mood = 'bad';
      }
    } else {
      const powerScore = (char.partyInfluence ?? 20) + (char.activeCoalition?.satisfaction ?? 40) * 0.5;
      const won = Math.random() * 100 < clamp(powerScore * 0.55, 20, 72);
      if (won) {
        char.kpkStage = 0;
        char.heat = clamp(char.heat + 6, 0, 100);
        char.publicEthics = clamp((char.publicEthics ?? 75) - 14, 0, 100);
        msg = 'Lobi jaringan elit berhasil membekukan berkas perkara di belakang layar (Etika -14, Heat +6).';
      } else {
        char.prisonYearsLeft = isStage2 ? 5 : 3;
        char.careerId = 'unemployed';
        char.careerTier = 0;
        char.isFallenElite = true;
        char.politicalRightsRevoked = true;
        char.kpkStage = 0;
        char.stateBudget = null;
        char.politicalPartner = null;
        char.activeCoalition = null;
        msg = `OPERASI TANGKAP TANGAN (OTT)! Upaya intervensi bocor ke KPK—Anda ditangkap dan divonis penjara ${char.prisonYearsLeft} tahun serta pencabutan hak politik!`;
        mood = 'bad';
      }
    }
  } else if (dec.kind === 'impeachment_motion') {
    if (optionId === 'lobby_rescue') {
      char.money -= 35000;
      char.heat = clamp(char.heat + 12, 0, 100);
      char.publicEthics = clamp((char.publicEthics ?? 75) - 10, 0, 100);
      char.impeachmentRisk = 20;
      if (char.activeCoalition) {
        char.activeCoalition.satisfaction = clamp(char.activeCoalition.satisfaction + 20, 0, 100);
        char.activeCoalition.broken = false;
      }
      msg = 'Lobi darurat & konsesi proyek (-$35K) berhasil menggagalkan mosi pemakzulan! Jabatan terselamatkan (Heat +12, Etika -10).';
    } else if (optionId === 'fight_floor') {
      const surviveOdds = clamp((char.reputation + (char.approvalRating ?? 40)) * 0.55, 25, 82);
      if (Math.random() * 100 < surviveOdds) {
        char.impeachmentRisk = 15;
        char.reputation = clamp(char.reputation + 6, 0, 100);
        char.approvalRating = clamp((char.approvalRating ?? 50) + 8, 0, 100);
        msg = 'Pidato pembelaan Anda di sidang paripurna membalikkan opini! Mosi pemakzulan ditolak (Rep +6, Acceptance +8).';
        mood = 'good';
      } else {
        char.careerId = 'unemployed';
        char.careerTier = 0;
        char.officeTermYearsLeft = undefined;
        char.isFallenElite = true;
        char.isPoliticalElder = true;
        char.impeachmentRisk = 0;
        char.stateBudget = null;
        char.politicalPartner = null;
        char.activeCoalition = null;
        char.reputation = clamp(char.reputation - 18, 0, 100);
        msg = 'DIMAKZULKAN! Parlemen mengesahkan mosi tidak percaya dan melengserkan Anda dari jabatan secara paksa (Rep -18).';
        mood = 'bad';
      }
    } else {
      char.careerId = 'unemployed';
      char.careerTier = 0;
      char.officeTermYearsLeft = undefined;
      char.isPoliticalElder = true;
      char.impeachmentRisk = 0;
      char.stateBudget = null;
      char.politicalPartner = null;
      char.activeCoalition = null;
      char.reputation = clamp(char.reputation - 4, 0, 100);
      msg = 'Anda memilih mundur terhormat sebelum sidang pemakzulan diketok. Anda kini purna tugas sebagai Tokoh Politik.';
    }
  }

  return {
    ...state,
    character: char,
    pendingPoliticalDecision: null,
    lastActionFeedback: msg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'politics',
        title: dec.badge,
        detail: msg,
        mood,
      },
      ...state.timeline,
    ],
  };
}

// ===== PERSONAL BUSINESS VENTURES (OUTSIDE MAIN CAREER) =====

export {
  BUSINESS_LEVEL_LABELS,
  getBusinessExpandCost,
  getBusinessBranchCost,
  getBusinessUpgradeCost,
};

export function startPersonalBusiness(
  state: GameState,
  typeId: PersonalBusiness['typeId']
): GameState {
  const char0 = state.character;
  if (char0.age < 18) {
    return { ...state, lastActionFeedback: 'Minimal usia 18 tahun untuk mendirikan bisnis pribadi.' };
  }
  const existing = char0.personalBusinesses ?? [];
  if (existing.length >= 5) {
    return { ...state, lastActionFeedback: 'Maksimal 5 unit bisnis pribadi aktif bersamaan.' };
  }
  const def = PERSONAL_BUSINESS_CATALOG.find((d) => d.typeId === typeId);
  if (!def) return state;
  if (char0.money < def.startupCost) {
    return { ...state, lastActionFeedback: `Modal tidak cukup (butuh $${def.startupCost.toLocaleString()}).` };
  }

  const biz: PersonalBusiness = {
    id: `biz_${uid()}`,
    typeId: def.typeId,
    name: `${def.name} #${existing.length + 1}`,
    sectorLabel: def.sectorLabel,
    level: 1,
    branches: 1,
    isPublic: false,
    upgrades: { automation: 0, branding: 0, rnd: 0, legal: 0 },
    investedCapital: def.startupCost,
    valuation: Math.round(def.startupCost * 0.95),
    lastNetProfit: 0,
    managedByPro: false,
    blindTrust: false,
    foundedYear: state.currentYear,
  };

  const char = {
    ...char0,
    money: char0.money - def.startupCost,
    stress: clamp(char0.stress + 4, 0, 100),
    personalBusinesses: [biz, ...existing],
  };
  const msg = `Bisnis pribadi "${biz.name}" resmi berdiri (-$${def.startupCost.toLocaleString()}). Laba/rugi akan masuk ke arus kas tahunan.`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'finance',
        title: `Dirikan Bisnis: ${biz.name}`,
        detail: msg,
        mood: 'good',
      },
      ...state.timeline,
    ],
  };
}

export function managePersonalBusiness(
  state: GameState,
  businessId: string,
  action:
    | 'expand'
    | 'add_branch'
    | 'ipo'
    | 'upgrade_automation'
    | 'upgrade_branding'
    | 'upgrade_rnd'
    | 'upgrade_legal'
    | 'toggle_manager'
    | 'toggle_blind_trust'
    | 'sell'
): GameState {
  const char0 = state.character;
  const list = (char0.personalBusinesses ?? []).map((b) => ({
    ...b,
    upgrades: { ...(b.upgrades ?? { automation: 0, branding: 0, rnd: 0, legal: 0 }) },
  }));
  const idx = list.findIndex((b) => b.id === businessId);
  if (idx < 0) return state;

  const b = list[idx];
  const char = { ...char0, personalBusinesses: list };
  let msg = '';
  let logToTimeline = false;

  if (action === 'expand') {
    if (b.level >= 7) {
      return { ...state, lastActionFeedback: `${b.name} sudah mencapai skala puncak (Level 7 — Raksasa Global).` };
    }
    const expandCost = getBusinessExpandCost(b);
    if (char.money < expandCost) {
      return { ...state, lastActionFeedback: `Dana ekspansi tidak cukup (butuh $${expandCost.toLocaleString()}).` };
    }
    char.money -= expandCost;
    b.level = (b.level + 1) as PersonalBusiness['level'];
    b.investedCapital += expandCost;
    b.valuation = Math.round(b.valuation + expandCost * 1.18);
    char.stress = clamp(char.stress + 4, 0, 100);
    logToTimeline = true;
    msg = `${b.name} naik skala ke Lv.${b.level} (${BUSINESS_LEVEL_LABELS[b.level]}) (-$${expandCost.toLocaleString()}).`;
  } else if (action === 'add_branch') {
    const branches = b.branches ?? 1;
    if (branches >= 20) {
      return { ...state, lastActionFeedback: `${b.name} sudah mencapai batas 20 cabang.` };
    }
    const cost = getBusinessBranchCost(b);
    if (char.money < cost) {
      return { ...state, lastActionFeedback: `Dana buka cabang tidak cukup (butuh $${cost.toLocaleString()}).` };
    }
    char.money -= cost;
    b.branches = branches + 1;
    b.investedCapital += cost;
    b.valuation = Math.round(b.valuation + cost * 1.1);
    msg = `Cabang ke-${b.branches} untuk ${b.name} resmi dibuka (-$${cost.toLocaleString()}). Kapasitas omzet meningkat!`;
  } else if (action === 'ipo') {
    if (b.level < 5) {
      return { ...state, lastActionFeedback: 'Minimal Level 5 (Korporasi Tbk) untuk melakukan IPO.' };
    }
    if (b.isPublic) {
      return { ...state, lastActionFeedback: `${b.name} sudah melantai di bursa (Tbk).` };
    }
    const cashProceeds = Math.round(b.valuation * 0.25);
    char.money += cashProceeds;
    b.isPublic = true;
    b.valuation = Math.round(b.valuation * 1.25);
    char.reputation = clamp(char.reputation + 6, 0, 100);
    logToTimeline = true;
    msg = `IPO SUKSES! ${b.name} Tbk melepas 25% saham ke publik (+$${cashProceeds.toLocaleString()} dana segar, valuasi naik 25%).`;
  } else if (
    action === 'upgrade_automation' ||
    action === 'upgrade_branding' ||
    action === 'upgrade_rnd' ||
    action === 'upgrade_legal'
  ) {
    const trackMap = {
      upgrade_automation: { key: 'automation' as const, max: 5, label: 'Otomasi & Teknologi' },
      upgrade_branding: { key: 'branding' as const, max: 5, label: 'Branding & Pemasaran' },
      upgrade_rnd: { key: 'rnd' as const, max: 5, label: 'R&D / Inovasi' },
      upgrade_legal: { key: 'legal' as const, max: 3, label: 'Divisi Legal & Kepatuhan' },
    };
    const t = trackMap[action];
    const up = b.upgrades!;
    if (up[t.key] >= t.max) {
      return { ...state, lastActionFeedback: `${t.label} sudah mencapai level maksimal (Lv.${t.max}).` };
    }
    const cost = getBusinessUpgradeCost(b, t.key);
    if (char.money < cost) {
      return { ...state, lastActionFeedback: `Dana upgrade ${t.label} tidak cukup (butuh $${cost.toLocaleString()}).` };
    }
    char.money -= cost;
    up[t.key] += 1;
    b.investedCapital += cost;
    b.valuation = Math.round(b.valuation + cost * 1.05);
    msg = `${t.label} pada ${b.name} naik ke Lv.${up[t.key]}/${t.max} (-$${cost.toLocaleString()}).`;
  } else if (action === 'toggle_manager') {
    b.managedByPro = !b.managedByPro;
    msg = b.managedByPro
      ? `${b.name} kini dikelola Manajer Profesional (bebas stres tahunan, potong 22% profit).`
      : `${b.name} kini Anda kelola langsung (100% profit, stres +3/thn).`;
  } else if (action === 'toggle_blind_trust') {
    b.blindTrust = !b.blindTrust;
    msg = b.blindTrust
      ? `${b.name} dialihkan ke Blind Trust untuk menekan sorotan konflik kepentingan pejabat.`
      : `${b.name} dikembalikan atas nama pribadi.`;
  } else if (action === 'sell') {
    const salePrice = b.isPublic ? Math.round(b.valuation * 0.75) : b.valuation;
    char.money += salePrice;
    char.personalBusinesses = list.filter((x) => x.id !== businessId);
    logToTimeline = true;
    msg = `Bisnis ${b.name} berhasil dijual (Exit) senilai +$${salePrice.toLocaleString()}!`;
  }

  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: logToTimeline
      ? [
          {
            id: uid(),
            year: state.currentYear,
            age: char.age,
            type: 'finance',
            title:
              action === 'sell'
                ? `Exit Bisnis: ${b.name}`
                : action === 'ipo'
                  ? `IPO Bursa: ${b.name} Tbk`
                  : `Ekspansi Bisnis: ${b.name}`,
            detail: msg,
            mood: 'good',
          },
          ...state.timeline,
        ]
      : state.timeline,
  };
}

// ===== VIP COLLEAGUE NETWORKING (PRESIDEN, GUBERNUR, MENTERI, KONGLOMERAT) =====

export function networkVipColleague(state: GameState): GameState {
  const char0 = state.character;
  const check = canNetworkVipColleague(char0);
  if (!check.ok) {
    return { ...state, lastActionFeedback: check.reason ?? 'Syarat jejaring VIP belum terpenuhi.' };
  }
  const friends = [...(char0.friends ?? [])];
  if (friends.length >= 14) {
    return { ...state, lastActionFeedback: 'Daftar kontak teman & kolega sudah penuh (maks 14 kontak).' };
  }
  if (char0.money < check.cost) {
    return { ...state, lastActionFeedback: `Dana jamuan/forum elit tidak cukup (butuh $${check.cost.toLocaleString()}).` };
  }

  return guardedAction(state, 'social:vip_network', 1, 'Jejaring Kolega VIP', () => {
    const country = state.countries[char0.countryId];
    const vip = generateVipColleague(char0, country);
    const char = {
      ...char0,
      money: char0.money - check.cost,
      reputation: clamp(char0.reputation + 2, 0, 100),
      prestige: clamp((char0.prestige ?? 10) + 2, 0, 100),
      friends: [vip, ...friends].slice(0, 14),
    };
    const msg = `Jejaring Elit berhasil! Anda kini berteman & berkolega dengan ${vip.name} (${vip.jobTitle}).`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'politics',
          title: `Kolega VIP Baru: ${vip.jobTitle}`,
          detail: msg,
          mood: 'good',
        },
        ...state.timeline,
      ],
    };
  });
}

// ===== TWO-WAY ROMANCE & HOT SCANDAL ACTIONS =====

export function initiateSecretAffair(state: GameState, friendId: string): GameState {
  const char0 = state.character;
  if (char0.age < 18) {
    return { ...state, lastActionFeedback: 'Aksi ini hanya tersedia mulai usia 18 tahun.' };
  }
  const fr = (char0.friends ?? []).find((f) => f.id === friendId);
  if (!fr) return state;
  const affairs = [...(char0.secretAffairs ?? [])];
  if (affairs.some((a) => a.npcId === friendId)) {
    return { ...state, lastActionFeedback: `Anda sudah menjalin hubungan rahasia dengan ${fr.name}.` };
  }
  if (affairs.length >= 2) {
    return { ...state, lastActionFeedback: 'Maksimal 2 hubungan rahasia aktif sekaligus.' };
  }

  const isEliteTarget = Boolean(fr.isVipColleague);
  if (isEliteTarget) {
    const qualified =
      fr.closeness >= 60 &&
      (char0.reputation >= 55 || (char0.prestige ?? 0) >= 30 || char0.looks >= 70);
    if (!qualified) {
      return {
        ...state,
        lastActionFeedback: `Tokoh elit seperti ${fr.name} sulit didekati! Butuh Akrab ≥ 60% dan (Rep ≥ 55, Prestise ≥ 30, atau Penampilan ≥ 70).`,
      };
    }
  }

  const acceptChance = isEliteTarget
    ? clamp(0.12 + (fr.closeness * 0.25 + fr.attraction * 0.25 + char0.looks * 0.2 + (char0.prestige ?? 10) * 0.2) / 180, 0.12, 0.52)
    : fr.isDiscreetStaff
      ? clamp(0.45 + (fr.closeness * 0.3 + char0.looks * 0.2) / 120, 0.45, 0.85)
      : clamp(0.22 + (fr.closeness * 0.3 + fr.attraction * 0.35 + char0.looks * 0.25) / 150, 0.16, 0.78);
  const char = { ...char0 };
  if (Math.random() < acceptChance) {
    const newAffair = {
      id: `aff_${uid()}`,
      npcId: fr.id,
      name: fr.name,
      roleLabel: fr.jobTitle,
      closeness: clamp(fr.closeness + 10, 50, 95),
      passion: isEliteTarget ? 35 : 48,
      stage: 1 as const,
      isDiscreetStaff: Boolean(fr.isDiscreetStaff),
      heatRisk: fr.isDiscreetStaff ? 6 : char0.partner ? (isEliteTarget ? 28 : 22) : 12,
      startedYear: state.currentYear,
      lastSeenYear: state.currentYear,
      isVip: fr.isVipColleague,
    };
    char.secretAffairs = [newAffair, ...affairs];
    char.happiness = clamp(char.happiness + 8, 0, 100);
    const msg = fr.isDiscreetStaff
      ? `Kode rahasia dengan ${fr.name} (${fr.jobTitle}) bersambut! Karena ia staf pribadimu, hubungan ini jauh lebih tertutup & sulit terlacak.`
      : isEliteTarget
        ? `Tahap 1 (Godaan & Kode Rahasia) dimulai dengan tokoh elit ${fr.name}! Bangun gairah perlahan untuk naik ke tahap hubungan gelap penuh.`
        : `Tahap 1 (Godaan Rahasia) dimulai dengan ${fr.name} (${fr.jobTitle})!`;
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        {
          id: uid(),
          year: state.currentYear,
          age: char.age,
          type: 'decision',
          title: `Kode Rahasia: ${fr.name}`,
          detail: msg,
          mood: 'neutral',
        },
        ...state.timeline,
      ],
    };
  }

  char.reputation = clamp(char.reputation - 4, 0, 100);
  char.stress = clamp(char.stress + 6, 0, 100);
  const failMsg = `${fr.name} menolak keras ajakan hubungan rahasia Anda! Suasana jadi canggung (Rep -4, Stres +6).`;
  return {
    ...state,
    character: char,
    lastActionFeedback: failMsg,
  };
}

export function secretAffairAction(
  state: GameState,
  affairId: string,
  action: 'rendezvous' | 'rendezvous_wild' | 'leverage_favor' | 'hush_money' | 'end'
): GameState {
  const char0 = state.character;
  const list = (char0.secretAffairs ?? []).map((a) => ({ ...a }));
  const idx = list.findIndex((a) => a.id === affairId);
  if (idx < 0) return state;

  const af = list[idx];
  const char = { ...char0, secretAffairs: list };
  let msg = '';
  let pendingScandal = state.pendingScandalEvent ?? null;

  if (action === 'rendezvous' || action === 'rendezvous_wild') {
    const isWild = action === 'rendezvous_wild';
    const cost = af.isVip ? (isWild ? 6000 : 4500) : (isWild ? 2500 : 1800);
    if (char.money < cost) {
      return { ...state, lastActionFeedback: `Dana kencan rahasia tidak cukup (butuh $${cost.toLocaleString()}).` };
    }
    char.money -= cost;
    char.happiness = clamp(char.happiness + (isWild ? 22 : 14), 0, 100);
    char.stress = clamp(char.stress - (isWild ? 15 : 10), 0, 100);
    af.closeness = clamp(af.closeness + (isWild ? 14 : 10), 0, 100);
    af.passion = clamp((af.passion ?? 45) + (isWild ? 24 : 14), 0, 100);
    af.stage = af.passion >= 85 ? 3 : af.passion >= 55 ? 2 : 1;
    const rawHeatGain = isWild ? randRange(22, 32) : randRange(12, 18);
    const finalHeatGain = af.isDiscreetStaff ? Math.max(2, Math.round(rawHeatGain * 0.35)) : rawHeatGain;
    af.heatRisk = clamp(af.heatRisk + finalHeatGain, 0, 100);
    af.lastSeenYear = state.currentYear;

    // Pregnancy roll (based on fertility & safe vs wild/unprotected)
    const effFert = getEffectiveFertility(char.age, char.fertility ?? 78);
    const pregChance = isWild
      ? clamp((effFert / 100) * 0.48, 0.05, 0.52)
      : clamp((effFert / 100) * 0.045, 0.01, 0.05);
    const gotPregnant = Math.random() < pregChance;

    const staffNarratives = [
      `Pintu ruang kerja pribadi dikunci dari dalam usai jam kantor. ${af.name} mematikan interkom, melepas jasnya perlahan, dan kalian larut dalam malam panas penuh bisikan nakal tanpa ada satu pun staf lain yang curiga.`,
      `Saat dinas luar kota, ${af.name} sengaja memesan kamar terhubung (connecting room). Begitu agenda selesai, kalian langsung b*** di balik pintu tertutup—aman dari kamera dan gosip.`,
      `Di ruang istirahat privat di balik ruang rapat, ${af.name} mengunci akses kartu VIP lalu menarik dasimu dengan tatapan liar: "Jadwal Bapak/Ibu kosong 2 jam... kita habiskan di sini saja."`,
      `${af.name} menghapus seluruh jejak reservasi hotel atas nama samaran; di dalam suite kedap suara itu, kalian melepaskan penat dengan kemesraan yang b*** dan sangat rahasia.`,
    ];
    const safeNarratives = [
      `Kalian menyelinap lewat lift VIP ke suite lantai atas, menyesap anggur sambil memandang lampu kota, lalu larut dalam obrolan mesra dan pelukan hangat hingga dini hari.`,
      `Di villa tepi tebing yang sepi, ${af.name} mematikan semua ponsel. Kalian makan malam diterangi lilin, berdansa pelan di balkon, lalu menghabiskan malam penuh bisikan mesra.`,
      `Pertemuan dimulai sebagai "rapat tertutup" di lounge hotel bintang lima, sebelum pintu kamar terkunci dan suasana berubah menjadi malam intim yang penuh tawa dan kehangatan.`,
      `Kalian kabur ke resor pegunungan berkabut dengan nama samaran—berendam air hangat berdua, saling curhat soal tekanan hidup, dan menikmati malam yang terasa lepas dari dunia.`,
      `Di ruang privat restoran mewah lalu lanjut ke apartemen rahasia, ${af.name} menggenggam tanganmu erat; kalian menghabiskan malam yang tenang, romantis, dan penuh gairah terkendali.`,
      `${af.isVip ? 'Dengan pengawalan minim di penthouse eksklusif, ' : 'Di kamar hotel butik pinggir kota, '}kalian menikmati makan malam privat dan momen intim yang membuat penat berbulan-bulan menguap seketika.`,
    ];
    const wildNarratives = [
      `Begitu pintu penthouse tertutup, ${af.name} langsung menarikmu dalam ciuman panjang tanpa menunggu makan malam—kalian larut dalam malam liar penuh gairah tanpa pengaman hingga matahari nyaris terbit.`,
      `Di yacht pribadi di tengah laut lepas, adrenalin dan desir ombak membuat kalian lupa batas; malam itu berubah menjadi pelarian paling b*** dan nekat sepanjang hubungan kalian.`,
      `Suasana di balik pintu suite kepresidenan memanas cepat—musik pelan, sampanye, dan sentuhan penuh keberanian membuat kalian tenggelam dalam malam liar yang mengabaikan segala risiko.`,
      `Di kabin kaca tersembunyi di tengah hutan, hujan deras di luar justru membakar suasana di dalam; kalian melewati malam tanpa batas dengan gairah yang meledak-ledak.`,
      `Usai acara gala malam, kalian menyelinap ke kamar lantai 40 dengan jantung berdegup kencang; ketegangan takut ketahuan malah memicu malam panas yang benar-benar liar dan tak terlupakan.`,
      `${af.name} menyewa seluruh lantai atas vila pribadi—tanpa sekat, tanpa pengaman, kalian menghabiskan malam penuh adrenalin dan kemesraan intens yang meninggalkan jejak sulit dilupakan.`,
    ];
    const pickedScene = af.isDiscreetStaff
      ? staffNarratives[Math.floor(Math.random() * staffNarratives.length)]
      : isWild
        ? wildNarratives[Math.floor(Math.random() * wildNarratives.length)]
        : safeNarratives[Math.floor(Math.random() * safeNarratives.length)];

    if (gotPregnant) {
      af.heatRisk = clamp(af.heatRisk + 20, 0, 100);
      pendingScandal = {
        id: `preg_${uid()}`,
        kind: 'affair_pregnancy',
        year: state.currentYear,
        badge: 'Kehamilan Hubungan Gelap!',
        title: `Gawat! Hubungan Panas dengan ${af.name} Berujung Kehamilan!`,
        description: `${pickedScene} Beberapa pekan kemudian, hasil tes menunjukkan positif hamil! ${char.partner ? `Jika ${char.partner.name} atau media mengetahui ini, rumah tangga dan reputasi Anda bisa hancur seketika.` : 'Kabar ini bisa meledak jadi skandal besar jika tidak segera diputuskan.'}`,
        npcId: af.npcId,
        npcName: af.name,
        npcRole: af.roleLabel,
        affairId: af.id,
        isVip: af.isVip,
        options: [
          {
            id: 'acknowledge_child',
            label: 'Akui Anak & Tanggung Jawab Penuh ($15K)',
            hint: 'Anak resmi masuk keluarga; jika punya pasangan/pejabat, langsung meledak jadi berita & risiko cerai!',
            tone: 'primary',
          },
          {
            id: 'secret_support',
            label: 'Sembunyikan & Biayai Diam-Diam ($35K)',
            hint: 'Anak tetap lahir & dirawat rahasia, tapi Risiko Skandal +30% (bom waktu pemerasan!)',
            tone: 'neutral',
          },
          {
            id: 'deny_cut',
            label: 'Sangkal & Lepas Tanggung Jawab',
            hint: 'Putus hubungan; Etika -18 & peluang 55% skandal tes DNA dibongkar ke media!',
            tone: 'danger',
          },
        ],
      };
      msg = `${pickedScene} — KABAR KEHAMILAN! Segera ambil keputusan.`;
    } else {
      msg = isWild
        ? `${pickedScene} (-$${cost.toLocaleString()} · Bahagia +22 · Gairah 🔥${af.passion}% · Risiko Skandal ${af.heatRisk}%)`
        : `${pickedScene} (-$${cost.toLocaleString()} · Bahagia +14 · Gairah 🔥${af.passion}% · Risiko Skandal ${af.heatRisk}%)`;
    }
  } else if (action === 'leverage_favor') {
    if (af.lastLeverageYear === state.currentYear) {
      return { ...state, lastActionFeedback: `Anda sudah memanfaatkan koneksi ${af.name} tahun ini. Tunggu tahun depan.` };
    }
    af.lastLeverageYear = state.currentYear;
    const passionMult = (af.passion ?? 60) >= 80 ? 1.5 : 1;
    const role = af.roleLabel.toLowerCase();
    const isTycoon = /forbes|konglomerat|pengusaha|bos|properti|energi/.test(role);
    const isPolitician = /presiden|gubernur|menteri|wali kota|parlemen|dprd|jenderal|politisi|staf ahli|kepala/.test(role);
    const isMedia = /media|artis|kreator|jurnalis/.test(role);

    if (isTycoon) {
      const cashGift = Math.round(randRange(18000, 45000) * passionMult);
      char.money += cashGift;
      if ((char.personalBusinesses ?? []).length > 0) {
        char.personalBusinesses = (char.personalBusinesses ?? []).map((b) => ({
          ...b,
          valuation: Math.round(b.valuation * 1.06),
        }));
      }
      af.heatRisk = clamp(af.heatRisk + 16, 0, 100);
      msg = `${af.name} menyalurkan hadiah mewah & suntikan dana rahasia +$${cashGift.toLocaleString()}${passionMult > 1 ? ' (Bonus Gairah 1.5×!)' : ''}! Risiko Bocor kini ${af.heatRisk}%.`;
    } else if (isPolitician) {
      const perfGain = Math.round(12 * passionMult);
      const partyGain = Math.round(10 * passionMult);
      char.careerPerformance = clamp((char.careerPerformance ?? 50) + perfGain, 0, 100);
      char.partyInfluence = clamp((char.partyInfluence ?? 20) + partyGain, 0, 100);
      if (char.activeCoalition) {
        char.activeCoalition = {
          ...char.activeCoalition,
          satisfaction: clamp(char.activeCoalition.satisfaction + Math.round(10 * passionMult), 0, 100),
        };
      }
      if (char.stateBudget) {
        char.stateBudget = {
          ...char.stateBudget,
          auditRisk: clamp(char.stateBudget.auditRisk - 8, 5, 100),
        };
      }
      af.heatRisk = clamp(af.heatRisk + 18, 0, 100);
      msg = `Jalur orang dalam dari ${af.name} bekerja! Kinerja +${perfGain}, Pengaruh Partai +${partyGain}${char.activeCoalition ? ', Koalisi menguat' : ''}${passionMult > 1 ? ' (Bonus Gairah 1.5×!)' : ''}. Risiko Bocor ${af.heatRisk}%.`;
    } else if (isMedia) {
      const repGain = Math.round(6 * passionMult);
      const presGain = Math.round(5 * passionMult);
      char.reputation = clamp(char.reputation + repGain, 0, 100);
      char.prestige = clamp((char.prestige ?? 10) + presGain, 0, 100);
      af.heatRisk = clamp(af.heatRisk + 14, 0, 100);
      msg = `${af.name} mendongkrak panggung & citra Anda di balik layar! Rep +${repGain}, Prestise +${presGain}${passionMult > 1 ? ' (1.5×)' : ''}. Risiko Bocor ${af.heatRisk}%.`;
    } else {
      const perfGain = Math.round(8 * passionMult);
      const tipAsset = MARKETS_DATA[Math.floor(Math.random() * MARKETS_DATA.length)];
      char.careerPerformance = clamp((char.careerPerformance ?? 50) + perfGain, 0, 100);
      char.smarts = clamp(char.smarts + 2, 0, 100);
      char.stress = clamp(char.stress - 10, 0, 100);
      af.heatRisk = clamp(af.heatRisk + 10, 0, 100);
      msg = `${af.name} memberi dukungan penuh & bocoran riset pasar (${tipAsset?.name ?? 'Saham'})! Kinerja +${perfGain}, Smarts +2, Stres -10. Risiko Bocor ${af.heatRisk}%.`;
    }
  } else if (action === 'hush_money') {
    const cost = af.isVip ? 18000 : 8000;
    if (char.money < cost) {
      return { ...state, lastActionFeedback: `Dana pengamanan tidak cukup (butuh $${cost.toLocaleString()}).` };
    }
    char.money -= cost;
    af.heatRisk = clamp(af.heatRisk - 28, 5, 100);
    msg = `Anda membayar pengamanan & uang tutup mulut (-$${cost.toLocaleString()}). Risiko skandal dengan ${af.name} turun ke ${af.heatRisk}%.`;
  } else {
    char.secretAffairs = list.filter((x) => x.id !== affairId);
    char.stress = clamp(char.stress + 3, 0, 100);
    // High-passion obsessive breakup risk (35% chance to leak scandal out of heartbreak!)
    if ((af.passion ?? 60) >= 80 && Math.random() < 0.35 && !pendingScandal) {
      pendingScandal = {
        id: `brk_${uid()}`,
        kind: 'hot_scandal_leak',
        year: state.currentYear,
        badge: 'Balas Dendam Sakit Hati!',
        title: `${af.name} Murka Diputuskan & Membocorkan Bukti Hubungan Panas!`,
        description: `Karena Gairah masih membara (${af.passion}%), ${af.name} (${af.roleLabel}) tidak terima diputuskan begitu saja dan langsung menyebarkan tangkapan layar chat mesra kalian ke media!`,
        npcId: af.npcId,
        npcName: af.name,
        npcRole: af.roleLabel,
        affairId: af.id,
        isVip: af.isVip,
        options: [
          {
            id: 'apologize_cut',
            label: 'Minta Maaf Terbuka & Redam Isu',
            hint: 'Rep -10, Etika -8, segera tutup lembaran lama',
            tone: 'primary',
          },
          {
            id: 'pr_spin',
            label: 'Sewa Tim PR Krisis ($18K)',
            hint: 'Redam pemberitaan media sebelum makin liar (Rep -6)',
            tone: 'neutral',
          },
          {
            id: 'brazen_embrace',
            label: 'Abaikan & Tantang Balik di Media',
            hint: 'Rep -18, Heat +14, risiko perceraian sangat tinggi!',
            tone: 'danger',
          },
        ],
      };
      msg = `${af.name} sakit hati karena diputuskan saat Gairah tinggi dan langsung membocorkan skandal kalian!`;
    } else {
      msg = `Anda mengakhiri hubungan rahasia dengan ${af.name}. Risiko skandal dari hubungan ini mereda.`;
    }
  }

  return {
    ...state,
    character: char,
    pendingScandalEvent: pendingScandal,
    lastActionFeedback: msg,
    timeline:
      action === 'rendezvous' || action === 'rendezvous_wild'
        ? [
            {
              id: uid(),
              year: state.currentYear,
              age: char.age,
              type: 'decision',
              title: action === 'rendezvous_wild' ? `🔥 Malam Liar Bersama ${af.name}` : `Malam Panas Bersama ${af.name}`,
              detail: msg,
              mood: 'neutral',
            },
            ...state.timeline,
          ]
        : state.timeline,
  };
}

export function resolveScandalEvent(state: GameState, optionId: string): GameState {
  const ev = state.pendingScandalEvent;
  if (!ev) return state;

  const country = state.countries[state.character.countryId];
  const char = {
    ...state.character,
    partner: state.character.partner ? { ...state.character.partner } : null,
    secretAffairs: (state.character.secretAffairs ?? []).map((a) => ({ ...a })),
    socialMedia: state.character.socialMedia ? { ...state.character.socialMedia } : undefined,
  };
  let nextNews = state.news ?? [];
  let msg = '';
  let mood: 'good' | 'bad' | 'neutral' = 'neutral';

  const triggerPublicExplosion = (headline: string, severe: boolean) => {
    const repDrop = severe ? 18 : 10;
    const appDrop = severe ? 16 : 9;
    char.reputation = clamp(char.reputation - repDrop, 0, 100);
    char.publicEthics = clamp((char.publicEthics ?? 75) - (severe ? 16 : 8), 0, 100);
    char.heat = clamp(char.heat + (severe ? 14 : 6), 0, 100);
    if (char.approvalRating !== undefined) {
      char.approvalRating = clamp(char.approvalRating - appDrop, 0, 100);
    }
    const art: NewsArticle = {
      id: `news_${uid()}`,
      year: state.currentYear,
      kind: 'current',
      category: char.careerId === 'politician' ? 'politics' : 'public',
      headline,
      summary: `Skandal hubungan panas melibatkan ${char.name} dan ${ev.npcName} (${ev.npcRole}) menjadi perbincangan nasional.`,
      source: getCountryFlavor(country.id).newspaperTitle,
    };
    nextNews = [art, ...nextNews].slice(0, 16);
    const spill = applyNewsToSocialSpillover(char, state.currentYear, headline, false);
    if (char.partner) {
      char.partner.affection = clamp(char.partner.affection - (severe ? 45 : 28), 0, 100);
      if (char.partner.affection <= 15 || (severe && Math.random() < 0.65)) {
        const alimony = char.partner.status === 'married' ? Math.round(Math.max(0, char.money) * 0.25) : 0;
        char.money -= alimony;
        const exName = char.partner.name;
        char.partner = null;
        return `${spill.note} ${exName} menggugat pisah/cerai karena skandal panas${alimony > 0 ? ` (gono-gini -$${alimony.toLocaleString()})` : ''}!`;
      }
    }
    return spill.note;
  };

  if (ev.kind === 'npc_advance') {
    if (optionId === 'accept_affair') {
      char.secretAffairs = [
        {
          id: `aff_${uid()}`,
          npcId: ev.npcId,
          name: ev.npcName,
          roleLabel: ev.npcRole,
          closeness: 72,
          heatRisk: char.partner ? 30 : 18,
          startedYear: state.currentYear,
          lastSeenYear: state.currentYear,
          isVip: ev.isVip,
        },
        ...char.secretAffairs,
      ].slice(0, 2);
      char.happiness = clamp(char.happiness + 10, 0, 100);
      msg = `Anda menyambut godaan ${ev.npcName} (${ev.npcRole}) dan memulai hubungan rahasia! Bahagia +10, risiko skandal panas mulai berjalan.`;
    } else if (optionId === 'flirt_back_safe') {
      char.happiness = clamp(char.happiness + 4, 0, 100);
      msg = `Anda membalas pesan ${ev.npcName} secara menggoda namun tetap menjaga jarak aman (Bahagia +4).`;
      mood = 'good';
    } else {
      char.publicEthics = clamp((char.publicEthics ?? 75) + 5, 0, 100);
      char.reputation = clamp(char.reputation + 2, 0, 100);
      msg = `Anda menolak tegas godaan ${ev.npcName} dan menjaga integritas pribadi (Etika +5, Rep +2).`;
      mood = 'good';
    }
  } else if (ev.kind === 'extortion') {
    if (optionId === 'pay_hush') {
      char.money -= 25000;
      char.secretAffairs = char.secretAffairs.map((a) =>
        a.id === ev.affairId ? { ...a, heatRisk: clamp(a.heatRisk - 30, 5, 100) } : a
      );
      msg = `Anda membayar uang tutup mulut -$25.000. Foto mesra dengan ${ev.npcName} ditarik dari peredaran.`;
    } else if (optionId === 'deny_counter') {
      if (Math.random() < 0.45) {
        char.stress = clamp(char.stress + 8, 0, 100);
        msg = `Bantahan tegas & somasi Anda berhasil mematahkan pemerasan! Isu tidak jadi menyebar.`;
        mood = 'good';
      } else {
        const extra = triggerPublicExplosion(
          `SKANDAL PANAS! Foto Mesra ${char.name} & ${ev.npcName} Bocor Setelah Tolak Pemerasan`,
          true
        );
        msg = `Pemeras membocorkan seluruh bukti ke media! Skandal panas meledak nasional!${extra}`;
        mood = 'bad';
      }
    } else {
      char.secretAffairs = char.secretAffairs.filter((a) => a.id !== ev.affairId);
      const extra = triggerPublicExplosion(
        `${char.name} Akui Hubungan Rahasia dengan ${ev.npcName} & Minta Maaf`,
        false
      );
      msg = `Anda mengakui dan memutus hubungan dengan ${ev.npcName} agar pemerasan berhenti.${extra}`;
      mood = 'bad';
    }
  } else if (ev.kind === 'hot_scandal_leak') {
    if (optionId === 'apologize_cut') {
      char.secretAffairs = char.secretAffairs.filter((a) => a.id !== ev.affairId);
      const extra = triggerPublicExplosion(
        `Viral Skandal Panas: ${char.name} Minta Maaf Terbuka Soal ${ev.npcName}`,
        false
      );
      msg = `Anda meminta maaf terbuka dan memutus hubungan dengan ${ev.npcName}.${extra}`;
      mood = 'bad';
    } else if (optionId === 'pr_spin') {
      char.money -= 18000;
      char.reputation = clamp(char.reputation - 6, 0, 100);
      char.secretAffairs = char.secretAffairs.map((a) =>
        a.id === ev.affairId ? { ...a, heatRisk: clamp(a.heatRisk - 20, 10, 100) } : a
      );
      msg = `Tim PR Krisis (-$18.000) berhasil meredam sebagian besar kegaduhan media soal ${ev.npcName} (Rep -6).`;
    } else {
      const extra = triggerPublicExplosion(
        `HEBOH! ${char.name} Acuhkan Kritik & Pertahankan Skandal Panas Bersama ${ev.npcName}`,
        true
      );
      msg = `Sikap tak peduli Anda memicu badai kritik publik dan media sosial!${extra}`;
      mood = 'bad';
    }
  } else if (ev.kind === 'affair_pregnancy') {
    char.children = [...(char.children ?? [])];
    if (optionId === 'acknowledge_child') {
      char.money -= 15000;
      const newborn = createChildForCharacter(char, ev.npcName);
      char.secretAffairs = char.secretAffairs.map((a) =>
        a.id === ev.affairId ? { ...a, hasSecretChild: true, heatRisk: clamp(a.heatRisk + 15, 0, 100) } : a
      );
      const extra =
        char.partner || char.reputation >= 50
          ? triggerPublicExplosion(
              `GEGER! ${char.name} Akui Anak Hasil Hubungan Gelap dengan ${ev.npcName}`,
              Boolean(char.partner)
            )
          : '';
      msg = `Anda mengakui anak hasil hubungan gelap bersama ${ev.npcName} — ${newborn.name} resmi masuk daftar anak Anda (-$15.000).${extra}`;
      mood = char.partner ? 'bad' : 'neutral';
    } else if (optionId === 'secret_support') {
      char.money -= 35000;
      const newborn = createChildForCharacter(char, ev.npcName);
      char.secretAffairs = char.secretAffairs.map((a) =>
        a.id === ev.affairId ? { ...a, hasSecretChild: true, heatRisk: clamp(a.heatRisk + 30, 0, 100) } : a
      );
      msg = `Anda membiayai persalinan & nafkah diam-diam (-$35.000). ${newborn.name} lahir secara rahasia, namun Risiko Skandal melonjak +30%!`;
    } else {
      char.secretAffairs = char.secretAffairs.filter((a) => a.id !== ev.affairId);
      char.publicEthics = clamp((char.publicEthics ?? 75) - 18, 0, 100);
      if (Math.random() < 0.55) {
        const extra = triggerPublicExplosion(
          `SKANDAL TES DNA! ${ev.npcName} Bongkar ${char.name} Lepas Tanggung Jawab Atas Kehamilan`,
          true
        );
        msg = `${ev.npcName} murka dan membongkar bukti kehamilan serta tuntutan tes DNA ke media nasional!${extra}`;
        mood = 'bad';
      } else {
        msg = `Anda menyangkal dan memutus kontak dengan ${ev.npcName} (Etika -18). Untuk sementara ia memilih bungkam.`;
      }
    }
  }

  return {
    ...state,
    character: char,
    news: nextNews,
    pendingScandalEvent: null,
    lastActionFeedback: msg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'decision',
        title: ev.badge,
        detail: msg,
        mood,
      },
      ...state.timeline,
    ],
  };
}

export function executeLegacyVendetta(
  state: GameState,
  vendettaId: string,
  method: 'legal_expose' | 'ruin_empire' | 'blood_revenge' | 'forgive'
): GameState {
  const char0 = state.character;
  if (char0.age < 18) {
    return { ...state, lastActionFeedback: 'Anda baru bisa menuntaskan pembalasan dendam keluarga mulai usia 18 tahun.' };
  }
  const list = (char0.legacyVendettas ?? []).map((v) => ({ ...v }));
  const idx = list.findIndex((v) => v.id === vendettaId && !v.resolved);
  if (idx < 0) return state;

  const v = list[idx];
  const char = { ...char0, legacyVendettas: list };
  let msg = '';
  let mood: 'good' | 'bad' | 'neutral' = 'neutral';

  if (method === 'forgive') {
    v.resolved = true;
    char.publicEthics = clamp((char.publicEthics ?? 75) + 10, 0, 100);
    char.stress = clamp(char.stress - 8, 0, 100);
    char.happiness = clamp(char.happiness + 6, 0, 100);
    msg = `Anda memilih memaafkan ${v.targetName} dan memutus rantai dendam ${v.victimRelation} (${v.victimName}). Etika +10, Stres -8.`;
    mood = 'good';
  } else if (method === 'legal_expose') {
    const cost = 12000;
    if (char.money < cost) return { ...state, lastActionFeedback: `Dana investigasi hukum tidak cukup (butuh $${cost.toLocaleString()}).` };
    char.money -= cost;
    const odds = clamp(0.4 + (char.smarts * 0.35 + char.reputation * 0.35) / 140, 0.35, 0.88);
    if (Math.random() < odds) {
      v.resolved = true;
      char.reputation = clamp(char.reputation + 12, 0, 100);
      char.prestige = clamp((char.prestige ?? 10) + 10, 0, 100);
      char.happiness = clamp(char.happiness + 15, 0, 100);
      msg = `KEADILAN TEGAK! Bukti kejahatan ${v.targetName} terhadap ${v.victimRelation} Anda (${v.victimName}) terbongkar di pengadilan! Rep +12, Prestise +10, Bahagia +15.`;
      mood = 'good';
    } else {
      char.stress = clamp(char.stress + 8, 0, 100);
      msg = `Gugatan hukum terhadap ${v.targetName} kandas karena pengaruh kuat mereka (-$${cost.toLocaleString()}). Anda bisa mencoba lagi.`;
      mood = 'bad';
    }
  } else if (method === 'ruin_empire') {
    const cost = 25000;
    if (char.money < cost) return { ...state, lastActionFeedback: `Dana operasi penghancuran karier/bisnis tidak cukup (butuh $${cost.toLocaleString()}).` };
    char.money -= cost;
    const odds = clamp(0.45 + (char.reputation * 0.4 + char.smarts * 0.25) / 130, 0.4, 0.9);
    if (Math.random() < odds) {
      v.resolved = true;
      char.prestige = clamp((char.prestige ?? 10) + 12, 0, 100);
      char.happiness = clamp(char.happiness + 14, 0, 100);
      char.heat = clamp(char.heat + 6, 0, 100);
      msg = `DENDAM TERBALAS! Anda menghancurkan karier dan aset ${v.targetName} demi membalas ${v.victimRelation} (${v.victimName})! Prestise +12, Bahagia +14, Heat +6.`;
      mood = 'good';
    } else {
      char.heat = clamp(char.heat + 8, 0, 100);
      char.stress = clamp(char.stress + 10, 0, 100);
      msg = `Serangan Anda dipatahkan ${v.targetName} (-$${cost.toLocaleString()}, Heat +8). Dendam belum tuntas!`;
      mood = 'bad';
    }
  } else {
    const cost = 45000;
    if (char.money < cost) return { ...state, lastActionFeedback: `Dana perantara bawah tanah tidak cukup (butuh $${cost.toLocaleString()}).` };
    char.money -= cost;
    const odds = clamp(0.68 + (char.underworldCred ?? 0) * 0.002, 0.65, 0.92);
    char.heat = clamp(char.heat + 24, 0, 100);
    char.publicEthics = clamp((char.publicEthics ?? 75) - 22, 0, 100);
    if (Math.random() < odds) {
      v.resolved = true;
      char.happiness = clamp(char.happiness + 18, 0, 100);
      char.stress = clamp(char.stress - 12, 0, 100);
      msg = `BALAS DENDAM BERDARAH TUNTAS! ${v.targetName} disingkirkan secara permanen demi ${v.victimRelation} (${v.victimName}). Bahagia +18, namun Heat +24 & Etika -22!`;
      mood = 'good';
    } else {
      char.stress = clamp(char.stress + 14, 0, 100);
      msg = `Operasi bawah tanah terhadap ${v.targetName} gagal dan meninggalkan jejak mencurigakan (-$${cost.toLocaleString()}, Heat +24)!`;
      mood = 'bad';
    }
  }

  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      {
        id: uid(),
        year: state.currentYear,
        age: char.age,
        type: 'politics',
        title: `Dendam Generasi: ${v.targetName}`,
        detail: msg,
        mood,
      },
      ...state.timeline,
    ],
  };
}

// ===== FORBES / ELITE WORLD INTERACTIONS =====

export function forbesInteract(
  state: GameState,
  dynastyId: string,
  action: 'joint_venture' | 'vip_connect'
): GameState {
  const char0 = state.character;
  const dynasties = state.forbesDynasties ?? initForbesDynasties(state.currentYear);
  const d = dynasties.find((x) => x.id === dynastyId && x.status !== 'fallen');
  if (!d) return state;

  const netWorth = calculatePlayerNetWorth(state);
  if (action === 'vip_connect') {
    const cost = 12000;
    if (netWorth < 120000 && char0.reputation < 55) {
      return { ...state, lastActionFeedback: 'Butuh Net Worth ≥ $120K atau Reputasi ≥ 55 untuk berkolega dengan tokoh Forbes.' };
    }
    if (char0.money < cost) {
      return { ...state, lastActionFeedback: `Dana jamuan eksklusif kurang (butuh $${cost.toLocaleString()}).` };
    }
    const existing = char0.friends ?? [];
    if (existing.some((f) => f.name === d.currentLeader)) {
      return { ...state, lastActionFeedback: `${d.currentLeader} sudah ada di daftar kolega VIP Anda.` };
    }
    const newVip = {
      id: `vip_forbes_${uid()}`,
      name: d.currentLeader,
      gender: d.gender,
      age: d.age,
      origin: 'work' as const,
      careerId: 'entrepreneur' as const,
      jobTitle: `Bos ${d.companyName} (Forbes)`,
      closeness: 48,
      trust: 50,
      attraction: randRange(25, 65),
      wealth: Math.min(900000, Math.round(d.netWorth * 0.05)),
      debtOwed: 0,
      rebelliousness: 30,
      fertility: 40,
      isOfficialContact: true,
      isVipColleague: true,
    };
    const char = {
      ...char0,
      money: char0.money - cost,
      prestige: clamp((char0.prestige ?? 10) + 4, 0, 100),
      friends: [newVip, ...existing].slice(0, 14),
    };
    const msg = `${d.currentLeader} (${d.companyName}) kini masuk ke daftar Kolega VIP Anda! Prestise +4.`;
    return { ...state, character: char, lastActionFeedback: msg };
  }

  // Joint Venture with Forbes Tycoon
  const cost = 35000;
  if (char0.money < cost) {
    return { ...state, lastActionFeedback: `Modal patungan (Joint Venture) kurang (butuh $${cost.toLocaleString()}).` };
  }
  return guardedAction(state, `forbes:jv:${dynastyId}`, 2, `Joint Venture ${d.companyName}`, () => {
    const char = { ...char0, money: char0.money - cost };
    const win = Math.random() < clamp(0.55 + (char.smarts * 0.25 + char.reputation * 0.2) / 150, 0.45, 0.85);
    if (win) {
      const profit = randRange(52000, 95000);
      char.money += profit;
      char.prestige = clamp((char.prestige ?? 10) + 5, 0, 100);
      char.reputation = clamp(char.reputation + 4, 0, 100);
      const msg = `JOINT VENTURE SUKSES! Proyek bersama ${d.currentLeader} (${d.companyName}) menghasilkan +$${profit.toLocaleString()} (Net +$${(profit - cost).toLocaleString()}, Prestise +5).`;
      return {
        ...state,
        character: char,
        lastActionFeedback: msg,
        timeline: [
          { id: uid(), year: state.currentYear, age: char.age, type: 'finance', title: `Joint Venture: ${d.companyName}`, detail: msg, mood: 'good' },
          ...state.timeline,
        ],
      };
    }
    char.stress = clamp(char.stress + 8, 0, 100);
    const failMsg = `Proyek patungan dengan ${d.companyName} meleset dari target (-$${cost.toLocaleString()}, Stres +8).`;
    return { ...state, character: char, lastActionFeedback: failMsg };
  });
}

export function forbesEliteAction(
  state: GameState,
  action: 'global_forum' | 'philanthropy' | 'political_patron'
): GameState {
  const char0 = state.character;
  const netWorth = calculatePlayerNetWorth(state);
  if (netWorth < 150000 && char0.money < 50000) {
    return { ...state, lastActionFeedback: 'Aksi Dunia Elit terbuka saat Net Worth ≥ $150K atau Kas ≥ $50K.' };
  }

  return guardedAction(state, `forbes:elite:${action}`, 1, 'Aksi Dunia Elit', () => {
    const char = { ...char0 };
    let msg = '';
    if (action === 'global_forum') {
      const cost = 15000;
      if (char.money < cost) return { ...state, lastActionFeedback: `Biaya Forum Global kurang (butuh $${cost.toLocaleString()}).` };
      char.money -= cost;
      char.prestige = clamp((char.prestige ?? 10) + 7, 0, 100);
      char.reputation = clamp(char.reputation + 5, 0, 100);
      char.smarts = clamp(char.smarts + 2, 0, 100);
      msg = 'Anda tampil di Forum Ekonomi Global (Davos-Style)! Prestise +7, Rep +5, Smarts +2.';
    } else if (action === 'philanthropy') {
      const cost = Math.max(20000, Math.round(netWorth * 0.04));
      if (char.money < cost) return { ...state, lastActionFeedback: `Dana yayasan filantropi kurang (butuh $${cost.toLocaleString()}).` };
      char.money -= cost;
      char.heat = clamp(char.heat - 16, 0, 100);
      char.reputation = clamp(char.reputation + 10, 0, 100);
      char.prestige = clamp((char.prestige ?? 10) + 8, 0, 100);
      char.publicEthics = clamp((char.publicEthics ?? 75) + 10, 0, 100);
      msg = `Yayasan Filantropi Anda menyalurkan bantuan pendidikan & kesehatan (-$${cost.toLocaleString()}). Heat -16, Rep +10, Prestise +8, Etika +10!`;
    } else {
      const cost = 40000;
      if (char.money < cost) return { ...state, lastActionFeedback: `Dana sponsor politik kurang (butuh $${cost.toLocaleString()}).` };
      char.money -= cost;
      char.partyInfluence = clamp((char.partyInfluence ?? 20) + 18, 0, 100);
      char.reputation = clamp(char.reputation + 5, 0, 100);
      char.heat = clamp(char.heat + 8, 0, 100);
      msg = `Anda menjadi Patron / Sponsor Politik di balik layar (-$${cost.toLocaleString()}). Pengaruh Partai +18, Rep +5, Heat +8.`;
    }
    return {
      ...state,
      character: char,
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'finance', title: 'Aksi Dunia Elit', detail: msg, mood: 'good' },
        ...state.timeline,
      ],
    };
  });
}

export function hirePersonalAide(state: GameState): GameState {
  const char0 = state.character;
  const isEligible =
    char0.careerTier >= 3 ||
    char0.money >= 100000 ||
    (char0.personalBusinesses?.length ?? 0) >= 1;
  if (!isEligible) {
    return {
      ...state,
      lastActionFeedback: 'Rekrut Ajudan / Sekretaris Pribadi terbuka saat Jenjang Karier ≥ 3, punya Bisnis, atau Kas ≥ $100K.',
    };
  }
  const friends = [...(char0.friends ?? [])];
  if (friends.some((f) => f.isDiscreetStaff)) {
    return { ...state, lastActionFeedback: 'Anda sudah memiliki Ajudan / Sekretaris Pribadi aktif di daftar kontak.' };
  }
  const cost = 6000;
  if (char0.money < cost) {
    return { ...state, lastActionFeedback: `Dana rekrutmen tidak cukup (butuh $${cost.toLocaleString()}).` };
  }
  const gender: 'male' | 'female' = char0.gender === 'male' ? 'female' : 'male';
  const role = char0.careerId === 'politician' ? 'Ajudan Pribadi' : 'Sekretaris Pribadi';
  const aide = {
    id: `aide_${uid()}`,
    name: randomFullName(gender, char0.countryId),
    gender,
    age: clamp(randRange(23, 33), 22, 36),
    origin: 'work' as const,
    careerId: char0.careerId === 'unemployed' ? ('entrepreneur' as const) : char0.careerId,
    jobTitle: role,
    closeness: 62,
    trust: 78,
    attraction: randRange(58, 82),
    wealth: 8000,
    debtOwed: 0,
    rebelliousness: 35,
    fertility: 80,
    isOfficialContact: true,
    isDiscreetStaff: true,
  };
  const char = {
    ...char0,
    money: char0.money - cost,
    stress: clamp(char0.stress - 5, 0, 100),
    friends: [aide, ...friends].slice(0, 14),
  };
  const msg = `${aide.name} resmi direkrut sebagai ${role} Anda (-$${cost.toLocaleString()}). Sangat diskrit & loyal!`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
  };
}

// ===== WEALTH AUTOPILOT, PERSONAL ADVISORS, ANGEL INVESTING & BANK LOANS =====

export function configureWealthAutopilot(
  state: GameState,
  patch: Partial<WealthAutopilotConfig>
): GameState {
  const cur = state.character.wealthAutopilot ?? DEFAULT_AUTOPILOT;
  const next: WealthAutopilotConfig = { ...cur, ...patch };
  return {
    ...state,
    character: { ...state.character, wealthAutopilot: next },
    lastActionFeedback: next.enabled
      ? `Autopilot Investasi AKTIF (${next.strategy.toUpperCase()} · Dana Darurat $${next.reserveCash.toLocaleString()}).`
      : 'Autopilot Investasi dinonaktifkan.',
  };
}

export function togglePersonalAdvisor(
  state: GameState,
  advisorId: PersonalAdvisorId
): GameState {
  const char0 = state.character;
  const def = ADVISOR_CATALOG.find((a) => a.id === advisorId);
  if (!def) return state;
  const cur = [...(char0.hiredAdvisors ?? [])];
  const exists = cur.includes(advisorId);
  if (exists) {
    return {
      ...state,
      character: { ...char0, hiredAdvisors: cur.filter((x) => x !== advisorId) },
      lastActionFeedback: `Kontrak ${def.title} dihentikan.`,
    };
  }
  if (char0.money < def.annualFee) {
    return { ...state, lastActionFeedback: `Dana retainer tahun pertama kurang (butuh $${def.annualFee.toLocaleString()}).` };
  }
  return {
    ...state,
    character: {
      ...char0,
      money: char0.money - def.annualFee,
      hiredAdvisors: [...cur, advisorId],
    },
    lastActionFeedback: `${def.title} resmi aktif (-$${def.annualFee.toLocaleString()}/thn)! ${def.perkShort}.`,
  };
}

export function investAngelStartup(state: GameState, amount: number): GameState {
  const char0 = state.character;
  if (char0.age < 18) return { ...state, lastActionFeedback: 'Minimal usia 18 tahun untuk Angel Investing.' };
  const list = char0.angelInvestments ?? [];
  if (list.length >= 3) return { ...state, lastActionFeedback: 'Maksimal 3 investasi startup aktif bersamaan.' };
  if (char0.money < amount) return { ...state, lastActionFeedback: `Dana tidak cukup (butuh $${amount.toLocaleString()}).` };

  const inv = createAngelInvestment(amount, state.currentYear);
  const char = {
    ...char0,
    money: char0.money - amount,
    angelInvestments: [inv, ...list],
  };
  const msg = `Angel Investing: Menanam $${amount.toLocaleString()} di startup ${inv.startupName} (${inv.sector}). Hasil IPO/Exit dalam ${inv.yearsLeft} tahun!`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'finance', title: `Angel Investing: ${inv.startupName}`, detail: msg, mood: 'neutral' },
      ...state.timeline,
    ],
  };
}

export function bankLoanAction(
  state: GameState,
  action: 'borrow' | 'repay',
  amount: number
): GameState {
  const char0 = state.character;
  const curLoan = char0.bankLoan ?? null;

  if (action === 'borrow') {
    const netWorth = calculatePlayerNetWorth(state);
    const maxLoan = Math.max(25000, Math.round(netWorth * 0.6));
    const currentDebt = curLoan?.principal ?? 0;
    if (currentDebt + amount > maxLoan) {
      return { ...state, lastActionFeedback: `Plafon kredit maksimal Anda $${maxLoan.toLocaleString()} (sisa plafon $${Math.max(0, maxLoan - currentDebt).toLocaleString()}).` };
    }
    const char = {
      ...char0,
      money: char0.money + amount,
      bankLoan: {
        principal: currentDebt + amount,
        annualRate: 0.08,
        takenYear: curLoan?.takenYear ?? state.currentYear,
      },
    };
    return {
      ...state,
      character: char,
      lastActionFeedback: `Kredit Bank cair +$${amount.toLocaleString()} (bunga 8%/thn · total pinjaman $${char.bankLoan.principal.toLocaleString()}).`,
    };
  }

  if (!curLoan || curLoan.principal <= 0) {
    return { ...state, lastActionFeedback: 'Anda tidak memiliki pinjaman bank aktif.' };
  }
  const pay = Math.min(amount, curLoan.principal);
  if (char0.money < pay) {
    return { ...state, lastActionFeedback: `Kas tidak cukup untuk melunasi $${pay.toLocaleString()}.` };
  }
  const left = curLoan.principal - pay;
  return {
    ...state,
    character: {
      ...char0,
      money: char0.money - pay,
      bankLoan: left > 0 ? { ...curLoan, principal: left } : null,
    },
    lastActionFeedback:
      left > 0
        ? `Cicilan pinjaman -$${pay.toLocaleString()} (sisa pokok $${left.toLocaleString()}).`
        : `Pinjaman Bank LUNAS (-$${pay.toLocaleString()})!`,
  };
}

export function signPrenupAgreement(state: GameState): GameState {
  const char0 = state.character;
  if (!(char0.hiredAdvisors ?? []).includes('legal_counsel')) {
    return { ...state, lastActionFeedback: 'Sewa Pengacara Aset (Legal Counsel) terlebih dahulu untuk menyusun Prenup.' };
  }
  if (char0.hasPrenup) {
    return { ...state, lastActionFeedback: 'Perjanjian Pra-Nikah (Prenup) sudah aktif melindungi aset Anda.' };
  }
  return {
    ...state,
    character: { ...char0, hasPrenup: true },
    lastActionFeedback: 'Perjanjian Pra-Nikah (Prenup) resmi disahkan! Aset Anda kini terlindungi dari pembagian gono-gini.',
  };
}



