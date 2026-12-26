export type TimeScale = 'YEAR' | 'QUARTER';

export type CareerId =
  | 'unemployed'
  | 'politician'
  | 'police'
  | 'prosecutor'
  | 'judge'
  | 'military'
  | 'journalist'
  | 'doctor'
  | 'teacher'
  | 'lecturer'
  | 'athlete'
  | 'artist'
  | 'criminal'
  | 'entrepreneur';

export type SocialClass = 'lower' | 'middle' | 'upper';

export type GovernmentType =
  | 'presidential_democracy'
  | 'parliamentary_democracy'
  | 'liberal_republic'
  | 'authoritarian_one_party';

export type LawKey =
  | 'gambling'
  | 'gunOwnership'
  | 'pressFreedom'
  | 'deathPenalty'
  | 'cryptoTrading'
  | 'antiCorruptionAgency';

export interface CountryLaws {
  gambling: boolean;
  gunOwnership: boolean;
  pressFreedom: boolean;
  deathPenalty: boolean;
  cryptoTrading: boolean;
  antiCorruptionAgency: boolean;
}

export interface ParliamentFaction {
  id: string;
  name: string;
  seats: number; // total across factions = 100
  ideology: 'progressive' | 'centrist' | 'conservative' | 'nationalist' | 'oligarch';
  loyalty: number; // 0-100 loyalty to player when in power
}

export type MinisterPortfolio = 'hukum' | 'keuangan' | 'pertahanan' | 'kesehatan' | 'komunikasi';

export interface PresidentProfile {
  name: string;
  leaderTitle?: string; // 'Presiden' | 'Perdana Menteri' | 'Presiden Federal' | 'Ketua Partai'
  termYear: number; // 1..termLength
  termLength?: number; // 4, 5, atau 8
  technocratWeight: number; // 0-100
  innerCircleWeight: number; // 0-100
  popularityWeight: number; // 0-100
  neededPortfolio: MinisterPortfolio;
  styleLabel: string;
}

export interface ActiveCase {
  id: string;
  careerId: CareerId;
  title: string;
  description: string;
  sourceLabel: string;
  progress: number; // 0-100
  stepsLeft: number;
  difficulty: number; // 1-3
  bribeOffered?: boolean;
  bribeAmount?: number;
}

export interface PendingPoliticalOffer {
  id: string;
  kind: 'minister' | 'vp_running_mate' | 'mayor_running_mate';
  presidentName: string;
  portfolio?: MinisterPortfolio;
  portfolioTitle?: string;
  title: string;
  description: string;
  coalitionBonus?: number;
}

export interface Country {
  id: string;
  name: string;
  flag: string;
  tagline: string;
  governmentType: GovernmentType;
  currencySymbol: string;
  laws: CountryLaws;
  economy: {
    taxRate: number; // 0.05 - 0.55
    inheritanceTax: number; // 0.0 - 0.4
    inflation: number; // 0.01 - 0.15
    costOfLiving: number; // annual base cost
    healthcareSubsidy: number; // 0-100
    educationSubsidy: number; // 0-100
    businessClimate: number; // 0-100
    gdpGrowth: number; // -0.05 to 0.08
  };
  politics: {
    stability: number; // 0-100
    publicTrust: number; // 0-100
    ruleOfLaw: number; // 0-100
    corruption: number; // 0-100
    factions: ParliamentFaction[];
    presidentialTermYears?: number; // default 5, berubah permanen bila Amandemen Perpanjangan Masa Jabatan disahkan
  };
  president?: PresidentProfile;
}

export interface CareerTier {
  tier: number;
  title: string;
  salary: number; // annual gross
  minSmarts: number;
  minReputation?: number;
  minAge?: number;
  maxAge?: number;
  isSidekick?: boolean; // e.g., Wakil Bupati, Wakil Gubernur, Wakil Presiden
  isHeadOfState?: boolean; // Presiden / PM
  isPoliticalOffice?: boolean;
  isAppointive?: boolean; // ditunjuk Presiden (Menteri), bukan pemilu
  stressPerYear: number;
  reputationPerYear: number;
  heatPerYear?: number;
}

export interface CareerAction {
  id: string;
  label: string;
  description: string;
  minTier?: number;
  maxTier?: number;
  allowedTiers?: number[];
  cost?: number;
  isIllegal?: boolean;
  difficulty?: 'rutin' | 'menengah' | 'tinggi';
  statCheck?: 'smarts' | 'health' | 'reputation' | 'fitness';
  isMajorIssue?: boolean;
  riskHint: string;
  effects: {
    money?: [number, number];
    health?: [number, number];
    happiness?: [number, number];
    smarts?: [number, number];
    stress?: [number, number];
    reputation?: [number, number];
    heat?: [number, number];
    addFlag?: string;
  };
  failChanceBase?: number; // 0-1
  failText?: string;
  successText: string;
}

export interface CareerTransitionRule {
  fromCareer: CareerId | 'any';
  minFromTier?: number;
  targetTier: number;
  minReputation?: number;
  minSmarts?: number;
  minMoney?: number;
  maxHeat?: number;
  requiresCorruptionAbove?: number;
  label: string;
  description: string;
}

export interface CareerDefinition {
  id: CareerId;
  name: string;
  cluster: 'law_security' | 'politics' | 'public_media' | 'economy_underground';
  description: string;
  entryCost: number;
  minAge: number;
  maxEntryAge?: number;
  requiresCleanRecord?: boolean;
  tiers: CareerTier[];
  actions: CareerAction[];
  transitions: CareerTransitionRule[];
}

export type AssetCategory = 'bond' | 'index' | 'property' | 'stock' | 'commodity' | 'crypto';

export interface MarketAsset {
  id: string;
  name: string;
  symbol: string;
  category: AssetCategory;
  mode: 'investment' | 'trading';
  basePrice: number;
  volatility: number; // 0.02 - 0.45
  annualYield: number; // dividend / rent yield e.g., 0.05
  requiresLaw?: LawKey;
  description: string;
}

export interface PortfolioHolding {
  assetId: string;
  units: number;
  avgBuyPrice: number;
}

export interface EventOutcome {
  id: string;
  weight: number;
  weightModifiers?: {
    stat?: 'smarts' | 'health' | 'reputation' | 'heat' | 'stress' | 'corruption' | 'ruleOfLaw';
    multiplier: number; // e.g., +0.5 per 10 points above 50
  }[];
  narrative: string;
  effects: {
    money?: [number, number];
    health?: [number, number];
    happiness?: [number, number];
    smarts?: [number, number];
    stress?: [number, number];
    reputation?: [number, number];
    heat?: [number, number];
    stability?: [number, number];
    addFlags?: string[];
    removeFlags?: string[];
    triggerCrisis?: CrisisType;
    promoteCareer?: boolean;
    fireCareer?: boolean;
    killCharacter?: string; // cause of death
  };
}

export interface EventChoice {
  id: string;
  label: string;
  hint: string;
  minMoney?: number;
  requiresFlag?: string;
  outcomes: EventOutcome[];
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  category: 'life' | 'career' | 'politics' | 'economy' | 'crisis' | 'flag_followup';
  mood: 'neutral' | 'tense' | 'happy' | 'danger';
  minAge?: number;
  maxAge?: number;
  careers?: CareerId[];
  excludeCareers?: CareerId[];
  minCareerTier?: number;
  maxCareerTier?: number;
  excludeHighOffice?: boolean;
  requiredFlags?: string[];
  excludeFlags?: string[];
  excludedFlags?: string[];
  requiresLaw?: { key: LawKey; value: boolean };
  weight: number;
  cooldownYears?: number;
  choices: EventChoice[];
}

export type CrisisType = 'ELECTION' | 'PARLIAMENT_BILL' | 'COUP_CRISIS' | 'MAJOR_CASE';

export interface ActiveCrisis {
  type: CrisisType;
  title: string;
  description: string;
  quarter: number; // 1 to 4
  maxQuarters: number;
  progress: number; // 0-100 (e.g., vote share or bill support)
  targetTier?: number; // for ELECTION
  winThreshold?: number; // ambang suara untuk menang (makin tinggi jabatan makin sulit)
  isReelection?: boolean;
  prep?: number; // kesiapan debat 0-45
  adUses?: number;
  mediaUsed?: string[];
  rivalName?: string;
  rivalStyle?: string;
  // Koalisi & Mekanik Wakil (Pendukung)
  isDeputyRole?: boolean;
  partnerName?: string;
  partnerPartyName?: string;
  partnerArchetype?: 'party' | 'technocrat' | 'business' | 'military';
  partnerElectability?: number; // 0-100 kekuatan Calon Kepala (jika isDeputyRole) atau bonus Wakil
  ticketSolidarity?: number; // 0-100 soliditas pasangan (khusus Wakil)
  coalitionSeatsPct?: number;
  coalitionPartyNames?: string[];
  selectedPromiseIds?: string[];
  bill?: {
    lawKey: LawKey;
    targetValue: boolean;
    billName: string;
    systemicScore: number; // 0-100
    legitimacyCost: number;
  };
}

export interface RunningMateCandidate {
  id: string;
  name: string;
  partyId: string;
  partyName: string;
  ideology: string;
  archetype: 'party' | 'technocrat' | 'business' | 'military';
  archetypeLabel: string;
  electability: number; // 35-85
  seatBoost: number; // +5% s.d. +16% kursi koalisi
  costDiscount: number; // potongan biaya logistik (0 - 0.30)
  requiredContribution: number; // kontribusi dana bersama jika diminta
  fitScore: number; // 0-100 kecocokan dengan karakter
  willing: boolean; // apakah bersedia berpasangan
  willingnessNote: string;
}

export interface CoalitionDraft {
  targetTier: number;
  targetTitle: string;
  isDeputyRole: boolean;
  thresholdPct: number; // 20% kepala daerah, 25% presiden/wapres
  coalitionPartyIds: string[];
  totalSeatsPct: number;
  baseLogisticsCost: number;
  candidatePool: RunningMateCandidate[];
  selectedPartnerId: string | null;
  partnerAccepted: boolean;
  contributionRequired: number;
  independentMode?: boolean;
  statusNote?: string;
  selectedPromiseIds?: string[];
}

export interface TimelineEntry {
  id: string;
  year: number;
  age: number;
  quarter?: number; // present during Dynamic Zoom
  type: 'year_anchor' | 'quarter_event' | 'decision' | 'career' | 'finance' | 'politics' | 'death';
  title: string;
  detail: string;
  mood?: 'neutral' | 'good' | 'bad' | 'crisis';
  statChanges?: { label: string; tone: 'pos' | 'neg' | 'neutral' }[];
}

export type EducationStage = 'baby' | 'sd' | 'smp' | 'sma' | 'university' | 'adult';

export type DegreeLevel = 'S1' | 'S2' | 'S3';

export interface DegreeRecord {
  level: DegreeLevel;
  major: UniversityMajor;
  title: string;
  year: number;
}

export type UniversityMajor =
  | 'none'
  | 'law_politics'
  | 'medicine'
  | 'economics'
  | 'media_arts'
  | 'education';

export interface ParentsState {
  fatherName: string;
  motherName: string;
  fatherJob: string;
  motherJob: string;
  fatherAge?: number;
  motherAge?: number;
  fatherAlive?: boolean;
  motherAlive?: boolean;
  fatherDeathYear?: number;
  motherDeathYear?: number;
  fatherDeathCause?: string;
  motherDeathCause?: string;
  relationship: number; // 0-100
  obedience: number; // 0-100 (kepatuhan anak ke orang tua)
  allowanceCutOff: boolean;
  annualAllowance: number;
  suggestedMajor: UniversityMajor;
}

export interface SideHustle {
  id: string;
  name: string;
  description: string;
  minAge: number;
  minSmarts?: number;
  isIllegal?: boolean;
  payRange: [number, number];
  stressRange: [number, number];
  smartsGain?: [number, number];
  reputationGain?: [number, number];
  heatGain?: [number, number];
}

export interface FamilyHeir {
  name: string;
  age: number;
  smarts: number;
  health: number;
}

export interface ChildState {
  id: string;
  name: string;
  gender: Gender;
  age: number;
  smarts: number;
  health: number;
  relationship: number; // 0-100
  otherParentName?: string;
  isAlive: boolean;
  deathYear?: number;
  deathCause?: string;
  educationStage?: EducationStage;
  majorId?: UniversityMajor;
  degrees?: string[];
  careerId?: CareerId;
  careerTier?: number;
  careerTitle?: string;
  savings?: number;
  relationshipStatus?: 'single' | 'dating' | 'married';
  partnerName?: string;
  partnerAge?: number;
  childrenCount?: number;
}

export interface DeceasedNpcRecord {
  id: string;
  name: string;
  role: 'Ayah' | 'Ibu' | 'Pasangan' | 'Teman' | 'Anak';
  ageAtDeath: number;
  year: number;
  cause: string;
}

export type SocialNiche =
  | 'teen_life'
  | 'campus_vibe'
  | 'career_edu'
  | 'politics_public'
  | 'entertainment'
  | 'underground';

export interface SocialInteraction {
  id: string;
  fromHandle: string;
  kind: 'praise' | 'criticism' | 'endorse' | 'collab' | 'question';
  message: string;
  offerMoney?: number;
  createdYear: number;
}

export interface SocialPostRecord {
  id: string;
  year: number;
  style: 'educational' | 'lifestyle' | 'live_stream' | 'hot_take' | 'pr_clarify';
  caption: string;
  likes: number;
  comments: number;
  reposts: number;
  topCommentHandle: string;
  topCommentText: string;
  mood: 'viral' | 'good' | 'neutral' | 'backlash';
}

export interface SocialBrandDeal {
  id: string;
  brandName: string;
  tier: 'umkm' | 'nasional' | 'ambassador';
  annualPay: number;
  yearsLeft: number;
  minSentiment: number;
}

export type SocialFeedActorType = 'self' | 'media' | 'official' | 'elite' | 'friend' | 'netizen';

export interface SocialFeedItem {
  id: string;
  year: number;
  actorType: SocialFeedActorType;
  authorName: string;
  handle: string;
  roleBadge?: string;
  verified?: 'blue' | 'gold';
  content: string;
  mentionsPlayer?: boolean;
  relatedFriendId?: string;
  relatedRivalId?: string;
  likes: number;
  comments: number;
  reposts: number;
  mood: 'viral' | 'good' | 'neutral' | 'backlash';
  voiceStyle?: 'anecdotal' | 'slang' | 'harsh' | 'formal';
  playerAction?: 'like' | 'quote' | 'repost' | 'reply_warm' | 'reply_casual' | 'reply_calm' | 'reply_savage';
  playerReplySummary?: string;
}

export interface SocialMediaState {
  isActive: boolean;
  handle: string;
  niche: SocialNiche;
  followers: number;
  engagement: number; // 0-100
  sentiment: number; // 0-100
  postsCount: number;
  verified: boolean;
  creatorRevenueLastYear: number;
  interactions: SocialInteraction[];
  recentPosts?: SocialPostRecord[];
  feed?: SocialFeedItem[];
  activeBrandDeals?: SocialBrandDeal[];
  digitalFootprintFlags?: string[];
  ongoingRivalHandle?: string;
  fandomLevel?: number;
}

export type Gender = 'male' | 'female';

export interface PartnerState {
  name: string;
  gender: Gender;
  age: number;
  job: string;
  careerId?: CareerId;
  status: 'dating' | 'engaged' | 'married';
  affection: number; // 0-100
  loyalty: number; // 0-100
  mood: number; // 0-100 (suasana hati pasangan)
  intimacyOpenness: number; // 0-100 (keterbukaan terhadap keintiman)
  materialism: number; // 0-100 (preferensi hadiah mewah vs perhatian)
  isPregnant?: boolean;
  fertility?: number; // 0-100 tingkat kesuburan
  yearsTogether: number;
  cheatedOnPlayer?: boolean;
}

export interface ExPartnerRecord {
  name: string;
  job: string;
  endedBadly: boolean;
}

export interface FriendState {
  id: string;
  name: string;
  gender: Gender;
  age: number;
  origin: 'school' | 'university' | 'work' | 'neighborhood';
  careerId: CareerId;
  jobTitle: string;
  closeness: number; // 0-100
  trust: number; // 0-100
  attraction: number; // 0-100
  wealth: number; // how much friend can realistically lend
  debtOwed: number; // amount player owes this friend
  rebelliousness?: number; // 0-100 kecenderungan nakal/ikut bolos
  fertility?: number; // 0-100 tingkat kesuburan
  isOfficialContact?: boolean; // kontak pejabat/bawahan saat menjabat
  isVipColleague?: boolean; // tokoh penting (Presiden, Gubernur, Menteri, Konglomerat, dll)
  isDiscreetStaff?: boolean; // Ajudan / Sekretaris Pribadi elit
  relationshipStatus?: 'single' | 'dating' | 'married';
  partnerName?: string;
  lastInteractedYear?: number;
}

export interface EducatorNpc {
  id: string;
  name: string;
  gender: Gender;
  age: number;
  role: string;
  stage: EducationStage;
  strictness: number; // 0-100 ketegasan
  warmth: number; // 0-100 keramahan/kedekatan
  integrity: number; // 0-100 integritas
}

export interface HealthCondition {
  id: string;
  label: string;
  symptom: string;
  detected: boolean;
  yearsToCritical: number;
  earlyCost: number;
  lateCost: number;
}

export interface CharacterState {
  name: string;
  avatarSeed?: string;
  gender: Gender;
  age: number;
  birthYear: number;
  socialClass: SocialClass;
  countryId: string;
  educationStage: EducationStage;
  universityMajor: UniversityMajor;
  universityYearsLeft: number;
  hasDegree: boolean;
  activeDegreeLevel?: DegreeLevel;
  degrees?: DegreeRecord[];
  highSchoolTrack?: 'ipa' | 'ips' | 'bahasa';
  highSchoolGpa?: number; // 0-100 nilai rapor SMA
  academicHonors?: number; // jumlah prestasi olimpiade/debat/OSIS
  collegeGpa?: number; // 0.00-4.00 IPK kuliah
  papersPublished?: number; // jumlah paper/jurnal ilmiah terbit
  campusOrgScore?: number; // 0-100 skor aktivis kampus/BEM
  isCumLaude?: boolean;
  parents: ParentsState;
  partner: PartnerState | null;
  exPartners?: ExPartnerRecord[];
  friends?: FriendState[];
  activeSideHustleIds: string[];
  careerId: CareerId;
  careerTier: number; // 1-based; 0 if unemployed
  yearsInCareer: number;
  yearsInTier?: number; // masa dinas di pangkat/jabatan saat ini
  careerPerformance?: number; // 0-100 kinerja & rekam jejak kerja
  casesSolved?: number; // jumlah kasus/audit tuntas (Polisi, Jaksa, Hakim, Militer, Jurnalis)
  lastPromotionFailYear?: number;
  lastMinisterRejectYear?: number;
  previousCareers: CareerId[];
  money: number;
  health: number; // 0-100
  happiness: number; // 0-100
  smarts: number; // 0-100
  looks: number; // 0-100 (daya tarik / penampilan)
  luck?: number; // 0-100 keberuntungan
  fertility?: number; // 0-100 tingkat kesuburan
  educator?: EducatorNpc | null;
  stress: number; // 0-100
  reputation: number; // 0-100
  officeTermYearsLeft?: number; // sisa tahun periode jabatan politik
  officeTermsServed?: number; // periode yang sudah dijalani di jabatan saat ini
  isPoliticalElder?: boolean; // pensiun sebagai Tokoh Politik
  partyId?: string; // identitas partai / faksi politik
  peakPoliticalTier?: number; // jabatan politik tertinggi yang pernah dicapai
  ministerPortfolio?: MinisterPortfolio; // portofolio jika sedang menjabat Menteri
  approvalRating?: number; // 0-100 Acceptance Rate (tingkat penerimaan publik politisi)
  fitness?: number; // 0-100 kebugaran
  diet?: number; // 0-100 gizi
  sleepQuality?: number; // 0-100 kualitas tidur
  hasInsurance?: boolean;
  lastCheckupYear?: number;
  conditions?: HealthCondition[];
  publicEthics?: number; // 0-100 (integritas moral/etik untuk aparat, militer, politisi)
  heat: number; // 0-100 (wanted / scandal level)
  lifestyle: 'frugal' | 'balanced' | 'luxury';
  hasScar: boolean;
  criminalRecord: boolean;
  flags: string[];
  heir: FamilyHeir | null;
  children?: ChildState[];
  deceasedNpcs?: DeceasedNpcRecord[];
  socialMedia?: SocialMediaState;
  peakCareerTitle: string;
  lawsChangedCount: number;
  // Phase 1-3: Prestige, Lifestyle Assets, State Budget, Policy Ledger, Rivals & Justice
  prestige?: number; // 0-100
  ownedLifestyleAssets?: OwnedLifestyleAsset[];
  securityLevel?: number; // 0-3 (0=Biasa, 1=Pengawal Pribadi, 2=Tim Keamanan, 3=Paspampres/Protokol Negara)
  stateBudget?: StateBudget | null;
  enactedPolicies?: EnactedPolicy[];
  activeRivals?: ActiveRival[];
  prisonYearsLeft?: number;
  prisonVipCell?: boolean;
  prisonGoodBehavior?: number; // 0-100 untuk peluang remisi
  isFallenElite?: boolean;
  activeCollaborations?: ActiveCollaboration[];
  dynastyStigma?: string;
  politicalRightsRevoked?: boolean;
  underworldCred?: number; // 0-100 koneksi dunia bawah tanah
  publishedBooks?: PublishedBookRecord[];
  professorStatus?: ProfessorStatus;
  pendingExpertInvite?: ExpertInvite | null;
  activeResearchGrant?: ActiveResearchGrant | null;
  doctoralStudentsGuided?: number;
  // Expanded Political Mechanics (Pillars 2-7)
  politicalPartner?: PoliticalPartner | null;
  activeCoalition?: ActiveCoalition | null;
  campaignPromises?: CampaignPromise[];
  partyRank?: PartyRank;
  partyInfluence?: number; // 0-100
  lastPartyCongressYear?: number;
  kpkStage?: 0 | 1 | 2; // 0=aman, 1=klarifikasi/penyelidikan, 2=tersangka/ancaman OTT
  impeachmentRisk?: number; // 0-100
  // Personal Businesses (outside main career) & Secret Affairs / Hot Scandals
  personalBusinesses?: PersonalBusiness[];
  secretAffairs?: SecretAffair[];
  // Generational Vendetta / Blood Feud (bounded by generationsLeft)
  killedByRivalName?: string;
  legacyVendettas?: LegacyVendetta[];
  // Wealth Autopilot, Personal Advisors, Angel Investing & Bank Loan
  wealthAutopilot?: WealthAutopilotConfig;
  endgameEmpire?: EndgameEmpireState;
  hiredAdvisors?: PersonalAdvisorId[];
  angelInvestments?: AngelInvestment[];
  bankLoan?: BankLoan | null;
  hasPrenup?: boolean;
}

export type PersonalAdvisorId = 'market_strategist' | 'tax_advisor' | 'legal_counsel';

export interface WealthAutopilotConfig {
  enabled: boolean;
  strategy: 'conservative' | 'balanced' | 'aggressive';
  reserveCash: number;
  autoTakeProfit: boolean;
  lastSummary?: string;
}

export interface AngelInvestment {
  id: string;
  startupName: string;
  sector: string;
  invested: number;
  yearsLeft: number;
  startedYear: number;
}

export interface BankLoan {
  principal: number;
  annualRate: number;
  takenYear: number;
}

export interface LegacyVendetta {
  id: string;
  targetName: string;
  targetRole: string;
  victimName: string;
  victimRelation: 'Orang Tua' | 'Kakek/Nenek';
  reason: string;
  generationsLeft: number; // max 2 generations (1 = hanya generasi ini, 2 = bisa turun ke cucu)
  resolved?: boolean;
}

export interface PersonalBusiness {
  id: string;
  typeId: 'cafe' | 'clinic' | 'agency' | 'contractor' | 'energy' | 'fintech' | 'aviation' | 'semiconductor';
  name: string;
  sectorLabel: string;
  level: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  branches?: number; // 1..20 cabang
  isPublic?: boolean; // Go Public (IPO) mulai Lv.5
  upgrades?: {
    automation: number; // 0..5: +10% profit, kurangi risiko rugi
    branding: number; // 0..5: +12% valuasi & omzet, +Reputasi
    rnd: number; // 0..5: peluang breakthrough laba 1.6x
    legal: number; // 0..3: tekan risiko Heat & audit LHKPN
  };
  investedCapital: number;
  valuation: number;
  lastNetProfit: number;
  managedByPro: boolean;
  blindTrust?: boolean;
  foundedYear: number;
}

export interface SecretAffair {
  id: string;
  npcId?: string;
  name: string;
  roleLabel: string;
  closeness: number; // 0-100
  passion?: number; // 0-100 tingkat gairah hubungan gelap
  stage?: 1 | 2 | 3; // 1=Godaan/Kode, 2=Hubungan Gelap, 3=Obsesif
  isDiscreetStaff?: boolean; // Ajudan / Sekretaris Pribadi (risiko bocor jauh lebih rendah)
  heatRisk: number; // 0-100 risiko bocor jadi skandal panas
  hasSecretChild?: boolean;
  lastLeverageYear?: number;
  startedYear: number;
  lastSeenYear: number;
  isVip?: boolean;
}

export interface PendingScandalEvent {
  id: string;
  kind: 'npc_advance' | 'hot_scandal_leak' | 'extortion' | 'affair_pregnancy' | 'partner_cheated';
  year: number;
  badge: string;
  title: string;
  description: string;
  npcId?: string;
  npcName: string;
  npcRole: string;
  affairId?: string;
  isVip?: boolean;
  options: {
    id: string;
    label: string;
    hint: string;
    tone?: 'primary' | 'danger' | 'neutral';
  }[];
}

export type PartyRank = 'none' | 'member' | 'dpd' | 'sekjen' | 'ketum';

export interface PoliticalPartner {
  name: string;
  partyName: string;
  roleLabel: string; // e.g. 'Wali Kota (Kepala)' atau 'Wakil Wali Kota'
  isPlayerDeputy: boolean;
  harmony: number; // 0-100
  loyalty: number; // 0-100
  scandalRisk: number; // 0-100
}

export interface ActiveCoalition {
  seatsPct: number; // 0-100
  partyIds: string[];
  partyNames: string[];
  satisfaction: number; // 0-100
  broken?: boolean;
}

export type CampaignPromiseKey = 'jobs' | 'infra' | 'clean' | 'health' | 'stability';

export interface CampaignPromise {
  id: string;
  key: CampaignPromiseKey;
  title: string;
  description: string;
  targetDesc: string;
  yearSet: number;
  targetTier: number;
  baselineVal: number;
  status: 'active' | 'fulfilled' | 'broken';
}

export interface PoliticalDecisionOption {
  id: string;
  label: string;
  hint: string;
  tone?: 'primary' | 'danger' | 'neutral';
}

export interface PoliticalDecisionEvent {
  id: string;
  kind: 'coalition_demand' | 'duet_dilemma' | 'kpk_investigation' | 'impeachment_motion' | 'party_congress';
  year: number;
  badge: string;
  title: string;
  description: string;
  severity?: 'amber' | 'rose' | 'stone';
  partyName?: string;
  partnerName?: string;
  targetRank?: PartyRank;
  options: PoliticalDecisionOption[];
}

export type ProfessorStatus = 'none' | 'functional' | 'honorary';

export interface ExpertInvite {
  id: string;
  year: number;
  requester: string; // e.g. 'Mahkamah Agung', 'Komisi DPR', 'Kementerian Keuangan'
  topic: string;
  fee: number;
  bribeBonus: number;
}

export interface ActiveResearchGrant {
  id: string;
  title: string;
  grantAmount: number;
  startedYear: number;
}

export type BookGenre = 'academic' | 'memoir' | 'guide' | 'critique' | 'fiction';
export type BookPublisher = 'indie' | 'major' | 'international';

export interface PublishedBookRecord {
  id: string;
  title: string;
  genre: BookGenre;
  publisher: BookPublisher;
  year: number;
  outcome: 'bestseller' | 'solid' | 'flop' | 'controversial';
  totalRoyalty: number;
  annualRoyalty: number;
  yearsLeft: number;
}

export interface ActiveCollaboration {
  id: string;
  title: string;
  partnerName: string;
  partnerRole: string;
  yearsLeft: number;
  annualReturn: number;
  startedYear: number;
}

export type LifestyleAssetCategory = 'property' | 'vehicle' | 'luxury';

export interface LifestyleAssetDef {
  id: string;
  name: string;
  category: LifestyleAssetCategory;
  price: number;
  annualMaintenance: number;
  prestigeBonus: number;
  hedonScore: number; // memicu sorotan LHKPN bagi pejabat publik
  annualValueChange: number; // +0.05 apresiasi properti, -0.08 depresiasi kendaraan
  description: string;
}

export interface OwnedLifestyleAsset {
  id: string;
  assetId: string;
  name: string;
  category: LifestyleAssetCategory;
  purchasePrice: number;
  currentValue: number;
  annualMaintenance: number;
  prestigeBonus: number;
  hedonScore: number;
  purchaseYear: number;
}

export interface StateBudget {
  scopeLabel: string; // APBD Kabupaten/Kota, APBD Provinsi, Anggaran Kementerian, APBN Nasional
  treasury: number; // kas pemerintahan aktif (dalam USD/unit game)
  annualRevenue: number;
  allocations: {
    welfare: number; // % 0-100
    health: number;
    infrastructure: number;
    security: number;
  };
  auditRisk: number; // 0-100 risiko audit BPK / OTT
}

export interface EnactedPolicy {
  id: string;
  title: string;
  level: 'perda' | 'permen' | 'ruu' | 'perppu' | 'constitution';
  originIssue: string;
  yearEnacted: number;
  yearsRemaining: number; // -1 = permanen (konstitusi)
  isConstitutional?: boolean;
  summary: string;
}

export interface ActiveRival {
  id: string;
  name: string;
  role: string;
  influence: number; // 0-100
  hostility: number; // 0-100
  ambition: number; // 0-100
  isAlive: boolean;
  fixerUsed?: boolean; // true jika dieliminasi via perantara (rawan pemerasan/bocor)
}

export interface ObituarySummary {
  causeOfDeath: string;
  finalAge: number;
  finalNetWorth: number;
  peakCareerTitle: string;
  lawsChangedCount: number;
  legacyTitle: string;
  inheritanceTaxRate: number;
  netInheritance: number;
}

export interface CashFlowBreakdown {
  year?: number;
  age?: number;
  openingBalance?: number;
  closingBalance?: number;
  grossSalary: number;
  taxPaid: number;
  netSalary: number;
  sideHustleIncome: number;
  investmentYield: number;
  businessNet?: number;
  parentAllowance: number;
  livingCost: number;
  assetMaintenance?: number;
  otherNetDelta?: number; // transaksi aksi/event/belanja/denda di luar pos rutin
  netCashFlow: number;
}

export interface MilestoneInfo {
  badge: string;
  title: string;
  description: string;
  nextSteps: string[];
  ctaLabel?: string;
  ctaTab?: 'career' | 'finance' | 'politics';
  ctaSubPage?: string;
}

export type NewsCategory = 'economy' | 'market' | 'politics' | 'health' | 'public';
export type NewsKind = 'current' | 'forecast';

export interface NewsDecisionOption {
  id: string;
  label: string;
  hint: string;
  careerBadge?: string; // tampil jika ini aksi khusus profesi terkait
}

export interface ScheduledWorldEvent {
  id: string;
  triggerYear: number;
  category: NewsCategory;
  headline: string;
  accuracy: number; // 0-1 peluang terwujud sesuai prediksi
  assetId?: string;
  assetDeltaPct?: number; // misal +0.25 atau -0.25
  marketShockPct?: number; // sentimen pasar umum (+14 / -12)
  taxDelta?: number;
  stabilityDelta?: number;
  corruptionDelta?: number;
  healthShock?: boolean;
  verifiedByJournalist?: boolean;
  willHappen: boolean;
}

export interface NewsArticle {
  id: string;
  year: number;
  kind: NewsKind;
  category: NewsCategory;
  headline: string;
  summary: string;
  source: string;
  forecastYear?: number;
  accuracyPct?: number; // terlihat oleh Jurnalis atau setelah investigasi
  verified?: boolean;
  verifiedNote?: string;
  scheduledEventId?: string;
  authoredByPlayer?: boolean;
  responded?: boolean;
  respondedSummary?: string;
  sharedToSocial?: boolean;
}

export interface GenerationHistoryEntry {
  generation: number;
  name: string;
  gender: Gender;
  countryName: string;
  birthYear: number;
  deathYear: number;
  ageAtDeath: number;
  peakCareerTitle: string;
  netWorth: number;
  achievements: string[];
}

export type MediaShowKind = 'podcast' | 'tv_interview' | 'talkshow';

export interface MediaShowInvite {
  id: string;
  kind: MediaShowKind;
  showTitle: string;
  hostName: string;
  honorarium: number;
  reason: string;
}

export interface GameState {
  version: number;
  started: boolean;
  generation: number;
  currentYear: number;
  timeScale: TimeScale;
  currentQuarter: number; // 1-4 when QUARTER
  character: CharacterState;
  countries: Record<string, Country>;
  marketPrices: Record<string, number>;
  marketHistory: Record<string, number[]>;
  portfolio: PortfolioHolding[];
  lastCashFlow?: CashFlowBreakdown;
  cashFlowHistory?: CashFlowBreakdown[];
  activeEvent: GameEvent | null;
  activeEventExpiresYear?: number;
  activeCrisis: ActiveCrisis | null;
  activeCase?: ActiveCase | null;
  pendingPoliticalOffer?: PendingPoliticalOffer | null;
  pendingPoliticalDecision?: PoliticalDecisionEvent | null;
  pendingScandalEvent?: PendingScandalEvent | null;
  pendingMediaInvite?: MediaShowInvite | null;
  pendingMilestone?: MilestoneInfo | null;
  news?: NewsArticle[];
  forbesDynasties?: TycoonDynasty[];
  scheduledEvents?: ScheduledWorldEvent[];
  dynastyHistory?: GenerationHistoryEntry[];
  timeline: TimelineEntry[];
  eventCooldowns: Record<string, number>;
  isAlive: boolean;
  obituary: ObituarySummary | null;
  lastActionFeedback: string | null;
  actionLog?: Record<string, { tick: number; streak: number }>;
  currentMood: 'neutral' | 'tense' | 'happy' | 'danger';
}

export interface TycoonHistoryEvent {
  year: number;
  title: string;
  detail: string;
  tone?: 'pos' | 'neg' | 'neutral';
}

export interface TycoonDynasty {
  id: string;
  familyName: string;
  currentLeader: string;
  gender: Gender;
  age: number;
  generation: number;
  countryId: string;
  companyName: string;
  sector: string;
  netWorth: number;
  peakNetWorth: number;
  status: 'rising' | 'stable' | 'strained' | 'fallen';
  originStory: string;
  fallReason?: string;
  fallenYear?: number;
  history: TycoonHistoryEvent[];
}

export type MegaprojectId = 'smart_city' | 'private_space' | 'fusion_longevity';

export interface MegaprojectProgress {
  id: MegaprojectId;
  name: string;
  yearsRemaining: number;
  totalYears: number;
  completed: boolean;
  annualPassiveIncome: number;
  completedYear?: number;
}

export interface StatePartnershipContract {
  id: string;
  kind: 'bailout' | 'ppp' | 'foreign_loan';
  title: string;
  countryId: string;
  countryName: string;
  principal: number;
  annualReturn: number;
  returnsPrincipal: boolean;
  yearsLeft: number;
  totalYears: number;
}

export interface EndgameEmpireState {
  ownsMediaEmpire: boolean;
  mediaSuppressCooldownYear?: number;
  kingmakerYearsLeft: number; // 0 if inactive; >0 gives tax & audit shield
  kingmakerAllyName?: string;
  megaprojects: MegaprojectProgress[];
  stateContracts?: StatePartnershipContract[];
  takeoversCompleted: number;
  antitrustScrutiny: number; // 0-100
  wealthTaxPaidLastYear?: number;
  taxHolidayYearsLeft?: number; // Jalur Politik: Lobi Tax Holiday (10 thn)
  offshoreTaxHaven?: boolean; // Jalur Abu-Abu: Offshore Trust (risiko bocor)
}

