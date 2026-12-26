'use client';

import { initStateBudgetForOffice } from '@/engine/powerSystems';
import {
  BUDGET_PRESETS,
  CAMPAIGN_PROMISE_CATALOG,
  PARTY_RANK_META,
  getActionUnlockLabel,
  getEffectivePartyRank,
  getParliamentVoteOdds,
  isCareerActionAllowedForTier,
  isCareerActionFutureLocked,
  isDeputyPoliticalTier,
} from '@/engine/politicalMechanics';
import {
  PERSONAL_BUSINESS_CATALOG,
  canNetworkVipColleague,
} from '@/engine/businessAndScandal';
import {
  calculatePlayerNetWorth,
  getForbesRankings,
} from '@/engine/forbes';
import {
  ADVISOR_CATALOG,
  DEFAULT_AUTOPILOT,
  getMarketSignals,
} from '@/engine/wealthManagement';

import { randomFullName } from '@/engine/names';
import React, { useEffect, useState } from 'react';
import { ActionIllustration, inferSceneFromText } from '@/components/ActionIllustration';
import { BottomSheet } from '@/components/BottomSheet';
import { SocialAvatar } from '@/components/SocialAvatar';
import {
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Flame,
  GraduationCap,
  Heart,
  Landmark,
  RotateCcw,
  TrendingUp,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import {
  advanceTime,
  askParentsForMoney,
  attemptPromotion,
  CAREERS_DATA,
  clearGameState,
  continueAsHeir,
  COUNTRIES_DATA,
  createInitialGameState,
  DatingCandidate,
  enrollUniversity,
  setHighSchoolTrack,
  getUniversityAdmissionOdds,
  executeCrisisAction,
  canSeeNewsAccuracy,
  CASE_LABELS,
  elderPoliticalAction,
  ensureCountryPresident,
  getCountryFlavor,
  getPoliticalTierTitle,
  getPortfolioTitleForCountry,
  executeCaseAction,
  getCabinetFitScore,
  getEducationActionsForStage,
  getEducatorActionsForStage,
  interactWithEducator,
  performEducationAction,
  getElderStatus,
  isCaseCareer,
  isElectionWindow,
  lobbyForMinister,
  performRoutineInspection,
  PORTFOLIO_LABELS,
  respondPoliticalOffer,
  resignCareer,
  retireAsPoliticalElder,
  startPoliticalElection,
  createCoalitionDraft,
  lobbyCoalitionParty,
  negotiateRunningMate,
  startElectionFromCoalition,
  changeSocialNiche,
  getNewsDecisionOptions,
  NEWS_CATEGORY_LABELS,
  NEWSROOM_TOPICS,
  publishBook,
  publishJournalistArticle,
  respondExpertInvite,
  proposeResearchGrant,
  completeResearchGrant,
  guideDoctoralStudent,
  issueAcademicManifesto,
  resolveNewsDecision,
  childStageLabel,
  createSocialAccount,
  formatFollowers,
  formatNameWithDegrees,
  getDegreeTitle,
  getActionStatus,
  getCareerActionStatus,
  getSocialContext,
  interactWithChild,
  postSocialContent,
  respondSocialInteraction,
  SOCIAL_NICHES,
  getPromotionChecklist,
  getPromotionOdds,
  getMinisterEligibility,
  HEALTH_ROUTINES,
  healthCheckup,
  healthRoutine,
  checkupCost,
  treatmentCost,
  treatCondition,
  toggleInsurance,
  getLifestyleScore,
  getPartnerActionStatus,
  findPartner,
  friendAction,
  generateDatingCandidates,
  getAvailableTransitions,
  BOOK_PUBLISHERS,
  getAvailableBookGenres,
  buildUnderworldContact,
  getCareerActionMeta,
  getCareerDef,
  getCrimeEligibility,
  getCurrentTier,
  getEffectiveFertility,
  getNetWorth,
  shareNewsToSocial,
  getPartnerStatusHint,
  givePartnerGift,
  interactWithSocialFeed,
  joinCareer,
  loadGameState,
  makeNewFriend,
  MARKETS_DATA,
  matchWithCandidate,
  migrateCountry,
  PARTNER_GIFTS,
  partnerAction,
  performCareerAction,
  performSideHustle,
  resolveEventChoice,
  saveGameState,
  LIFESTYLE_ASSETS,
  CONSTITUTIONAL_AMENDMENTS,
  getPrestigeProfile,
  getPolicyProposalsForOffice,
  getConstitutionalOdds,
  getJusticeTier,
  buyLifestyleAsset,
  sellLifestyleAsset,
  setSecurityLevel,
  performBudgetCorruption,
  enactOriginPolicy,
  attemptConstitutionalAmendment,
  performRivalIntrigue,
  performActiveCrime,
  performPrisonAction,
  performPostPrisonArc,
  SIDE_HUSTLES,
  startBillProposal,
  tradeAsset,
  UNIVERSITY_MAJORS,
  buildEntertainmentSession,
  completeMediaShow,
  declineMediaInvite,
  FRIEND_GIFTS,
  giveFriendGift,
  getCampaignLogisticsCost,
  getPartiesForCountry,
  getPartyById,
  getPresidentPartyId,
  joinPoliticalParty,
  rebalanceStateBudget,
  attemptPartyPromotion,
  resolvePoliticalDecision,
  startPersonalBusiness,
  managePersonalBusiness,
  BUSINESS_LEVEL_LABELS,
  getBusinessExpandCost,
  getBusinessBranchCost,
  getBusinessUpgradeCost,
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
  toggleWealthTax,
  networkVipColleague,
  initiateSecretAffair,
  secretAffairAction,
  resolveScandalEvent,
  executeLegacyVendetta,
  forbesInteract,
  forbesEliteAction,
  hirePersonalAide,
  configureWealthAutopilot,
  togglePersonalAdvisor,
  investAngelStartup,
  bankLoanAction,
  signPrenupAgreement,
  isEligibleForMediaShow,
  requestMediaShow,
  SHOW_META,
} from '@/engine/simulation';
import { BookGenre, BookPublisher, EducationStage, GameState, LawKey, MediaShowInvite, MediaShowKind } from '@/types/game';
import { LayeredPortrait } from './LayeredPortrait';
import { getCareerDegreeRequirement, isFemaleLeaderName, meetsCareerDegreeRequirement } from '@/engine/education';
import { EntertainmentAnswerStyle, EntertainmentQuestion } from '@/engine/entertainment';
import { AnswerStyle, boldOdds, buildMediaSession, MEDIA_META, MediaKind, MediaQuestion, resolveCampaignMedia } from '@/engine/campaign';
import {
  AssetsIcon,
  CareerIcon,
  ChronicleIcon,
  EduIcon,
  FriendsIcon,
  HustleIcon,
  LawsIcon,
  LifeIcon,
  MigrationIcon,
  NationIcon,
  ParentsIcon,
  QuestionIcon,
  RomanceIcon,
  HealthIcon,
  NewsIcon,
  SocialIcon,
} from './GameIcons';

type TabId = 'timeline' | 'career' | 'finance' | 'politics';

const LAW_LABELS: Record<LawKey, string> = {
  gambling: 'Perjudian Legal',
  gunOwnership: 'Kepemilikan Senjata',
  pressFreedom: 'Kebebasan Pers',
  deathPenalty: 'Hukuman Mati',
  cryptoTrading: 'Perdagangan Kripto',
  antiCorruptionAgency: 'Lembaga Anti-Korupsi',
};

const STAGE_LABELS: Record<EducationStage, string> = {
  baby: 'Balita',
  sd: 'Siswa SD',
  smp: 'Siswa SMP',
  sma: 'Siswa SMA',
  university: 'Mahasiswa',
  adult: 'Dewasa',
};

function StatGauge({ label, value, barColor }: { label: string; value: number; barColor: string }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px] font-medium uppercase tracking-wide text-stone-600">
        <span>{label}</span>
        <span className="tabular-nums text-stone-900">{value}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-stone-200 border border-stone-300/70 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function MiniSparkline({ data, positive }: { data: number[]; positive: boolean }) {
  const pts = data.length >= 2 ? data : [data[0] ?? 100, data[0] ?? 100];
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const range = max - min || 1;
  const w = 100;
  const h = 28;
  const coords = pts
    .map((v, i) => {
      const x = (i / (pts.length - 1)) * w;
      const y = h - 3 - ((v - min) / range) * (h - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const stroke = positive ? '#047857' : '#BE123C';
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-7 overflow-visible">
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  );
}

const NAMES_BY_COUNTRY: Record<string, { male: string[]; female: string[] }> = {
  nusantara: {
    male: [
      'Teuku Fajar', 'Togar Siregar', 'Sutan Lubis', 'Asep Sunandar', 'Bagas Mahendra',
      'Raka Aditya', 'I Made Sudarma', 'Andi Mappanyukki', 'Frits Mandagi', 'Yohanis Kogoya',
      'Oktovianus Wenda', 'Lukas Tabuni', 'Daeng Basri', 'Bima Kusuma',
    ],
    female: [
      'Cut Nadia', 'Putri Nasution', 'Siti Rahma', 'Alya Ramadhani', 'Nadia Kirana',
      'Ni Luh Sari', 'Andi Tenri', 'Martha Pattiwael', 'Intan Latuconsina', 'Yakoba Wanimbo',
      'Maria Rumkorem', 'Citra Lestari', 'Dinda Maharani',
    ],
  },
  nordland: {
    male: ['Erik Lindqvist', 'Lukas Bergström', 'Henrik Holm', 'Oskar Nyström', 'Filip Ekström'],
    female: ['Freja Andersson', 'Astrid Lindholm', 'Maja Solberg', 'Elsa Sjöberg', 'Linnea Holm'],
  },
  aurelia: {
    male: ['Ethan Carter', 'Liam Brooks', 'Noah Harrison', 'Mason Reed', 'Lucas Bennett'],
    female: ['Chloe Bennett', 'Hannah Parker', 'Emma Collins', 'Olivia Brooks', 'Grace Miller'],
  },
  valdoria: {
    male: ['Viktor Volkov', 'Alexei Morozov', 'Dmitri Sokolov', 'Ivan Petrov', 'Nikolai Orlov'],
    female: ['Elena Petrova', 'Katya Orlova', 'Anya Novikova', 'Sofia Volkova', 'Daria Morozova'],
  },
};

function formatMoney(amount: number): string {
  const neg = amount < 0;
  const abs = Math.abs(amount);
  let out: string;
  if (abs >= 1_000_000_000) {
    out = `${(abs / 1_000_000_000).toFixed(abs >= 10_000_000_000 ? 1 : 2).replace(/\.0+$/, '').replace(/(\.\d)0$/, '$1')}B`;
  } else if (abs >= 1_000_000) {
    out = `${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 1 : 2).replace(/\.0+$/, '').replace(/(\.\d)0$/, '$1')}M`;
  } else if (abs >= 10_000) {
    out = `${(abs / 1_000).toFixed(abs >= 100_000 ? 0 : 1).replace(/\.0$/, '')}K`;
  } else {
    out = Math.round(abs).toLocaleString();
  }
  return neg ? `-$${out}` : `$${out}`;
}

function pickRandomName(gender: 'male' | 'female', countryId: string): string {
  return randomFullName(gender, countryId);
}

export function GameApp() {
  const [game, setGame] = useState<GameState | null>(null);
  const [setupGender, setSetupGender] = useState<'male' | 'female'>('male');
  const [setupCountry, setSetupCountry] = useState('nusantara');
  const [setupName, setSetupName] = useState('Bagas Mahendra');
  const [setupAvatarSeed, setSetupAvatarSeed] = useState('seed_init_1');
  const [activeTab, setActiveTab] = useState<TabId>('timeline');
  const [media, setMedia] = useState<{ kind: MediaKind; qs: MediaQuestion[]; picks: AnswerStyle[] } | null>(null);
  const [activeNewsId, setActiveNewsId] = useState<string | null>(null);
  const [showElectionPicker, setShowElectionPicker] = useState(false);
  const [coalitionDraft, setCoalitionDraft] = useState<import('@/types/game').CoalitionDraft | null>(null);
  const [openReplyFeedId, setOpenReplyFeedId] = useState<string | null>(null);
  const [subPage, setSubPage] = useState<string | null>(null);
  const [socialSubTab, setSocialSubTab] = useState<'feed' | 'inbox' | 'monetize'>('feed');
  const [careerSubTab, setCareerSubTab] = useState<'tasks' | 'policy' | 'intrigue'>('tasks');
  const [collapseOldYears, setCollapseOldYears] = useState(true);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showBookModal, setShowBookModal] = useState(false);
  const [socialFeedFilter, setSocialFeedFilter] = useState<'all' | 'mentions'>('all');
  const [showPostComposer, setShowPostComposer] = useState(false);
  const [bookGenre, setBookGenre] = useState<BookGenre>('academic');
  const [bookPublisher, setBookPublisher] = useState<BookPublisher>('indie');
  const [bookCustomTitle, setBookCustomTitle] = useState('');
  const [datingAppCandidates, setDatingAppCandidates] = useState<DatingCandidate[] | null>(null);
  const [datingMinAge, setDatingMinAge] = useState(18);
  const [datingMaxAge, setDatingMaxAge] = useState(30);
  const [selectedDegreeLevel, setSelectedDegreeLevel] = useState<'S1' | 'S2' | 'S3'>('S1');
  const [admissionPath, setAdmissionPath] = useState<'regular' | 'scholarship' | 'independent'>('regular');
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [showIntimacyModal, setShowIntimacyModal] = useState(false);
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);
  const [forbesScope, setForbesScope] = useState<'national' | 'global'>('national');
  const [selectedTycoonId, setSelectedTycoonId] = useState<string | null>(null);
  const [selectedBizId, setSelectedBizId] = useState<string | null>(null);
  const [showFriendGiftMenu, setShowFriendGiftMenu] = useState(false);
  const [eventMinimized, setEventMinimized] = useState(false);
  const [showPartyPicker, setShowPartyPicker] = useState(false);
  const [friendIntimacyTargetId, setFriendIntimacyTargetId] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastSwipeStart, setToastSwipeStart] = useState<{ x: number; y: number } | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedHeirId, setSelectedHeirId] = useState<string | null>(null);
  const [mediaShowSession, setMediaShowSession] = useState<{
    invite: MediaShowInvite;
    questions: EntertainmentQuestion[];
    idx: number;
    picks: EntertainmentAnswerStyle[];
  } | null>(null);

  useEffect(() => {
    const saved = loadGameState();
    if (saved && saved.started) {
      setHasSavedGame(true);
      setGame(saved);
      return;
    }
    setSetupName(pickRandomName('male', 'nusantara'));
    setSetupAvatarSeed(`ava_${Math.random().toString(36).slice(2, 8)}`);
  }, []);

  useEffect(() => {
    if (game) {
      saveGameState(game);
    }
  }, [game]);

  useEffect(() => {
    if (!game?.lastActionFeedback) {
      setToastVisible(false);
      return;
    }
    setToastVisible(true);
    const timer = setTimeout(() => {
      setToastVisible(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, [game?.lastActionFeedback, game]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showProfileModal) setShowProfileModal(false);
      else if (showHistoryModal) setShowHistoryModal(false);
      else if (showResetConfirm) setShowResetConfirm(false);
      else if (showElectionPicker) setShowElectionPicker(false);
      else if (selectedFriendId) setSelectedFriendId(null);
      else if (activeNewsId) setActiveNewsId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showProfileModal, showHistoryModal, showResetConfirm, showElectionPicker, selectedFriendId, activeNewsId]);

  useEffect(() => {
    setEventMinimized(false);
  }, [game?.activeEvent?.id]);

  const handleGenderChange = (g: 'male' | 'female') => {
    setSetupGender(g);
    setSetupName(pickRandomName(g, setupCountry));
    setSetupAvatarSeed(`ava_${Math.random().toString(36).slice(2, 8)}`);
  };

  const handleCountryChange = (cId: string) => {
    setSetupCountry(cId);
    setSetupName(pickRandomName(setupGender, cId));
  };

  const handleStartNew = () => {
    const fresh = createInitialGameState(setupName, setupCountry, setupGender, undefined, undefined, setupAvatarSeed);
    setGame(fresh);
    setActiveTab('timeline');
    setSubPage(null);
  };

  const handleRandomCountry = () => {
    const pick = COUNTRIES_DATA[Math.floor(Math.random() * COUNTRIES_DATA.length)];
    handleCountryChange(pick.id);
  };

  const handleLoadSaved = () => {
    const saved = loadGameState();
    if (saved) setGame(saved);
  };

  const handleReset = () => {
    clearGameState();
    setGame(null);
    setHasSavedGame(false);
    setSetupName(pickRandomName(setupGender, setupCountry));
    setSetupAvatarSeed(`ava_${Math.random().toString(36).slice(2, 8)}`);
  };

  // --- BIRTH / TITLE SCREEN ---
  if (!game) {
    return (
      <main className="min-h-dvh bg-[#FAF7F0] sm:bg-[#E8E2D5] text-stone-900 flex sm:items-center justify-center sm:p-4 overflow-y-auto">
        <div className="w-full max-w-xl bg-[#FAF7F0] sm:rounded-3xl sm:border sm:border-stone-300 sm:shadow-xl p-5 sm:p-8 space-y-5">
          <div className="flex flex-col items-center text-center space-y-2 border-b border-stone-300 pb-4">
            <LayeredPortrait
              age={20}
              gender={setupGender}
              countryId={setupCountry}
              seed={setupAvatarSeed}
              health={90}
              stress={10}
              careerId="unemployed"
              hasScar={false}
              mood="happy"
              size={84}
            />
            <button
              type="button"
              onClick={() => setSetupAvatarSeed(`ava_${Math.random().toString(36).slice(2, 8)}`)}
              className="text-[11px] font-semibold px-3 py-1 rounded-full bg-stone-200 text-stone-800 hover:bg-stone-300 transition"
            >
              ↻ Acak Tampilan Avatar
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-800">
                Grand Life Simulation
              </p>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900">
                Chronicle of Power & Life
              </h1>
            </div>
          </div>

          {hasSavedGame && (
            <button
              onClick={handleLoadSaved}
              className="w-full py-2.5 px-4 rounded-2xl bg-stone-900 text-amber-100 font-semibold text-sm hover:bg-stone-800 transition shadow-sm"
            >
              Lanjutkan Kehidupan Tersimpan
            </button>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="char-name" className="block text-xs font-semibold uppercase tracking-wider text-stone-700">
                    Nama
                  </label>
                  <button
                    type="button"
                    onClick={() => setSetupName(pickRandomName(setupGender, setupCountry))}
                    className="text-xs font-semibold text-emerald-800 hover:underline"
                  >
                    Acak Nama
                  </button>
                </div>
                <input
                  id="char-name"
                  type="text"
                  value={setupName}
                  onChange={(e) => setSetupName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-stone-300 text-sm font-medium focus:border-stone-900"
                  placeholder="Masukkan nama..."
                />
              </div>
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                  Gender
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    aria-label="Laki-laki"
                    title="Laki-laki"
                    onClick={() => handleGenderChange('male')}
                    className={`py-2.5 rounded-xl border flex items-center justify-center transition ${
                      setupGender === 'male'
                        ? 'bg-stone-900 text-sky-300 border-stone-900'
                        : 'bg-white text-stone-600 border-stone-300 hover:border-stone-500'
                    }`}
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="10" cy="14" r="5" />
                      <path d="M19 5l-5.4 5.4" />
                      <path d="M15 5h4v4" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label="Perempuan"
                    title="Perempuan"
                    onClick={() => handleGenderChange('female')}
                    className={`py-2.5 rounded-xl border flex items-center justify-center transition ${
                      setupGender === 'female'
                        ? 'bg-stone-900 text-rose-300 border-stone-900'
                        : 'bg-white text-stone-600 border-stone-300 hover:border-stone-500'
                    }`}
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="9" r="5" />
                      <path d="M12 14v7" />
                      <path d="M9 18h6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-700">
                  Negara Kelahiran
                </span>
                <button
                  type="button"
                  onClick={handleRandomCountry}
                  className="text-xs font-medium text-emerald-800 hover:underline"
                >
                  Acak Negara
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {COUNTRIES_DATA.map((c) => {
                  const selected = setupCountry === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleCountryChange(c.id)}
                      className={`text-left p-3.5 rounded-xl border transition ${
                        selected
                          ? 'border-stone-900 bg-amber-50 shadow-xs'
                          : 'border-stone-300 bg-white hover:border-stone-500'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-stone-900">
                          {c.flag} {c.name}
                        </span>
                        <span className="text-[11px] font-medium text-stone-500">
                          Pajak {Math.round(c.economy.taxRate * 100)}%
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 mt-1 line-clamp-2">{c.tagline}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            id="start-life-btn"
            onClick={handleStartNew}
            className="w-full py-3.5 rounded-2xl bg-emerald-700 text-white font-semibold text-sm uppercase tracking-wider border border-stone-300 shadow-xs active:translate-y-0.5 hover:bg-emerald-800 transition"
          >
            Lahirkan Karakter (Usia 0)
          </button>
        </div>
      </main>
    );
  }

  const { character, countries, activeEvent, activeCrisis, isAlive, obituary } = game;
  const country = countries[character.countryId];
  const currentTier = getCurrentTier(game);
  const currentCareerDef = getCareerDef(character.careerId);
  const netWorth = getNetWorth(game);
  const suggestedMajorObj = UNIVERSITY_MAJORS.find((m) => m.id === character.parents.suggestedMajor);

  const visibleTimeline = collapseOldYears
    ? game.timeline.filter((t) => t.year >= game.currentYear - 3 || t.type === 'death')
    : game.timeline;

  return (
    <div className="h-dvh overflow-hidden bg-[#E8E2D5] text-stone-900 flex justify-center sm:py-4 sm:px-3">
      {/* CENTERED GAME FRAME (FIXED HEIGHT, INTERNAL SCROLL-Y) */}
      <div className="w-full max-w-2xl bg-[#FAF7F0] sm:rounded-3xl sm:border sm:border-stone-300 sm:shadow-xl flex flex-col h-full overflow-hidden relative">
        {/* TOP ERGONOMIC IDENTITY HEADER */}
        <header className="shrink-0 z-20 border-t-[3px] border-t-[#B91C1C] border-b border-stone-300 bg-[#F7F4EC] text-stone-900 px-3 py-2 flex items-center gap-2.5 min-w-0 shadow-xs">
            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              title="Klik untuk lihat profil & indikator lengkap"
              className="relative rounded-xl hover:ring-2 hover:ring-[#B91C1C] transition cursor-pointer shrink-0 overflow-hidden"
            >
              <LayeredPortrait
                age={character.age}
                gender={character.gender}
                countryId={character.countryId}
                seed={character.avatarSeed ?? character.name}
                health={character.health}
                stress={character.stress}
                careerId={character.careerId}
                hasScar={character.hasScar}
                mood={(character.prisonYearsLeft ?? 0) > 0 ? 'tense' : game.currentMood}
                size={40}
              />
              {(character.prisonYearsLeft ?? 0) > 0 && (
                <svg viewBox="0 0 40 40" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
                  <rect x="0" y="0" width="40" height="40" fill="#1C1917" fillOpacity="0.22" />
                  <line x1="8" y1="0" x2="8" y2="40" stroke="#292524" strokeWidth="2.5" />
                  <line x1="16" y1="0" x2="16" y2="40" stroke="#292524" strokeWidth="2.5" />
                  <line x1="24" y1="0" x2="24" y2="40" stroke="#292524" strokeWidth="2.5" />
                  <line x1="32" y1="0" x2="32" y2="40" stroke="#292524" strokeWidth="2.5" />
                </svg>
              )}
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h1 className="font-semibold text-[13px] tracking-tight text-stone-900 truncate">
                    {character.name}
                  </h1>
                  {(character.prisonYearsLeft ?? 0) > 0 ? (
                    <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-orange-600 text-white whitespace-nowrap shrink-0">
                      NAPI · {character.prisonYearsLeft}T
                    </span>
                  ) : character.isFallenElite ? (
                    <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-stone-800 text-amber-300 whitespace-nowrap shrink-0">
                      MANTAN ELIT
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium uppercase px-1.5 py-0.5 rounded bg-stone-200/80 text-stone-700 whitespace-nowrap shrink-0">
                      {STAGE_LABELS[character.educationStage]}
                    </span>
                  )}
                </div>
                <div className={`font-semibold text-sm leading-none tabular-nums shrink-0 ${character.money < 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                  {formatMoney(character.money)}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 mt-0.5 text-[11px] text-stone-500">
                <p className="truncate">
                  {country.flag} <span className="font-medium text-stone-800 tabular-nums">{character.age} thn</span> ·{' '}
                  {currentTier ? currentTier.title : character.hasDegree ? 'Sarjana' : 'Belum Bekerja'}
                </p>
                <div className="flex items-center gap-1.5 shrink-0 text-[11px] font-medium text-stone-600 tabular-nums">
                  <span>Rep {character.reputation}</span>
                  {character.heat > 0 && (
                    <span className="text-rose-700 font-semibold flex items-center gap-0.5">
                      <Flame className="w-3 h-3" /> {character.heat}
                    </span>
                  )}
                </div>
              </div>
            </div>
        </header>

        {/* MINIMIZED DECISION BANNER */}
        {activeEvent && isAlive && eventMinimized && (
          <button
            type="button"
            onClick={() => setEventMinimized(false)}
            className="shrink-0 z-20 w-full bg-amber-50 hover:bg-amber-100 border-b border-amber-300 px-3 py-2 flex items-center justify-between gap-2 text-left transition"
          >
            <div className="min-w-0 flex items-center gap-2">
              <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-[#B91C1C] text-white shrink-0">
                Tertunda
              </span>
              <span className="text-xs font-medium text-stone-900 truncate">
                {activeEvent.title}
              </span>
            </div>
            <span className="text-xs font-semibold text-[#B91C1C] shrink-0">Jawab →</span>
          </button>
        )}

        {/* FLOATING TOP TOAST NOTIFICATION (AUTO POP-OUT 3s / SWIPEABLE) */}
        {game.lastActionFeedback && (
          <div
            role="status"
            onClick={() => setToastVisible(false)}
            onTouchStart={(e) => {
              const t = e.touches[0];
              setToastSwipeStart({ x: t.clientX, y: t.clientY });
            }}
            onTouchMove={(e) => {
              if (!toastSwipeStart) return;
              const t = e.touches[0];
              const dx = Math.abs(t.clientX - toastSwipeStart.x);
              const dy = toastSwipeStart.y - t.clientY;
              if (dx > 35 || dy > 25) {
                setToastVisible(false);
                setToastSwipeStart(null);
              }
            }}
            onTouchEnd={() => setToastSwipeStart(null)}
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md cursor-pointer select-none transition-all duration-300 ${
              toastVisible
                ? 'opacity-100 translate-y-0 scale-100'
                : 'opacity-0 -translate-y-5 scale-95 pointer-events-none'
            }`}
          >
            <div className="bg-[#1C1917] text-[#FAF7F0] border border-amber-400/60 rounded-2xl px-3 py-2.5 shadow-[0_6px_20px_rgba(28,25,23,0.35)] flex items-center justify-between gap-2.5">
              <ActionIllustration
                scene={inferSceneFromText(
                  game.lastActionFeedback,
                  character.careerId,
                  game.timeline[0]?.type === 'career' || game.timeline[0]?.type === 'politics'
                    ? game.timeline[0].type
                    : 'life'
                )}
                compact
                className="w-12 h-9 shrink-0 rounded-lg overflow-hidden bg-[#FAF7F0]"
              />
              <p className="text-xs font-medium leading-snug flex-1 min-w-0">{game.lastActionFeedback}</p>
              <span className="text-[11px] font-semibold text-stone-400 shrink-0 self-start">✕</span>
            </div>
          </div>
        )}

        {/* MAIN SCROLLABLE GAME AREA */}
        <main className="flex-1 min-h-0 px-3.5 py-3 space-y-3 overflow-y-auto">

          {/* TAB 1: KRONIK (TIMELINE) */}
          {activeTab === 'timeline' && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Kronik · Gen #{game.generation} · {game.currentYear}
                </h2>
                {game.timeline.length > 5 && (
                  <button
                    onClick={() => setCollapseOldYears((v) => !v)}
                    className="text-[11px] font-medium text-stone-600 hover:text-stone-900 flex items-center gap-1"
                  >
                    {collapseOldYears ? (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" /> Semua ({game.timeline.length})
                      </>
                    ) : (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" /> Ringkas
                      </>
                    )}
                  </button>
                )}
              </div>

              {character.age >= 12 && (() => {
                const topNews = (game.news ?? []).find((n) => !n.responded && n.year === game.currentYear);
                if (!topNews) return null;
                return (
                  <div className="rounded-2xl bg-[#F6F1E3] border border-stone-300 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-stone-300/80">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <NewsIcon className="w-3.5 h-3.5 text-stone-800 shrink-0" />
                        <span className="font-serif font-semibold text-xs uppercase tracking-wide text-stone-900 truncate">
                          {getCountryFlavor(country.id).newspaperTitle}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setActiveTab('politics');
                          setSubPage('news');
                        }}
                        className="text-[11px] font-medium text-stone-700 hover:text-stone-950 shrink-0"
                      >
                        Koran ({(game.news ?? []).length}) →
                      </button>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider mb-1">
                        <span className={`px-1.5 py-0.5 rounded ${topNews.kind === 'forecast' ? 'bg-amber-200 text-amber-950' : 'bg-stone-900 text-[#F6F1E3]'}`}>
                          {topNews.kind === 'forecast' ? `Prediksi ${topNews.forecastYear ?? ''}` : 'Berita Utama'}
                        </span>
                        <span className="text-stone-500 truncate">{NEWS_CATEGORY_LABELS[topNews.category]}</span>
                      </div>
                      <h3 className="font-serif text-sm font-semibold text-stone-900 leading-snug">{topNews.headline}</h3>
                      <p className="text-xs text-stone-600 mt-0.5 leading-relaxed line-clamp-2">{topNews.summary}</p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-stone-300/70">
                      <button
                        onClick={() => setActiveNewsId(topNews.id)}
                        className="px-3 py-1 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[11px] font-medium transition"
                      >
                        Tanggapi Berita
                      </button>
                      <span className="text-[10px] text-stone-500">{topNews.source}</span>
                    </div>
                  </div>
                );
              })()}

              <div className="bg-white rounded-2xl border border-stone-200 divide-y divide-stone-100 overflow-hidden">
                {visibleTimeline.map((item, idx) => {
                  const prev = idx > 0 ? visibleTimeline[idx - 1] : null;
                  const showChapter = !prev || prev.year !== item.year || prev.age !== item.age;
                  const dotColor = item.quarter
                    ? 'bg-amber-500'
                    : item.mood === 'bad'
                      ? 'bg-rose-600'
                      : item.mood === 'good'
                        ? 'bg-emerald-600'
                        : 'bg-stone-400';
                  return (
                    <article key={item.id} className="px-3.5 py-2.5">
                      {showChapter && (
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 tabular-nums">
                            Usia {item.age} · {item.year}
                          </span>
                          <span className="flex-1 h-px bg-stone-100" />
                        </div>
                      )}
                      <div className="flex items-start gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${dotColor}`} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-semibold text-[13px] text-stone-900 leading-snug">{item.title}</span>
                            {item.quarter && (
                              <span className="text-[10px] font-medium text-amber-700 shrink-0 tabular-nums">Q{item.quarter}</span>
                            )}
                          </div>
                          <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">{item.detail}</p>
                          {item.statChanges && item.statChanges.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {item.statChanges.map((sc, sIdx) => (
                                <span
                                  key={sIdx}
                                  className={`text-[10px] font-medium px-1.5 py-0.5 rounded tabular-nums ${
                                    sc.tone === 'pos'
                                      ? 'bg-emerald-50 text-emerald-800'
                                      : sc.tone === 'neg'
                                        ? 'bg-rose-50 text-rose-800'
                                        : 'bg-stone-100 text-stone-600'
                                  }`}
                                >
                                  {sc.label}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* TAB 2: HIDUP (MENU HUB -> SUB-PAGES) */}
          {activeTab === 'career' && (
            <section className="space-y-2.5">
              {subPage && (
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSubPage(null)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-stone-700 hover:text-[#B91C1C] bg-white border border-stone-200 px-2.5 py-1 rounded-lg transition"
                  >
                    ← Hidup
                  </button>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    {{
                      parents: 'Keluarga',
                      romance: 'Asmara',
                      friends: 'Pertemanan',
                      university: 'Pendidikan',
                      hustle: 'Side Hustle',
                      social: 'Sosial Media',
                      media_tv: 'Media & TV',
                      health: 'Kesehatan',
                      careers: 'Karier & Profesi',
                      underworld: 'Dunia Gelap',
                    }[subPage] ?? subPage}
                  </span>
                </div>
              )}

              {!subPage && (
                <div className="space-y-1.5">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Menu Hidup</h2>
                  <div className="bg-white rounded-2xl border border-stone-200 divide-y divide-stone-100 overflow-hidden">
                    {[
                      {
                        id: 'parents',
                        title: 'Orang Tua & Keluarga',
                        sub: `${(character.children ?? []).filter((c) => c.isAlive).length > 0 ? `${(character.children ?? []).filter((c) => c.isAlive).length} anak · ` : ''}Dekat ${character.parents.relationship}% · Nurut ${character.parents.obedience ?? 75}%`,
                        icon: ParentsIcon,
                        color: 'bg-amber-50 text-amber-800',
                      },
                      {
                        id: 'romance',
                        title: 'Asmara & Pasangan',
                        sub: character.partner
                          ? `${character.partner.name} (${character.partner.status === 'married' ? 'Menikah' : character.partner.status === 'engaged' ? 'Tunangan' : 'Pacaran'})`
                          : character.age < 14
                            ? 'Terbuka mulai usia 14 thn'
                            : 'Lajang · Cari Pacar / Biro Jodoh',
                        icon: RomanceIcon,
                        color: 'bg-rose-50 text-rose-700',
                      },
                      {
                        id: 'friends',
                        title: 'Pertemanan',
                        sub: `${(character.friends ?? []).length} teman dekat`,
                        icon: FriendsIcon,
                        color: 'bg-sky-50 text-sky-800',
                      },
                      {
                        id: 'university',
                        title: 'Pendidikan & Kuliah',
                        sub: `${STAGE_LABELS[character.educationStage]}${character.hasDegree ? ' · Sarjana' : ''}`,
                        icon: EduIcon,
                        color: 'bg-emerald-50 text-emerald-800',
                      },
                      {
                        id: 'hustle',
                        title: 'Side Hustle',
                        sub: `Slot aktif ${(character.activeSideHustleIds ?? []).length}/${character.careerId === 'unemployed' ? 2 : 1}`,
                        icon: HustleIcon,
                        color: 'bg-amber-50 text-amber-800',
                      },
                      {
                        id: 'social',
                        title: 'Sosial Media',
                        sub: character.socialMedia?.isActive
                          ? `${character.socialMedia.handle} · ${formatFollowers(character.socialMedia.followers)} follower${(character.socialMedia.interactions?.length ?? 0) > 0 ? ` · ${character.socialMedia.interactions.length} interaksi` : ''}`
                          : character.age < 13
                            ? 'Terbuka mulai usia 13 thn'
                            : 'Belum buat akun · Lini masa & audiens',
                        icon: SocialIcon,
                        color: 'bg-sky-50 text-sky-800',
                      },
                      {
                        id: 'media_tv',
                        title: 'Media & TV',
                        sub: isEligibleForMediaShow(character)
                          ? 'Podcast, Wawancara TV & Talkshow terbuka'
                          : 'Terkunci · Bangun reputasi / karier publik dulu',
                        icon: NewsIcon,
                        color: 'bg-amber-50 text-amber-800',
                      },
                      {
                        id: 'health',
                        title: 'Kesehatan',
                        sub: `Health ${character.health}% · Gaya hidup ${getLifestyleScore(game)}%${(character.conditions ?? []).some((c) => c.detected) ? ' · ada diagnosis' : ''}`,
                        icon: HealthIcon,
                        color: 'bg-rose-50 text-rose-700',
                      },
                      {
                        id: 'careers',
                        title: '13 Jalur Profesi',
                        sub: currentTier ? currentTier.title : 'Belum punya pekerjaan utama',
                        icon: CareerIcon,
                        color: 'bg-stone-100 text-stone-800',
                      },
                      {
                        id: 'underworld',
                        title: 'Dunia Gelap',
                        sub:
                          character.age < 18
                            ? 'Terbuka mulai usia 18 tahun'
                            : `Koneksi ${character.underworldCred ?? 0}/100 · Heat ${character.heat}%`,
                        icon: Flame,
                        color: 'bg-stone-900 text-rose-400',
                      },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setSubPage(item.id)}
                          className="w-full text-left px-3 py-2.5 hover:bg-[#FAF7F0] active:bg-stone-100 flex items-center justify-between gap-2.5 transition"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${item.color}`}>
                              <Icon className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-[13px] font-semibold text-stone-900 leading-tight">{item.title}</div>
                              <div className="text-[11px] text-stone-500 truncate mt-0.5">{item.sub}</div>
                            </div>
                          </div>
                          <span className="text-stone-400 text-xs font-semibold shrink-0">→</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {subPage === 'parents' && (
                <div className="space-y-2.5">
                  {/* PARENTS CARD WITH COMPACT AVATARS */}
                  <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-700">Orang Tua</h2>
                      <span className="text-[11px] font-semibold text-stone-600">
                        Dekat {character.parents.relationship}% · Nurut {character.parents.obedience ?? 75}%
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className={`flex items-center gap-2 p-2 rounded-xl border min-w-0 ${character.parents.fatherAlive === false ? 'bg-stone-100 border-stone-300 opacity-75' : 'bg-[#FAF7F0] border-stone-200'}`}>
                        <div className={character.parents.fatherAlive === false ? 'grayscale' : ''}>
                          <LayeredPortrait
                            age={character.parents.fatherAge ?? Math.min(85, character.age + 28)}
                            gender="male"
                            countryId={character.countryId}
                            seed={character.parents.fatherName}
                            health={character.parents.fatherAlive === false ? 20 : 85}
                            stress={20}
                            careerId="unemployed"
                            hasScar={false}
                            mood="happy"
                            size={38}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-stone-900 truncate">{character.parents.fatherName}</div>
                          <div className="text-[11px] text-stone-500 truncate">
                            {character.parents.fatherAlive === false
                              ? `Almarhum (${character.parents.fatherDeathYear ?? '-'})`
                              : `${character.parents.fatherAge ?? character.age + 28} thn · ${character.parents.fatherJob}`}
                          </div>
                        </div>
                      </div>
                      <div className={`flex items-center gap-2 p-2 rounded-xl border min-w-0 ${character.parents.motherAlive === false ? 'bg-stone-100 border-stone-300 opacity-75' : 'bg-[#FAF7F0] border-stone-200'}`}>
                        <div className={character.parents.motherAlive === false ? 'grayscale' : ''}>
                          <LayeredPortrait
                            age={character.parents.motherAge ?? Math.min(82, character.age + 25)}
                            gender="female"
                            countryId={character.countryId}
                            seed={character.parents.motherName}
                            health={character.parents.motherAlive === false ? 20 : 85}
                            stress={20}
                            careerId="unemployed"
                            hasScar={false}
                            mood="happy"
                            size={38}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-stone-900 truncate">{character.parents.motherName}</div>
                          <div className="text-[11px] text-stone-500 truncate">
                            {character.parents.motherAlive === false
                              ? `Almarhumah (${character.parents.motherDeathYear ?? '-'})`
                              : `${character.parents.motherAge ?? character.age + 25} thn · ${character.parents.motherJob}`}
                          </div>
                        </div>
                      </div>
                    </div>
                    {character.parents.allowanceCutOff && character.age <= 16 && (
                      <p className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1 font-medium">
                        Uang jajan dihentikan sementara (hukuman kurang nurut).
                      </p>
                    )}
                    {character.age >= 14 && (
                      <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1 font-medium">
                        Saran Kuliah: <strong>{suggestedMajorObj?.name}</strong> (Gratis jika diikuti).
                      </p>
                    )}
                    <button
                      disabled={character.age < 6 || (character.parents.fatherAlive === false && character.parents.motherAlive === false)}
                      onClick={() => setGame((g) => (g ? askParentsForMoney(g) : g))}
                      className="w-full py-2 rounded-xl bg-stone-900 text-amber-100 text-xs font-semibold hover:bg-stone-800 disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed transition"
                    >
                      {character.parents.fatherAlive === false && character.parents.motherAlive === false
                        ? 'Orang Tua Telah Tiada'
                        : character.age < 6
                          ? 'Uang Jajan (6+ thn)'
                          : 'Minta Uang Jajan (1x/thn)'}
                    </button>
                  </div>

                  {/* CHILDREN CARD */}
                  <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-700">Anak-Anak</h2>
                      <span className="text-[11px] font-semibold text-stone-500">
                        {(character.children ?? []).filter((c) => c.isAlive).length} hidup
                      </span>
                    </div>
                    {(character.children ?? []).length === 0 ? (
                      <p className="text-xs text-stone-500">
                        Belum memiliki anak. Menikah di menu Asmara untuk merencanakan keturunan & ahli waris.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {(character.children ?? []).map((child) => (
                          <div
                            key={child.id}
                            className={`rounded-xl border p-2.5 space-y-2 ${child.isAlive ? 'bg-[#FAF7F0] border-stone-200' : 'bg-stone-100 border-stone-300 opacity-75'}`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className={!child.isAlive ? 'grayscale' : ''}>
                                <LayeredPortrait
                                  age={child.age}
                                  gender={child.gender}
                                  countryId={character.countryId}
                                  seed={child.name}
                                  health={child.isAlive ? child.health : 20}
                                  stress={15}
                                  careerId="unemployed"
                                  hasScar={false}
                                  mood="happy"
                                  size={40}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-medium text-stone-900 truncate">{child.name}</span>
                                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-stone-200 text-stone-700 shrink-0">
                                    {child.isAlive ? `${child.age} thn · ${childStageLabel(child.age)}` : `Wafat (${child.deathYear ?? '-'})`}
                                  </span>
                                </div>
                                {child.isAlive ? (
                                  <div className="space-y-0.5 mt-0.5">
                                    <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] text-stone-600">
                                      <span>Dekat <strong>{child.relationship}%</strong></span>
                                      <span>Health <strong>{child.health}%</strong></span>
                                      <span>Smarts <strong>{child.smarts}%</strong></span>
                                      {child.otherParentName && <span className="text-stone-400">· dgn {child.otherParentName}</span>}
                                    </div>
                                    {(child.careerTitle || (child.degrees && child.degrees.length > 0) || child.relationshipStatus === 'dating' || child.relationshipStatus === 'married') && (
                                      <div className="flex flex-wrap gap-1 pt-0.5">
                                        {child.degrees && child.degrees.length > 0 && (
                                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200">
                                            {child.degrees.join(', ')}
                                          </span>
                                        )}
                                        {child.careerTitle && (
                                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                                            {child.careerTitle}
                                          </span>
                                        )}
                                        {child.relationshipStatus === 'married' && (
                                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200">
                                            Menikah ({child.partnerName ?? 'Pasangan'}){child.childrenCount ? ` · ${child.childrenCount} anak` : ''}
                                          </span>
                                        )}
                                        {child.relationshipStatus === 'dating' && (
                                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                                            Pacaran ({child.partnerName ?? 'Pasangan'})
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="text-[11px] text-stone-500 mt-0.5">Penyebab: {child.deathCause ?? 'alasan medis'}</div>
                                )}
                              </div>
                            </div>
                            {child.isAlive && (
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                                {(
                                  [
                                    { id: 'spend_time', label: 'Ngobrol' },
                                    { id: 'tutor', label: 'Les ($300)' },
                                    { id: 'allowance', label: 'Jajan ($200)' },
                                    { id: 'checkup', label: `Medis ($${character.hasInsurance ? 175 : 350})` },
                                  ] as const
                                ).map((btn) => {
                                  const st = getActionStatus(game, `child:${child.id}:${btn.id}`, 2);
                                  const ageBlocked = (btn.id === 'tutor' && (child.age < 5 || child.age > 21)) || (btn.id === 'allowance' && child.age < 5);
                                  return (
                                    <button
                                      key={btn.id}
                                      disabled={st.blocked || ageBlocked}
                                      onClick={() => setGame((g) => (g ? interactWithChild(g, child.id, btn.id) : g))}
                                      className="py-1.5 px-2 rounded-lg bg-white border border-stone-300 hover:border-stone-900 text-[11px] font-semibold text-stone-900 disabled:opacity-45 disabled:cursor-not-allowed"
                                    >
                                      {btn.label}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* DECEASED NPCS MEMORY CARD */}
                  {(character.deceasedNpcs ?? []).length > 0 && (
                    <div className="bg-stone-100 border border-stone-300 rounded-2xl p-3.5 space-y-2">
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                        Dalam Kenangan ({(character.deceasedNpcs ?? []).length})
                      </h2>
                      <div className="space-y-1.5">
                        {(character.deceasedNpcs ?? []).map((npc) => (
                          <div key={npc.id} className="text-[11px] bg-white/80 border border-stone-200 rounded-xl px-2.5 py-1.5 flex items-start justify-between gap-2">
                            <div>
                              <span className="font-medium text-stone-900">{npc.name}</span>{' '}
                              <span className="text-stone-500">({npc.role} · {npc.ageAtDeath} thn)</span>
                              <div className="text-[11px] text-stone-500">Wafat {npc.year} karena {npc.cause}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ROMANCE & PARTNER SUB-PAGE */}
              {subPage === 'romance' && (
                character.age < 14 ? (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-center text-xs text-stone-700">
                    Fitur <strong>Asmara & Pasangan</strong> terbuka mulai usia <strong>14 tahun</strong>.
                  </div>
                ) : (
                <div className="bg-white border border-stone-300 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-rose-600" />
                      <h2 className="text-sm font-semibold text-stone-900">Asmara & Pasangan</h2>
                    </div>
                    <span className="text-xs font-semibold text-stone-500">
                      Daya Tarik (Looks): {character.looks ?? 60}%
                    </span>
                  </div>

                  {!character.partner ? (
                    <div className="space-y-2">
                      <p className="text-xs text-stone-600">
                        Status: <strong>Lajang</strong>. Peluang diterima dipengaruhi daya tarik (Looks), reputasi, dan kemapanan saat dewasa.
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setGame((g) => (g ? findPartner(g) : g))}
                          className="py-2 rounded-xl bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 transition"
                        >
                          Cari Pacar / PDKT
                        </button>
                        <button
                          disabled={character.age < 18}
                          onClick={() => {
                            const lo = Math.max(18, character.age - 4);
                            const hi = Math.min(85, character.age + 5);
                            setDatingMinAge(lo);
                            setDatingMaxAge(hi);
                            setDatingAppCandidates(generateDatingCandidates(game, lo, hi));
                          }}
                          className="py-2 rounded-xl bg-stone-900 text-amber-100 text-xs font-semibold hover:bg-stone-800 disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed transition"
                        >
                          {character.age < 18 ? 'Biro Jodoh (18+)' : 'Buka Biro Jodoh'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <LayeredPortrait
                            age={character.partner.age}
                            gender={character.partner.gender}
                            countryId={character.countryId}
                            health={90}
                            stress={15}
                            careerId={character.partner.careerId ?? 'unemployed'}
                            hasScar={false}
                            mood={(character.partner.mood ?? 70) < 40 ? 'tense' : 'happy'}
                            size={50}
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-stone-900 text-sm truncate">
                              {character.partner.name}
                            </div>
                            <div className="text-stone-500 truncate">
                              {character.partner.age} thn · {character.partner.job}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-semibold uppercase">
                            {character.partner.status === 'married'
                              ? 'Menikah'
                              : character.partner.status === 'engaged'
                                ? 'Tunangan'
                                : 'Pacaran'}
                          </span>
                          {character.partner.isPregnant && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                              Hamil (Lahir thn depan)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <StatGauge label="Sayang" value={character.partner.affection} barColor="bg-rose-600" />
                        <StatGauge label="Setia" value={character.partner.loyalty} barColor="bg-emerald-600" />
                        <StatGauge label="Mood" value={character.partner.mood ?? 70} barColor="bg-amber-500" />
                        <StatGauge label="Terbuka (Intim)" value={character.partner.intimacyOpenness ?? 50} barColor="bg-pink-600" />
                        <StatGauge
                          label="Kesuburan"
                          value={getEffectiveFertility(character.partner.age, character.partner.fertility ?? 78)}
                          barColor="bg-teal-600"
                        />
                      </div>

                      <p className="text-[11px] text-stone-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 font-medium">
                        Status: {getPartnerStatusHint(character.partner)}
                      </p>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1">
                        <button
                          disabled={getPartnerActionStatus(game, 'date').blocked}
                          onClick={() => setGame((g) => (g ? partnerAction(g, 'date') : g))}
                          className="py-1.5 px-2 rounded-xl bg-[#FAF7F0] border border-stone-300 hover:border-stone-900 text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Kencan{getPartnerActionStatus(game, 'date').blocked ? ` · ${getPartnerActionStatus(game, 'date').availableLabel}` : getPartnerActionStatus(game, 'date').factor < 1 ? ' ↓' : ''}
                        </button>
                        <button
                          onClick={() => setShowGiftModal(true)}
                          className="py-1.5 px-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 hover:border-amber-600 text-xs font-semibold"
                        >
                          Beri Hadiah
                        </button>
                        {character.age >= 18 && (
                          <button
                            disabled={getPartnerActionStatus(game, 'intimacy_safe').blocked}
                            onClick={() => setShowIntimacyModal(true)}
                            className="py-1.5 px-2 rounded-xl bg-pink-50 border border-pink-300 text-pink-900 hover:border-pink-600 text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Momen Intim{getPartnerActionStatus(game, 'intimacy_safe').blocked ? ` · ${getPartnerActionStatus(game, 'intimacy_safe').availableLabel}` : ''}
                          </button>
                        )}
                        {character.partner.status === 'dating' && (
                          <button
                            onClick={() => setGame((g) => (g ? partnerAction(g, 'propose') : g))}
                            className="py-1.5 px-2 rounded-xl bg-amber-100 border border-amber-400 text-amber-900 text-xs font-semibold hover:bg-amber-200"
                          >
                            {character.gender === 'female' ? 'Beri Kode Serius' : 'Lamar Tunangan'}
                          </button>
                        )}
                        {character.partner.status === 'engaged' && (
                          <button
                            onClick={() => setGame((g) => (g ? partnerAction(g, 'marry') : g))}
                            className="py-1.5 px-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                          >
                            Menikah ($3.500)
                          </button>
                        )}
                        <button
                          disabled={getPartnerActionStatus(game, 'weird_request').blocked}
                          onClick={() => setGame((g) => (g ? partnerAction(g, 'weird_request') : g))}
                          className="py-1.5 px-2 rounded-xl bg-[#FAF7F0] border border-stone-300 hover:border-stone-900 text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Minta Hal Aneh{getPartnerActionStatus(game, 'weird_request').blocked ? ` · ${getPartnerActionStatus(game, 'weird_request').availableLabel}` : ''}
                        </button>

                        <button
                          onClick={() => setGame((g) => (g ? partnerAction(g, 'breakup') : g))}
                          className="py-1.5 px-2 rounded-xl bg-stone-200 text-stone-700 text-xs font-semibold hover:bg-stone-300"
                        >
                          {character.partner.status === 'married' ? 'Cerai' : 'Putus'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                )
              )}

              {/* FRIENDS & SOCIAL CIRCLE SUB-PAGE */}
              {subPage === 'friends' && (
                character.age < 6 ? (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-center text-xs text-stone-700">
                    Fitur <strong>Pertemanan</strong> dimulai saat masuk SD (usia <strong>6 tahun</strong>).
                  </div>
                ) : (
                <div className="bg-white border border-stone-300 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-sky-700" />
                      <h2 className="text-sm font-semibold text-stone-900">
                        Pertemanan &amp; Kolega ({(character.friends ?? []).length})
                      </h2>
                    </div>
                    {character.age >= 21 && (() => {
                      const vipCheck = canNetworkVipColleague(character);
                      return (
                        <button
                          onClick={() => setGame((g) => (g ? networkVipColleague(g) : g))}
                          title={vipCheck.ok ? 'Kenalan dengan Presiden, Gubernur, Menteri, atau Konglomerat' : vipCheck.reason}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition tabular-nums ${
                            vipCheck.ok
                              ? 'bg-amber-50 border-amber-400 text-amber-950 hover:bg-amber-100'
                              : 'bg-stone-50 border-stone-200 text-stone-400'
                          }`}
                        >
                          + Kolega VIP ({formatMoney(vipCheck.cost)})
                        </button>
                      );
                    })()}
                  </div>

                  {/* HUBUNGAN RAHASIA & SKANDAL PANAS */}
                  {(character.secretAffairs ?? []).length > 0 && (
                    <div className="rounded-xl border border-rose-300 bg-rose-50/70 p-2.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-900">
                          Hubungan Rahasia ({(character.secretAffairs ?? []).length})
                        </span>
                        <span className="text-[10px] text-rose-700">Rawan Skandal Panas</span>
                      </div>
                      <div className="space-y-1.5">
                        {(character.secretAffairs ?? []).map((af) => {
                          const canLeverage =
                            af.isVip ||
                            /forbes|konglomerat|pengusaha|bos|presiden|gubernur|menteri|wali kota|parlemen|dprd|jenderal|politisi|media|artis|jurnalis/i.test(
                              af.roleLabel
                            );
                          const stageLabel =
                            (af.stage ?? 2) === 3 ? 'Obsesif' : (af.stage ?? 2) === 2 ? 'Gelap' : 'Kode';
                          return (
                          <div key={af.id} className="rounded-lg bg-white border border-rose-200 p-2 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-stone-900 truncate flex items-center gap-1">
                                  <span className="truncate">{af.name}</span>
                                  <span className="text-[9px] font-semibold px-1 py-0.5 rounded bg-rose-100 text-rose-800 shrink-0">
                                    {stageLabel}
                                  </span>
                                  {af.isDiscreetStaff && (
                                    <span className="text-[9px] font-semibold px-1 py-0.5 rounded bg-stone-100 text-stone-700 shrink-0">
                                      Diskrit
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-stone-500 tabular-nums">
                                  {af.roleLabel} · 🔥{af.passion ?? 65}% · Bocor{' '}
                                  <strong className={af.heatRisk >= 50 ? 'text-rose-700' : 'text-amber-700'}>
                                    {af.heatRisk}%
                                  </strong>
                                  {af.hasSecretChild && (
                                    <span className="ml-1 text-rose-700 font-semibold">· Anak Rahasia</span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                onClick={() => setGame((g) => (g ? secretAffairAction(g, af.id, 'rendezvous') : g))}
                                className="px-2 py-1 rounded-lg bg-rose-700 text-white text-[10px] font-semibold hover:bg-rose-800"
                              >
                                Malam Panas ({formatMoney(af.isVip ? 4500 : 1800)})
                              </button>
                              <button
                                onClick={() => setGame((g) => (g ? secretAffairAction(g, af.id, 'rendezvous_wild') : g))}
                                className="px-2 py-1 rounded-lg bg-rose-950 text-rose-100 text-[10px] font-semibold hover:bg-black"
                                title="Gairah & Bahagia maksimal, tanpa pengaman — berpotensi hamil & skandal besar!"
                              >
                                🔥 Malam Liar ({formatMoney(af.isVip ? 6000 : 2500)})
                              </button>
                              {canLeverage && (
                                <button
                                  disabled={af.lastLeverageYear === game.currentYear}
                                  onClick={() => setGame((g) => (g ? secretAffairAction(g, af.id, 'leverage_favor') : g))}
                                  className="px-2 py-1 rounded-lg bg-emerald-700 text-white text-[10px] font-semibold hover:bg-emerald-800 disabled:opacity-45"
                                  title="Minta suntikan dana, lobi kekuasaan/koalisi, atau panggung media sesuai jabatan (1.5x jika Gairah ≥ 80%)"
                                >
                                  💎 Manfaatkan{(af.passion ?? 60) >= 80 ? ' (1.5×)' : ''}
                                </button>
                              )}
                              <button
                                onClick={() => setGame((g) => (g ? secretAffairAction(g, af.id, 'hush_money') : g))}
                                className="px-2 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 text-[10px] font-semibold"
                              >
                                Tutup Mulut ({formatMoney(af.isVip ? 18000 : 8000)})
                              </button>
                              <button
                                onClick={() => setGame((g) => (g ? secretAffairAction(g, af.id, 'end') : g))}
                                className="px-2 py-1 rounded-lg bg-stone-100 text-stone-700 text-[10px] font-medium hover:bg-stone-200"
                              >
                                Akhiri
                              </button>
                            </div>
                          </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {(character.friends ?? []).length === 0 ? (
                    <p className="text-xs text-stone-500">
                      Belum ada teman dekat. Teman akan datang otomatis saat masuk SD, SMP, SMA, kuliah, hingga bekerja atau dilantik menjabat.
                    </p>
                  ) : (() => {
                    const allFriends = character.friends ?? [];
                    const officialContacts = allFriends.filter((f) => f.isOfficialContact);
                    const personalFriends = allFriends.filter((f) => !f.isOfficialContact);
                    const renderFriendCard = (fr: (typeof allFriends)[number], isOfficial: boolean) => (
                      <button
                        key={fr.id}
                        onClick={() => setSelectedFriendId(fr.id)}
                        className={`w-full text-left p-2.5 rounded-xl border hover:border-stone-800 flex items-center justify-between gap-3 transition ${
                          isOfficial ? 'bg-amber-50/70 border-amber-300' : 'bg-[#FAF7F0] border-stone-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <LayeredPortrait
                            age={fr.age}
                            gender={fr.gender}
                            countryId={character.countryId}
                            health={90}
                            stress={15}
                            careerId={fr.careerId}
                            hasScar={false}
                            mood="happy"
                            size={42}
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-xs text-stone-900 truncate flex items-center gap-1.5">
                              <span className="truncate">{fr.name} ({fr.age} thn)</span>
                              {fr.isVipColleague ? (
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-stone-900 text-amber-200 shrink-0">
                                  VIP
                                </span>
                              ) : isOfficial ? (
                                <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-amber-200 text-amber-950 shrink-0">
                                  Pejabat
                                </span>
                              ) : null}
                            </div>
                            <div className="text-[11px] text-stone-500 truncate">
                              {fr.jobTitle} · Akrab {fr.closeness}%
                              {fr.relationshipStatus === 'married'
                                ? ' · Menikah'
                                : fr.relationshipStatus === 'dating'
                                  ? ' · Pacaran'
                                  : ''}
                              {fr.debtOwed > 0 && (
                                <span className="text-rose-700 font-semibold"> · Utang ${fr.debtOwed.toLocaleString()}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-stone-700 shrink-0">
                          {isOfficial ? 'Direktif →' : 'Interaksi →'}
                        </span>
                      </button>
                    );
                    return (
                      <div className="space-y-3">
                        {officialContacts.length > 0 && (
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-900">
                              Jejaring Pejabat & Bawahan ({officialContacts.length})
                            </div>
                            <div className="space-y-2">{officialContacts.map((f) => renderFriendCard(f, true))}</div>
                          </div>
                        )}
                        {personalFriends.length > 0 && (
                          <div className="space-y-1.5">
                            {officialContacts.length > 0 && (
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                                Teman & Kenalan Pribadi ({personalFriends.length})
                              </div>
                            )}
                            <div className="space-y-2">{personalFriends.map((f) => renderFriendCard(f, false))}</div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
                )
              )}

              {/* UNIVERSITY & SCHOOL SUB-PAGE */}
              {subPage === 'university' && (() => {
                const eduStage = character.educationStage;
                const eduActions = getEducationActionsForStage(eduStage);
                const educator = character.educator;
                const educatorActions = getEducatorActionsForStage(eduStage, character.age);
                const classmates = (character.friends ?? []).filter(
                  (f) => f.origin === 'school' || f.origin === 'university'
                );
                return (
                <div className="space-y-3">
                  {/* AKTIVITAS SEKOLAH & KAMPUS (SD - KULIAH) */}
                  {eduActions.length > 0 && (
                    <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <EduIcon className="w-4 h-4 text-stone-900" />
                          <h2 className="text-xs font-medium uppercase tracking-wider text-stone-800">
                            Aktivitas {STAGE_LABELS[eduStage]}
                          </h2>
                        </div>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                          Luck {character.luck ?? 50}%
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {eduActions.map((act) => {
                          const st = getActionStatus(game, `edu:${act.id}`, 2);
                          return (
                            <button
                              key={act.id}
                              disabled={st.blocked}
                              onClick={() => setGame((g) => (g ? performEducationAction(g, act.id) : g))}
                              className={`p-2.5 rounded-xl border text-left transition disabled:opacity-45 disabled:cursor-not-allowed ${
                                act.tone === 'neg'
                                  ? 'bg-rose-50 border-rose-200 hover:border-rose-500'
                                  : act.tone === 'pos'
                                    ? 'bg-emerald-50/50 border-stone-200 hover:border-stone-900'
                                    : 'bg-[#FAF7F0] border-stone-200 hover:border-stone-900'
                              }`}
                            >
                              <div className="text-xs font-medium text-stone-900">{act.label}</div>
                              <div className="text-[11px] text-stone-600 mt-0.5 leading-snug">{act.hint}</div>
                              {st.blocked && (
                                <div className="text-[11px] font-semibold text-stone-500 mt-1">
                                  Jeda · {st.availableLabel}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* GURU / DOSEN PEMBIMBING */}
                  {educator && educatorActions.length > 0 && (
                    <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <LayeredPortrait
                          age={educator.age}
                          gender={educator.gender}
                          countryId={character.countryId}
                          seed={educator.name}
                          health={85}
                          stress={30}
                          careerId="teacher"
                          hasScar={false}
                          mood="neutral"
                          size={42}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-medium uppercase tracking-wider text-amber-800">
                            {educator.role}
                          </div>
                          <div className="text-xs font-medium text-stone-900 truncate">{educator.name}</div>
                          <div className="flex flex-wrap gap-1.5 mt-1 text-[11px]">
                            <span className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-700 font-semibold">
                              Tegas {educator.strictness}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold">
                              Dekat {educator.warmth}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-sky-50 text-sky-800 font-semibold">
                              Integritas {educator.integrity}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {educatorActions.map((ea) => {
                          const st = getActionStatus(game, `educator:${ea.id}`, 2);
                          return (
                            <button
                              key={ea.id}
                              disabled={st.blocked}
                              title={ea.hint}
                              onClick={() => setGame((g) => (g ? interactWithEducator(g, ea.id) : g))}
                              className={`py-2 px-2 rounded-xl border text-[11px] font-medium text-center transition disabled:opacity-45 disabled:cursor-not-allowed ${
                                ea.tone === 'neg'
                                  ? 'bg-rose-50 border-rose-300 text-rose-900 hover:border-rose-600'
                                  : 'bg-[#FAF7F0] border-stone-300 text-stone-900 hover:border-stone-900'
                              }`}
                            >
                              {ea.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* TEMAN SEKELAS */}
                  {eduActions.length > 0 && classmates.length > 0 && (
                    <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-medium uppercase tracking-wider text-stone-700">
                          Teman Sekelas ({classmates.length})
                        </h3>
                        <button
                          onClick={() => setSubPage('friends')}
                          className="text-[11px] font-medium text-amber-800 hover:underline"
                        >
                          Semua Teman →
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {classmates.slice(0, 4).map((fr) => (
                          <button
                            key={fr.id}
                            onClick={() => setSelectedFriendId(fr.id)}
                            className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#FAF7F0] border border-stone-200 hover:border-stone-900 text-left transition"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-stone-900 truncate">{fr.name}</div>
                              <div className="text-[11px] text-stone-500">
                                Dekat {fr.closeness}% · {(fr.rebelliousness ?? 50) >= 65 ? 'Cenderung Nakal' : 'Cukup Tertib'}
                              </div>
                            </div>
                            <span className="text-[11px] font-medium text-stone-600 shrink-0">Aksi →</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* DAFTAR GELAR AKADEMIK YANG DIMILIKI */}
                  {(character.hasDegree || (character.degrees ?? []).length > 0) && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                        Gelar Akademik Anda
                      </div>
                      <div className="text-xs font-medium text-emerald-950">
                        {formatNameWithDegrees(character.name, character.degrees, character.hasDegree, character.universityMajor, character.professorStatus)}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {(character.degrees && character.degrees.length > 0
                          ? character.degrees
                          : [{ level: 'S1' as const, major: character.universityMajor, title: getDegreeTitle(character.universityMajor, 'S1'), year: game.currentYear }]
                        ).map((d, idx) => (
                          <span key={idx} className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white border border-emerald-300 text-emerald-900">
                            {d.level} · {d.title}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* PENDAFTARAN KULIAH (S1 DOUBLE DEGREE, S2 MAGISTER, S3 DOKTORAL) */}
                  {character.age < 18 ? (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-center text-xs text-stone-700">
                    Saat ini kamu berada di jenjang <strong>{STAGE_LABELS[character.educationStage]}</strong>. Pendaftaran Kuliah terbuka mulai usia <strong>18 tahun</strong>.
                  </div>
                ) : (
                <div className="bg-white border border-stone-300 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-emerald-700" />
                      <h2 className="text-sm font-semibold text-stone-900">
                        {character.educationStage === 'university'
                          ? `Sedang Kuliah ${character.activeDegreeLevel ?? 'S1'} (Sisa ${character.universityYearsLeft} Thn)`
                          : 'Daftar Kuliah & Pascasarjana'}
                      </h2>
                    </div>
                  </div>
                  {/* SMA ACADEMIC PROFILE */}
                  {character.educationStage === 'sma' && (
                    <div className="rounded-xl bg-[#FAF7F0] border border-stone-200 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-stone-800">Profil Akademik SMA</span>
                        <span className="text-[11px] font-semibold text-emerald-800">
                          Rapor {character.highSchoolGpa ?? Math.round(52 + character.smarts * 0.35)}/100 · Prestasi {character.academicHonors ?? 0}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {(
                          [
                            { id: 'ipa', label: 'IPA (Medis)' },
                            { id: 'ips', label: 'IPS (Hukum/Eko)' },
                            { id: 'bahasa', label: 'Bahasa & Seni' },
                          ] as const
                        ).map((tr) => (
                          <button
                            key={tr.id}
                            onClick={() => setGame((g) => (g ? setHighSchoolTrack(g, tr.id) : g))}
                            className={`py-1.5 px-2 rounded-lg text-[10px] font-semibold border transition ${
                              character.highSchoolTrack === tr.id
                                ? 'bg-stone-900 text-white border-stone-900'
                                : 'bg-white text-stone-700 border-stone-300 hover:border-stone-900'
                            }`}
                          >
                            {tr.label}
                          </button>
                        ))}
                      </div>
                      <p className="text-[10px] text-stone-500">
                        Rapor, Peminatan, dan Prestasi SMA langsung menentukan peluang lolos seleksi & Beasiswa kuliah.
                      </p>
                    </div>
                  )}

                  {/* COLLEGE ACADEMIC PROFILE (IPK, PAPERS, BEM) */}
                  {(character.educationStage === 'university' || (character.papersPublished ?? 0) > 0 || (character.campusOrgScore ?? 0) > 0) && (
                    <div className="rounded-xl bg-[#FAF7F0] border border-stone-200 p-3 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                        <span className="font-semibold text-stone-800">Rekam Akademik Kampus</span>
                        <span className="font-semibold text-indigo-800">
                          IPK {(character.collegeGpa ?? 3.0).toFixed(2)}/4.00 · Paper {character.papersPublished ?? 0} · BEM {character.campusOrgScore ?? 0}%
                        </span>
                      </div>
                      <p className="text-[10px] text-stone-600">
                        Paper terbit membuka peluang Hibah Riset, Beasiswa S2/S3, serta menaikkan skor teknokrat. Aktivis BEM memperkuat jalur Politik.
                      </p>
                    </div>
                  )}

                  {character.educationStage !== 'university' && (
                    <>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { lvl: 'S1' as const, label: 'S1 Sarjana', sub: '4 thn' },
                            { lvl: 'S2' as const, label: 'S2 Magister', sub: '2 thn' },
                            { lvl: 'S3' as const, label: 'S3 Doktor', sub: '3 thn' },
                          ]
                        ).map((tab) => (
                          <button
                            key={tab.lvl}
                            onClick={() => setSelectedDegreeLevel(tab.lvl)}
                            className={`py-1.5 px-2 rounded-xl border text-center transition ${
                              selectedDegreeLevel === tab.lvl
                                ? 'bg-stone-900 text-[#FAF7F0] border-stone-900'
                                : 'bg-[#FAF7F0] text-stone-800 border-stone-200 hover:border-stone-900'
                            }`}
                          >
                            <div className="text-[11px] font-medium">{tab.label}</div>
                            <div className={`text-[11px] ${selectedDegreeLevel === tab.lvl ? 'text-stone-300' : 'text-stone-500'}`}>{tab.sub}</div>
                          </button>
                        ))}
                      </div>

                      {/* 3 ADMISSION PATHS */}
                      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-stone-100 border border-stone-200">
                        {(
                          [
                            { id: 'scholarship' as const, label: 'Beasiswa (-80%)' },
                            { id: 'regular' as const, label: 'Reguler' },
                            { id: 'independent' as const, label: 'Mandiri (2.5×)' },
                          ]
                        ).map((p) => (
                          <button
                            key={p.id}
                            onClick={() => setAdmissionPath(p.id)}
                            className={`py-1 rounded-lg text-[10px] font-semibold transition ${
                              admissionPath === p.id ? 'bg-[#B91C1C] text-white' : 'text-stone-600 hover:text-stone-900'
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {UNIVERSITY_MAJORS.map((m) => {
                          const isSuggested =
                            selectedDegreeLevel === 'S1' &&
                            !character.hasDegree &&
                            admissionPath !== 'independent' &&
                            character.parents.suggestedMajor === m.id;
                          const degTitle = getDegreeTitle(m.id, selectedDegreeLevel);
                          const mult = selectedDegreeLevel === 'S3' ? 1.8 : selectedDegreeLevel === 'S2' ? 1.35 : 1.0;
                          const pathMult = admissionPath === 'scholarship' ? 0.2 : admissionPath === 'independent' ? 2.5 : 1.0;
                          const estCost = Math.round(m.tuition * mult * pathMult);
                          const odds = getUniversityAdmissionOdds(character, m.id, selectedDegreeLevel, admissionPath);
                          return (
                            <button
                              key={m.id}
                              onClick={() => setGame((g) => (g ? enrollUniversity(g, m.id, selectedDegreeLevel, admissionPath) : g))}
                              className="p-3 rounded-xl border border-stone-200 hover:border-stone-900 text-left transition bg-[#FAF7F0]"
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-semibold text-xs text-stone-900 truncate">{m.name}</span>
                                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md whitespace-nowrap shrink-0 ${odds >= 65 ? 'bg-emerald-100 text-emerald-800' : odds >= 40 ? 'bg-amber-100 text-amber-900' : 'bg-rose-100 text-rose-800'}`}>
                                  Lolos {odds}%
                                </span>
                              </div>
                              <p className="text-[11px] text-stone-600 mt-0.5">{m.description}</p>
                              <div className="text-[11px] font-semibold text-stone-500 mt-1">
                                {degTitle} · {isSuggested ? 'Gratis (Saran Ortu)' : `Est. ${formatMoney(estCost)}`}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
                )}
                </div>
                );
              })()}

              {/* MEDIA & TV SUB-PAGE (SEPARATED FROM SOCIAL MEDIA) */}
              {subPage === 'media_tv' && (
                <div className="space-y-2.5">
                  <div className="bg-white border border-stone-200 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-semibold text-stone-900">Panggung Media & TV</h2>
                        <p className="text-[11px] text-stone-500">Podcast, Wawancara TV & Talkshow Nasional</p>
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                          isEligibleForMediaShow(character)
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-stone-100 text-stone-600 border border-stone-200'
                        }`}
                      >
                        {isEligibleForMediaShow(character) ? 'Terbuka' : 'Terkunci'}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      Tampil di panggung media sesuai latar belakang karier Anda. Jawaban cerdas & berani bisa viral, menaikkan reputasi, hingga masuk Koran Nasional.
                    </p>
                    <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl overflow-hidden">
                      {(['podcast', 'tv_interview', 'talkshow'] as MediaShowKind[]).map((kind) => {
                        const meta = SHOW_META[kind];
                        const st = getActionStatus(game, `media_show:${kind}`, 4);
                        const disabled = !isEligibleForMediaShow(character) || st.blocked;
                        return (
                          <button
                            key={kind}
                            disabled={disabled}
                            onClick={() => setGame((g) => (g ? requestMediaShow(g, kind) : g))}
                            className="w-full px-3 py-2.5 bg-white hover:bg-[#FAF7F0] text-left disabled:opacity-45 disabled:cursor-not-allowed transition flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-stone-900">{meta.label}</div>
                              <div className="text-[11px] text-stone-500 leading-snug mt-0.5">{meta.desc}</div>
                            </div>
                            <span className="text-[11px] font-semibold text-[#B91C1C] whitespace-nowrap shrink-0">
                              {st.blocked ? `Jeda · ${st.availableLabel}` : 'Tampil →'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* SOCIAL MEDIA SUB-PAGE (COMPACT & LIVING MULTI-ACTOR FEED) */}
              {subPage === 'social' && (() => {
                const sm = character.socialMedia;
                const ctx = getSocialContext(character);
                const feedItems = sm?.feed ?? [];
                const filteredFeed =
                  socialFeedFilter === 'mentions'
                    ? feedItems.filter((it) => it.mentionsPlayer || it.actorType === 'self')
                    : feedItems;
                const mentionCount = feedItems.filter((it) => it.mentionsPlayer && it.actorType !== 'self' && !it.playerAction).length;

                return character.age < 13 ? (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-center text-xs text-stone-700">
                    Fitur <strong>Sosial Media</strong> terbuka mulai usia <strong>13 tahun</strong> (jenjang SMP).
                  </div>
                ) : !sm?.isActive ? (
                  <div className="bg-white border border-stone-200 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <SocialIcon className="w-4 h-4 text-stone-900" />
                      <h2 className="text-sm font-semibold text-stone-900">Buat Akun Sosial Media</h2>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      Ikuti perkembangan media besar, pejabat, tokoh elit, dan teman dekat Anda di lini masa. Bangun pengaruh atau tanggapi langsung isu yang menyinggung nama Anda.
                    </p>
                    <button
                      onClick={() => setGame((g) => (g ? createSocialAccount(g) : g))}
                      className="w-full py-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold transition"
                    >
                      Aktifkan Akun Sosial Media
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {/* COMPACT PROFILE HEADER + TABS */}
                    <div className="bg-white border border-stone-200 rounded-2xl p-3 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h2 className="text-xs font-semibold text-stone-900 truncate">{sm.handle}</h2>
                            {sm.verified && (
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 whitespace-nowrap">
                                ✓ Verified
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2.5 text-[11px] text-stone-600 mt-0.5 tabular-nums">
                            <span><strong className="text-stone-900">{formatFollowers(sm.followers)}</strong> pengikut</span>
                            <span>Eng <strong className="text-stone-900">{sm.engagement}%</strong></span>
                            <span>Sentimen <strong className={sm.sentiment >= 60 ? 'text-emerald-700' : sm.sentiment >= 35 ? 'text-amber-700' : 'text-rose-700'}>{sm.sentiment}%</strong></span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowPostComposer(true)}
                          className="px-3 py-1.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition"
                        >
                          + Post
                        </button>
                      </div>

                      {/* 3 FOCUSED TABS */}
                      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-stone-100">
                        {(
                          [
                            { id: 'feed', label: mentionCount > 0 ? `Beranda (${mentionCount})` : 'Beranda' },
                            { id: 'inbox', label: `Interaksi (${(sm.interactions ?? []).length})` },
                            { id: 'monetize', label: 'Monetisasi' },
                          ] as const
                        ).map((t) => (
                          <button
                            key={t.id}
                            onClick={() => setSocialSubTab(t.id)}
                            className={`py-1.5 rounded-lg text-[11px] font-semibold transition ${
                              socialSubTab === t.id
                                ? 'bg-stone-900 text-white shadow-xs'
                                : 'text-stone-600 hover:text-stone-900'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>

                      {socialSubTab === 'feed' && (
                        <div className="space-y-2">
                          {/* Filter Pills: Semua vs Terkait Saya */}
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSocialFeedFilter('all')}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition ${
                                  socialFeedFilter === 'all'
                                    ? 'bg-stone-900 text-white'
                                    : 'bg-stone-100 text-stone-600 hover:text-stone-900'
                                }`}
                              >
                                Semua ({feedItems.length})
                              </button>
                              <button
                                type="button"
                                onClick={() => setSocialFeedFilter('mentions')}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition ${
                                  socialFeedFilter === 'mentions'
                                    ? 'bg-[#B91C1C] text-white'
                                    : 'bg-stone-100 text-stone-600 hover:text-stone-900'
                                }`}
                              >
                                Terkait Saya
                              </button>
                            </div>
                            <span className="text-[10px] text-stone-500 truncate">
                              {SOCIAL_NICHES.find((n) => n.id === sm.niche)?.label}
                            </span>
                          </div>

                          {/* LIVING MULTI-ACTOR FEED */}
                          {filteredFeed.length === 0 ? (
                            <div className="bg-[#FAF7F0] rounded-xl border border-stone-200 p-3.5 text-center text-xs text-stone-500">
                              Belum ada unggahan di filter ini. Tekan <strong>+ Post</strong> atau lanjutkan tahun untuk melihat lini masa baru.
                            </div>
                          ) : (
                            <div className="rounded-xl border border-stone-200 divide-y divide-stone-100 overflow-hidden">
                              {filteredFeed.map((it) => {
                                const isSelf = it.actorType === 'self';
                                const badgeCls =
                                  it.actorType === 'media'
                                    ? 'bg-sky-50 text-sky-800'
                                    : it.actorType === 'official' || it.actorType === 'elite'
                                      ? 'bg-amber-50 text-amber-800'
                                      : it.actorType === 'friend'
                                        ? 'bg-emerald-50 text-emerald-800'
                                        : 'bg-stone-100 text-stone-600';
                                return (
                                  <article key={it.id} className="p-2.5 bg-white space-y-1.5">
                                    <div className="flex items-start gap-2">
                                      <SocialAvatar
                                        handle={it.handle}
                                        kind={it.actorType === 'media' ? 'collab' : it.actorType === 'official' || it.actorType === 'elite' ? 'endorse' : 'comment'}
                                        size={28}
                                      />
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-1.5">
                                          <div className="flex items-center gap-1 min-w-0">
                                            <span className="text-xs font-semibold text-stone-900 truncate">{it.authorName}</span>
                                            {it.verified && (
                                              <span className={`text-[10px] font-bold shrink-0 ${it.verified === 'gold' ? 'text-amber-600' : 'text-sky-600'}`}>
                                                ✓
                                              </span>
                                            )}
                                            <span className="text-[10px] text-stone-400 truncate">{it.handle}</span>
                                          </div>
                                          <span className="text-[10px] text-stone-400 tabular-nums shrink-0">{it.year}</span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-1 mt-0.5">
                                          {it.roleBadge && (
                                            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${badgeCls}`}>
                                              {it.roleBadge}
                                            </span>
                                          )}
                                          {it.mentionsPlayer && !isSelf && (
                                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700">
                                              Menyebut Anda
                                            </span>
                                          )}
                                        </div>

                                        <p className="text-xs text-stone-800 mt-1 leading-relaxed">{it.content}</p>

                                        <div className="flex items-center justify-between gap-2 mt-1.5 pt-1.5 border-t border-stone-100">
                                          <div className="flex items-center gap-1.5 tabular-nums">
                                            <button
                                              type="button"
                                              disabled={isSelf || !!it.playerAction}
                                              title="Suka"
                                              aria-label="Suka"
                                              onClick={() => setGame((g) => (g ? interactWithSocialFeed(g, it.id, 'like') : g))}
                                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium transition ${
                                                it.playerAction === 'like'
                                                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                                  : 'text-stone-600 hover:bg-stone-100 disabled:hover:bg-transparent'
                                              }`}
                                            >
                                              <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 shrink-0" fill={it.playerAction === 'like' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7">
                                                <path d="M10 16.5s-6-3.7-6-8.3A3.5 3.5 0 0 1 10 5.6a3.5 3.5 0 0 1 6 2.6c0 4.6-6 8.3-6 8.3Z" strokeLinejoin="round" />
                                              </svg>
                                              <span>{formatFollowers(it.likes)}</span>
                                            </button>

                                            <button
                                              type="button"
                                              disabled={isSelf || !!it.playerAction}
                                              title="Balas"
                                              aria-label="Balas"
                                              onClick={() => setOpenReplyFeedId((cur) => (cur === it.id ? null : it.id))}
                                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium transition ${
                                                it.playerAction === 'quote' || it.playerAction === 'reply_warm' || it.playerAction === 'reply_casual' || it.playerAction === 'reply_calm' || it.playerAction === 'reply_savage'
                                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                  : openReplyFeedId === it.id
                                                    ? 'bg-stone-900 text-white'
                                                    : !isSelf && !it.playerAction
                                                      ? it.mood === 'backlash' || Boolean(it.relatedRivalId)
                                                        ? 'text-rose-700 bg-rose-50/60 hover:bg-rose-100/80'
                                                        : 'text-stone-600 hover:bg-stone-100'
                                                      : 'text-stone-500'
                                              }`}
                                            >
                                              <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7">
                                                <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h7A2.5 2.5 0 0 1 16 5.5v5A2.5 2.5 0 0 1 13.5 13H9l-3.5 3v-3H6.5A2.5 2.5 0 0 1 4 10.5v-5Z" strokeLinejoin="round" />
                                              </svg>
                                              <span>{formatFollowers(it.comments)}</span>
                                            </button>

                                            <button
                                              type="button"
                                              disabled={isSelf || !!it.playerAction}
                                              title="Repost"
                                              aria-label="Repost"
                                              onClick={() => setGame((g) => (g ? interactWithSocialFeed(g, it.id, 'repost') : g))}
                                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium transition ${
                                                it.playerAction === 'repost'
                                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                  : 'text-stone-600 hover:bg-stone-100 disabled:hover:bg-transparent'
                                              }`}
                                            >
                                              <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7">
                                                <path d="M14 4l2.5 2.5L14 9M16.5 6.5H7A2.5 2.5 0 0 0 4.5 9v1M6 16l-2.5-2.5L6 11M3.5 13.5H13a2.5 2.5 0 0 0 2.5-2.5v-1" strokeLinecap="round" strokeLinejoin="round" />
                                              </svg>
                                              <span>{formatFollowers(it.reposts)}</span>
                                            </button>
                                          </div>

                                          {it.playerReplySummary && (
                                            <span className="text-[10px] font-medium text-emerald-700 truncate max-w-[130px]">
                                              ✓ {it.playerReplySummary}
                                            </span>
                                          )}
                                        </div>

                                        {openReplyFeedId === it.id && !isSelf && !it.playerAction && (
                                          <div className="flex flex-wrap items-center gap-1.5 mt-1.5 pt-1.5 border-t border-stone-100">
                                            {it.mood === 'backlash' || Boolean(it.relatedRivalId) ? (
                                              <>
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setGame((g) => (g ? interactWithSocialFeed(g, it.id, 'reply_calm') : g));
                                                    setOpenReplyFeedId(null);
                                                  }}
                                                  className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-semibold hover:bg-emerald-100"
                                                >
                                                  Elegan (Data)
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setGame((g) => (g ? interactWithSocialFeed(g, it.id, 'quote') : g));
                                                    setOpenReplyFeedId(null);
                                                  }}
                                                  className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-[10px] font-semibold hover:bg-amber-100"
                                                >
                                                  Tajam (Skakmat)
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setGame((g) => (g ? interactWithSocialFeed(g, it.id, 'reply_savage') : g));
                                                    setOpenReplyFeedId(null);
                                                  }}
                                                  className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-semibold hover:bg-rose-700"
                                                >
                                                  Keras! (Heat+)
                                                </button>
                                              </>
                                            ) : (
                                              <>
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setGame((g) => (g ? interactWithSocialFeed(g, it.id, 'reply_warm') : g));
                                                    setOpenReplyFeedId(null);
                                                  }}
                                                  className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-semibold hover:bg-emerald-100"
                                                >
                                                  Balas Hangat
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setGame((g) => (g ? interactWithSocialFeed(g, it.id, 'reply_casual') : g));
                                                    setOpenReplyFeedId(null);
                                                  }}
                                                  className="px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-stone-800 text-[10px] font-semibold hover:bg-stone-200"
                                                >
                                                  Santai / Gaul
                                                </button>
                                              </>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </article>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {/* SWIPEABLE BOTTOM SHEET: BUAT POSTINGAN BARU */}
                      {showPostComposer && (
                        <BottomSheet onClose={() => setShowPostComposer(false)} zIndexClass="z-[56]" sheetClassName="p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-sm font-semibold text-stone-900">Buat Postingan Baru</h3>
                              <p className="text-[11px] text-stone-500">Pilih gaya konten untuk {sm.handle}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowPostComposer(false)}
                              className="text-xs font-medium px-2.5 py-1 rounded-lg bg-stone-200 text-stone-700"
                            >
                              Tutup
                            </button>
                          </div>
                          <div className="space-y-1.5">
                            {(
                              [
                                { id: 'educational', label: 'Konten Edukasi & Profesi', desc: 'Naikkan Reputasi & audiens profesional (Smarts)' },
                                { id: 'lifestyle', label: 'Daily Vlog & Gaya Hidup', desc: 'Ramah pengikut, jaga Sentimen positif (Looks)' },
                                { id: 'live_stream', label: 'Live Stream & Q&A', desc: 'Lonjakan Engagement + potensi saweran/gift' },
                                { id: 'hot_take', label: 'Opini Panas & Kontroversi', desc: 'Potensi viral besar, tapi rawan backlash & Heat' },
                                { id: 'pr_clarify', label: 'Klarifikasi & PR Krisis', desc: 'Redam sorotan Heat & pulihkan Sentimen publik' },
                              ] as const
                            ).map((stAct) => {
                              const st = getActionStatus(game, `social:post:${stAct.id}`, 2);
                              return (
                                <button
                                  key={stAct.id}
                                  disabled={st.blocked}
                                  onClick={() => {
                                    setShowPostComposer(false);
                                    setGame((g) => (g ? postSocialContent(g, stAct.id) : g));
                                  }}
                                  className="w-full text-left p-2.5 rounded-xl bg-white border border-stone-200 hover:border-stone-900 disabled:opacity-45 transition"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-stone-900">{stAct.label}</span>
                                    {st.blocked && (
                                      <span className="text-[10px] font-medium text-stone-500">Jeda · {st.availableLabel}</span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-stone-500 mt-0.5">{stAct.desc}</div>
                                </button>
                              );
                            })}
                          </div>
                        </BottomSheet>
                      )}

                      {socialSubTab === 'inbox' && (
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-500">
                              Kotak Masuk & Komentar ({(sm.interactions ?? []).length})
                            </span>
                            <span className="text-[11px] text-stone-500">Tiap balasan berdampak</span>
                          </div>
                          {(sm.interactions ?? []).length === 0 ? (
                            <p className="text-xs text-stone-500 bg-[#FAF7F0] border border-stone-200 rounded-xl p-3">
                              Belum ada pesan atau komentar baru. Unggah konten atau lanjutkan tahun untuk memicu interaksi.
                            </p>
                          ) : (
                            <div className="space-y-2">
                              {(sm.interactions ?? []).map((it) => {
                                const badgeMap = {
                                  praise: 'bg-emerald-100 text-emerald-800',
                                  question: 'bg-sky-100 text-sky-800',
                                  criticism: 'bg-rose-100 text-rose-800',
                                  endorse: 'bg-amber-100 text-amber-900',
                                  collab: 'bg-purple-100 text-purple-800',
                                };
                                const labelMap = {
                                  praise: 'Pujian',
                                  question: 'Pertanyaan',
                                  criticism: 'Kritik',
                                  endorse: 'Tawaran Endorse',
                                  collab: 'Ajakan Collab',
                                };
                                return (
                                  <div key={it.id} className="rounded-xl border border-stone-200 bg-[#FAF7F0] p-3 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-2 min-w-0">
                                        <SocialAvatar handle={it.fromHandle} kind={it.kind} size={26} />
                                        <span className="text-xs font-medium text-stone-900 truncate">{it.fromHandle}</span>
                                      </div>
                                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0 ${badgeMap[it.kind]}`}>
                                        {labelMap[it.kind]}
                                      </span>
                                    </div>
                                    <p className="text-xs text-stone-700 leading-snug">“{it.message}”</p>
                                    <div className="flex flex-wrap gap-1.5">
                                      {it.kind === 'endorse' ? (
                                        <>
                                          <button
                                            onClick={() => setGame((g) => (g ? respondSocialInteraction(g, it.id, 'accept') : g))}
                                            className="px-2.5 py-1 rounded-lg bg-stone-900 text-[#FAF7F0] text-[11px] font-semibold"
                                          >
                                            Terima (+${(it.offerMoney ?? 300).toLocaleString()})
                                          </button>
                                          <button
                                            onClick={() => setGame((g) => (g ? respondSocialInteraction(g, it.id, 'ignore') : g))}
                                            className="px-2.5 py-1 rounded-lg bg-white border border-stone-300 text-stone-800 text-[11px] font-semibold"
                                          >
                                            Tolak (+Sentimen)
                                          </button>
                                        </>
                                      ) : it.kind === 'collab' ? (
                                        <>
                                          <button
                                            onClick={() => setGame((g) => (g ? respondSocialInteraction(g, it.id, 'accept') : g))}
                                            className="px-2.5 py-1 rounded-lg bg-stone-900 text-[#FAF7F0] text-[11px] font-semibold"
                                          >
                                            Terima Collab
                                          </button>
                                          <button
                                            onClick={() => setGame((g) => (g ? respondSocialInteraction(g, it.id, 'ignore') : g))}
                                            className="px-2.5 py-1 rounded-lg bg-white border border-stone-300 text-stone-800 text-[11px] font-semibold"
                                          >
                                            Tolak
                                          </button>
                                        </>
                                      ) : it.kind === 'criticism' ? (
                                        <>
                                          <button
                                            onClick={() => setGame((g) => (g ? respondSocialInteraction(g, it.id, 'warm') : g))}
                                            className="px-2.5 py-1 rounded-lg bg-stone-900 text-[#FAF7F0] text-[11px] font-semibold"
                                          >
                                            Klarifikasi Tenang
                                          </button>
                                          <button
                                            onClick={() => setGame((g) => (g ? respondSocialInteraction(g, it.id, 'data') : g))}
                                            className="px-2.5 py-1 rounded-lg bg-sky-100 border border-sky-400 text-sky-900 text-[11px] font-semibold"
                                          >
                                            Balas Data
                                          </button>
                                          <button
                                            onClick={() => setGame((g) => (g ? respondSocialInteraction(g, it.id, 'firm') : g))}
                                            className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-400 text-amber-900 text-[11px] font-semibold"
                                          >
                                            Serang Balik
                                          </button>
                                          <button
                                            onClick={() => setGame((g) => (g ? respondSocialInteraction(g, it.id, 'ignore') : g))}
                                            className="px-2.5 py-1 rounded-lg bg-white border border-stone-300 text-stone-700 text-[11px] font-semibold"
                                          >
                                            Blokir
                                          </button>
                                        </>
                                      ) : (
                                        <>
                                          <button
                                            onClick={() => setGame((g) => (g ? respondSocialInteraction(g, it.id, 'warm') : g))}
                                            className="px-2.5 py-1 rounded-lg bg-stone-900 text-[#FAF7F0] text-[11px] font-semibold"
                                          >
                                            Balas Ramah
                                          </button>
                                          <button
                                            onClick={() => setGame((g) => (g ? respondSocialInteraction(g, it.id, 'ignore') : g))}
                                            className="px-2.5 py-1 rounded-lg bg-white border border-stone-300 text-stone-700 text-[11px] font-semibold"
                                          >
                                            Abaikan
                                          </button>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {socialSubTab === 'monetize' && (
                        <div className="space-y-3">
                          {sm.creatorRevenueLastYear > 0 && (
                            <p className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1.5">
                              Total Monetisasi & Brand Deal tahun lalu: +${sm.creatorRevenueLastYear.toLocaleString()}
                            </p>
                          )}

                          <div className="rounded-xl bg-[#FAF7F0] border border-stone-200 p-2.5 space-y-1.5 text-[11px] text-stone-700">
                            <div className="flex items-center justify-between">
                              <strong>Loyalitas Fandom</strong>
                              <span className="font-semibold text-stone-900">{sm.fandomLevel ?? 20}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-stone-200 overflow-hidden">
                              <div className="h-full bg-emerald-600" style={{ width: `${sm.fandomLevel ?? 20}%` }} />
                            </div>
                            <div className="pt-1"><strong>Lingkup:</strong> {ctx.scopeSummary}</div>
                            <div><strong>Profesi:</strong> {ctx.careerNote}</div>
                            <div><strong>Kondisi:</strong> {ctx.conditionNote}</div>
                          </div>

                          {/* ACTIVE BRAND DEALS */}
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-semibold uppercase tracking-widest text-stone-500">
                              Kontrak Brand Aktif ({(sm.activeBrandDeals ?? []).length}/3)
                            </div>
                            {(sm.activeBrandDeals ?? []).length === 0 ? (
                              <p className="text-xs text-stone-500 bg-[#FAF7F0] border border-stone-200 rounded-xl p-2.5">
                                Belum ada kontrak brand aktif. Terima tawaran Endorse di tab Interaksi (min. 1K pengikut).
                              </p>
                            ) : (
                              <div className="space-y-1.5">
                                {(sm.activeBrandDeals ?? []).map((d) => (
                                  <div key={d.id} className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 flex items-center justify-between gap-2">
                                    <div>
                                      <div className="text-xs font-medium text-stone-900">{d.brandName} ({d.tier.toUpperCase()})</div>
                                      <div className="text-[11px] text-stone-600">Sisa {d.yearsLeft} thn · Min. Sentimen {d.minSentiment}%</div>
                                    </div>
                                    <span className="text-xs font-semibold text-emerald-800">+${d.annualPay.toLocaleString()}/thn</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* NICHE SELECTOR */}
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-semibold uppercase tracking-widest text-stone-500">Lingkup Konten</div>
                            <div className="flex flex-wrap gap-1.5">
                              {SOCIAL_NICHES.map((n) => (
                                <button
                                  key={n.id}
                                  onClick={() => setGame((g) => (g ? changeSocialNiche(g, n.id) : g))}
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                                    sm.niche === n.id
                                      ? 'bg-stone-900 text-[#FAF7F0] border-stone-900'
                                      : 'bg-white text-stone-700 border-stone-300 hover:border-stone-900'
                                  }`}
                                >
                                  {n.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* DIGITAL FOOTPRINT */}
                          {(sm.digitalFootprintFlags ?? []).length > 0 && (
                            <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 space-y-1">
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-800">Jejak Digital Permanen</div>
                              <ul className="list-disc list-inside text-[11px] text-rose-700 space-y-0.5">
                                {(sm.digitalFootprintFlags ?? []).map((f, idx) => (
                                  <li key={idx}>{f}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* HEALTH SUB-PAGE */}
              {subPage === 'health' && (
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <HealthIcon className="w-5 h-5 text-stone-900" />
                      <h2 className="text-sm font-semibold text-stone-900">Kesehatan & Pencegahan</h2>
                    </div>
                    <span className="text-[11px] font-semibold bg-stone-100 text-stone-700 px-2 py-0.5 rounded-full">
                      Cek terakhir: {character.lastCheckupYear ?? 'belum pernah'}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {[
                      { l: 'Health', v: character.health },
                      { l: 'Kebugaran', v: character.fitness ?? 55 },
                      { l: 'Gizi', v: character.diet ?? 55 },
                      { l: 'Kualitas Tidur', v: character.sleepQuality ?? 60 },
                      { l: 'Stres (rendah lebih baik)', v: character.stress, inv: true },
                    ].map((m) => {
                      const good = m.inv ? 100 - m.v : m.v;
                      return (
                        <div key={m.l}>
                          <div className="flex justify-between text-[11px] text-stone-600">
                            <span>{m.l}</span>
                            <span className="font-semibold text-stone-900">{m.v}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-stone-200 overflow-hidden">
                            <div className={`h-full ${good >= 60 ? 'bg-emerald-600' : good >= 35 ? 'bg-amber-500' : 'bg-rose-600'}`} style={{ width: `${m.v}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {(character.conditions ?? []).length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-[11px] font-semibold uppercase tracking-widest text-rose-700">Sinyal Tubuh</h3>
                      {(character.conditions ?? []).map((c) => (
                        <div key={c.id} className="rounded-xl border border-rose-200 bg-rose-50 p-3 space-y-1.5">
                          {c.detected ? (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-rose-900">{c.label}</span>
                                <span className={`text-[11px] font-semibold ${c.yearsToCritical <= 1 ? 'text-rose-700' : 'text-stone-600'}`}>
                                  Kritis dalam ±{c.yearsToCritical} thn
                                </span>
                              </div>
                              <p className="text-[11px] text-stone-700">{c.symptom}</p>
                              <button
                                onClick={() => setGame((g) => (g ? treatCondition(g, c.id) : g))}
                                className="w-full py-1.5 rounded-lg bg-stone-900 text-[#FAF7F0] text-xs font-semibold"
                              >
                                Obati Sekarang (${treatmentCost(game, c.id).toLocaleString()})
                              </button>
                            </>
                          ) : (
                            <>
                              <span className="text-xs font-medium text-rose-900">Gejala belum jelas penyebabnya</span>
                              <p className="text-[11px] text-stone-700">{c.symptom} Lakukan cek kesehatan untuk diagnosis.</p>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2">
                    <button
                      disabled={character.age < 12}
                      onClick={() => setGame((g) => (g ? healthCheckup(g) : g))}
                      className="p-3 rounded-xl border border-stone-300 bg-[#FAF7F0] text-left disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <div className="text-xs font-medium text-stone-900">
                        {character.age < 12 ? 'Cek Kesehatan Mandiri (12+ thn)' : `Cek Kesehatan Lengkap ($${checkupCost(game)})`}
                      </div>
                      <div className="text-[11px] text-stone-600">Mendeteksi penyakit tersembunyi lebih dini. Terdeteksi dini = pengobatan murah.</div>
                    </button>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {HEALTH_ROUTINES.map((r) => (
                        <button
                          key={r.id}
                          onClick={() => setGame((g) => (g ? healthRoutine(g, r.id) : g))}
                          className="p-3 rounded-xl border border-stone-200 hover:border-stone-900 bg-[#FAF7F0] text-left"
                        >
                          <div className="text-xs font-medium text-stone-900">
                            {r.label} {r.cost ? `($${r.cost})` : ''}
                          </div>
                          <div className="text-[11px] text-stone-600">{r.desc}</div>
                        </button>
                      ))}
                    </div>
                    <button
                      disabled={character.age < 18}
                      onClick={() => setGame((g) => (g ? toggleInsurance(g) : g))}
                      className={`p-3 rounded-xl border text-left disabled:opacity-45 disabled:cursor-not-allowed ${character.hasInsurance ? 'border-emerald-700 bg-emerald-50' : 'border-stone-200 bg-[#FAF7F0]'}`}
                    >
                      <div className="text-xs font-medium text-stone-900">
                        Asuransi Kesehatan: {character.age < 18 ? 'Ditanggung Orang Tua (<18 thn)' : character.hasInsurance ? 'AKTIF (klik untuk berhenti)' : 'Belum aktif'}
                      </div>
                      <div className="text-[11px] text-stone-600">Premi $600/tahun, menanggung 50% biaya cek & pengobatan.</div>
                    </button>
                  </div>
                  <p className="text-[11px] text-stone-500">Meter gaya hidup menurun tiap tahun; stres tinggi mempercepat penurunan tidur. Penyakit yang tak ditangani akan memicu krisis dan rawat inap mahal.</p>
                </div>
              )}

              {/* SIDE HUSTLES SUB-PAGE */}
              {subPage === 'hustle' && (
              <div className="bg-white border border-stone-300 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-600" />
                    <h2 className="text-sm font-semibold text-stone-900">Side Hustle (Berjalan Tiap Tahun)</h2>
                  </div>
                  <span className="text-[11px] font-semibold bg-stone-100 text-stone-700 px-2 py-0.5 rounded-full">
                    Slot {(character.activeSideHustleIds ?? []).length} / {character.careerId === 'unemployed' ? 2 : 1}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SIDE_HUSTLES.map((h) => {
                    const locked = character.age < h.minAge;
                    const isActive = (character.activeSideHustleIds ?? []).includes(h.id);
                    return (
                      <button
                        key={h.id}
                        disabled={locked}
                        onClick={() => setGame((g) => (g ? performSideHustle(g, h.id) : g))}
                        className={`p-3 rounded-xl border text-left transition ${
                          locked
                            ? 'bg-stone-100 border-stone-200 opacity-50 cursor-not-allowed'
                            : isActive
                              ? 'bg-emerald-50 border-emerald-700 ring-1 ring-emerald-700'
                              : h.isIllegal
                                ? 'bg-rose-50/70 border-rose-200 hover:border-rose-500'
                                : 'bg-[#FAF7F0] border-stone-200 hover:border-stone-900'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-semibold text-xs text-stone-900">{h.name}</span>
                          <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                            ${h.payRange[0]}–${h.payRange[1]}/thn
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-600 mt-0.5">{h.description}</p>
                        <div className="mt-1.5 text-[11px] font-semibold">
                          {locked ? (
                            <span className="text-stone-500">Min usia {h.minAge} thn</span>
                          ) : isActive ? (
                            <span className="text-emerald-800">● Sedang Dijalankan (Klik untuk berhenti)</span>
                          ) : (
                            <span className="text-stone-500">Klik untuk mulai jalankan</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
              )}

              {/* 12 CAREERS SUB-PAGE */}
              {subPage === 'underworld' && (() => {
                const cred = character.underworldCred ?? (character.careerId === 'criminal' ? 40 : 0);
                const jTier = getJusticeTier(character);
                const contactSt = getActionStatus(game, 'crime:contact', 1);
                const crimes = (['petty', 'fraud', 'bribe_scheme', 'launder'] as const).map((k) =>
                  getCrimeEligibility(game, k)
                );
                const statusLabel =
                  jTier === 'high_official'
                    ? 'Pejabat Tinggi'
                    : jTier === 'wealthy'
                      ? 'Kelas Atas'
                      : 'Warga Biasa';
                return (
                  <div className="space-y-2.5">
                    {character.age < 18 ? (
                      <div className="bg-white rounded-xl border border-stone-200 p-4 text-xs text-stone-600">
                        Halaman <strong>Dunia Gelap</strong> terbuka mulai usia <strong>18 tahun</strong>.
                      </div>
                    ) : (
                      <>
                        {/* Compact Status & Contact Bar */}
                        <div className="bg-white rounded-2xl p-3.5 border border-stone-200 shadow-2xs space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <h2 className="text-sm font-semibold text-stone-900">Dunia Gelap</h2>
                              <p className="text-[11px] text-stone-500">
                                Status Hukum: <span className="font-medium text-stone-700">{statusLabel}</span> · Heat{' '}
                                <span className="font-medium text-rose-700">{character.heat}%</span>
                              </p>
                            </div>
                            <button
                              disabled={contactSt.blocked || (character.prisonYearsLeft ?? 0) > 0}
                              onClick={() => setGame((g) => (g ? buildUnderworldContact(g) : g))}
                              className="px-3 py-1.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-medium whitespace-nowrap shrink-0 disabled:opacity-45 transition"
                            >
                              {contactSt.blocked ? `Jeda · ${contactSt.availableLabel}` : '+ Cari Kontak'}
                            </button>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <span className="text-[11px] font-medium text-stone-600 whitespace-nowrap">Koneksi</span>
                            <div className="flex-1 h-2 rounded-full bg-stone-100 overflow-hidden">
                              <div className="h-full bg-stone-900 rounded-full transition-all" style={{ width: `${cred}%` }} />
                            </div>
                            <span className="text-[11px] font-semibold text-stone-800 tabular-nums whitespace-nowrap">
                              {cred}/100
                            </span>
                          </div>
                        </div>

                        {/* Distilled Crime List */}
                        <div className="bg-white rounded-2xl border border-stone-200 divide-y divide-stone-100 overflow-hidden shadow-2xs">
                          {crimes.map((cr) => {
                            const actSt = getActionStatus(game, `crime:${cr.id}`, 1);
                            const disabled = !cr.unlocked || actSt.blocked || (character.prisonYearsLeft ?? 0) > 0;
                            return (
                              <div
                                key={cr.id}
                                className={`p-3 space-y-2 ${cr.unlocked ? '' : 'bg-stone-50/70'}`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-stone-100 text-stone-700 whitespace-nowrap shrink-0">
                                      Lv.{cr.level}
                                    </span>
                                    <span className={`text-xs font-semibold truncate ${cr.unlocked ? 'text-stone-900' : 'text-stone-500'}`}>
                                      {cr.title}
                                    </span>
                                  </div>
                                  <span className="text-xs font-semibold text-emerald-700 tabular-nums whitespace-nowrap shrink-0">
                                    {cr.payLabel}
                                  </span>
                                </div>

                                {!cr.unlocked ? (
                                  <div className="text-[11px] text-stone-500">
                                    Terkunci · {cr.requirement}
                                  </div>
                                ) : actSt.blocked ? (
                                  <div className="text-[11px] font-medium text-stone-500">
                                    Jeda · tersedia {actSt.availableLabel}
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-2 gap-1.5">
                                    <button
                                      disabled={disabled}
                                      onClick={() => setGame((g) => (g ? performActiveCrime(g, cr.id, false) : g))}
                                      className="py-1.5 px-2.5 rounded-lg bg-rose-50 border border-rose-200 hover:border-rose-500 text-left disabled:opacity-45 transition flex items-center justify-between gap-1"
                                    >
                                      <span className="text-[11px] font-semibold text-rose-900">Langsung</span>
                                      <span className="text-[10px] text-rose-700 whitespace-nowrap">Heat +{cr.heat}</span>
                                    </button>
                                    <button
                                      disabled={disabled}
                                      onClick={() => setGame((g) => (g ? performActiveCrime(g, cr.id, true) : g))}
                                      className="py-1.5 px-2.5 rounded-lg bg-[#FAF7F0] border border-stone-200 hover:border-stone-700 text-left disabled:opacity-45 transition flex items-center justify-between gap-1"
                                    >
                                      <span className="text-[11px] font-semibold text-stone-800">Perantara</span>
                                      <span className="text-[10px] text-stone-500 whitespace-nowrap">-25% · Aman</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                );
              })()}

              {subPage === 'careers' && (
                <div className="space-y-2.5">
                  {/* PRISON MODE DASHBOARD */}
                  {(character.prisonYearsLeft ?? 0) > 0 && (
                    <div className="rounded-2xl border border-orange-600/70 bg-stone-900 text-[#FAF7F0] p-4 space-y-3">
                      <div className="w-full h-24 rounded-xl bg-[#FAF7F0] flex items-center justify-center overflow-hidden">
                        <ActionIllustration scene="crime" className="h-22 w-auto" />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-widest text-orange-400">
                            Mode Penjara · Lembaga Pemasyarakatan
                          </div>
                          <h3 className="text-base font-semibold text-white">
                            Sisa Hukuman: {character.prisonYearsLeft} Tahun
                          </h3>
                        </div>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${character.prisonVipCell ? 'bg-amber-400 text-stone-950' : 'bg-stone-700 text-stone-200'}`}>
                          {character.prisonVipCell ? 'Sel VIP Aktif' : 'Sel Reguler'}
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-300">
                        Kelakuan Baik: <strong className="text-emerald-400">{character.prisonGoodBehavior ?? 30}%</strong> (≥70% berpeluang Remisi -1 thn/thn).
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        <button onClick={() => setGame((g) => (g ? performPrisonAction(g, 'workout') : g))} className="p-2.5 rounded-xl bg-stone-800 border border-stone-700 hover:border-amber-400 text-left">
                          <div className="text-xs font-medium text-white">Olahraga Lapangan Lapas</div>
                          <div className="text-[10px] text-stone-400">Health & Kebugaran naik, Stres -5</div>
                        </button>
                        <button onClick={() => setGame((g) => (g ? performPrisonAction(g, 'library') : g))} className="p-2.5 rounded-xl bg-stone-800 border border-stone-700 hover:border-amber-400 text-left">
                          <div className="text-xs font-medium text-white">Perpustakaan & Menulis</div>
                          <div className="text-[10px] text-stone-400">Smarts +2..5, Kelakuan Baik +8%</div>
                        </button>
                        <button onClick={() => setGame((g) => (g ? performPrisonAction(g, 'good_behavior') : g))} className="p-2.5 rounded-xl bg-stone-800 border border-stone-700 hover:border-emerald-400 text-left">
                          <div className="text-xs font-medium text-white">Pembinaan & Kerja Bakti</div>
                          <div className="text-[10px] text-stone-400">Kelakuan Baik +18..28% (kejar Remisi)</div>
                        </button>
                        <button
                          disabled={!!character.prisonVipCell}
                          onClick={() => setGame((g) => (g ? performPrisonAction(g, 'vip_cell') : g))}
                          className="p-2.5 rounded-xl bg-amber-950/70 border border-amber-500/60 hover:border-amber-400 text-left disabled:opacity-45"
                        >
                          <div className="text-xs font-medium text-amber-200">Suap Sipir & Sel VIP ($25K)</div>
                          <div className="text-[10px] text-amber-300/80">Buka Sosmed selundupan · risiko Sidak!</div>
                        </button>
                        <button onClick={() => setGame((g) => (g ? performPrisonAction(g, 'appeal_grasi') : g))} className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/60 hover:border-rose-400 text-left sm:col-span-2">
                          <div className="text-xs font-medium text-rose-200">Ajukan PK / Grasi Elit ($35K)</div>
                          <div className="text-[10px] text-rose-300/80">Sewa pengacara kasasi untuk memangkas 2–4 tahun masa tahanan</div>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* FALLEN ELITE COMEBACK PANEL */}
                  {character.isFallenElite && (character.prisonYearsLeft ?? 0) === 0 && (
                    <div className="rounded-2xl border border-amber-400 bg-amber-50/70 p-3.5 space-y-2.5">
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-widest text-amber-900">Babak Baru · Mantan Elit</div>
                        <p className="text-xs text-stone-800 mt-0.5">
                          Pasca keluar dari penjara, publik menanti arah hidup Anda selanjutnya:
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button onClick={() => setGame((g) => (g ? performPostPrisonArc(g, 'philanthropy') : g))} className="p-2.5 rounded-xl bg-white border border-emerald-400 hover:border-emerald-700 text-left">
                          <div className="text-xs font-semibold text-emerald-900">Jalan Tobat & Filantropi ($20K)</div>
                          <div className="text-[11px] text-stone-600">Rep +14, Heat -18, pulihkan citra publik</div>
                        </button>
                        <button onClick={() => setGame((g) => (g ? performPostPrisonArc(g, 'shadow_oligarch') : g))} className="p-2.5 rounded-xl bg-stone-900 text-white border border-stone-900 text-left">
                          <div className="text-xs font-semibold text-amber-300">Oligarki Bayangan</div>
                          <div className="text-[11px] text-stone-300">Raup +$25K–$75K & kendali partai dari balik layar</div>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ACTIVE COLLABORATIONS TRACKER */}
                  {(character.activeCollaborations ?? []).length > 0 && (
                    <div className="rounded-2xl border border-stone-300 bg-white p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-800">
                          Proyek Kolaborasi Aktif ({(character.activeCollaborations ?? []).length})
                        </span>
                        <span className="text-[10px] text-stone-500">Dividen masuk tiap tahun</span>
                      </div>
                      <div className="space-y-1.5">
                        {(character.activeCollaborations ?? []).map((col) => (
                          <div key={col.id} className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-stone-900 truncate">{col.title}</div>
                              <div className="text-[11px] text-stone-600 truncate">
                                Rekan: <strong>{col.partnerName}</strong> ({col.partnerRole}) · sisa {col.yearsLeft} thn
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-emerald-800 whitespace-nowrap shrink-0">
                              ~{formatMoney(col.annualReturn)}/thn
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {character.dynastyStigma && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-800">
                      <strong>Warisan Dosa Generasi:</strong> {character.dynastyStigma}
                    </div>
                  )}

                  {(character.legacyVendettas ?? []).some((v) => !v.resolved) && (
                    <div className="rounded-xl border border-rose-300 bg-rose-50/80 p-2.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-950">
                          Dendam Lintas Generasi
                        </span>
                        <span className="text-[10px] text-rose-700 font-medium">Batas maks 2 generasi</span>
                      </div>
                      {(character.legacyVendettas ?? [])
                        .filter((v) => !v.resolved)
                        .map((v) => (
                          <div key={v.id} className="rounded-lg bg-white border border-rose-200 p-2 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-stone-900 truncate">
                                {v.targetName}{' '}
                                <span className="font-normal text-stone-500">· {v.targetRole}</span>
                              </span>
                              <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 shrink-0 tabular-nums">
                                Sisa {v.generationsLeft} Gen
                              </span>
                            </div>
                            <div className="text-[10px] text-stone-600 leading-snug">
                              <strong>Korban ({v.victimRelation}):</strong> {v.victimName} — {v.reason}
                            </div>
                            {character.age < 18 ? (
                              <div className="text-[10px] text-amber-800 font-medium">
                                Aksi pembalasan terbuka saat Anda mencapai usia 18 tahun.
                              </div>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                <button
                                  onClick={() => setGame((g) => (g ? executeLegacyVendetta(g, v.id, 'legal_expose') : g))}
                                  className="px-2 py-1 rounded-lg bg-stone-900 text-white text-[10px] font-semibold hover:bg-stone-800 tabular-nums"
                                >
                                  Seret ke Hukum ($12K)
                                </button>
                                <button
                                  onClick={() => setGame((g) => (g ? executeLegacyVendetta(g, v.id, 'ruin_empire') : g))}
                                  className="px-2 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 text-[10px] font-semibold tabular-nums"
                                >
                                  Hancurkan Karier ($25K)
                                </button>
                                <button
                                  onClick={() => setGame((g) => (g ? executeLegacyVendetta(g, v.id, 'blood_revenge') : g))}
                                  className="px-2 py-1 rounded-lg bg-[#B91C1C] text-white text-[10px] font-semibold hover:bg-[#991B1B] tabular-nums"
                                >
                                  Balas Berdarah ($45K)
                                </button>
                                <button
                                  onClick={() => setGame((g) => (g ? executeLegacyVendetta(g, v.id, 'forgive') : g))}
                                  className="px-2 py-1 rounded-lg bg-stone-100 text-stone-700 text-[10px] font-medium hover:bg-stone-200"
                                >
                                  Maafkan
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  )}

              {/* CURRENT MAIN CAREER */}
              {currentCareerDef && currentTier && (
                <div className="bg-white border border-stone-300 rounded-xl p-3 space-y-2.5 shadow-xs">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-emerald-700">
                        {currentCareerDef.name} · Tier {currentTier.tier}
                        {currentTier.isSidekick ? ' (Wakil)' : ''}
                      </span>
                      <span className="text-xs font-medium text-stone-700 shrink-0">
                        {formatMoney(currentTier.salary)}/thn
                      </span>
                    </div>
                    <h3 className="text-base font-medium text-stone-900 leading-snug">
                      {currentCareerDef.id === 'politician'
                        ? getPoliticalTierTitle(character.countryId, currentTier.tier, currentTier.title)
                        : currentTier.title}
                    </h3>
                    {currentCareerDef.id === 'politician' && (
                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="text-[11px] font-semibold text-stone-500">Acceptance</span>
                        <div className="w-24 h-2 rounded-full bg-stone-200 overflow-hidden">
                          <div
                            className={`h-full ${(character.approvalRating ?? 55) >= 65 ? 'bg-emerald-600' : (character.approvalRating ?? 55) >= 40 ? 'bg-amber-500' : 'bg-rose-600'}`}
                            style={{ width: `${character.approvalRating ?? 55}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-stone-900">{character.approvalRating ?? 55}%</span>
                      </div>
                    )}
                    {currentCareerDef.id === 'politician' && currentTier.isAppointive && (
                      <p className="text-[11px] font-medium text-sky-800">
                        Kabinet: {character.ministerPortfolio ? PORTFOLIO_LABELS[character.ministerPortfolio].title : 'Menteri'} · ikut masa jabatan Presiden
                      </p>
                    )}
                    {currentCareerDef.id === 'politician' && character.officeTermYearsLeft != null && !currentTier.isAppointive && (
                      <p className="text-[11px] font-medium text-amber-800">
                        Periode {Math.min(character.officeTermsServed ?? 1, currentTier.tier === 2 ? 3 : 2)}/{currentTier.tier === 2 ? 3 : 2} · sisa {character.officeTermYearsLeft} thn
                      </p>
                    )}
                    {currentCareerDef.id === 'politician' && (() => {
                      const myParty = getPartyById(character.countryId, character.partyId);
                      const presPartyId = getPresidentPartyId(country);
                      const isCoalition = myParty && myParty.id === presPartyId;
                      return (
                        <div className="pt-1 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="text-stone-600 truncate">
                              Partai:{' '}
                              <strong className="text-stone-900">
                                {myParty ? `${myParty.name} (${myParty.shortName})` : 'Belum Memilih'}
                              </strong>
                              {myParty && (
                                <span className={`ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium ${isCoalition ? 'bg-emerald-50 text-emerald-800' : myParty.isOppositionLean ? 'bg-amber-50 text-amber-900' : 'bg-stone-100 text-stone-700'}`}>
                                  {isCoalition ? 'Koalisi' : myParty.isOppositionLean ? 'Oposisi' : 'Netral'}
                                </span>
                              )}
                            </span>
                            <button
                              type="button"
                              onClick={() => setShowPartyPicker((v) => !v)}
                              className="text-[11px] font-semibold text-[#B91C1C] hover:underline shrink-0"
                            >
                              {myParty ? 'Ganti' : 'Pilih Partai'}
                            </button>
                          </div>
                          {(showPartyPicker || !myParty) && (
                            <div className="grid grid-cols-1 gap-1.5 pt-1">
                              {getPartiesForCountry(character.countryId).map((p) => {
                                const isCur = character.partyId === p.id;
                                return (
                                  <button
                                    key={p.id}
                                    disabled={isCur}
                                    onClick={() => {
                                      setGame((g) => (g ? joinPoliticalParty(g, p.id) : g));
                                      setShowPartyPicker(false);
                                    }}
                                    className={`text-left p-2 rounded-lg border text-[11px] transition ${
                                      isCur ? 'bg-emerald-50 border-emerald-300' : 'bg-[#FAF7F0] border-stone-200 hover:border-[#B91C1C]'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="font-semibold text-stone-900">{p.name} ({p.shortName})</span>
                                      <span className="text-[10px] text-stone-500">{p.ideology}</span>
                                    </div>
                                    <div className="text-[10px] text-emerald-800 mt-0.5">+ {p.pros}</div>
                                    <div className="text-[10px] text-stone-500">- {p.cons}</div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Dedicated Compact Action Bar (never crammed next to title) */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-stone-200">
                    {currentCareerDef.id === 'politician' ? (
                      <>
                        <button
                          onClick={() => setShowElectionPicker(true)}
                          className="px-3 py-1.5 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B] transition"
                        >
                          {getCountryFlavor(character.countryId).contestLabel}
                        </button>
                        {character.careerTier >= 2 && (
                          <button
                            onClick={() => setGame((g) => (g ? retireAsPoliticalElder(g) : g))}
                            className="px-2.5 py-1.5 rounded-lg bg-stone-100 border border-stone-300 text-stone-700 text-xs font-semibold hover:border-stone-900 transition"
                          >
                            Pensiun
                          </button>
                        )}
                      </>
                    ) : (() => {
                      const pc = getPromotionChecklist(game);
                      return (
                        <>
                          <button
                            disabled={pc ? !pc.allMet || pc.cooldownBlocked : true}
                            onClick={() => setGame((g) => (g ? attemptPromotion(g) : g))}
                            className="px-3 py-1.5 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B] disabled:opacity-45 disabled:cursor-not-allowed transition"
                          >
                            {pc
                              ? pc.cooldownBlocked
                                ? 'Jeda 1 Thn'
                                : `Promosi · ${Math.round(pc.odds * 100)}%`
                              : 'Puncak Karier'}
                          </button>
                          <button
                            onClick={() => setGame((g) => (g ? resignCareer(g) : g))}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-800 text-xs font-semibold hover:border-rose-600 transition"
                          >
                            Resign
                          </button>
                        </>
                      );
                    })()}
                    {character.age >= 18 && (character.smarts >= 55 || ['teacher', 'journalist', 'doctor', 'politician', 'judge', 'artist', 'entrepreneur', 'police', 'military', 'prosecutor', 'athlete'].includes(currentCareerDef.id)) && (
                      <button
                        disabled={getActionStatus(game, 'career:publish_book', 3).blocked}
                        onClick={() => {
                          const avail = getAvailableBookGenres(character);
                          if (avail[0]) setBookGenre(avail[0].id);
                          setBookPublisher('indie');
                          setBookCustomTitle('');
                          setShowBookModal(true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 text-xs font-semibold hover:border-stone-900 disabled:opacity-45 transition"
                      >
                        Terbit Buku
                      </button>
                    )}
                    {currentCareerDef.id === 'politician' && character.careerTier === 1 && (
                      <button
                        onClick={() => setGame((g) => (g ? resignCareer(g) : g))}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-800 text-xs font-semibold hover:border-rose-600 transition"
                      >
                        Resign
                      </button>
                    )}
                  </div>

                  {/* Compact Collapsible Promotion Checklist (Default Closed) */}
                  {currentCareerDef.id !== 'politician' && (() => {
                    const pc = getPromotionChecklist(game);
                    if (!pc) return null;
                    const metCount = pc.items.filter((i) => i.met).length;
                    const missing = pc.items.find((i) => !i.met);
                    return (
                      <details className="rounded-xl bg-[#FAF7F0] border border-stone-200 px-2.5 py-2 group">
                        <summary className="list-none cursor-pointer select-none flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-medium text-stone-800 truncate">
                            Syarat Promosi: <strong className={pc.allMet ? 'text-emerald-700' : 'text-stone-900'}>{metCount}/{pc.items.length}</strong>
                            {missing ? (
                              <span className="text-rose-700 font-normal"> · Kurang: {missing.label}</span>
                            ) : (
                              <span className="text-emerald-700 font-normal"> · Siap naik ke {pc.nextTierTitle}</span>
                            )}
                          </span>
                          <span className="text-[10px] font-semibold text-stone-500 whitespace-nowrap shrink-0">Detail ▾</span>
                        </summary>
                        <div className="pt-2 mt-2 border-t border-stone-200/80 space-y-1.5">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                            Target: {pc.nextTierTitle}
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {pc.items.map((it, i) => (
                              <span
                                key={i}
                                className={`text-[11px] font-medium px-1.5 py-0.5 rounded border whitespace-nowrap ${
                                  it.met
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : 'bg-rose-50 text-rose-800 border-rose-200'
                                }`}
                              >
                                {it.met ? '✓ ' : '✗ '}
                                {it.label}
                              </span>
                            ))}
                          </div>
                        </div>
                      </details>
                    );
                  })()}
                  {/* CAREER ACTION SUB-TABS (COMPACT MOBILE UX) */}
                  {(() => {
                    const isPol = currentCareerDef.id === 'politician' && character.careerTier >= 2;
                    const rivalCount = (character.activeRivals ?? []).filter((r) => r.isAlive).length;
                    const tabs: { id: 'tasks' | 'policy' | 'intrigue'; label: string }[] = isPol
                      ? [
                          { id: 'tasks', label: 'Tugas & Misi' },
                          { id: 'policy', label: 'Kebijakan' },
                          { id: 'intrigue', label: rivalCount > 0 ? `Intrik (${rivalCount})` : 'Intrik' },
                        ]
                      : [
                          { id: 'tasks', label: 'Tugas & Misi' },
                          { id: 'intrigue', label: rivalCount > 0 ? `Intrik (${rivalCount})` : 'Intrik & Risiko' },
                        ];
                    const effectiveTab = !isPol && careerSubTab === 'policy' ? 'tasks' : careerSubTab;
                    return (
                      <div className={`grid ${isPol ? 'grid-cols-3' : 'grid-cols-2'} gap-1 p-1 rounded-xl bg-stone-100 border border-stone-200`}>
                        {tabs.map((t) => (
                          <button
                            key={t.id}
                            onClick={() => setCareerSubTab(t.id)}
                            className={`py-1.5 rounded-lg text-[11px] font-semibold transition ${
                              effectiveTab === t.id
                                ? 'bg-stone-900 text-white shadow-xs'
                                : 'text-stone-600 hover:text-stone-900'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    );
                  })()}

                  {/* TRIGGER-BASED ROUTINE INSPECTION (FLAT CARD) & ACTIVE CASE */}
                  {(careerSubTab === 'tasks' || (currentCareerDef.id !== 'politician' && careerSubTab === 'policy')) && isCaseCareer(currentCareerDef.id) && (() => {
                    const labels = CASE_LABELS[currentCareerDef.id];
                    const ac = game.activeCase;
                    const routineSt = getActionStatus(game, `routine:${currentCareerDef.id}`, 2);
                    if (!ac) {
                      return (
                        <button
                          disabled={routineSt.blocked}
                          onClick={() => setGame((g) => (g ? performRoutineInspection(g) : g))}
                          className="w-full p-3 rounded-xl bg-amber-50/70 border border-amber-300 hover:border-stone-900 text-left disabled:opacity-45 disabled:cursor-not-allowed transition space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-stone-900">{labels.routineLabel}</span>
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-amber-200/80 text-amber-950 whitespace-nowrap shrink-0">
                              Investigasi · Menengah
                            </span>
                          </div>
                          <div className="text-[11px] text-stone-600 leading-snug">{labels.routineHint}</div>
                          {routineSt.blocked && (
                            <div className="text-[10px] font-semibold text-stone-500">
                              Jeda · tersedia {routineSt.availableLabel}
                            </div>
                          )}
                        </button>
                      );
                    }
                    return (
                      <div className="rounded-xl border border-amber-300 bg-[#FAF7F0] p-3 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-200 text-amber-950 whitespace-nowrap">
                            Misi Aktif · Sisa {Math.max(0, ac.stepsLeft)} Langkah
                          </span>
                          <span className="text-xs font-semibold text-stone-900 whitespace-nowrap">Progres {ac.progress}%</span>
                        </div>
                        {character.stress >= 90 && (
                          <div className="text-[11px] font-medium px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800">
                            Peringatan Burnout (Stres {character.stress}%): efektivitas investigasi & peluang sukses turun!
                          </div>
                        )}
                        <div className="space-y-2">
                          <div className="w-full h-24 rounded-xl bg-white border border-stone-200 flex items-center justify-center overflow-hidden">
                            <ActionIllustration
                              scene={inferSceneFromText(`${ac.title} ${ac.description}`, currentCareerDef.id, 'career')}
                              className="h-22 w-auto"
                            />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-stone-900">{ac.title}</div>
                            <div className="text-[11px] text-stone-600 mt-0.5">{ac.description}</div>
                            <div className="text-[11px] text-stone-500 mt-0.5">Pemicu: {ac.sourceLabel}</div>
                          </div>
                        </div>
                        <div className="h-2 rounded-full bg-stone-200 overflow-hidden">
                          <div
                            className={`h-full transition-all ${ac.progress >= 70 ? 'bg-emerald-600' : 'bg-amber-600'}`}
                            style={{ width: `${ac.progress}%` }}
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          <button
                            disabled={ac.stepsLeft <= 0 || ac.progress >= 100}
                            onClick={() => setGame((g) => (g ? executeCaseAction(g, 'gather') : g))}
                            className="p-2 rounded-xl bg-white border border-stone-800 hover:bg-stone-100 text-left disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <div className="text-[11px] font-medium text-stone-900">{labels.gatherLabel}</div>
                            <div className="text-[11px] text-stone-500">Progres naik besar · Stres +6, Health -2</div>
                          </button>
                          <button
                            disabled={ac.stepsLeft <= 0 || ac.progress >= 100}
                            onClick={() => setGame((g) => (g ? executeCaseAction(g, 'witness') : g))}
                            className="p-2 rounded-xl bg-white border border-stone-800 hover:bg-stone-100 text-left disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <div className="text-[11px] font-medium text-stone-900">{labels.witnessLabel}</div>
                            <div className="text-[11px] text-stone-500">Progres naik sedang · Stres +4, Heat +2</div>
                          </button>
                          <button
                            onClick={() => setGame((g) => (g ? executeCaseAction(g, 'execute') : g))}
                            className={`p-2 rounded-xl border text-left ${
                              ac.progress >= 70
                                ? 'bg-emerald-700 border-emerald-900 text-white'
                                : 'bg-amber-50 border-amber-600 text-stone-900'
                            }`}
                          >
                            <div className="text-xs font-medium">{labels.executeLabel}</div>
                            <div className={`text-[10px] mt-0.5 ${ac.progress >= 70 ? 'text-emerald-100' : 'text-stone-600'}`}>
                              {ac.progress >= 70 ? 'Tegas · Kinerja +12, Masuk Berita' : 'Bukti < 70% · Berisiko gagal'}
                            </div>
                          </button>
                          <button
                            onClick={() => setGame((g) => (g ? executeCaseAction(g, 'compromise') : g))}
                            className="p-2 rounded-xl bg-stone-50 border border-stone-300 hover:bg-stone-100 text-left"
                          >
                            <div className="text-xs font-medium text-stone-900">Pendekatan Terukur</div>
                            <div className="text-[10px] text-stone-600 mt-0.5">Lebih aman · Kinerja +6, Stres +2</div>
                          </button>
                          {ac.bribeOffered && (
                            <button
                              onClick={() => setGame((g) => (g ? executeCaseAction(g, 'bribe') : g))}
                              className="p-2 rounded-xl bg-rose-50 border border-rose-400 text-left sm:col-span-2"
                            >
                              <div className="text-[11px] font-medium text-rose-900">
                                Terima Suap & Tutup Kasus (+${(ac.bribeAmount ?? 6000).toLocaleString()})
                              </div>
                              <div className="text-[11px] text-rose-700">Etika -22 (rawan PTDH/demosi), Heat +16, Korupsi negara naik</div>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {(character.prisonYearsLeft ?? 0) > 0 && (
                    <div className="rounded-xl bg-rose-900 text-white p-3 text-xs">
                      <strong>Masa Hukuman Penjara:</strong> Anda sedang menjalani vonis penjara (sisa <strong>{character.prisonYearsLeft} tahun</strong>). Tekan +1 Thn untuk menjalani hukuman.
                    </div>
                  )}

                  {(careerSubTab === 'tasks' || (currentCareerDef.id !== 'politician' && careerSubTab === 'policy')) && (() => {
                    const unlockedActs = currentCareerDef.actions.filter((a) => isCareerActionAllowedForTier(a, character.careerTier));
                    const lockedActs = currentCareerDef.actions.filter((a) => isCareerActionFutureLocked(a, character.careerTier));
                    return (
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {unlockedActs.map((act) => {
                            const st = getCareerActionStatus(game, act.id);
                            const meta = getCareerActionMeta(game, act);
                            const diffBadge = act.isIllegal
                              ? { label: 'Ilegal', cls: 'bg-rose-200 text-rose-900' }
                              : meta.difficulty === 'tinggi'
                                ? { label: 'Tinggi', cls: 'bg-rose-100 text-rose-800' }
                                : meta.difficulty === 'menengah'
                                  ? { label: 'Menengah', cls: 'bg-amber-100 text-amber-800' }
                                  : { label: 'Rutin', cls: 'bg-emerald-100 text-emerald-800' };
                            return (
                              <button
                                key={act.id}
                                disabled={st.blocked}
                                onClick={() => setGame((g) => (g ? performCareerAction(g, act.id) : g))}
                                className={`p-2.5 rounded-xl border text-left transition disabled:opacity-50 disabled:cursor-not-allowed space-y-1 ${
                                  act.isIllegal
                                    ? 'bg-rose-50/80 border-rose-200 hover:border-rose-500'
                                    : 'bg-white border-stone-200 hover:border-stone-900'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className="font-medium text-xs text-stone-900 leading-snug">
                                    {act.label} {act.cost ? `(${formatMoney(act.cost)})` : ''}
                                  </span>
                                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md whitespace-nowrap shrink-0 ${diffBadge.cls}`}>
                                    {diffBadge.label}
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-stone-500">
                                  <span className="font-semibold text-stone-700">~{Math.round(meta.successOdds * 100)}% sukses</span>
                                  <span>· Uji {meta.statLabel}</span>
                                  {meta.perfGain > 0 && <span className="text-emerald-700 font-medium">· Kinerja +{meta.perfGain}</span>}
                                  {meta.isMajorIssue && <span className="text-amber-800 font-medium">· Masuk Berita</span>}
                                </div>
                                <div className="text-[11px] text-stone-600 leading-snug">{act.riskHint}</div>
                                {st.blocked ? (
                                  <div className="text-[10px] font-semibold text-stone-500">Jeda · tersedia {st.availableLabel}</div>
                                ) : st.factor < 1 ? (
                                  <div className="text-[10px] font-semibold text-amber-700">Efek menurun ({Math.round(st.factor * 100)}%)</div>
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                        {lockedActs.length > 0 && (
                          <details className="rounded-xl border border-stone-200 bg-stone-50/70 p-2.5">
                            <summary className="text-[11px] font-semibold text-stone-600 cursor-pointer select-none">
                              Kewenangan Jenjang Berikutnya ({lockedActs.length} aksi terkunci)
                            </summary>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-2">
                              {lockedActs.map((act) => (
                                <div key={act.id} className="p-2 rounded-lg bg-white border border-stone-200 opacity-65">
                                  <div className="text-[11px] font-medium text-stone-800">{act.label}</div>
                                  <div className="text-[10px] text-stone-500">{getActionUnlockLabel(act)}</div>
                                </div>
                              ))}
                            </div>
                          </details>
                        )}
                      </div>
                    );
                  })()}

                  {/* EXPANDED POLITICS: DUET, KOALISI, KPK/PEMAKZULAN, JANJI & STRUKTUR PARTAI */}
                  {careerSubTab === 'policy' && character.careerId === 'politician' && (
                    <div className="space-y-1.5">
                      {/* Alert KPK / Pemakzulan */}
                      {((character.kpkStage ?? 0) >= 1 || (character.impeachmentRisk ?? 0) >= 35) && (
                        <div className="rounded-xl border border-rose-300 bg-rose-50 px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-rose-900">
                          {(character.kpkStage ?? 0) >= 1 && (
                            <span className="font-semibold">
                              ⚠ KPK: {character.kpkStage === 2 ? 'Tersangka (Rawan OTT!)' : 'Penyelidikan'}
                            </span>
                          )}
                          {(character.impeachmentRisk ?? 0) >= 35 && (
                            <span className="font-semibold tabular-nums">
                              ⚠ Pemakzulan: {character.impeachmentRisk}%
                            </span>
                          )}
                        </div>
                      )}

                      {/* Harmoni Duet & Koalisi Parlemen (2 kolom sejajar di mobile) */}
                      {(character.politicalPartner || character.activeCoalition) && (
                        <div className="grid grid-cols-2 gap-1.5">
                          {character.politicalPartner && (
                            <div className="rounded-xl border border-stone-200 bg-white p-2 space-y-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[9px] font-semibold uppercase tracking-wider text-stone-500">
                                  Harmoni Duet
                                </span>
                                <span className="text-[11px] font-semibold tabular-nums text-stone-900">
                                  {character.politicalPartner.harmony}%
                                </span>
                              </div>
                              <div className="text-[10px] font-medium text-stone-800 truncate">
                                {character.politicalPartner.name}
                              </div>
                              <div className="h-1 rounded-full bg-stone-100 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    character.politicalPartner.harmony >= 60
                                      ? 'bg-emerald-600'
                                      : character.politicalPartner.harmony >= 35
                                        ? 'bg-amber-500'
                                        : 'bg-rose-600'
                                  }`}
                                  style={{ width: `${character.politicalPartner.harmony}%` }}
                                />
                              </div>
                            </div>
                          )}

                          {character.activeCoalition && (
                            <div className="rounded-xl border border-stone-200 bg-white p-2 space-y-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[9px] font-semibold uppercase tracking-wider text-stone-500 truncate">
                                  Koalisi ({character.activeCoalition.seatsPct}%)
                                </span>
                                <span
                                  className={`text-[9px] font-semibold px-1 py-0.5 rounded tabular-nums shrink-0 ${
                                    character.activeCoalition.broken
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-emerald-50 text-emerald-800'
                                  }`}
                                >
                                  {character.activeCoalition.broken
                                    ? 'Pecah'
                                    : `${character.activeCoalition.satisfaction}%`}
                                </span>
                              </div>
                              <div className="text-[10px] text-stone-600 truncate">
                                {character.activeCoalition.partyNames.join(' · ')}
                              </div>
                              <div className="h-1 rounded-full bg-stone-100 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    character.activeCoalition.broken
                                      ? 'bg-rose-600'
                                      : character.activeCoalition.satisfaction >= 55
                                        ? 'bg-stone-800'
                                        : 'bg-amber-500'
                                  }`}
                                  style={{ width: `${character.activeCoalition.satisfaction}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Janji Kampanye Aktif */}
                      {(character.campaignPromises ?? []).length > 0 && (
                        <div className="rounded-xl border border-stone-200 bg-[#FAF7F0] p-2 space-y-1">
                          <div className="text-[9px] font-semibold uppercase tracking-wider text-stone-500">
                            Janji Kampanye
                          </div>
                          {(character.campaignPromises ?? []).map((pr) => (
                            <div
                              key={pr.id}
                              className="flex items-center justify-between gap-2 rounded-lg bg-white border border-stone-200 px-2 py-1"
                            >
                              <div className="text-[10px] font-medium text-stone-900 truncate">{pr.title}</div>
                              <span
                                className={`text-[9px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                                  pr.status === 'fulfilled'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : pr.status === 'broken'
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {pr.status === 'fulfilled' ? '✓ Terpenuhi' : pr.status === 'broken' ? '✗ Meleset' : 'Aktif'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Struktur Internal Partai (Compact) */}
                      {character.partyId && (() => {
                        const rank = getEffectivePartyRank(character);
                        const meta = PARTY_RANK_META[rank];
                        const nextMeta = meta.nextRank ? PARTY_RANK_META[meta.nextRank] : null;
                        const inf = character.partyInfluence ?? 20;
                        return (
                          <div className="rounded-xl border border-stone-200 bg-white px-2.5 py-2 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="text-[11px] font-semibold text-stone-800 truncate">
                                Partai · {meta.shortLabel}
                                {meta.campaignDiscount > 0 && (
                                  <span className="font-medium text-emerald-700 text-[10px]">
                                    {' '}· -{Math.round(meta.campaignDiscount * 100)}% biaya · +{meta.seatBonus}% kursi
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-semibold text-stone-600 tabular-nums shrink-0">
                                Pengaruh {inf}%
                              </span>
                            </div>
                            {nextMeta && (
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] text-stone-500 tabular-nums truncate">
                                  {nextMeta.shortLabel}: Pengaruh ≥{meta.reqInfluence} · Rep ≥{meta.reqRep}
                                </span>
                                <button
                                  onClick={() => setGame((g) => (g ? attemptPartyPromotion(g) : g))}
                                  className="px-2 py-0.5 rounded-lg bg-stone-900 text-white text-[10px] font-semibold hover:bg-stone-800 shrink-0 tabular-nums"
                                >
                                  Kongres ({formatMoney(meta.cost ?? 6000)})
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* PHASE 1: STATE BUDGET & CORRUPTION (POLITICIAN TIER 2+) */}
                  {careerSubTab === 'policy' && character.careerId === 'politician' && character.careerTier >= 2 && (() => {
                    const activeBudget = character.stateBudget ?? initStateBudgetForOffice(character, country);
                    if (!activeBudget) return null;
                    const canAllocate = character.careerTier >= 4 && !isDeputyPoliticalTier(character.careerTier);
                    return (
                    <div className="rounded-2xl border border-stone-200 bg-[#FAF7F0] p-2.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-800 truncate">
                          {activeBudget.scopeLabel}
                        </span>
                        <span className="text-xs font-semibold text-emerald-800 tabular-nums shrink-0">
                          {formatMoney(activeBudget.treasury)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-stone-600 tabular-nums">
                        <span>Masuk/thn: <strong>{formatMoney(activeBudget.annualRevenue)}</strong></span>
                        <span>· Audit BPK/KPK: <strong className={activeBudget.auditRisk >= 45 ? 'text-rose-700' : 'text-stone-800'}>{activeBudget.auditRisk}%</strong></span>
                      </div>

                      {/* Alokasi Prioritas Anggaran (Compact) */}
                      {canAllocate && (
                        <div className="rounded-xl border border-stone-200 bg-white p-2 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
                            <span className="font-semibold uppercase tracking-wider text-stone-600">Prioritas Anggaran</span>
                            <span className="tabular-nums text-stone-500">
                              Bansos {activeBudget.allocations.welfare}% · Kes {activeBudget.allocations.health}% · Infra {activeBudget.allocations.infrastructure}% · Aman {activeBudget.allocations.security}%
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                            {BUDGET_PRESETS.map((pr) => {
                              const isCurrent =
                                activeBudget.allocations.welfare === pr.allocations.welfare &&
                                activeBudget.allocations.infrastructure === pr.allocations.infrastructure &&
                                activeBudget.allocations.security === pr.allocations.security;
                              return (
                                <button
                                  key={pr.id}
                                  onClick={() =>
                                    setGame((g) => (g ? rebalanceStateBudget(g, pr.allocations, pr.label) : g))
                                  }
                                  title={pr.desc}
                                  className={`px-2 py-1.5 rounded-lg border text-left transition ${
                                    isCurrent
                                      ? 'bg-stone-900 text-white border-stone-900'
                                      : 'bg-stone-50 text-stone-800 border-stone-200 hover:border-stone-500'
                                  }`}
                                >
                                  <div className="text-[10px] font-semibold leading-tight truncate">{pr.label}</div>
                                  <div className={`text-[9px] leading-tight mt-0.5 truncate ${isCurrent ? 'text-stone-300' : 'text-stone-500'}`}>
                                    {pr.desc}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <details className="rounded-xl border border-rose-200 bg-rose-50/70 px-2.5 py-1.5">
                        <summary className="text-[11px] font-semibold text-rose-900 cursor-pointer select-none">
                          Jalur Gelap Anggaran (Korupsi)
                        </summary>
                        <div className="grid grid-cols-2 gap-1 mt-1.5">
                          {(
                            [
                              { id: 'markup', label: 'Mark-Up Proyek', hint: 'Audit +18%, Heat +12' },
                              { id: 'bansos', label: 'Potong Bansos', hint: 'Audit +24%, Etika -20' },
                              { id: 'kickback', label: 'Kickback Tender', hint: 'Audit +22%, Heat +14' },
                              { id: 'siluman', label: 'Anggaran Siluman', hint: 'Audit +28%, Heat +18' },
                            ] as const
                          ).map((c) => (
                            <button
                              key={c.id}
                              onClick={() => setGame((g) => (g ? performBudgetCorruption(g, c.id) : g))}
                              className="px-2 py-1.5 rounded-lg bg-white border border-rose-300 hover:border-rose-600 text-left"
                            >
                              <div className="text-[10px] font-semibold text-rose-900">{c.label}</div>
                              <div className="text-[9px] text-rose-700">{c.hint}</div>
                            </button>
                          ))}
                        </div>
                      </details>
                    </div>
                    );
                  })()}

                  {/* PHASE 2: ORIGIN-BASED POLICY PROPOSALS & POLICY LEDGER (POLITICIAN TIER 2+) */}
                  {careerSubTab === 'policy' && character.careerId === 'politician' && character.careerTier >= 2 && (() => {
                    const isDeputyOffice = character.careerTier === 3 || character.careerTier === 5 || character.careerTier === 8;
                    const proposals = getPolicyProposalsForOffice(character, country);
                    return (
                      <div className="rounded-2xl border border-stone-200 bg-white p-2.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-800 truncate">
                            {isDeputyOffice ? 'Kewenangan Kebijakan (Wakil)' : 'Agenda Kebijakan Negara'}
                          </span>
                          <span className="text-[10px] font-semibold text-stone-500 tabular-nums shrink-0">
                            {(character.enactedPolicies ?? []).length} aktif
                          </span>
                        </div>
                        {isDeputyOffice && (
                          <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-2.5 py-2 text-[10px] text-amber-950 leading-snug">
                            Sebagai <strong>Wakil</strong>, pengesahan regulasi ada pada Kepala/DPRD. Gunakan tab <strong>Tugas &amp; Misi</strong> untuk mewakili Kepala, sidak layanan, &amp; Nota Rekomendasi.
                          </div>
                        )}
                        <div className="space-y-1.5">
                          {proposals.map((p) => {
                            const activePol = (character.enactedPolicies ?? []).find(
                              (ep) => ep.title === p.title && (ep.yearsRemaining > 0 || ep.yearsRemaining === -1)
                            );
                            const vote = getParliamentVoteOdds(character, country, p);
                            return (
                              <div
                                key={p.id}
                                className={`rounded-xl border p-2 space-y-1 ${
                                  activePol ? 'border-emerald-200 bg-emerald-50/40' : 'border-stone-200 bg-[#FAF7F0]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="text-[11px] font-semibold text-stone-900 leading-tight">{p.title}</span>
                                  <div className="flex items-center gap-1 shrink-0">
                                    {!activePol && (
                                      <span
                                        className={`text-[9px] font-semibold px-1.5 py-0.5 rounded tabular-nums ${
                                          vote.odds >= 65
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : vote.odds >= 45
                                              ? 'bg-amber-100 text-amber-800'
                                              : 'bg-rose-100 text-rose-800'
                                        }`}
                                      >
                                        Parlemen {vote.odds}%
                                      </span>
                                    )}
                                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-stone-200 text-stone-800 uppercase">
                                      {p.level}
                                    </span>
                                  </div>
                                </div>
                                <div className="text-[10px] text-amber-900 leading-snug">
                                  <strong>Isu:</strong> {p.originIssue}
                                </div>
                                <div className="text-[10px] text-stone-600 leading-snug">
                                  {p.immediateHint} · <span className="text-emerald-800">{p.longTermSummary}</span>
                                </div>
                                {activePol ? (
                                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-200 text-[10px] font-semibold tabular-nums">
                                    ✓ Aktif {activePol.yearsRemaining === -1 ? '(Permanen)' : `(sisa ${activePol.yearsRemaining} thn)`}
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => setGame((g) => (g ? enactOriginPolicy(g, p.id) : g))}
                                    className="px-2.5 py-1 rounded-lg bg-stone-900 text-white text-[10px] font-semibold hover:bg-stone-800 tabular-nums"
                                  >
                                    Voting Parlemen ({formatMoney(p.budgetCost)})
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        {(character.enactedPolicies ?? []).length > 0 && (
                          <details className="rounded-xl border border-emerald-200 bg-emerald-50/50 px-2.5 py-1.5">
                            <summary className="text-[10px] font-semibold uppercase tracking-wider text-emerald-900 cursor-pointer select-none">
                              Policy Ledger Aktif ({(character.enactedPolicies ?? []).length})
                            </summary>
                            <div className="mt-1.5 space-y-1">
                              {(character.enactedPolicies ?? []).map((ep) => (
                                <div key={ep.id} className="flex items-center justify-between gap-2 text-[10px] text-stone-700 bg-white border border-emerald-200 rounded-lg px-2 py-1">
                                  <span className="font-medium truncate">{ep.title}</span>
                                  <span className="text-emerald-800 shrink-0 tabular-nums">
                                    {ep.yearsRemaining === -1 ? 'Permanen' : `${ep.yearsRemaining} thn`}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </details>
                        )}
                      </div>
                    );
                  })()}

                  {/* PHASE 2B: CONSTITUTIONAL AMENDMENTS (TIER 8-9, COMPACT COLLAPSIBLE) */}
                  {careerSubTab === 'policy' && character.careerId === 'politician' && character.careerTier >= 8 && (
                    <details className="rounded-2xl border border-amber-400 bg-amber-50/60 p-2.5">
                      <summary className="text-[11px] font-semibold uppercase tracking-wider text-amber-950 cursor-pointer select-none">
                        Major Action · Amandemen Konstitusi ({CONSTITUTIONAL_AMENDMENTS.length})
                      </summary>
                      <div className="space-y-1.5 mt-2">
                        {CONSTITUTIONAL_AMENDMENTS.map((am) => {
                          const odds = getConstitutionalOdds(character, country, am);
                          return (
                            <div key={am.id} className="rounded-xl bg-white border border-amber-300 p-2 space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-stone-900">{am.title}</span>
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 shrink-0 tabular-nums">
                                  {odds}%
                                </span>
                              </div>
                              <div className="text-[10px] text-stone-600 leading-snug">{am.description}</div>
                              <div className="text-[10px] text-emerald-800">{am.effectSummary}</div>
                              <div className="flex items-center justify-between gap-2 pt-0.5">
                                <span className="text-[9px] text-rose-700 truncate">{am.riskSummary}</span>
                                <button
                                  onClick={() => setGame((g) => (g ? attemptConstitutionalAmendment(g, am.id) : g))}
                                  className="px-2.5 py-1 rounded-lg bg-[#B91C1C] text-white text-[10px] font-semibold hover:bg-[#991B1B] shrink-0"
                                >
                                  Ajukan Sidang
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </details>
                  )}

                  {/* PHASE 3: ACTIVE RIVALS, INTRIGUE/ASSASSINATION & SECURITY */}
                  {careerSubTab === 'intrigue' && ((character.activeRivals ?? []).some((r) => r.isAlive) || character.careerTier >= 2) && (
                    <div className="rounded-2xl border border-stone-300 bg-white p-3 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-800">
                          Rivalitas, Intrik & Pengamanan
                        </span>
                        <span className="text-[11px] text-stone-500">
                          Pengamanan Lv.{character.careerId === 'politician' && character.careerTier >= 8 ? '3 (Paspampres)' : (character.securityLevel ?? 0)}
                        </span>
                      </div>
                      {!(character.careerId === 'politician' && character.careerTier >= 8) && (
                        <div className="flex flex-wrap gap-1">
                          {([0, 1, 2, 3] as const).map((lvl) => (
                            <button
                              key={lvl}
                              onClick={() => setGame((g) => (g ? setSecurityLevel(g, lvl) : g))}
                              className={`px-2 py-1 rounded-lg text-[10px] font-semibold border ${
                                (character.securityLevel ?? 0) === lvl
                                  ? 'bg-stone-900 text-white border-stone-900'
                                  : 'bg-[#FAF7F0] text-stone-700 border-stone-300'
                              }`}
                            >
                              {lvl === 0 ? 'Tanpa Pengawal' : lvl === 1 ? 'Pengawal ($3.5K/thn)' : lvl === 2 ? 'Tim Elit ($12K/thn)' : 'Maksimal ($32K/thn)'}
                            </button>
                          ))}
                        </div>
                      )}
                      {(character.activeRivals ?? []).filter((r) => r.isAlive).length === 0 ? (
                        <p className="text-xs text-stone-500">Belum ada rival aktif yang mengancam posisi Anda saat ini.</p>
                      ) : (
                        <div className="space-y-2">
                          {(character.activeRivals ?? []).filter((r) => r.isAlive).map((r) => {
                            const fixerCost = Math.round(35000 + r.influence * 650);
                            return (
                              <div key={r.id} className="rounded-xl border border-rose-200 bg-rose-50/40 p-2.5 space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <div>
                                    <div className="text-xs font-medium text-stone-900">{r.name}</div>
                                    <div className="text-[11px] text-stone-600">{r.role}</div>
                                  </div>
                                  <div className="text-right text-[10px]">
                                    <div>Pengaruh <strong>{r.influence}%</strong></div>
                                    <div className={r.hostility >= 80 ? 'text-rose-700 font-semibold' : 'text-stone-600'}>
                                      Permusuhan <strong>{r.hostility}%</strong>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  <button
                                    onClick={() => setGame((g) => (g ? performRivalIntrigue(g, r.id, 'reconcile') : g))}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[11px] font-semibold"
                                  >
                                    Rekonsiliasi ($4K)
                                  </button>
                                  <button
                                    onClick={() => setGame((g) => (g ? performRivalIntrigue(g, r.id, 'intimidate') : g))}
                                    className="px-2.5 py-1 rounded-lg bg-amber-700 text-white text-[11px] font-semibold"
                                  >
                                    Tekan Sponsor
                                  </button>
                                  <button
                                    onClick={() => setGame((g) => (g ? performRivalIntrigue(g, r.id, 'smear') : g))}
                                    className="px-2.5 py-1 rounded-lg bg-stone-900 text-white text-[11px] font-semibold"
                                  >
                                    Black Campaign ($6K)
                                  </button>
                                  <button
                                    onClick={() => setGame((g) => (g ? performRivalIntrigue(g, r.id, 'assassinate_direct') : g))}
                                    className="px-2.5 py-1 rounded-lg bg-rose-700 text-white text-[11px] font-semibold"
                                  >
                                    Eliminasi Langsung
                                  </button>
                                  <button
                                    onClick={() => setGame((g) => (g ? performRivalIntrigue(g, r.id, 'assassinate_fixer') : g))}
                                    className="px-2.5 py-1 rounded-lg bg-rose-950 text-white text-[11px] font-semibold"
                                  >
                                    Via Perantara ({formatMoney(fixerCost)})
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {careerSubTab === 'intrigue' && (character.activeRivals ?? []).filter((r) => r.isAlive).length === 0 && (
                    <div className="rounded-xl border border-stone-200 bg-[#FAF7F0] p-3 text-xs text-stone-600 flex items-center justify-between gap-2">
                      <span>Belum ada rival karier aktif saat ini. Jalur kriminal kini tersedia terpisah di menu <strong>Dunia Gelap</strong>.</span>
                      <button
                        type="button"
                        onClick={() => setSubPage('underworld')}
                        className="px-2.5 py-1 rounded-lg bg-stone-900 text-white text-[11px] font-semibold whitespace-nowrap shrink-0"
                      >
                        Buka →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* POLITICAL ELDER CARD */}
              {character.isPoliticalElder && character.careerId === 'unemployed' && (() => {
                const elder = getElderStatus(character.reputation);
                const advSt = getActionStatus(game, 'elder:advise', 2);
                const endSt = getActionStatus(game, 'elder:endorse', 2);
                return (
                  <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-900">
                          Purna Tugas · Tokoh Politik
                        </span>
                        <h3 className="text-base font-medium text-stone-900">{elder.title}</h3>
                        <p className="text-xs text-stone-700 mt-0.5">
                          Honorarium: <strong>${elder.annualHonorarium.toLocaleString()}/thn</strong> · Reputasi {character.reputation}%
                        </p>
                      </div>
                      <button
                        onClick={() => setShowElectionPicker(true)}
                        className="px-3 py-1.5 rounded-xl bg-stone-900 text-amber-100 text-xs font-semibold shrink-0"
                      >
                        Comeback Pemilu
                      </button>
                    </div>
                    <p className="text-[11px] text-stone-700">{elder.influenceNote}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        disabled={advSt.blocked}
                        onClick={() => setGame((g) => (g ? elderPoliticalAction(g, 'advise') : g))}
                        className="p-2.5 rounded-xl bg-white border border-stone-300 text-left disabled:opacity-45"
                      >
                        <div className="text-xs font-medium text-stone-900">Beri Nasihat Kebijakan</div>
                        <div className="text-[11px] text-stone-600">Bantu Stabilitas & Kepercayaan Publik (ikut Reputasi)</div>
                      </button>
                      <button
                        disabled={endSt.blocked}
                        onClick={() => setGame((g) => (g ? elderPoliticalAction(g, 'endorse') : g))}
                        className="p-2.5 rounded-xl bg-white border border-stone-300 text-left disabled:opacity-45"
                      >
                        <div className="text-xs font-medium text-stone-900">Endorse Kandidat / Lobi Elite</div>
                        <div className="text-[11px] text-stone-600">Honorarium konsultan sesuai pengaruh Reputasi</div>
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* PANEL GURU BESAR / PROFESOR */}
              {(character.professorStatus === 'functional' || character.professorStatus === 'honorary') && (() => {
                const isFunc = character.professorStatus === 'functional';
                const grantPropSt = getActionStatus(game, 'prof:propose_grant', 2);
                const grantDoneSt = getActionStatus(game, 'prof:complete_grant', 1);
                const promoS3St = getActionStatus(game, 'prof:promotor_s3', 2);
                const manifSt = getActionStatus(game, 'prof:manifesto', 2);
                const invite = character.pendingExpertInvite;
                const activeGrant = character.activeResearchGrant;
                return (
                  <div className="p-3.5 rounded-2xl bg-white border border-stone-200 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                          Panel Guru Besar & Otoritas Akademik
                        </div>
                        <div className="text-xs font-medium text-stone-900">
                          {formatNameWithDegrees(character.name, character.degrees, character.hasDegree, character.universityMajor, character.professorStatus)}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border tabular-nums ${
                          isFunc
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {isFunc ? 'Prof. Dr. Fungsional · +$12K/thn' : 'Prof. (H.C.) Kehormatan'}
                      </span>
                    </div>

                    {/* Undangan Saksi Ahli (Demand-based) */}
                    {invite ? (
                      <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-amber-950">
                            Undangan Saksi Ahli · {invite.requester}
                          </span>
                          <span className="text-[10px] font-medium text-amber-800 tabular-nums">
                            Honor ${invite.fee.toLocaleString()}
                          </span>
                        </div>
                        <p className="text-[11px] text-amber-900/90 leading-snug">{invite.topic}</p>
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            onClick={() => setGame((g) => (g ? respondExpertInvite(g, 'independent') : g))}
                            className="py-1.5 px-2 rounded-lg bg-[#B91C1C] text-white text-[11px] font-medium hover:bg-[#991B1B]"
                          >
                            Independen
                          </button>
                          <button
                            onClick={() => setGame((g) => (g ? respondExpertInvite(g, 'biased') : g))}
                            className="py-1.5 px-2 rounded-lg bg-stone-900 text-white text-[11px] font-medium hover:bg-stone-800 tabular-nums"
                          >
                            Titipan (+${Math.round(invite.bribeBonus / 1000)}K)
                          </button>
                          <button
                            onClick={() => setGame((g) => (g ? respondExpertInvite(g, 'decline') : g))}
                            className="py-1.5 px-2 rounded-lg bg-white border border-stone-300 text-stone-700 text-[11px] font-medium hover:bg-stone-50"
                          >
                            Tolak
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-[11px] text-stone-500 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200/80">
                        Belum ada undangan Saksi Ahli negara tahun ini. Permintaan muncul otomatis saat ada isu legislasi/hukum.
                      </div>
                    )}

                    {/* Riset Strategis Nasional (2-Tahap) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeGrant ? (
                        <button
                          disabled={grantDoneSt.blocked}
                          onClick={() => setGame((g) => (g ? completeResearchGrant(g) : g))}
                          className="p-2.5 rounded-xl bg-[#B91C1C] text-white text-left disabled:opacity-45 sm:col-span-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium">Selesaikan & Publikasikan Riset Nasional</span>
                            <span className="text-[10px] font-semibold tabular-nums">+${activeGrant.grantAmount.toLocaleString()}</span>
                          </div>
                          <div className="text-[11px] text-red-100 mt-0.5 truncate">{activeGrant.title}</div>
                        </button>
                      ) : (
                        <button
                          disabled={grantPropSt.blocked}
                          onClick={() => setGame((g) => (g ? proposeResearchGrant(g) : g))}
                          className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 hover:border-stone-300 text-left disabled:opacity-45"
                        >
                          <div className="text-xs font-medium text-stone-900">Ajukan Proposal Hibah Dikti</div>
                          <div className="text-[11px] text-stone-600">
                            {grantPropSt.blocked ? `Tersedia ${grantPropSt.availableLabel ?? 'nanti'}` : 'Seleksi panel (Smarts & Paper) · Hibah $16K–$36K'}
                          </div>
                        </button>
                      )}

                      <button
                        disabled={manifSt.blocked}
                        onClick={() => setGame((g) => (g ? issueAcademicManifesto(g) : g))}
                        className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 hover:border-stone-300 text-left disabled:opacity-45"
                      >
                        <div className="text-xs font-medium text-stone-900">Maklumat Akademik Nasional</div>
                        <div className="text-[11px] text-stone-600">
                          {manifSt.blocked ? `Tersedia ${manifSt.availableLabel ?? 'nanti'}` : 'Soroti kebijakan/korupsi negara · Masuk Koran & Sosmed'}
                        </div>
                      </button>

                      {isFunc && (
                        <button
                          disabled={promoS3St.blocked}
                          onClick={() => setGame((g) => (g ? guideDoctoralStudent(g) : g))}
                          className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 hover:border-stone-300 text-left disabled:opacity-45 sm:col-span-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-stone-900">Promotor Disertasi S3</span>
                            <span className="text-[10px] text-stone-500 tabular-nums">
                              Lulusan: {character.doctoralStudentsGuided ?? 0} Dr.
                            </span>
                          </div>
                          <div className="text-[11px] text-stone-600">
                            {promoS3St.blocked ? `Tersedia ${promoS3St.availableLabel ?? 'nanti'}` : 'Bimbing kandidat doktor · Kinerja +8, Rep +3, peluang jejaring elit'}
                          </div>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* 13 MAIN CAREERS */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-stone-500">
                  13 Jalur Profesi Utama & Alih Profesi
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CAREERS_DATA.map((c) => {
                    const isCurrent = character.careerId === c.id;
                    const transitions = getAvailableTransitions(game, c.id);
                    return (
                      <div
                        key={c.id}
                        className={`p-3.5 rounded-2xl border bg-white space-y-2 ${
                          isCurrent ? 'border-emerald-700' : 'border-stone-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs text-stone-900">{c.name}</span>
                          <span className="text-[11px] font-medium text-stone-500">
                            {c.minAge}+ thn · ${c.entryCost.toLocaleString()}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-600">{c.description}</p>
                        {(() => {
                          const degReq = getCareerDegreeRequirement(c.id);
                          const degCheck = meetsCareerDegreeRequirement(character, c.id);
                          return (
                            <>
                              {degReq && (
                                <div
                                  className={`text-[11px] font-medium px-2 py-0.5 rounded-md inline-block ${
                                    degCheck.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-900 border border-amber-200'
                                  }`}
                                >
                                  {degCheck.ok ? '✓ ' : '🎓 '}
                                  {degReq.label}
                                </div>
                              )}
                              {!isCurrent && (
                                <div className="flex flex-col gap-1.5 pt-1">
                                  {transitions.map((tr, idx) => (
                                    <button
                                      key={idx}
                                      onClick={() => setGame((g) => (g ? joinCareer(g, c.id, tr) : g))}
                                      className="w-full py-1.5 px-2.5 rounded-lg bg-emerald-700 text-white text-[11px] font-medium hover:bg-emerald-800 text-left"
                                    >
                                      ★ {tr.label}
                                    </button>
                                  ))}
                                  <button
                                    disabled={Boolean(currentCareerDef && currentTier) || !degCheck.ok}
                                    onClick={() => setGame((g) => (g ? joinCareer(g, c.id) : g))}
                                    className="w-full py-1.5 px-2.5 rounded-lg bg-[#B91C1C] text-white text-[11px] font-semibold hover:bg-[#991B1B] disabled:bg-stone-100 disabled:text-stone-500 disabled:cursor-not-allowed transition"
                                  >
                                    {Boolean(currentCareerDef && currentTier)
                                      ? 'Resign Dulu'
                                      : !degCheck.ok
                                        ? 'Syarat Gelar Belum Terpenuhi'
                                        : 'Daftar'}
                                  </button>
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    );
                  })}
                </div>
              </div>
                </div>
              )}
            </section>
          )}

          {/* TAB 3: ASET, PORTOFOLIO, INVESTASI & TRADING */}
          {activeTab === 'finance' && (() => {
            const totalPortfolioValue = game.portfolio.reduce((sum, h) => {
              const p = game.marketPrices[h.assetId] ?? h.avgBuyPrice;
              return sum + h.units * p;
            }, 0);
            const totalCostBasis = game.portfolio.reduce((sum, h) => sum + h.units * h.avgBuyPrice, 0);
            const totalPL = totalPortfolioValue - totalCostBasis;
            const totalPLPct = totalCostBasis > 0 ? (totalPL / totalCostBasis) * 100 : 0;
            const estAnnualYield = game.portfolio.reduce((sum, h) => {
              const asset = MARKETS_DATA.find((a) => a.id === h.assetId);
              const p = game.marketPrices[h.assetId] ?? h.avgBuyPrice;
              return sum + (asset ? h.units * p * asset.annualYield : 0);
            }, 0);
            const barColors = ['bg-emerald-600', 'bg-amber-600', 'bg-sky-600', 'bg-indigo-600', 'bg-rose-600', 'bg-teal-600'];

            return (
              <section className="space-y-2.5">
                {subPage && (
                  <div className="flex items-center justify-between gap-2">
                    <button
                      onClick={() => setSubPage(null)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-stone-700 hover:text-[#B91C1C] bg-white border border-stone-200 px-2.5 py-1 rounded-lg transition"
                    >
                      ← Aset
                    </button>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      {{
                        cashflow: 'Arus Kas',
                        businesses: 'Bisnis Pribadi',
                        portfolio: 'Portofolio',
                        market: 'Pasar Investasi',
                        lifestyle_assets: 'Aset & Prestise',
                        forbes: 'Forbes & Dunia Elit',
                        wealth_mgmt: 'Autopilot & Penasehat',
                      }[subPage] ?? subPage}
                    </span>
                  </div>
                )}

                {!subPage && (() => {
                  const netWorth = calculatePlayerNetWorth(game);
                  const bizVal = (character.personalBusinesses ?? []).reduce((s, b) => s + b.valuation, 0);
                  const lifeVal = (character.ownedLifestyleAssets ?? []).reduce((s, a) => s + a.currentValue, 0);
                  const forbesRank = getForbesRankings(game, 'national');
                  const ap = character.wealthAutopilot ?? DEFAULT_AUTOPILOT;
                  const prof = getPrestigeProfile(character);

                  const assetCards: {
                    id: string;
                    title: string;
                    metric: string;
                    badge?: string;
                    accent: string;
                    svg: React.ReactNode;
                  }[] = [
                    {
                      id: 'cashflow',
                      title: 'Arus Kas',
                      metric: game.lastCashFlow
                        ? `${game.lastCashFlow.netCashFlow >= 0 ? '+' : '-'}${formatMoney(Math.abs(game.lastCashFlow.netCashFlow))}`
                        : character.lifestyle,
                      badge: 'Riwayat',
                      accent: 'bg-amber-50 text-amber-800 border-amber-200',
                      svg: (
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
                          <rect x="2.5" y="5.5" width="19" height="13" rx="2.5" fill="#FDE68A" stroke="currentColor" strokeWidth="1.9" />
                          <circle cx="12" cy="12" r="3" fill="#FEF3C7" stroke="currentColor" strokeWidth="1.8" />
                          <path d="M6 12h.01M18 12h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                        </svg>
                      ),
                    },
                    {
                      id: 'businesses',
                      title: 'Bisnis Pribadi',
                      metric: character.age < 18 ? 'Usia 18+' : `${(character.personalBusinesses ?? []).length}/5 · ${formatMoney(bizVal)}`,
                      badge: 'Warisan',
                      accent: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                      svg: (
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
                          <path d="M5 20.5V7l8-3.5v17H5Z" fill="#A7F3D0" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
                          <path d="M13 20.5V10.5l6-2.5v12.5h-6Z" fill="#D1FAE5" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
                          <path d="M3 20.5h18M8.5 9.5h.01M8.5 13h.01M8.5 16.5h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                      ),
                    },
                    {
                      id: 'portfolio',
                      title: 'Portofolio',
                      metric: `${formatMoney(Math.round(totalPortfolioValue))}`,
                      badge: `${totalPL >= 0 ? '+' : ''}${totalPLPct.toFixed(0)}%`,
                      accent: 'bg-teal-50 text-teal-800 border-teal-200',
                      svg: (
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
                          <path d="M20.5 12A8.5 8.5 0 1 1 12 3.5V12h8.5Z" fill="#99F6E4" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
                          <path d="M20.5 12A8.5 8.5 0 0 0 12 3.5V12h8.5Z" fill="#FDE68A" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
                        </svg>
                      ),
                    },
                    {
                      id: 'market',
                      title: 'Pasar Trading',
                      metric: character.age < 17 ? 'Usia 17+' : `${MARKETS_DATA.length} Instrumen`,
                      badge: (character.hiredAdvisors ?? []).includes('market_strategist') ? 'Sinyal' : undefined,
                      accent: 'bg-sky-50 text-sky-800 border-sky-200',
                      svg: (
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
                          <rect x="3" y="4" width="18" height="16" rx="2.5" fill="#BAE6FD" stroke="currentColor" strokeWidth="1.9" />
                          <path d="M6.5 15.5l3.8-4 2.7 2.5 4.5-5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M14.5 9h3v3" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ),
                    },
                    {
                      id: 'lifestyle_assets',
                      title: 'Gaya Hidup',
                      metric: `${(character.ownedLifestyleAssets ?? []).length} aset · ${prof.prestige}%`,
                      badge: 'Prestise',
                      accent: 'bg-rose-50 text-rose-800 border-rose-200',
                      svg: (
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
                          <path d="M6.5 4h11L21 9.5 12 20 3 9.5 6.5 4Z" fill="#FECDD3" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
                          <path d="M3 9.5h18M12 20L8.5 9.5 12 4l3.5 5.5L12 20Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                        </svg>
                      ),
                    },
                    {
                      id: 'forbes',
                      title: 'Forbes & Elit',
                      metric: `#${forbesRank.playerRank} Nasional`,
                      badge: 'Dinasti',
                      accent: 'bg-amber-50 text-amber-900 border-amber-300',
                      svg: (
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
                          <path d="M3 18h18l-2-10-4.5 4.5L12 6l-2.5 6.5L5 8l-2 10Z" fill="#FDE68A" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
                        </svg>
                      ),
                    },
                    {
                      id: 'wealth_mgmt',
                      title: 'Autopilot & Tim',
                      metric: ap.enabled ? `${ap.strategy.toUpperCase()} · ${(character.hiredAdvisors ?? []).length} tim` : `${(character.hiredAdvisors ?? []).length} penasehat`,
                      badge: ap.enabled ? 'Aktif' : 'Off',
                      accent: 'bg-stone-100 text-stone-800 border-stone-300',
                      svg: (
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
                          <circle cx="12" cy="12" r="7.5" fill="#E7E5E4" stroke="currentColor" strokeWidth="1.9" />
                          <circle cx="12" cy="12" r="2.8" fill="#FDE68A" stroke="currentColor" strokeWidth="1.8" />
                          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                        </svg>
                      ),
                    },
                    {
                      id: 'empire',
                      title: 'Imperium & Oligarki',
                      metric: `${(character.endgameEmpire?.megaprojects ?? []).filter((m) => m.completed).length}/3 Megaproyek · ${(character.endgameEmpire?.ownsMediaEmpire ? 'Media Aktif' : 'Endgame')}`,
                      badge: 'Miliarder',
                      accent: 'bg-amber-50 text-amber-900 border-amber-200',
                      svg: (
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
                          <path d="M12 3L3 7.5 12 12l9-4.5L12 3Z" fill="#FDE68A" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
                          <path d="M3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ),
                    },
                  ];

                  return (
                    <div className="space-y-2.5">
                      {/* Compact Net Worth Overview Banner */}
                      <div className="bg-white border border-stone-200 rounded-2xl p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="w-9 h-9 rounded-xl bg-[#FAF7F0] border border-stone-200 text-emerald-800 flex items-center justify-center shrink-0">
                              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
                                <path d="M4 9.5L12 4l8 5.5H4Z" fill="#A7F3D0" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                                <path d="M5 9.5v8M9.5 9.5v8M14.5 9.5v8M19 9.5v8M3 18.5h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                              </svg>
                            </span>
                            <div>
                              <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                                Total Kekayaan Bersih
                              </div>
                              <div className="text-lg font-semibold text-stone-900 leading-tight tabular-nums">
                                {formatMoney(netWorth)}
                              </div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 shrink-0">
                            Dapat Diwariskan
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-1 text-center">
                          {[
                            { l: 'Kas', v: formatMoney(character.money) },
                            { l: 'Pasar', v: formatMoney(Math.round(totalPortfolioValue)) },
                            { l: 'Bisnis', v: formatMoney(bizVal) },
                            { l: 'Aset', v: formatMoney(lifeVal) },
                          ].map((s) => (
                            <div key={s.l} className="rounded-lg bg-[#FAF7F0] border border-stone-200/80 py-1 px-1">
                              <div className="text-[9px] text-stone-500">{s.l}</div>
                              <div className="text-[10px] font-semibold text-stone-900 tabular-nums truncate">{s.v}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Daftar Menu Aset (List Vertikal Rapi dengan Ikon SVG) */}
                      <div className="bg-white rounded-2xl border border-stone-200 divide-y divide-stone-100 overflow-hidden">
                        {assetCards.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => setSubPage(item.id)}
                            className="w-full text-left px-3 py-2.5 hover:bg-[#FAF7F0] active:bg-stone-100 flex items-center justify-between gap-2.5 transition"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${item.accent}`}>
                                {item.svg}
                              </span>
                              <div className="min-w-0">
                                <div className="text-[13px] font-semibold text-stone-900 leading-tight flex items-center gap-1.5">
                                  <span>{item.title}</span>
                                  {item.badge && (
                                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-stone-100 text-stone-600">
                                      {item.badge}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-stone-500 tabular-nums truncate mt-0.5">{item.metric}</div>
                              </div>
                            </div>
                            <span className="text-stone-400 text-xs font-semibold shrink-0">→</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {subPage === 'wealth_mgmt' && (() => {
                  const ap = character.wealthAutopilot ?? DEFAULT_AUTOPILOT;
                  const hired = character.hiredAdvisors ?? [];
                  const nw = calculatePlayerNetWorth(game);
                  const isFamilyOffice = nw >= 2000000;
                  return (
                    <div className="space-y-2.5">
                      {/* 1. Manajer Investasi (Autopilot) */}
                      <div className="bg-white border border-stone-200 rounded-2xl p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-semibold uppercase tracking-wider text-stone-800">
                              Manajer Investasi {isFamilyOffice ? '· Family Office' : '(Autopilot)'}
                            </div>
                            <div className="text-[10px] text-stone-500">
                              Auto-invest surplus kas &amp; take-profit otomatis tiap tahun
                            </div>
                          </div>
                          <button
                            onClick={() => setGame((g) => (g ? configureWealthAutopilot(g, { enabled: !ap.enabled }) : g))}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                              ap.enabled
                                ? 'bg-emerald-700 text-white'
                                : 'bg-stone-100 text-stone-700 border border-stone-300'
                            }`}
                          >
                            {ap.enabled ? '✓ Aktif' : 'Nonaktif'}
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-1">
                          {(
                            [
                              { id: 'conservative', label: 'Konservatif', hint: 'Obligasi & Emas' },
                              { id: 'balanced', label: 'Seimbang', hint: 'ETF & Properti' },
                              { id: 'aggressive', label: 'Agresif', hint: 'Tech & Kripto' },
                            ] as const
                          ).map((st) => (
                            <button
                              key={st.id}
                              onClick={() => setGame((g) => (g ? configureWealthAutopilot(g, { strategy: st.id }) : g))}
                              className={`p-1.5 rounded-lg border text-left transition ${
                                ap.strategy === st.id
                                  ? 'bg-stone-900 text-white border-stone-900'
                                  : 'bg-[#FAF7F0] text-stone-800 border-stone-200'
                              }`}
                            >
                              <div className="text-[10px] font-semibold">{st.label}</div>
                              <div className={`text-[9px] ${ap.strategy === st.id ? 'text-stone-300' : 'text-stone-500'}`}>
                                {st.hint}
                              </div>
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] pt-0.5">
                          <div className="flex items-center gap-1">
                            <span className="text-stone-500">Dana Darurat:</span>
                            {[25000, 50000, 150000].map((amt) => (
                              <button
                                key={amt}
                                onClick={() => setGame((g) => (g ? configureWealthAutopilot(g, { reserveCash: amt }) : g))}
                                className={`px-1.5 py-0.5 rounded border tabular-nums font-semibold ${
                                  ap.reserveCash === amt
                                    ? 'bg-stone-900 text-white border-stone-900'
                                    : 'bg-white text-stone-700 border-stone-200'
                                }`}
                              >
                                {formatMoney(amt)}
                              </button>
                            ))}
                          </div>
                          <button
                            onClick={() => setGame((g) => (g ? configureWealthAutopilot(g, { autoTakeProfit: !ap.autoTakeProfit }) : g))}
                            className={`px-2 py-0.5 rounded border font-semibold ${
                              ap.autoTakeProfit
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-stone-50 border-stone-200 text-stone-500'
                            }`}
                          >
                            {ap.autoTakeProfit ? '✓ Take-Profit >40%' : 'Take-Profit Off'}
                          </button>
                        </div>

                        {ap.lastSummary && (
                          <div className="text-[10px] text-emerald-800 bg-emerald-50/70 border border-emerald-200 rounded-lg px-2 py-1">
                            {ap.lastSummary}
                          </div>
                        )}
                      </div>

                      {/* 2. Penasehat Pribadi */}
                      <div className="bg-white border border-stone-200 rounded-2xl p-2.5 space-y-1.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-800">
                          Penasehat Pribadi ({hired.length}/3)
                        </div>
                        <div className="space-y-1">
                          {ADVISOR_CATALOG.map((adv) => {
                            const active = hired.includes(adv.id);
                            return (
                              <div
                                key={adv.id}
                                className={`rounded-xl border px-2 py-1.5 flex items-center justify-between gap-2 ${
                                  active ? 'bg-emerald-50/50 border-emerald-200' : 'bg-[#FAF7F0] border-stone-200'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-stone-900 truncate">{adv.title}</div>
                                  <div className="text-[10px] text-stone-600 truncate">{adv.perkShort}</div>
                                </div>
                                <button
                                  onClick={() => setGame((g) => (g ? togglePersonalAdvisor(g, adv.id) : g))}
                                  className={`px-2 py-1 rounded-lg text-[10px] font-semibold shrink-0 tabular-nums ${
                                    active
                                      ? 'bg-rose-50 border border-rose-200 text-rose-800'
                                      : 'bg-stone-900 text-white hover:bg-stone-800'
                                  }`}
                                >
                                  {active ? 'Lepas' : `${formatMoney(adv.annualFee)}/thn`}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                        {hired.includes('legal_counsel') && (
                          <div className="flex items-center justify-between gap-2 rounded-xl bg-amber-50/70 border border-amber-200 px-2.5 py-1.5">
                            <span className="text-[10px] text-amber-950 font-medium">
                              {character.hasPrenup
                                ? '✓ Prenup aktif — aset bebas gono-gini'
                                : 'Sahkan Prenup untuk lindungi aset dari gono-gini'}
                            </span>
                            {!character.hasPrenup && (
                              <button
                                onClick={() => setGame((g) => (g ? signPrenupAgreement(g) : g))}
                                className="px-2 py-0.5 rounded-lg bg-stone-900 text-white text-[10px] font-semibold shrink-0"
                              >
                                Sahkan
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {/* 3. Angel Investing (Startup) & Kredit Bank */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="bg-white border border-stone-200 rounded-2xl p-2.5 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-800">
                              Angel Investing ({(character.angelInvestments ?? []).length}/3)
                            </span>
                            <span className="text-[10px] text-stone-500">IPO 3.5–7.5×</span>
                          </div>
                          {(character.angelInvestments ?? []).map((inv) => (
                            <div key={inv.id} className="text-[10px] bg-[#FAF7F0] border border-stone-200 rounded-lg px-2 py-1 flex justify-between">
                              <span className="font-medium text-stone-800 truncate">{inv.startupName} ({inv.sector})</span>
                              <span className="text-stone-600 tabular-nums shrink-0">{formatMoney(inv.invested)} · {inv.yearsLeft}th</span>
                            </div>
                          ))}
                          <div className="grid grid-cols-3 gap-1">
                            {[15000, 50000, 100000].map((amt) => (
                              <button
                                key={amt}
                                disabled={character.money < amt || (character.angelInvestments ?? []).length >= 3}
                                onClick={() => setGame((g) => (g ? investAngelStartup(g, amt) : g))}
                                className="py-1 rounded-lg bg-[#B91C1C] text-white text-[10px] font-semibold disabled:opacity-40 tabular-nums"
                              >
                                +{formatMoney(amt)}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="bg-white border border-stone-200 rounded-2xl p-2.5 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-800">
                              Kredit Bank (8%/thn)
                            </span>
                            <span className="text-[11px] font-semibold text-rose-700 tabular-nums">
                              Utang: {formatMoney(character.bankLoan?.principal ?? 0)}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {[25000, 100000].map((amt) => (
                              <button
                                key={amt}
                                onClick={() => setGame((g) => (g ? bankLoanAction(g, 'borrow', amt) : g))}
                                className="flex-1 py-1 px-2 rounded-lg bg-stone-900 text-white text-[10px] font-semibold tabular-nums"
                              >
                                Pinjam {formatMoney(amt)}
                              </button>
                            ))}
                            {(character.bankLoan?.principal ?? 0) > 0 && (
                              <button
                                onClick={() =>
                                  setGame((g) =>
                                    g ? bankLoanAction(g, 'repay', character.bankLoan?.principal ?? 0) : g
                                  )
                                }
                                className="w-full py-1 px-2 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 text-[10px] font-semibold tabular-nums"
                              >
                                Lunasi ({formatMoney(character.bankLoan?.principal ?? 0)})
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {subPage === 'empire' && (() => {
                  const emp = character.endgameEmpire ?? {
                    ownsMediaEmpire: false,
                    kingmakerYearsLeft: 0,
                    megaprojects: [],
                    takeoversCompleted: 0,
                    antitrustScrutiny: 0,
                  };
                  return (
                    <div className="space-y-2">
                      {/* Status Miliarder & Ujian Antimonopoli */}
                      <div className="bg-white border border-stone-200 rounded-2xl p-2.5 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-800">
                            Status Imperium &amp; Ujian Miliarder
                          </span>
                          <span className="text-[10px] font-semibold text-amber-800 tabular-nums">
                            Takeover: {emp.takeoversCompleted}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                          <div className="rounded-xl bg-[#FAF7F0] border border-stone-200 px-2.5 py-1.5">
                            <div className="text-[10px] text-stone-500">Sorotan Antimonopoli</div>
                            <div className={`font-semibold tabular-nums ${emp.antitrustScrutiny >= 60 ? 'text-rose-700' : 'text-stone-900'}`}>
                              {emp.antitrustScrutiny}% {emp.antitrustScrutiny >= 75 ? '· Rawan Denda!' : ''}
                            </div>
                          </div>
                          <div className="rounded-xl bg-[#FAF7F0] border border-stone-200 px-2.5 py-1.5 flex items-center justify-between gap-1.5">
                            <div className="min-w-0">
                              <div className="text-[10px] text-stone-500">Wealth Tax</div>
                              <div className="font-semibold text-stone-900 tabular-nums truncate">
                                {emp.wealthTaxDisabled
                                  ? 'Nonaktif'
                                  : emp.wealthTaxPaidLastYear
                                    ? `-${formatMoney(emp.wealthTaxPaidLastYear)}`
                                    : '$0'}
                              </div>
                            </div>
                            <button
                              onClick={() => setGame((g) => (g ? toggleWealthTax(g) : g))}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold shrink-0 border ${
                                emp.wealthTaxDisabled
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                  : 'bg-rose-50 border-rose-200 text-rose-800'
                              }`}
                            >
                              {emp.wealthTaxDisabled ? 'Aktifkan' : 'Matikan'}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* 1. Konglomerasi Media & Kingmaker */}
                      <div className="bg-white border border-stone-200 rounded-2xl p-2.5 space-y-1.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-800">
                          Shadow Oligarch: Media &amp; Kingmaker
                        </div>
                        <div className="rounded-xl bg-[#FAF7F0] border border-stone-200 p-2 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-stone-900 truncate">Konglomerasi Media Nasional</div>
                              <div className="text-[10px] text-stone-500 truncate">Bungkam Heat/Antimonopoli &amp; kendalikan opini publik</div>
                            </div>
                            {!emp.ownsMediaEmpire ? (
                              <button
                                disabled={character.money < MEDIA_EMPIRE_COST}
                                onClick={() => setGame((g) => (g ? acquireMediaEmpire(g) : g))}
                                className="px-2 py-1 rounded-lg bg-[#B91C1C] text-white text-[10px] font-semibold disabled:opacity-40 shrink-0 tabular-nums"
                              >
                                {formatMoney(MEDIA_EMPIRE_COST)}
                              </button>
                            ) : (
                              <span className="text-[10px] font-semibold text-emerald-700 shrink-0">✓ Dimiliki</span>
                            )}
                          </div>
                          {emp.ownsMediaEmpire && (
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                onClick={() => setGame((g) => (g ? mediaEmpireAction(g, 'suppress_heat') : g))}
                                className="py-1 px-2 rounded-lg bg-stone-900 text-white text-[10px] font-semibold"
                              >
                                Bungkam Isu (-Heat &amp; Antimonopoli)
                              </button>
                              <button
                                onClick={() => setGame((g) => (g ? mediaEmpireAction(g, 'shape_opinion') : g))}
                                className="py-1 px-2 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 text-[10px] font-semibold"
                              >
                                Kampanye Citra (+8 Rep)
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="rounded-xl bg-[#FAF7F0] border border-stone-200 p-2 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-stone-900 truncate">
                              Kingmaker Politik {emp.kingmakerYearsLeft > 0 ? `(${emp.kingmakerAllyName})` : ''}
                            </div>
                            <div className="text-[10px] text-stone-500 truncate">
                              {emp.kingmakerYearsLeft > 0
                                ? `Aktif ${emp.kingmakerYearsLeft} thn · Diskon Wealth Tax 50% & perisai Antimonopoli`
                                : 'Danai kandidat elit (4 thn): potong Wealth Tax 50% & redam Antimonopoli'}
                            </div>
                          </div>
                          <button
                            disabled={emp.kingmakerYearsLeft > 0 || character.money < KINGMAKER_COST}
                            onClick={() => setGame((g) => (g ? sponsorKingmakerCandidate(g) : g))}
                            className="px-2 py-1 rounded-lg bg-stone-900 text-white text-[10px] font-semibold disabled:opacity-40 shrink-0 tabular-nums"
                          >
                            {emp.kingmakerYearsLeft > 0 ? `${emp.kingmakerYearsLeft} thn` : formatMoney(KINGMAKER_COST)}
                          </button>
                        </div>
                      </div>

                      {/* 2. Megaproyek Peradaban */}
                      <div className="bg-white border border-stone-200 rounded-2xl p-2.5 space-y-1.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-800">
                          Megaproyek Peradaban (Diwariskan)
                        </div>
                        <div className="space-y-1.5">
                          {MEGAPROJECT_CATALOG.map((mp) => {
                            const prog = emp.megaprojects.find((x) => x.id === mp.id);
                            return (
                              <div key={mp.id} className="rounded-xl bg-[#FAF7F0] border border-stone-200 px-2.5 py-1.5 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-stone-900 truncate">{mp.name}</div>
                                  <div className="text-[10px] text-stone-500 truncate">{mp.perkSummary}</div>
                                </div>
                                {prog ? (
                                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg shrink-0 ${prog.completed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}`}>
                                    {prog.completed ? '✓ Beroperasi' : `Sisa ${prog.yearsRemaining} thn`}
                                  </span>
                                ) : (
                                  <button
                                    disabled={character.money < mp.cost}
                                    onClick={() => setGame((g) => (g ? startMegaproject(g, mp.id) : g))}
                                    className="px-2 py-1 rounded-lg bg-[#B91C1C] text-white text-[10px] font-semibold disabled:opacity-40 shrink-0 tabular-nums"
                                  >
                                    {formatMoney(mp.cost)}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* 3. Kemitraan & Bantu Negara (Spend Money Produktif -> Tetap Jadi Uang) */}
                      <div className="bg-white border border-stone-200 rounded-2xl p-2.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-800">
                            Kemitraan &amp; Bantu Negara ({(emp.stateContracts ?? []).length}/6)
                          </span>
                          <span className="text-[10px] text-emerald-700 font-semibold">Bantu Negara · Tetap Cuan</span>
                        </div>

                        {(emp.stateContracts ?? []).length > 0 && (
                          <div className="space-y-1">
                            {(emp.stateContracts ?? []).map((ct) => (
                              <div key={ct.id} className="rounded-lg bg-emerald-50/60 border border-emerald-200 px-2 py-1 flex items-center justify-between gap-2 text-[10px]">
                                <div className="min-w-0">
                                  <div className="font-semibold text-stone-900 truncate">{ct.title}</div>
                                  <div className="text-stone-500 truncate">{ct.countryName} · sisa {ct.yearsLeft} thn</div>
                                </div>
                                <span className="font-semibold text-emerald-800 shrink-0 tabular-nums">
                                  +{formatMoney(ct.annualReturn)}/thn
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Dana Talangan / Obligasi Negara */}
                        <div className="rounded-xl bg-[#FAF7F0] border border-stone-200 p-2 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-stone-900">Dana Talangan {country.name}</span>
                            <span className="text-[10px] text-stone-500">9%/thn · 5 thn · Pokok kembali</span>
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            {[25000000, 100000000, 300000000].map((amt) => (
                              <button
                                key={amt}
                                disabled={character.money < amt}
                                onClick={() => setGame((g) => (g ? bailoutCountry(g, amt) : g))}
                                className="py-1 rounded-lg bg-stone-900 text-white text-[10px] font-semibold disabled:opacity-40 tabular-nums"
                              >
                                {formatMoney(amt)}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Proyek Infrastruktur KPBU (PPP) */}
                        <div className="space-y-1">
                          {PPP_INFRA_CATALOG.map((ppp) => (
                            <div key={ppp.id} className="rounded-xl bg-[#FAF7F0] border border-stone-200 px-2 py-1.5 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-stone-900 truncate">{ppp.name}</div>
                                <div className="text-[10px] text-stone-500 truncate">{ppp.perkSummary}</div>
                              </div>
                              <button
                                disabled={character.money < ppp.cost}
                                onClick={() => setGame((g) => (g ? investPPPInfrastructure(g, ppp.id) : g))}
                                className="px-2 py-1 rounded-lg bg-[#B91C1C] text-white text-[10px] font-semibold disabled:opacity-40 shrink-0 tabular-nums"
                              >
                                {formatMoney(ppp.cost)}
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* Pinjaman Antarnegara */}
                        <div className="rounded-xl bg-[#FAF7F0] border border-stone-200 p-2 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-stone-900">Pinjaman Antarnegara ($100M)</span>
                            <span className="text-[10px] text-stone-500">12%/thn · 5 thn</span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {Object.values(countries)
                              .filter((c) => c.id !== country.id)
                              .slice(0, 4)
                              .map((tc) => (
                                <button
                                  key={tc.id}
                                  disabled={character.money < 100000000}
                                  onClick={() => setGame((g) => (g ? lendToForeignCountry(g, tc.id, 100000000) : g))}
                                  className="px-2 py-1 rounded-lg bg-white border border-stone-300 hover:border-stone-800 text-stone-800 text-[10px] font-semibold disabled:opacity-40"
                                >
                                  {tc.flag} {tc.name}
                                </button>
                              ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {subPage === 'forbes' && (() => {
                  const rankData = getForbesRankings(game, forbesScope);
                  const globalData = forbesScope === 'global' ? rankData : getForbesRankings(game, 'global');
                  const allDynasties = game.forbesDynasties ?? [];
                  const selectedDyn = selectedTycoonId ? allDynasties.find((d) => d.id === selectedTycoonId) ?? null : null;
                  return (
                    <div className="space-y-2">
                      {/* Kartu Net Worth & Peringkat Anda (Light Editorial Theme) */}
                      <div className="bg-white border border-stone-200 rounded-2xl p-2.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                            Apex / Forbes Wealth Index
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 tabular-nums">
                            #{rankData.playerRank} {forbesScope === 'national' ? 'Nasional' : 'Global'} · #{globalData.playerRank} Dunia
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between gap-2 bg-[#FAF7F0] border border-stone-200 rounded-xl px-2.5 py-1.5">
                          <div>
                            <div className="text-[10px] text-stone-500">Total Net Worth Anda</div>
                            <div className="text-base font-semibold text-stone-900 tabular-nums">
                              {formatMoney(rankData.playerNetWorth)}
                            </div>
                          </div>
                          {rankData.gapToNext !== null ? (
                            <div className="text-right text-[10px] text-stone-500 tabular-nums">
                              <div>Ke #{rankData.playerRank - 1}</div>
                              <div className="font-semibold text-emerald-800">+{formatMoney(rankData.gapToNext)}</div>
                            </div>
                          ) : (
                            <span className="text-[11px] font-semibold text-amber-700">👑 #1 Terkaya!</span>
                          )}
                        </div>
                        {/* Aksi Dunia Elit */}
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            onClick={() => setGame((g) => (g ? forbesEliteAction(g, 'global_forum') : g))}
                            className="px-1.5 py-1 rounded-lg bg-[#FAF7F0] border border-stone-200 hover:border-stone-500 text-stone-800 text-[10px] font-semibold text-center transition"
                          >
                            Forum ($15K)
                          </button>
                          <button
                            onClick={() => setGame((g) => (g ? forbesEliteAction(g, 'philanthropy') : g))}
                            className="px-1.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 hover:border-emerald-500 text-emerald-900 text-[10px] font-semibold text-center transition"
                          >
                            Filantropi (-Heat)
                          </button>
                          <button
                            onClick={() => setGame((g) => (g ? forbesEliteAction(g, 'political_patron') : g))}
                            className="px-1.5 py-1 rounded-lg bg-amber-50 border border-amber-200 hover:border-amber-500 text-amber-950 text-[10px] font-semibold text-center transition"
                          >
                            Patron ($40K)
                          </button>
                        </div>
                      </div>

                      {/* Leaderboard Dinasti Orang Terkaya */}
                      <div className="bg-white border border-stone-200 rounded-2xl p-2.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-800">
                            Daftar Dinasti Terkaya
                          </span>
                          <div className="flex rounded-lg bg-stone-100 p-0.5 text-[10px] font-semibold">
                            <button
                              onClick={() => setForbesScope('national')}
                              className={`px-2 py-0.5 rounded-md transition ${forbesScope === 'national' ? 'bg-stone-900 text-white' : 'text-stone-600'}`}
                            >
                              Nasional
                            </button>
                            <button
                              onClick={() => setForbesScope('global')}
                              className={`px-2 py-0.5 rounded-md transition ${forbesScope === 'global' ? 'bg-stone-900 text-white' : 'text-stone-600'}`}
                            >
                              Global
                            </button>
                          </div>
                        </div>

                        <div className="divide-y divide-stone-100">
                          {rankData.entries.map((entry, idx) => (
                            <button
                              key={entry.id}
                              disabled={entry.isPlayer}
                              onClick={() => entry.dynasty && setSelectedTycoonId(entry.dynasty.id)}
                              className={`w-full text-left py-1.5 flex items-center justify-between gap-2 transition ${
                                entry.isPlayer
                                  ? 'bg-amber-50/70 -mx-1.5 px-1.5 rounded-lg'
                                  : 'hover:bg-stone-50'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`w-5 text-[11px] font-bold tabular-nums shrink-0 ${
                                    idx === 0 ? 'text-amber-600' : idx <= 2 ? 'text-stone-900' : 'text-stone-400'
                                  }`}
                                >
                                  #{idx + 1}
                                </span>
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-stone-900 truncate flex items-center gap-1">
                                    <span className="truncate">{entry.leaderName}</span>
                                    <span className="text-[9px] font-semibold px-1 py-0.5 rounded bg-stone-100 text-stone-600 shrink-0">
                                      Gen {entry.generation}
                                    </span>
                                    {entry.isPlayer && (
                                      <span className="text-[9px] font-semibold px-1 py-0.5 rounded bg-amber-200 text-amber-950 shrink-0">
                                        Anda
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-stone-500 truncate">
                                    {entry.companyName} · {entry.sector}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="text-xs font-semibold text-emerald-800 tabular-nums">
                                  {formatMoney(entry.netWorth)}
                                </div>
                                {!entry.isPlayer && (
                                  <div className="text-[9px] text-stone-400">
                                    {entry.status === 'rising' ? '▲ Naik' : entry.status === 'strained' ? '▼ Tertekan' : '● Stabil'} · Histori →
                                  </div>
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Arsip Dinasti yang Tumbang (Fallen Tycoons) */}
                      {rankData.fallen.length > 0 && (
                        <details className="bg-rose-50/60 border border-rose-200 rounded-2xl p-3">
                          <summary className="text-[11px] font-semibold uppercase tracking-wider text-rose-900 cursor-pointer select-none">
                            Arsip Dinasti yang Tumbang ({rankData.fallen.length})
                          </summary>
                          <div className="mt-2 space-y-1.5">
                            {rankData.fallen.map((fd) => (
                              <button
                                key={fd.id}
                                onClick={() => setSelectedTycoonId(fd.id)}
                                className="w-full text-left rounded-xl bg-white border border-rose-200 p-2 space-y-0.5 hover:border-rose-500"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-stone-900">
                                    Dinasti {fd.familyName} ({fd.companyName})
                                  </span>
                                  <span className="text-[10px] text-rose-700 font-semibold tabular-nums">
                                    Tumbang {fd.fallenYear ?? '—'}
                                  </span>
                                </div>
                                <div className="text-[10px] text-rose-800 leading-snug">
                                  {fd.fallReason}
                                </div>
                              </button>
                            ))}
                          </div>
                        </details>
                      )}

                      {/* Modal Profil & History Kekayaan Dinasti */}
                      {selectedDyn && (
                        <BottomSheet
                          onClose={() => setSelectedTycoonId(null)}
                          zIndexClass="z-[60]"
                          sheetClassName="p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-800">
                                Dinasti {selectedDyn.familyName} · Generasi ke-{selectedDyn.generation}
                              </div>
                              <h3 className="text-base font-semibold text-stone-900">
                                {selectedDyn.currentLeader} ({selectedDyn.age} thn)
                              </h3>
                              <div className="text-xs text-stone-600">
                                {selectedDyn.companyName} · {selectedDyn.sector}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-sm font-bold text-emerald-800 tabular-nums">
                                {formatMoney(selectedDyn.netWorth)}
                              </div>
                              <div className="text-[10px] text-stone-500 tabular-nums">
                                Puncak: {formatMoney(selectedDyn.peakNetWorth)}
                              </div>
                            </div>
                          </div>

                          <div className="rounded-xl bg-[#FAF7F0] border border-stone-200 p-2.5 text-[11px] text-stone-700 leading-relaxed">
                            <strong>Asal-Usul Kekayaan:</strong> {selectedDyn.originStory}
                          </div>

                          {selectedDyn.status === 'fallen' && selectedDyn.fallReason && (
                            <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-[11px] text-rose-900">
                              <strong>Penyebab Kejatuhan ({selectedDyn.fallenYear}):</strong> {selectedDyn.fallReason}
                            </div>
                          )}

                          <div className="space-y-1.5">
                            <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                              Sejarah &amp; Jejak Kekayaan
                            </div>
                            <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
                              {selectedDyn.history.map((h, i) => (
                                <div
                                  key={`${h.year}_${i}`}
                                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] ${
                                    h.tone === 'neg'
                                      ? 'bg-rose-50/70 border-rose-200 text-rose-950'
                                      : h.tone === 'pos'
                                        ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                                        : 'bg-white border-stone-200 text-stone-700'
                                  }`}
                                >
                                  <div className="font-semibold">
                                    {h.year} · {h.title}
                                  </div>
                                  <div className="text-[10px] leading-snug opacity-90">{h.detail}</div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {selectedDyn.status !== 'fallen' && (
                            <div className="space-y-1.5 pt-1">
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => {
                                    setGame((g) => (g ? forbesInteract(g, selectedDyn.id, 'joint_venture') : g));
                                    setSelectedTycoonId(null);
                                  }}
                                  className="py-2 px-3 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800"
                                >
                                  Ajak Patungan ($35K)
                                </button>
                                <button
                                  onClick={() => {
                                    setGame((g) => (g ? forbesInteract(g, selectedDyn.id, 'vip_connect') : g));
                                    setSelectedTycoonId(null);
                                  }}
                                  className="py-2 px-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs font-semibold"
                                >
                                  + Kolega VIP ($12K)
                                </button>
                              </div>
                              <button
                                disabled={character.money < Math.max(50000000, Math.round(selectedDyn.netWorth * 0.65))}
                                onClick={() => {
                                  setGame((g) => (g ? hostileTakeoverDynasty(g, selectedDyn.id) : g));
                                  setSelectedTycoonId(null);
                                }}
                                className="w-full py-2 px-3 rounded-xl bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B] disabled:opacity-40 tabular-nums"
                              >
                                Hostile Takeover ({formatMoney(Math.max(50000000, Math.round(selectedDyn.netWorth * 0.65)))})
                              </button>
                            </div>
                          )}
                        </BottomSheet>
                      )}
                    </div>
                  );
                })()}

                {subPage === 'lifestyle_assets' && (() => {
                  const prof = getPrestigeProfile(character);
                  const owned = character.ownedLifestyleAssets ?? [];
                  return (
                    <div className="space-y-3">
                      <div className="bg-white border border-stone-300 rounded-2xl p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-700">Prestise & Citra Gaya Hidup</h2>
                            <div className="text-sm font-semibold text-stone-900 mt-0.5 truncate">{prof.lifestyleLabel}</div>
                          </div>
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 whitespace-nowrap shrink-0">
                            Prestise {prof.prestige}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-stone-200 overflow-hidden">
                          <div className="h-full bg-amber-600" style={{ width: `${prof.prestige}%` }} />
                        </div>
                        <div className="flex flex-wrap gap-2 text-[11px] text-stone-600">
                          <span>Biaya perawatan/thn: <strong>{formatMoney(prof.annualMaintenance)}</strong></span>
                          <span>· Skor Hedon: <strong>{prof.hedonScore}</strong></span>
                        </div>
                        {prof.lhkpnRisk && (
                          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-[11px] text-rose-800">
                            <strong>Sorotan LHKPN!</strong> Sebagai pejabat publik, kepemilikan aset mewah berlebihan memicu kecurigaan korupsi (Heat naik, Acceptance turun).
                          </div>
                        )}
                      </div>

                      {owned.length > 0 && (
                        <div className="bg-white border border-stone-300 rounded-2xl p-4 space-y-2">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
                            Aset Dimiliki ({owned.length})
                          </h3>
                          <div className="space-y-1.5">
                            {owned.map((a) => (
                              <div key={a.id} className="rounded-xl border border-stone-200 bg-[#FAF7F0] px-3 py-2 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="text-xs font-medium text-stone-900 truncate">{a.name}</div>
                                  <div className="text-[11px] text-stone-600">
                                    Nilai: <strong>{formatMoney(a.currentValue)}</strong> · Perawatan {formatMoney(a.annualMaintenance)}/thn
                                  </div>
                                </div>
                                <button
                                  onClick={() => setGame((g) => (g ? sellLifestyleAsset(g, a.id) : g))}
                                  className="px-2.5 py-1 rounded-lg bg-stone-900 text-white text-[11px] font-semibold whitespace-nowrap shrink-0"
                                >
                                  Jual ({formatMoney(Math.round(a.currentValue * 0.94))})
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="bg-white border border-stone-300 rounded-2xl p-4 space-y-2.5">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
                          Katalog Properti, Kendaraan & Barang Mewah
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {LIFESTYLE_ASSETS.map((a) => (
                            <div key={a.id} className="rounded-xl border border-stone-200 bg-[#FAF7F0] p-2.5 space-y-1.5 flex flex-col justify-between">
                              <div>
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="text-xs font-medium text-stone-900 truncate">{a.name}</span>
                                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 whitespace-nowrap shrink-0">
                                    +{a.prestigeBonus} Prestise
                                  </span>
                                </div>
                                <div className="text-[11px] text-stone-600 mt-0.5">{a.description}</div>
                                <div className="text-[10px] text-stone-500 mt-0.5">
                                  Perawatan {formatMoney(a.annualMaintenance)}/thn · Hedon +{a.hedonScore}
                                </div>
                              </div>
                              <button
                                disabled={character.money < a.price || character.age < 18}
                                onClick={() => setGame((g) => (g ? buyLifestyleAsset(g, a.id) : g))}
                                className="w-full py-1.5 rounded-lg bg-[#B91C1C] text-white text-[11px] font-semibold hover:bg-[#991B1B] disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                Beli · {formatMoney(a.price)}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {subPage === 'cashflow' && (
                  <div className="space-y-2">
                <div className="bg-white border border-stone-200 rounded-2xl p-2.5 space-y-1.5">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-700">Gaya Hidup</h2>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['frugal', 'balanced', 'luxury'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() =>
                          setGame((g) => (g ? { ...g, character: { ...g.character, lifestyle: lvl } } : g))
                        }
                        className={`py-1.5 rounded-xl border text-xs font-semibold transition ${
                          character.lifestyle === lvl
                            ? 'bg-stone-900 text-amber-100 border-stone-900'
                            : 'bg-[#FAF7F0] text-stone-700 border-stone-200'
                        }`}
                      >
                        {lvl === 'frugal' ? 'Hemat' : lvl === 'balanced' ? 'Seimbang' : 'Mewah'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* COMPLETE CASH FLOW BREAKDOWN + MULTI-YEAR HISTORY */}
                {game.lastCashFlow && (
                  <div className="bg-white border border-stone-200 rounded-2xl p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-700">
                        Arus Kas {game.lastCashFlow.year ? `(${game.lastCashFlow.year})` : 'Terakhir'}
                      </h2>
                      <span
                        className={`text-xs font-semibold tabular-nums shrink-0 ${
                          game.lastCashFlow.netCashFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        Bersih: {game.lastCashFlow.netCashFlow >= 0 ? '+' : '-'}
                        {formatMoney(Math.abs(game.lastCashFlow.netCashFlow))}
                      </span>
                    </div>
                    {game.lastCashFlow.openingBalance !== undefined && game.lastCashFlow.closingBalance !== undefined && (
                      <div className="flex items-center justify-between text-[11px] bg-[#FAF7F0] border border-stone-200 rounded-lg px-2.5 py-1 text-stone-600 tabular-nums">
                        <span>Awal: {formatMoney(game.lastCashFlow.openingBalance)}</span>
                        <span>→</span>
                        <span className="font-semibold text-stone-900">Akhir: {formatMoney(game.lastCashFlow.closingBalance)}</span>
                      </div>
                    )}
                    <div className="space-y-1 text-xs">
                      {game.lastCashFlow.grossSalary > 0 && (
                        <div className="flex justify-between">
                          <span className="text-stone-500">Gaji Kotor</span>
                          <span className="font-medium text-emerald-700 tabular-nums">
                            +{formatMoney(game.lastCashFlow.grossSalary)}
                          </span>
                        </div>
                      )}
                      {game.lastCashFlow.taxPaid > 0 && (
                        <div className="flex justify-between">
                          <span className="text-stone-500">Pajak Penghasilan</span>
                          <span className="font-medium text-rose-700 tabular-nums">
                            -{formatMoney(game.lastCashFlow.taxPaid)}
                          </span>
                        </div>
                      )}
                      {(game.lastCashFlow.businessNet ?? 0) !== 0 && (
                        <div className="flex justify-between">
                          <span className="text-stone-500">Laba/Rugi Bisnis Pribadi</span>
                          <span
                            className={`font-medium tabular-nums ${
                              (game.lastCashFlow.businessNet ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {(game.lastCashFlow.businessNet ?? 0) >= 0 ? '+' : '-'}
                            {formatMoney(Math.abs(game.lastCashFlow.businessNet ?? 0))}
                          </span>
                        </div>
                      )}
                      {game.lastCashFlow.sideHustleIncome > 0 && (
                        <div className="flex justify-between">
                          <span className="text-stone-500">Side Hustle</span>
                          <span className="font-medium text-emerald-700 tabular-nums">
                            +{formatMoney(game.lastCashFlow.sideHustleIncome)}
                          </span>
                        </div>
                      )}
                      {game.lastCashFlow.investmentYield > 0 && (
                        <div className="flex justify-between">
                          <span className="text-stone-500">Dividen / Sewa Aset</span>
                          <span className="font-medium text-emerald-700 tabular-nums">
                            +{formatMoney(game.lastCashFlow.investmentYield)}
                          </span>
                        </div>
                      )}
                      {game.lastCashFlow.parentAllowance > 0 && (
                        <div className="flex justify-between">
                          <span className="text-stone-500">Uang Jajan Orang Tua</span>
                          <span className="font-medium text-emerald-700 tabular-nums">
                            +{formatMoney(game.lastCashFlow.parentAllowance)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-stone-500">Biaya Hidup ({character.lifestyle})</span>
                        <span className="font-medium text-rose-700 tabular-nums">
                          -{formatMoney(game.lastCashFlow.livingCost)}
                        </span>
                      </div>
                      {(game.lastCashFlow.assetMaintenance ?? 0) < 0 && (
                        <div className="flex justify-between">
                          <span className="text-stone-500">Perawatan Aset &amp; Keamanan</span>
                          <span className="font-medium text-rose-700 tabular-nums">
                            -{formatMoney(Math.abs(game.lastCashFlow.assetMaintenance ?? 0))}
                          </span>
                        </div>
                      )}
                      {(game.lastCashFlow.otherNetDelta ?? 0) !== 0 && (
                        <div className="flex justify-between">
                          <span className="text-stone-500">Aksi / Belanja / Event</span>
                          <span
                            className={`font-medium tabular-nums ${
                              (game.lastCashFlow.otherNetDelta ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {(game.lastCashFlow.otherNetDelta ?? 0) >= 0 ? '+' : '-'}
                            {formatMoney(Math.abs(game.lastCashFlow.otherNetDelta ?? 0))}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* RIWAYAT ARUS KAS MULTI-TAHUN */}
                    {(game.cashFlowHistory ?? []).length > 1 && (
                      <details className="rounded-xl border border-stone-200 bg-[#FAF7F0] p-2">
                        <summary className="text-[11px] font-semibold text-stone-700 cursor-pointer select-none">
                          Riwayat Arus Kas ({(game.cashFlowHistory ?? []).length} Tahun)
                        </summary>
                        <div className="mt-1.5 space-y-1">
                          {(game.cashFlowHistory ?? []).map((cf, i) => (
                            <details
                              key={`${cf.year ?? i}_${i}`}
                              className="rounded-lg bg-white border border-stone-200 px-2 py-1"
                            >
                              <summary className="flex items-center justify-between text-[11px] cursor-pointer select-none tabular-nums">
                                <span className="font-medium text-stone-800">
                                  {cf.year ?? '—'} (Usia {cf.age ?? '—'})
                                </span>
                                <span
                                  className={`font-semibold ${
                                    cf.netCashFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'
                                  }`}
                                >
                                  {cf.netCashFlow >= 0 ? '+' : '-'}{formatMoney(Math.abs(cf.netCashFlow))}
                                </span>
                              </summary>
                              <div className="mt-1 pt-1 border-t border-stone-100 space-y-0.5 text-[10px] text-stone-600 tabular-nums">
                                {cf.openingBalance !== undefined && cf.closingBalance !== undefined && (
                                  <div className="flex justify-between text-stone-500">
                                    <span>Saldo</span>
                                    <span>
                                      {formatMoney(cf.openingBalance)} → {formatMoney(cf.closingBalance)}
                                    </span>
                                  </div>
                                )}
                                {cf.netSalary > 0 && (
                                  <div className="flex justify-between">
                                    <span>Gaji Bersih</span>
                                    <span className="text-emerald-700">+{formatMoney(cf.netSalary)}</span>
                                  </div>
                                )}
                                {(cf.businessNet ?? 0) !== 0 && (
                                  <div className="flex justify-between">
                                    <span>Bisnis Pribadi</span>
                                    <span className={(cf.businessNet ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                                      {(cf.businessNet ?? 0) >= 0 ? '+' : '-'}{formatMoney(Math.abs(cf.businessNet ?? 0))}
                                    </span>
                                  </div>
                                )}
                                {cf.sideHustleIncome > 0 && (
                                  <div className="flex justify-between">
                                    <span>Side Hustle</span>
                                    <span className="text-emerald-700">+{formatMoney(cf.sideHustleIncome)}</span>
                                  </div>
                                )}
                                {cf.investmentYield > 0 && (
                                  <div className="flex justify-between">
                                    <span>Dividen/Investasi</span>
                                    <span className="text-emerald-700">+{formatMoney(cf.investmentYield)}</span>
                                  </div>
                                )}
                                <div className="flex justify-between">
                                  <span>Biaya Hidup</span>
                                  <span className="text-rose-700">-{formatMoney(cf.livingCost)}</span>
                                </div>
                                {(cf.assetMaintenance ?? 0) < 0 && (
                                  <div className="flex justify-between">
                                    <span>Perawatan Aset</span>
                                    <span className="text-rose-700">-{formatMoney(Math.abs(cf.assetMaintenance ?? 0))}</span>
                                  </div>
                                )}
                                {(cf.otherNetDelta ?? 0) !== 0 && (
                                  <div className="flex justify-between">
                                    <span>Aksi / Event / Belanja</span>
                                    <span className={(cf.otherNetDelta ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                                      {(cf.otherNetDelta ?? 0) >= 0 ? '+' : '-'}{formatMoney(Math.abs(cf.otherNetDelta ?? 0))}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </details>
                          ))}
                        </div>
                      </details>
                    )}

                    {game.lastCashFlow.netCashFlow < 0 && (
                      <p className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5 font-medium">
                        Arus kas negatif! Cek rincian pos di atas, ubah gaya hidup ke <strong>Hemat</strong>, atau bangun <strong>Bisnis Pribadi</strong>.
                      </p>
                    )}
                  </div>
                )}
                  </div>
                )}

                {/* BISNIS PRIBADI DI LUAR PEKERJAAN UTAMA (SUB-HALAMAN SENDIRI) */}
                {subPage === 'businesses' && (() => {
                  const bizList = character.personalBusinesses ?? [];
                  const selectedBiz = selectedBizId ? bizList.find((x) => x.id === selectedBizId) ?? null : null;
                  const isOfficial = character.careerId === 'politician' && character.careerTier >= 2;
                  if (character.age < 18) {
                    return (
                      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-center text-xs text-stone-700">
                        Fitur <strong>Bisnis Pribadi</strong> terbuka mulai usia <strong>18 tahun</strong>.
                      </div>
                    );
                  }
                  return (
                  <div className="bg-white border border-stone-200 rounded-2xl p-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-700">
                        Bisnis Pribadi ({bizList.length}/5)
                      </h2>
                      <span className="text-[10px] text-stone-500">Lv.1–7 · Cabang · IPO · Upgrade</span>
                    </div>

                    {bizList.length > 0 && (
                      <div className="space-y-1.5">
                        {bizList.map((biz) => {
                          const branches = biz.branches ?? 1;
                          return (
                            <div key={biz.id} className="rounded-xl border border-stone-200 bg-[#FAF7F0] p-2 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-stone-900 truncate flex items-center gap-1">
                                    <span className="truncate">{biz.name}{biz.isPublic ? ' Tbk' : ''}</span>
                                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-stone-200 text-stone-700 shrink-0">
                                      Lv.{biz.level}
                                    </span>
                                    <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-white border border-stone-200 text-stone-600 shrink-0">
                                      {branches} cbg
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-stone-500 tabular-nums">
                                    Valuasi {formatMoney(biz.valuation)} · Laba:{' '}
                                    <strong className={biz.lastNetProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                                      {biz.lastNetProfit >= 0 ? '+' : '-'}{formatMoney(Math.abs(biz.lastNetProfit))}
                                    </strong>
                                  </div>
                                </div>
                                <button
                                  onClick={() => setSelectedBizId(biz.id)}
                                  className="px-2.5 py-1 rounded-lg bg-stone-900 text-white text-[10px] font-semibold hover:bg-stone-800 shrink-0"
                                >
                                  Kelola &amp; Upgrade
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {bizList.length < 5 && (
                      <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-2 space-y-1">
                        <div className="text-[11px] font-semibold text-stone-800">
                          Dirikan Bisnis Baru (Rintisan hingga Konglomerasi)
                        </div>
                        <div className="space-y-1">
                          {PERSONAL_BUSINESS_CATALOG.map((def) => (
                            <div
                              key={def.typeId}
                              className="flex items-center justify-between gap-2 rounded-lg bg-white border border-stone-200 px-2 py-1.5"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-medium text-stone-900 truncate">{def.name}</div>
                                <div className="text-[10px] text-stone-500 truncate">{def.description}</div>
                              </div>
                              <button
                                disabled={character.money < def.startupCost}
                                onClick={() => setGame((g) => (g ? startPersonalBusiness(g, def.typeId) : g))}
                                className="px-2 py-1 rounded-lg bg-[#B91C1C] text-white text-[10px] font-semibold hover:bg-[#991B1B] disabled:opacity-40 shrink-0 tabular-nums"
                              >
                                {formatMoney(def.startupCost)}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* MODAL KELOLA & UPGRADE ADVANCED BISNIS */}
                    {selectedBiz && (() => {
                      const up = selectedBiz.upgrades ?? { automation: 0, branding: 0, rnd: 0, legal: 0 };
                      const branches = selectedBiz.branches ?? 1;
                      const expandCost = getBusinessExpandCost(selectedBiz);
                      const branchCost = getBusinessBranchCost(selectedBiz);
                      const saleVal = selectedBiz.isPublic ? Math.round(selectedBiz.valuation * 0.75) : selectedBiz.valuation;
                      const upgradeTracks = [
                        { id: 'upgrade_automation' as const, key: 'automation' as const, label: 'Otomasi & Teknologi', hint: '+10% profit & tekan risiko rugi', max: 5 },
                        { id: 'upgrade_branding' as const, key: 'branding' as const, label: 'Branding & Pasar', hint: '+12% omzet, valuasi & Reputasi', max: 5 },
                        { id: 'upgrade_rnd' as const, key: 'rnd' as const, label: 'R&D / Inovasi', hint: 'Peluang breakthrough laba 1.65×', max: 5 },
                        { id: 'upgrade_legal' as const, key: 'legal' as const, label: 'Divisi Legal & Kepatuhan', hint: 'Tekan Heat & audit LHKPN', max: 3 },
                      ];
                      return (
                        <BottomSheet
                          onClose={() => setSelectedBizId(null)}
                          zIndexClass="z-[60]"
                          sheetClassName="p-3.5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                                Lv.{selectedBiz.level}/7 · {BUSINESS_LEVEL_LABELS[selectedBiz.level]}
                              </div>
                              <h3 className="text-sm font-semibold text-stone-900 truncate">
                                {selectedBiz.name}{selectedBiz.isPublic ? ' Tbk' : ''}
                              </h3>
                              <div className="text-[11px] text-stone-500 tabular-nums">
                                Valuasi {formatMoney(selectedBiz.valuation)} · {branches}/20 Cabang
                              </div>
                            </div>
                            <button
                              onClick={() => setSelectedBizId(null)}
                              className="text-xs px-2 py-0.5 rounded-lg bg-stone-100 text-stone-600"
                            >
                              Tutup
                            </button>
                          </div>

                          {/* Skala, Cabang & IPO */}
                          <div className="grid grid-cols-2 gap-1.5">
                            {selectedBiz.level < 7 ? (
                              <button
                                disabled={character.money < expandCost}
                                onClick={() => setGame((g) => (g ? managePersonalBusiness(g, selectedBiz.id, 'expand') : g))}
                                className="py-1.5 px-2 rounded-xl bg-stone-900 text-white text-[11px] font-semibold disabled:opacity-40 tabular-nums"
                              >
                                Naik ke Lv.{selectedBiz.level + 1} ({formatMoney(expandCost)})
                              </button>
                            ) : (
                              <div className="py-1.5 px-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold text-center">
                                Skala Puncak (Lv.7)
                              </div>
                            )}
                            <button
                              disabled={branches >= 20 || character.money < branchCost}
                              onClick={() => setGame((g) => (g ? managePersonalBusiness(g, selectedBiz.id, 'add_branch') : g))}
                              className="py-1.5 px-2 rounded-xl bg-[#B91C1C] text-white text-[11px] font-semibold disabled:opacity-40 tabular-nums"
                            >
                              {branches >= 20 ? 'Maks 20 Cabang' : `+1 Cabang (${formatMoney(branchCost)})`}
                            </button>
                          </div>

                          {selectedBiz.level >= 5 && !selectedBiz.isPublic && (
                            <button
                              onClick={() => setGame((g) => (g ? managePersonalBusiness(g, selectedBiz.id, 'ipo') : g))}
                              className="w-full py-1.5 px-2.5 rounded-xl bg-emerald-700 text-white text-[11px] font-semibold tabular-nums"
                            >
                              Go Public / IPO (+{formatMoney(Math.round(selectedBiz.valuation * 0.25))} dana segar, lepas 25% saham)
                            </button>
                          )}

                          {/* 4 Divisi Upgrade Advanced */}
                          <div className="space-y-1">
                            <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                              Divisi Upgrade Korporasi
                            </div>
                            {upgradeTracks.map((tr) => {
                              const cur = up[tr.key] ?? 0;
                              const cost = getBusinessUpgradeCost(selectedBiz, tr.key);
                              const maxed = cur >= tr.max;
                              return (
                                <div key={tr.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF7F0] border border-stone-200 px-2.5 py-1.5">
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-stone-900 truncate">
                                      {tr.label} <span className="text-[10px] font-normal text-stone-500">Lv.{cur}/{tr.max}</span>
                                    </div>
                                    <div className="text-[10px] text-stone-500 truncate">{tr.hint}</div>
                                  </div>
                                  <button
                                    disabled={maxed || character.money < cost}
                                    onClick={() => setGame((g) => (g ? managePersonalBusiness(g, selectedBiz.id, tr.id) : g))}
                                    className="px-2 py-1 rounded-lg bg-stone-900 text-white text-[10px] font-semibold disabled:opacity-40 shrink-0 tabular-nums"
                                  >
                                    {maxed ? 'MAX' : formatMoney(cost)}
                                  </button>
                                </div>
                              );
                            })}
                          </div>

                          {/* Operasional & Exit */}
                          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-stone-100">
                            <button
                              onClick={() => setGame((g) => (g ? managePersonalBusiness(g, selectedBiz.id, 'toggle_manager') : g))}
                              className="flex-1 py-1.5 px-2 rounded-lg bg-white border border-stone-300 text-stone-800 text-[10px] font-semibold"
                            >
                              {selectedBiz.managedByPro ? 'Kelola Sendiri' : 'Sewa Manajer (-22%)'}
                            </button>
                            {isOfficial && (
                              <button
                                onClick={() => setGame((g) => (g ? managePersonalBusiness(g, selectedBiz.id, 'toggle_blind_trust') : g))}
                                className={`py-1.5 px-2 rounded-lg border text-[10px] font-semibold ${
                                  selectedBiz.blindTrust
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                    : 'bg-amber-50 border-amber-300 text-amber-900'
                                }`}
                              >
                                {selectedBiz.blindTrust ? '✓ Blind Trust' : 'Blind Trust'}
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setGame((g) => (g ? managePersonalBusiness(g, selectedBiz.id, 'sell') : g));
                                setSelectedBizId(null);
                              }}
                              className="py-1.5 px-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-[10px] font-semibold tabular-nums"
                            >
                              Jual ({formatMoney(saleVal)})
                            </button>
                          </div>
                        </BottomSheet>
                      );
                    })()}
                  </div>
                  );
                })()}

                {/* PORTFOLIO SUMMARY & GAME-STYLE ALLOCATION CHART */}
                {subPage === 'portfolio' && (
                <div className="bg-white border border-stone-200 rounded-2xl p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-700">
                      Ringkasan Portofolio
                    </h2>
                    <span className="text-[11px] font-semibold text-emerald-700 tabular-nums shrink-0">
                      Pasif: +{formatMoney(Math.round(estAnnualYield))}/thn
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-xs">
                    <div className="p-2 rounded-xl bg-[#FAF7F0] border border-stone-200 min-w-0">
                      <span className="text-[10px] text-stone-500 block">Nilai Aset</span>
                      <strong className="text-stone-900 tabular-nums text-xs block truncate">
                        {formatMoney(Math.round(totalPortfolioValue))}
                      </strong>
                    </div>
                    <div className="p-2 rounded-xl bg-[#FAF7F0] border border-stone-200 min-w-0">
                      <span className="text-[10px] text-stone-500 block">Modal Beli</span>
                      <strong className="text-stone-900 tabular-nums text-xs block truncate">
                        {formatMoney(Math.round(totalCostBasis))}
                      </strong>
                    </div>
                    <div className="p-2 rounded-xl bg-[#FAF7F0] border border-stone-200 min-w-0">
                      <span className="text-[10px] text-stone-500 block">Untung / Rugi</span>
                      <strong className={`tabular-nums text-xs block truncate ${totalPL >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {totalPL >= 0 ? '+' : '-'}{formatMoney(Math.abs(Math.round(totalPL)))}
                      </strong>
                      <span className={`text-[10px] font-semibold tabular-nums ${totalPL >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                        ({totalPLPct >= 0 ? '+' : ''}{totalPLPct.toFixed(1)}%)
                      </span>
                    </div>
                  </div>

                  {game.portfolio.length > 0 ? (
                    <div className="space-y-2">
                      {/* Stacked Allocation Bar */}
                      <div className="h-2.5 w-full rounded-full overflow-hidden flex border border-stone-200 bg-stone-100">
                        {game.portfolio.map((h, idx) => {
                          const p = game.marketPrices[h.assetId] ?? h.avgBuyPrice;
                          const pct = totalPortfolioValue > 0 ? ((h.units * p) / totalPortfolioValue) * 100 : 0;
                          return (
                            <div
                              key={h.assetId}
                              style={{ width: `${pct}%` }}
                              className={`${barColors[idx % barColors.length]} h-full transition-all duration-300`}
                              title={`${h.assetId}: ${pct.toFixed(1)}%`}
                            />
                          );
                        })}
                      </div>

                      {/* Detailed Holdings List */}
                      <div className="space-y-1">
                        {game.portfolio.map((h, idx) => {
                          const asset = MARKETS_DATA.find((a) => a.id === h.assetId);
                          const price = game.marketPrices[h.assetId] ?? h.avgBuyPrice;
                          const val = h.units * price;
                          const pl = val - h.units * h.avgBuyPrice;
                          const plPct = h.avgBuyPrice > 0 ? ((price - h.avgBuyPrice) / h.avgBuyPrice) * 100 : 0;
                          return (
                            <div
                              key={h.assetId}
                              className="flex items-center justify-between gap-2 text-xs py-1.5 px-2.5 rounded-xl bg-[#FAF7F0] border border-stone-200"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className={`w-2 h-2 rounded-full shrink-0 ${barColors[idx % barColors.length]}`} />
                                <div className="min-w-0">
                                  <div className="font-semibold text-stone-900 truncate">
                                    {asset?.symbol ?? h.assetId}{' '}
                                    <span className="font-normal text-[11px] text-stone-500">
                                      · {Number(h.units.toFixed(2))} unit
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-stone-500 truncate tabular-nums">
                                    Avg {formatMoney(Math.round(h.avgBuyPrice))}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <div className="text-right">
                                  <div className="font-semibold text-stone-900 tabular-nums">
                                    {formatMoney(Math.round(val))}
                                  </div>
                                  <div className={`text-[10px] font-semibold tabular-nums ${pl >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                                    {pl >= 0 ? '+' : '-'}{formatMoney(Math.abs(Math.round(pl)))} ({plPct >= 0 ? '+' : ''}{plPct.toFixed(1)}%)
                                  </div>
                                </div>
                                <button
                                  onClick={() => setGame((g) => (g ? tradeAsset(g, h.assetId, 'sell', h.units) : g))}
                                  className="px-2 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-[10px] font-semibold hover:border-rose-500 shrink-0"
                                >
                                  Cairkan
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-stone-500 text-center py-1">
                      Belum ada aset dimiliki. Mulai beli instrumen di Bursa saat usia 17+.
                    </p>
                  )}
                </div>
                )}

                {subPage === 'market' && (
                character.age < 17 ? (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-center space-y-1">
                    <p className="font-semibold text-sm text-stone-900">Pasar Investasi & Trading Terkunci</p>
                    <p className="text-xs text-stone-600">
                      Anda baru bisa membuka akun bursa & trading mulai usia <strong>17 tahun</strong>. Kumpulkan modal dari uang jajan orang tua dan Side Hustle terlebih dahulu!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {MARKETS_DATA.map((asset) => {
                      const price = game.marketPrices[asset.id] ?? asset.basePrice;
                      const history = game.marketHistory[asset.id] ?? [price];
                      const prevPrice = history.length >= 2 ? history[history.length - 2] : price;
                      const deltaPct = prevPrice > 0 ? ((price - prevPrice) / prevPrice) * 100 : 0;
                      const holding = game.portfolio.find((p) => p.assetId === asset.id);
                      const blockedByLaw = asset.requiresLaw && !country.laws[asset.requiresLaw];
                      return (
                        <div
                          key={asset.id}
                          className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="text-[11px] font-semibold uppercase text-stone-500">
                                {asset.mode === 'investment' ? 'Investasi' : 'Trading'} · {asset.symbol}
                              </span>
                              <h4 className="font-semibold text-sm text-stone-900">{asset.name}</h4>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-sm text-stone-900 tabular-nums">
                                {price >= 1000000 ? formatMoney(price) : `$${price.toLocaleString()}`}
                              </div>
                              <div
                                className={`text-[11px] font-semibold tabular-nums ${
                                  deltaPct >= 0 ? 'text-emerald-700' : 'text-rose-700'
                                }`}
                              >
                                {deltaPct >= 0 ? '▲' : '▼'} {Math.abs(deltaPct).toFixed(1)}%
                              </div>
                            </div>
                          </div>

                          <div className="bg-[#FAF7F0] rounded-xl px-2 py-1 border border-stone-200">
                            <MiniSparkline data={history} positive={deltaPct >= 0} />
                          </div>

                          <div className="flex items-center justify-between text-xs text-stone-600">
                            <span className="flex items-center gap-1.5">
                              <span>
                                Punya: <strong>{Number((holding?.units ?? 0).toFixed(2))}</strong> unit
                              </span>
                              {(() => {
                                const sig = getMarketSignals(game)[asset.id];
                                if (!sig) return null;
                                return (
                                  <span
                                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                      sig === 'BELI'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : sig === 'JUAL'
                                          ? 'bg-rose-100 text-rose-800'
                                          : 'bg-stone-100 text-stone-600'
                                    }`}
                                  >
                                    Analis: {sig}
                                  </span>
                                );
                              })()}
                            </span>
                            {asset.annualYield > 0 && (
                              <span className="text-[11px] text-emerald-700 font-semibold">
                                Yield {(asset.annualYield * 100).toFixed(1)}%/thn
                              </span>
                            )}
                          </div>
                          {blockedByLaw ? (
                            <div className="text-[11px] font-medium text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg">
                              Ilegal di {country.name}
                            </div>
                          ) : (
                            <div className="flex gap-1.5">
                              <button
                                onClick={() => setGame((g) => (g ? tradeAsset(g, asset.id, 'buy', 1) : g))}
                                className="flex-1 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                              >
                                Beli 1
                              </button>
                              <button
                                onClick={() =>
                                  setGame((g) =>
                                    g && holding ? tradeAsset(g, asset.id, 'sell', Math.min(1, holding.units)) : g
                                  )
                                }
                                disabled={!holding || holding.units <= 0}
                                className="flex-1 py-1.5 rounded-xl bg-stone-200 text-stone-800 text-xs font-semibold hover:bg-stone-300 disabled:opacity-40"
                              >
                                {holding && holding.units > 0 && holding.units < 1 ? 'Jual Sisa' : 'Jual 1'}
                              </button>
                              {holding && holding.units > 0 && (
                                <button
                                  onClick={() => setGame((g) => (g ? tradeAsset(g, asset.id, 'sell', holding.units) : g))}
                                  className="px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold hover:border-rose-500 shrink-0"
                                >
                                  Jual Semua
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )
                )}
              </section>
            );
          })()}

          {/* TAB 4: NEGARA (MENU HUB -> OVERVIEW, LAWS, MIGRATION) */}
          {activeTab === 'politics' && (
            <section className="space-y-2.5">
              {subPage && (
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSubPage(null)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-stone-700 hover:text-[#B91C1C] bg-white border border-stone-200 px-2.5 py-1 rounded-lg transition"
                  >
                    ← Negara
                  </button>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    {{
                      news: 'Koran & Berita',
                      overview: 'Profil Negara',
                      laws: 'Hukum & RUU',
                      migration: 'Migrasi',
                    }[subPage] ?? subPage}
                  </span>
                </div>
              )}

              {!subPage && (
                <div className="space-y-1.5">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    Menu Negara · {country.flag} {country.name}
                  </h2>
                  <div className="bg-white rounded-2xl border border-stone-200 divide-y divide-stone-100 overflow-hidden">
                    {[
                      {
                        id: 'news',
                        title: 'Koran & Berita Terkini',
                        sub: `${(game.news ?? []).filter((n) => !n.responded).length} berita belum ditanggapi · Sinyal pasar, politik & profesi`,
                        icon: NewsIcon,
                        color: 'bg-amber-50 text-amber-800',
                      },
                      {
                        id: 'overview',
                        title: `Profil Negara, ${getCountryFlavor(country.id).leaderTitle} & Parlemen`,
                        sub: `${getCountryFlavor(country.id).leaderTitle} ${country.president?.name ?? 'Aktif'} (${country.president?.styleLabel ?? 'Dinamis'}) · Stabilitas ${country.politics.stability}`,
                        icon: NationIcon,
                        color: 'bg-stone-100 text-stone-800',
                      },
                      {
                        id: 'laws',
                        title: 'Hukum & Legislasi (RUU)',
                        sub: currentTier?.isHeadOfState ? 'Anda Kepala Negara — dapat mengajukan RUU' : 'Lihat status hukum yang berlaku',
                        icon: LawsIcon,
                        color: 'bg-amber-50 text-amber-800',
                      },
                      {
                        id: 'migration',
                        title: 'Migrasi Antarnegara',
                        sub: character.age < 18 ? 'Terbuka mulai usia 18 thn' : 'Pindah negara ($8.000)',
                        icon: MigrationIcon,
                        color: 'bg-sky-50 text-sky-800',
                      },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setSubPage(item.id)}
                          className="w-full text-left px-3 py-2.5 hover:bg-[#FAF7F0] active:bg-stone-100 flex items-center justify-between gap-2.5 transition"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${item.color}`}>
                              <Icon className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-[13px] font-semibold text-stone-900 leading-tight">{item.title}</div>
                              <div className="text-[11px] text-stone-500 truncate mt-0.5">{item.sub}</div>
                            </div>
                          </div>
                          <span className="text-stone-400 text-xs font-semibold shrink-0">→</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {subPage === 'news' && (
                <div className="space-y-2.5">
                  {/* RUANG REDAKSI KHUSUS JURNALIS */}
                  {character.careerId === 'journalist' && (
                    <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <NewsIcon className="w-4 h-4 text-amber-900" />
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-900">
                            Ruang Redaksi (Jurnalis)
                          </h3>
                        </div>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-200 text-amber-950">
                          Akses Akurasi Aktif
                        </span>
                      </div>
                      <p className="text-[11px] text-amber-950/80">
                        Sebagai Jurnalis, Anda dapat menerbitkan liputan sendiri ke Koran untuk membentuk opini publik & menekan korupsi, serta melihat tingkat akurasi berita prediksi.
                      </p>
                      <div className="grid grid-cols-1 gap-2">
                        {NEWSROOM_TOPICS.map((t) => {
                          const st = getActionStatus(game, `newsroom:${t.id}`, 2);
                          return (
                            <button
                              key={t.id}
                              disabled={st.blocked}
                              onClick={() => setGame((g) => (g ? publishJournalistArticle(g, t.id) : g))}
                              className="p-2.5 rounded-xl bg-white border border-amber-300/70 hover:border-stone-900 text-left disabled:opacity-45 disabled:cursor-not-allowed transition"
                            >
                              <div className="text-xs font-medium text-stone-900">{t.label}</div>
                              <div className="text-[11px] text-stone-600 mt-0.5">{t.desc}</div>
                              {st.blocked && (
                                <div className="text-[11px] font-semibold text-stone-500 mt-1">
                                  Jeda · tersedia {st.availableLabel}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* LEMBAR KORAN NASIONAL */}
                  <div className="bg-[#F6F1E3] border border-stone-300 rounded-2xl p-3.5 space-y-3 shadow-xs">
                    {/* Masthead Koran */}
                    <div className="text-center border-b-4 border-double border-stone-900 pb-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-widest text-stone-600 border-b border-stone-400 pb-1">
                        <span>{country.name}</span>
                        <span>Edisi Tahun {game.currentYear}</span>
                        <span>{(game.news ?? []).length} Liputan</span>
                      </div>
                      <h2 className="font-serif text-2xl sm:text-3xl font-semibold uppercase tracking-tight text-stone-900 pt-1">
                        {getCountryFlavor(country.id).newspaperTitle}
                      </h2>
                      <p className="text-[11px] italic text-stone-600">
                        Suara Publik, Ekonomi, Politik & Prestasi Bangsa · Independen & Tepercaya
                      </p>
                    </div>

                    {(game.news ?? []).length === 0 ? (
                      <div className="py-6 text-center space-y-1">
                        <p className="font-serif text-sm font-medium text-stone-700">Edisi Tahun Ini Belum Terbit</p>
                        <p className="text-xs text-stone-500">
                          Lanjutkan waktu (+1 Tahun) untuk menerima berita nasional, sorotan prestasi, dan sinyal prediksi baru.
                        </p>
                      </div>
                    ) : (() => {
                      const allNews = game.news ?? [];
                      const [leadArt, ...restArts] = allNews;
                      const renderArticleAction = (art: typeof leadArt) =>
                        art.responded ? (
                          <p className="text-[11px] text-emerald-900 bg-emerald-50/80 border border-emerald-300 rounded-lg px-2.5 py-1.5">
                            <strong>✓ Ditanggapi:</strong> {art.respondedSummary}
                          </p>
                        ) : art.year < game.currentYear ? (
                          <p className="text-[11px] italic text-stone-500">Arsip edisi {art.year}</p>
                        ) : character.age < 12 ? (
                          <p className="text-[11px] italic text-stone-500">Aksi keputusan berita terbuka mulai usia 12 tahun.</p>
                        ) : (
                          <button
                            onClick={() => setActiveNewsId(art.id)}
                            className="w-full py-2 rounded-lg bg-stone-900 text-[#F6F1E3] text-xs font-medium hover:bg-stone-800 transition"
                          >
                            Ambil Keputusan
                          </button>
                        );

                      const leadShowAcc =
                        leadArt.kind === 'forecast' &&
                        leadArt.accuracyPct != null &&
                        (canSeeNewsAccuracy(character.careerId, character.careerTier) || leadArt.verified);

                      return (
                        <div className="space-y-4">
                          {/* HEADLINE UTAMA */}
                          <article className="pb-4 border-b-2 border-stone-800 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm ${
                                    leadArt.kind === 'forecast'
                                      ? 'bg-amber-200 text-amber-950'
                                      : 'bg-stone-900 text-[#F6F1E3]'
                                  }`}
                                >
                                  {leadArt.kind === 'forecast' ? `Prediksi ${leadArt.forecastYear ?? ''}` : 'Laporan Utama'}
                                </span>
                                <span className="text-[11px] font-medium uppercase tracking-wider text-stone-600">
                                  {NEWS_CATEGORY_LABELS[leadArt.category]}
                                </span>
                                {leadShowAcc && (
                                  <span className="text-[11px] font-medium px-1.5 py-0.5 rounded-sm bg-sky-100 text-sky-900">
                                    Akurasi ~{leadArt.accuracyPct}%
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] italic text-stone-600">
                                Oleh Redaksi {leadArt.source} · {leadArt.year}
                              </span>
                            </div>
                            <h3 className="font-serif text-lg sm:text-xl font-semibold text-stone-900 leading-tight">
                              {leadArt.headline}
                            </h3>
                            <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">
                              {leadArt.summary}
                            </p>
                            {leadArt.verifiedNote && (
                              <p className="text-[11px] font-semibold text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-2.5 py-1.5">
                                {leadArt.verifiedNote}
                              </p>
                            )}
                            {renderArticleAction(leadArt)}
                          </article>

                          {/* KOLOM BERITA LAINNYA */}
                          {restArts.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {restArts.map((art) => {
                                const showAcc =
                                  art.kind === 'forecast' &&
                                  art.accuracyPct != null &&
                                  (canSeeNewsAccuracy(character.careerId, character.careerTier) || art.verified);
                                return (
                                  <article
                                    key={art.id}
                                    className="pb-3 border-b border-stone-300 space-y-2 flex flex-col justify-between"
                                  >
                                    <div className="space-y-1.5">
                                      <div className="flex flex-wrap items-center justify-between gap-1">
                                        <span
                                          className={`text-[11px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-sm ${
                                            art.kind === 'forecast'
                                              ? 'bg-amber-200 text-amber-950'
                                              : 'bg-stone-800 text-[#F6F1E3]'
                                          }`}
                                        >
                                          {art.kind === 'forecast' ? `Prediksi ${art.forecastYear ?? ''}` : NEWS_CATEGORY_LABELS[art.category]}
                                        </span>
                                        <span className="text-[11px] italic text-stone-500">
                                          {art.source} · {art.year}
                                        </span>
                                      </div>
                                      {showAcc && (
                                        <span className="inline-block text-[11px] font-medium px-1.5 py-0.5 rounded-sm bg-sky-100 text-sky-900">
                                          Akurasi ~{art.accuracyPct}%
                                        </span>
                                      )}
                                      <h4 className="font-serif text-sm font-medium text-stone-900 leading-snug">
                                        {art.headline}
                                      </h4>
                                      <p className="text-[11px] text-stone-700 leading-relaxed">{art.summary}</p>
                                      {art.verifiedNote && (
                                        <p className="text-[11px] font-semibold text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-2 py-1">
                                          {art.verifiedNote}
                                        </p>
                                      )}
                                    </div>
                                    <div className="pt-1">{renderArticleAction(art)}</div>
                                  </article>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {subPage === 'overview' && (() => {
                const pres = ensureCountryPresident(country);
                const flavor = getCountryFlavor(country.id);
                const isPlayerPres = character.careerId === 'politician' && character.careerTier === 9;
                const fit = getCabinetFitScore(character, country);
                const portfolioInfo = PORTFOLIO_LABELS[pres.neededPortfolio];
                const portfolioTitle = getPortfolioTitleForCountry(country.id, pres.neededPortfolio);
                const lobbySt = getActionStatus(game, 'politics:lobby_minister', 4);
                return (
                <div className="space-y-2.5">
              {/* PEMIMPIN & KABINET NEGARA */}
              {(() => {
                const govLabels: Record<string, string> = {
                  presidential_democracy: 'Demokrasi Presidensial',
                  parliamentary_democracy: 'Demokrasi Parlementer',
                  liberal_republic: 'Republik Liberal',
                  authoritarian_one_party: 'Negara Satu Partai',
                };
                const govLabel = govLabels[country.governmentType] ?? country.governmentType.replace(/_/g, ' ');
                const presFemale = /^(Ratna|Kartika|Ningsih|Astrid|Freja|Ingrid|Klara|Maja|Elena|Claire|Natalie|Hannah|Diana|Irina|Svetlana|Tatiana|Yelena|Olga)/.test(pres.name);
                return (
              <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="shrink-0">
                    <LayeredPortrait
                      age={isPlayerPres ? character.age : 54}
                      gender={isPlayerPres ? character.gender : presFemale ? 'female' : 'male'}
                      countryId={country.id}
                      seed={isPlayerPres ? character.avatarSeed || character.name : pres.name}
                      health={88}
                      stress={25}
                      careerId="politician"
                      hasScar={false}
                      mood="neutral"
                      size={48}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-amber-800">
                        {flavor.leaderTitle} · Thn {pres.termYear}/{pres.termLength ?? flavor.termLength}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                        {govLabel}
                      </span>
                    </div>
                    <h2 className="text-sm font-medium text-stone-900 truncate mt-0.5">
                      {isPlayerPres ? `${character.name} (Anda)` : pres.name}
                    </h2>
                    <p className="text-[11px] text-stone-500 truncate">
                      Gaya: <strong className="text-stone-700">{pres.styleLabel}</strong>
                    </p>
                  </div>
                </div>

                {/* Compact 3-column leadership weight bars */}
                <div className="grid grid-cols-3 gap-2 pt-0.5">
                  {[
                    { l: 'Teknokrat', v: pres.technocratWeight, c: 'bg-sky-600' },
                    { l: 'Koalisi', v: pres.innerCircleWeight, c: 'bg-amber-600' },
                    { l: 'Populis', v: pres.popularityWeight, c: 'bg-emerald-600' },
                  ].map((w) => (
                    <div key={w.l} className="rounded-xl bg-[#FAF7F0] border border-stone-200 px-2 py-1.5">
                      <div className="flex justify-between text-[11px] text-stone-600 mb-1">
                        <span>{w.l}</span>
                        <strong className="text-stone-900">{w.v}%</strong>
                      </div>
                      <div className="h-1 rounded-full bg-stone-200 overflow-hidden">
                        <div className={`h-full ${w.c}`} style={{ width: `${w.v}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Compact cabinet need */}
                <div className="rounded-xl bg-[#FAF7F0] border border-stone-200 p-2.5 space-y-1.5 text-[11px]">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block">
                        Kebutuhan {flavor.cabinetLabel}
                      </span>
                      <span className="font-medium text-stone-900 leading-snug">{portfolioTitle}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">{portfolioInfo.reason}</p>
                  {character.age >= 21 && !isPlayerPres && !(character.careerId === 'politician' && character.careerTier >= 7) && (() => {
                    const mElig = getMinisterEligibility(character, country, game.currentYear);
                    return (
                    <div className="pt-1.5 border-t border-stone-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-stone-600">Kecocokan 3 Pilar Istana</span>
                        <strong className={fit.score >= 58 ? 'text-emerald-700' : fit.score >= 40 ? 'text-amber-700' : 'text-stone-600'}>
                          {fit.score}%
                        </strong>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {mElig.checks.map((ck, i) => (
                          <span
                            key={i}
                            className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-md border ${
                              ck.met ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-stone-100 text-stone-600 border-stone-200'
                            }`}
                          >
                            {ck.met ? '✓ ' : '✗ '}
                            {ck.label}
                          </span>
                        ))}
                      </div>
                      <button
                        disabled={lobbySt.blocked || !mElig.eligible}
                        onClick={() => setGame((g) => (g ? lobbyForMinister(g) : g))}
                        className="w-full py-1.5 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B] disabled:opacity-45 disabled:cursor-not-allowed transition"
                      >
                        {lobbySt.blocked
                          ? `Jeda · ${lobbySt.availableLabel}`
                          : mElig.cooldownYearsLeft > 0
                            ? `Jeda ${mElig.cooldownYearsLeft} Thn`
                            : !mElig.eligible
                              ? 'Syarat Belum Lengkap'
                              : 'Ajukan Menteri'}
                      </button>
                    </div>
                    );
                  })()}
                </div>
              </div>
                );
              })()}

              {/* STATUS KENEGARAAN LENGKAP */}
              <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5">
                <h2 className="text-base font-semibold text-stone-900">
                  {country.flag} Status Kenegaraan · {country.name}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-stone-200">
                    <span className="text-stone-500 block text-[11px]">Pajak</span>
                    <strong>{Math.round(country.economy.taxRate * 100)}%</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-stone-200">
                    <span className="text-stone-500 block text-[11px]">Stabilitas</span>
                    <strong>{country.politics.stability}/100</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-stone-200">
                    <span className="text-stone-500 block text-[11px]">Supremasi Hukum</span>
                    <strong>{country.politics.ruleOfLaw}/100</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-stone-200">
                    <span className="text-stone-500 block text-[11px]">Korupsi</span>
                    <strong>{country.politics.corruption}/100</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-stone-200">
                    <span className="text-stone-500 block text-[11px]">Kepercayaan Publik</span>
                    <strong>{country.politics.publicTrust}/100</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-stone-200">
                    <span className="text-stone-500 block text-[11px]">Subsidi Pendidikan</span>
                    <strong>{country.economy.educationSubsidy}/100</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-stone-200">
                    <span className="text-stone-500 block text-[11px]">Subsidi Kesehatan</span>
                    <strong>{country.economy.healthcareSubsidy}/100</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-stone-200">
                    <span className="text-stone-500 block text-[11px]">Iklim Bisnis</span>
                    <strong>{country.economy.businessClimate}/100</strong>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-stone-300 rounded-2xl p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-700">{getCountryFlavor(country.id).parliamentLabel}</h3>
                {country.politics.factions.map((f) => (
                  <div key={f.id} className="flex items-center justify-between text-xs py-1 border-b border-stone-100 last:border-0">
                    <span className="font-medium text-stone-800">{f.name}</span>
                    <span className="text-stone-600">
                      Loyalitas {f.loyalty}% · <strong>{f.seats} kursi</strong>
                    </span>
                  </div>
                ))}
              </div>
                </div>
                );
              })()}

              {subPage === 'laws' && (
              <div className="bg-white border border-stone-300 rounded-2xl p-4 space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-700">Hukum Negara</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(Object.keys(LAW_LABELS) as LawKey[]).map((key) => {
                    const active = country.laws[key];
                    return (
                      <div key={key} className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF7F0] border border-stone-200 text-xs">
                        <div>
                          <div className="font-medium text-stone-800">{LAW_LABELS[key]}</div>
                          <span className={active ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
                            {active ? 'LEGAL' : 'DILARANG'}
                          </span>
                        </div>
                        {currentTier?.isHeadOfState && !activeCrisis && (
                          <button
                            onClick={() => setGame((g) => (g ? startBillProposal(g, key, LAW_LABELS[key]) : g))}
                            className="px-2.5 py-1 rounded-lg bg-stone-900 text-amber-100 font-medium"
                          >
                            RUU
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              )}

              {subPage === 'migration' && (
                character.age < 18 ? (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-center text-xs text-stone-700">
                    Fitur <strong>Migrasi Antarnegara</strong> terbuka mulai usia <strong>18 tahun</strong>.
                  </div>
                ) : (
                <div className="bg-white border border-stone-200 rounded-2xl p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 bg-[#FAF7F0] border border-stone-200 rounded-xl px-3 py-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 text-sky-900 flex items-center justify-center shrink-0">
                        <MigrationIcon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-800">
                          Migrasi Antarnegara
                        </h3>
                        <div className="text-[11px] text-stone-500 truncate">
                          Domisili saat ini: {country.flag} {country.name} · Biaya $8.000
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {Object.values(countries)
                      .filter((c) => c.id !== country.id)
                      .map((target) => (
                        <button
                          key={target.id}
                          onClick={() => setGame((g) => (g ? migrateCountry(g, target.id) : g))}
                          className="p-2.5 rounded-xl border border-stone-200 hover:border-stone-900 text-left text-xs bg-[#FAF7F0] transition"
                        >
                          <div className="font-semibold text-stone-900 flex items-center justify-between gap-1">
                            <span className="truncate">{target.flag} {target.name}</span>
                            <span className="text-[10px] font-medium text-sky-800 shrink-0">Pindah →</span>
                          </div>
                          <div className="text-[11px] text-stone-500 mt-0.5">
                            Pajak {Math.round(target.economy.taxRate * 100)}% · Stabilitas {target.politics.stability}
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
                )
              )}
            </section>
          )}
        </main>

        {/* FREE-JUMP ELECTION TARGET PICKER MODAL */}
        {showElectionPicker && isAlive && (() => {
          const polDef = CAREERS_DATA.find((c) => c.id === 'politician');
          const electable = (polDef?.tiers ?? []).filter((t) => t.isPoliticalOffice && !t.isAppointive);
          const ew = isElectionWindow(country);
          const pFlavor = getCountryFlavor(country.id);
          return (
            <BottomSheet onClose={() => setShowElectionPicker(false)} zIndexClass="z-[59]">
                <div className="bg-[#1C1917] text-[#FAF7F0] px-4 py-3 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-widest text-amber-200">
                    Pilih Target {getCountryFlavor(character.countryId).contestLabel} (Bebas Melompat)
                  </span>
                  <button
                    onClick={() => setShowElectionPicker(false)}
                    className="text-xs font-medium text-stone-300 hover:text-white px-2 py-0.5 rounded-lg bg-stone-800"
                  >
                    Tutup
                  </button>
                </div>
                <div className="p-4 space-y-2.5 max-h-[75dvh] overflow-y-auto">
                  {!ew.open ? (
                    <div className="rounded-xl bg-amber-50 border border-amber-300 p-2.5 text-[11px] text-amber-950 font-medium">
                      Belum masuk jadwal <strong>{pFlavor.contestLabel}</strong>. Dibuka pada <strong>Tahun {ew.termLength - 1}–{ew.termLength}</strong> (kini Tahun {ew.termYear}/{ew.termLength}).
                    </div>
                  ) : (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-2.5 text-[11px] text-emerald-900 font-medium">
                      Jadwal <strong>{pFlavor.contestLabel}</strong> terbuka (Tahun {ew.termYear}/{ew.termLength})!
                    </div>
                  )}

                  {/* 3 Modal Pra-Pencalonan */}
                  {(() => {
                    const myParty = getPartyById(character.countryId, character.partyId);
                    const hasTicket = character.isPoliticalElder || character.careerTier >= 2 || character.flags.includes('strong_party_backing');
                    const hasKaderYr = character.isPoliticalElder || character.careerTier >= 2 || character.yearsInCareer >= 1;
                    return (
                      <div className="rounded-xl bg-white border border-stone-200 p-2.5 space-y-1">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                          Syarat Pra-Pencalonan
                        </div>
                        <div className="flex flex-wrap gap-1">
                          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${myParty ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'}`}>
                            {myParty ? `✓ Partai: ${myParty.shortName}` : '✗ Pilih Partai dulu'}
                          </span>
                          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${hasTicket ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'}`}>
                            {hasTicket ? '✓ Tiket Partai' : '✗ Butuh Tiket Partai'}
                          </span>
                          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${hasKaderYr ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'}`}>
                            {hasKaderYr ? '✓ Kader ≥ 1 thn' : '✗ Kader min. 1 thn'}
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {electable.map((t) => {
                    const myParty = getPartyById(character.countryId, character.partyId);
                    const cost = getCampaignLogisticsCost(t.tier, myParty);
                    const isCurrent = character.careerId === 'politician' && character.careerTier === t.tier;
                    const meetsAge = !t.minAge || character.age >= t.minAge;
                    const meetsSmarts = character.smarts >= t.minSmarts;
                    const meetsRep = !t.minReputation || character.reputation >= t.minReputation;
                    const hasPre = Boolean(myParty) && (character.isPoliticalElder || character.careerTier >= 2 || (character.flags.includes('strong_party_backing') && character.yearsInCareer >= 1));
                    const baseOk = ew.open && hasPre && !isCurrent && meetsAge && meetsSmarts && meetsRep && !character.criminalRecord;
                    const hasCash = character.money >= cost;
                    return (
                      <div
                        key={t.tier}
                        className={`p-3 rounded-xl bg-white border space-y-1.5 ${baseOk ? 'border-stone-300' : 'border-stone-200 opacity-55'}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-stone-900">
                            {getPoliticalTierTitle(character.countryId, t.tier, t.title)}
                          </span>
                          <span className="text-[11px] font-semibold text-emerald-700">{formatMoney(t.salary)}/thn</span>
                        </div>
                        <div className="text-[11px] text-stone-500">
                          Usia {t.minAge ?? 21}+ · Smarts {t.minSmarts} · Rep {t.minReputation ?? 40} · Logistik {formatMoney(cost)}
                          {isCurrent ? ' · (Sedang dijabat)' : ''}
                        </div>
                        {baseOk && (
                          <div className="flex gap-1.5 pt-1">
                            {t.tier >= 3 ? (
                              <button
                                onClick={() => {
                                  const res = createCoalitionDraft(game, t.tier);
                                  if (res.error || !res.draft) {
                                    setGame((g) => (g ? { ...g, lastActionFeedback: res.error ?? 'Belum memenuhi syarat.' } : g));
                                  } else {
                                    setShowElectionPicker(false);
                                    setCoalitionDraft(res.draft);
                                  }
                                }}
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#B91C1C] text-white text-[11px] font-semibold hover:bg-[#991B1B] transition"
                              >
                                Susun Koalisi & Pasangan →
                              </button>
                            ) : (
                              <>
                                <button
                                  disabled={!hasCash}
                                  onClick={() => {
                                    setShowElectionPicker(false);
                                    setGame((g) => (g ? startPoliticalElection(g, t.tier, false) : g));
                                  }}
                                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#B91C1C] text-white text-[11px] font-semibold hover:bg-[#991B1B] disabled:opacity-45 transition"
                                >
                                  Maju ({formatMoney(cost)})
                                </button>
                                <button
                                  onClick={() => {
                                    setShowElectionPicker(false);
                                    setGame((g) => (g ? startPoliticalElection(g, t.tier, true) : g));
                                  }}
                                  className="py-1.5 px-2.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 text-[11px] font-medium hover:border-amber-600 transition"
                                >
                                  Via Sponsor
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
            </BottomSheet>
          );
        })()}

        {/* BURSA PENCALONAN, KOALISI PARTAI & NEGOSIASI PASANGAN */}
        {coalitionDraft && isAlive && !activeCrisis && (() => {
          const d = coalitionDraft;
          const allParties = getPartiesForCountry(character.countryId);
          const selectedPartner = d.candidatePool.find((c) => c.id === d.selectedPartnerId) ?? null;
          const discount = selectedPartner?.costDiscount ?? 0;
          const finalCost = Math.round(d.baseLogisticsCost * (1 - discount)) + (d.contributionRequired ?? 0);
          const thresholdMet = d.totalSeatsPct >= d.thresholdPct;
          const canDeclare = d.partnerAccepted && thresholdMet;
          const lobbyCost = d.targetTier >= 8 ? 15000 : d.targetTier >= 5 ? 7000 : 3500;
          return (
            <BottomSheet onClose={() => setCoalitionDraft(null)} zIndexClass="z-[59]" sheetClassName="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-[#B91C1C]">
                    {d.isDeputyRole ? 'Bursa Calon Wakil (Pendukung)' : 'Bursa Calon Kepala & Koalisi'}
                  </span>
                  <h3 className="text-base font-semibold text-stone-900">{d.targetTitle}</h3>
                </div>
                <button
                  onClick={() => setCoalitionDraft(null)}
                  className="text-xs px-2 py-1 rounded-lg border border-stone-300 bg-white text-stone-600"
                >
                  Tutup
                </button>
              </div>

              {d.statusNote && (
                <div className="text-[11px] px-2.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-950">
                  {d.statusNote}
                </div>
              )}

              {/* Ambang Batas Kursi Koalisi */}
              <div className="rounded-xl bg-white border border-stone-200 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-stone-800">Dukungan Kursi Koalisi</span>
                  <span className={`font-semibold tabular-nums ${thresholdMet ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {d.totalSeatsPct}% / {d.thresholdPct}% {thresholdMet ? '✓ Lolos' : 'Belum Cukup'}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className={`h-full transition-all ${thresholdMet ? 'bg-emerald-600' : 'bg-amber-500'}`}
                    style={{ width: `${Math.min(100, Math.round((d.totalSeatsPct / d.thresholdPct) * 100))}%` }}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {allParties.map((p) => {
                    const joined = d.coalitionPartyIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        disabled={joined}
                        onClick={() => {
                          const res = lobbyCoalitionParty(game, d, p.id);
                          setGame(res.state);
                          setCoalitionDraft(res.draft);
                        }}
                        className={`text-[10px] px-2 py-1 rounded-lg border font-medium transition ${
                          joined
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-stone-50 border-stone-300 text-stone-800 hover:border-stone-500'
                        }`}
                      >
                        {joined ? `✓ ${p.shortName}` : `+ Lobi ${p.shortName} (${formatMoney(lobbyCost)})`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pilihan Pasangan (Calon Kepala jika Wakil, atau Calon Wakil jika Kepala) */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  {d.isDeputyRole
                    ? 'Lobi Calon Kepala (Apakah Mereka Mau Anda Jadi Wakilnya?)'
                    : 'Pilih Pasangan Calon Wakil Anda'}
                </div>
                {d.candidatePool.map((c) => {
                  const isPicked = d.selectedPartnerId === c.id;
                  return (
                    <div
                      key={c.id}
                      className={`p-2.5 rounded-xl border space-y-1 ${
                        isPicked
                          ? 'bg-emerald-50/70 border-emerald-400'
                          : c.willing
                            ? 'bg-white border-stone-200'
                            : 'bg-stone-50 border-stone-200 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-stone-900">
                          {c.name} <span className="font-normal text-stone-500">· {c.partyName}</span>
                        </span>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-stone-100 text-stone-700 tabular-nums">
                          Elektabilitas {c.electability}% · +{c.seatBoost}% kursi
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-600">{c.archetypeLabel} · Fit: {c.fitScore}%</div>
                      <div className={`text-[11px] ${c.willing ? 'text-emerald-800' : 'text-rose-700'}`}>
                        {c.willingnessNote}
                      </div>
                      <button
                        disabled={!c.willing || isPicked}
                        onClick={() => {
                          const res = negotiateRunningMate(game, d, c.id);
                          setGame(res.state);
                          setCoalitionDraft(res.draft);
                        }}
                        className={`mt-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                          isPicked
                            ? 'bg-emerald-700 text-white'
                            : c.willing
                              ? 'bg-stone-900 text-white hover:bg-stone-800'
                              : 'bg-stone-200 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        {isPicked
                          ? '✓ Pasangan Disepakati'
                          : d.isDeputyRole
                            ? 'Ajukan Diri Jadi Wakil'
                            : 'Pinang Jadi Wakil'}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Pilih Maks 2 Janji Kampanye Utama */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  <span>Janji Kampanye Utama (Pilih maks 2)</span>
                  <span className="tabular-nums text-stone-600">{(d.selectedPromiseIds ?? []).length}/2</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CAMPAIGN_PROMISE_CATALOG.map((pr) => {
                    const picked = (d.selectedPromiseIds ?? []).includes(pr.key);
                    return (
                      <button
                        key={pr.key}
                        onClick={() => {
                          const cur = d.selectedPromiseIds ?? [];
                          const next = picked
                            ? cur.filter((k) => k !== pr.key)
                            : cur.length < 2
                              ? [...cur, pr.key]
                              : [cur[1], pr.key];
                          setCoalitionDraft({ ...d, selectedPromiseIds: next });
                        }}
                        className={`text-[10px] px-2 py-1 rounded-lg border font-medium transition ${
                          picked
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-500'
                        }`}
                      >
                        {picked ? `✓ ${pr.title}` : `+ ${pr.title}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Deklarasi */}
              <div className="flex gap-2 pt-1">
                <button
                  disabled={!canDeclare || character.money < finalCost}
                  onClick={() => {
                    setGame((g) => (g ? startElectionFromCoalition(g, d, false) : g));
                    setCoalitionDraft(null);
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B] disabled:opacity-40 transition tabular-nums"
                >
                  Deklarasi ({formatMoney(finalCost)})
                </button>
                <button
                  disabled={!canDeclare}
                  onClick={() => {
                    setGame((g) => (g ? startElectionFromCoalition(g, d, true) : g));
                    setCoalitionDraft(null);
                  }}
                  className="py-2 px-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs font-medium disabled:opacity-40 transition"
                >
                  Via Sponsor
                </button>
              </div>
            </BottomSheet>
          );
        })()}

        {/* POLITICAL DECISION MODAL (KOALISI / DUET / KPK / PEMAKZULAN) */}
        {game.pendingPoliticalDecision && isAlive && !activeCrisis && !game.pendingPoliticalOffer && (
          <div className="fixed inset-0 z-[62] bg-stone-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md max-h-[86dvh] overflow-y-auto bg-[#FAF7F0] rounded-t-3xl sm:rounded-2xl border-t sm:border border-stone-300 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
              <div
                className={`px-4 py-3 flex items-center justify-between ${
                  game.pendingPoliticalDecision.severity === 'rose'
                    ? 'bg-rose-950 text-rose-50'
                    : 'bg-[#1C1917] text-[#FAF7F0]'
                }`}
              >
                <span className="text-xs font-semibold uppercase tracking-widest text-amber-200">
                  {game.pendingPoliticalDecision.badge}
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-stone-100">
                  Keputusan Politik
                </span>
              </div>
              <div className="p-5 space-y-3">
                <h3 className="text-lg font-medium text-stone-900 leading-tight">
                  {game.pendingPoliticalDecision.title}
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed">
                  {game.pendingPoliticalDecision.description}
                </p>
                <div className="space-y-2 pt-1">
                  {game.pendingPoliticalDecision.options.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setGame((g) => (g ? resolvePoliticalDecision(g, opt.id) : g))}
                      className={`w-full text-left p-3 rounded-2xl border transition ${
                        opt.tone === 'primary'
                          ? 'bg-stone-900 text-[#FAF7F0] border-stone-900 hover:bg-stone-800'
                          : opt.tone === 'danger'
                            ? 'bg-rose-50 text-rose-950 border-rose-300 hover:border-rose-600'
                            : 'bg-white text-stone-900 border-stone-300 hover:border-stone-900'
                      }`}
                    >
                      <div className="text-xs font-semibold">{opt.label}</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          opt.tone === 'primary' ? 'text-stone-300' : 'text-stone-600'
                        }`}
                      >
                        {opt.hint}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TWO-WAY ROMANCE & HOT SCANDAL MODAL */}
        {game.pendingScandalEvent && isAlive && !activeCrisis && !game.pendingPoliticalOffer && !game.pendingPoliticalDecision && (
          <div className="fixed inset-0 z-[63] bg-stone-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md max-h-[86dvh] overflow-y-auto bg-[#FAF7F0] rounded-t-3xl sm:rounded-2xl border-t sm:border border-rose-300 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
              <div className="bg-rose-950 text-rose-50 px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-rose-200">
                  {game.pendingScandalEvent.badge}
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-rose-100">
                  {game.pendingScandalEvent.kind === 'npc_advance' ? 'Pendekatan NPC' : 'Skandal Panas'}
                </span>
              </div>
              <div className="p-5 space-y-3">
                <h3 className="text-lg font-medium text-stone-900 leading-tight">
                  {game.pendingScandalEvent.title}
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed">
                  {game.pendingScandalEvent.description}
                </p>
                <div className="space-y-2 pt-1">
                  {game.pendingScandalEvent.options.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setGame((g) => (g ? resolveScandalEvent(g, opt.id) : g))}
                      className={`w-full text-left p-3 rounded-2xl border transition ${
                        opt.tone === 'primary'
                          ? 'bg-stone-900 text-[#FAF7F0] border-stone-900 hover:bg-stone-800'
                          : opt.tone === 'danger'
                            ? 'bg-rose-50 text-rose-950 border-rose-300 hover:border-rose-600'
                            : 'bg-white text-stone-900 border-stone-300 hover:border-stone-900'
                      }`}
                    >
                      <div className="text-xs font-semibold">{opt.label}</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          opt.tone === 'primary' ? 'text-stone-300' : 'text-stone-600'
                        }`}
                      >
                        {opt.hint}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ORGANIC POLITICAL OFFER MODAL (MINISTER / VP RUNNING MATE) */}
        {game.pendingPoliticalOffer && isAlive && !activeCrisis && (
          <div className="fixed inset-0 z-[61] bg-stone-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md max-h-[86dvh] overflow-y-auto bg-[#FAF7F0] rounded-t-3xl sm:rounded-2xl border-t sm:border border-stone-300 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
              <div className="bg-[#1C1917] text-[#FAF7F0] px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-amber-200">
                  {game.pendingPoliticalOffer.kind === 'minister'
                    ? 'Panggilan Istana'
                    : game.pendingPoliticalOffer.kind === 'mayor_running_mate'
                      ? 'Pinangan Pilkada Kota'
                      : 'Pinangan Pilpres'}
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-stone-800 text-stone-200">
                  Tawaran Khusus
                </span>
              </div>
              <div className="p-5 space-y-3">
                <h3 className="text-lg font-medium text-stone-900 leading-tight">{game.pendingPoliticalOffer.title}</h3>
                <p className="text-sm text-stone-700 leading-relaxed">{game.pendingPoliticalOffer.description}</p>
                <div className="space-y-2 pt-1">
                  <button
                    onClick={() => setGame((g) => (g ? respondPoliticalOffer(g, 'accept') : g))}
                    className="w-full text-left p-3 rounded-2xl bg-stone-900 text-[#FAF7F0] border border-stone-300"
                  >
                    <div className="text-xs font-medium">
                      {game.pendingPoliticalOffer.kind === 'minister'
                        ? 'A. Terima & Dilantik Jadi Menteri'
                        : game.pendingPoliticalOffer.kind === 'mayor_running_mate'
                          ? 'A. Terima Pinangan & Maju Wakil Wali Kota'
                          : 'A. Terima Pinangan & Maju Pemilu Cawapres'}
                    </div>
                    <div className="text-[11px] text-stone-300 mt-0.5">
                      {game.pendingPoliticalOffer.kind === 'minister'
                        ? 'Langsung menjabat di kabinet tanpa pemilu (+Rep 8).'
                        : game.pendingPoliticalOffer.kind === 'mayor_running_mate'
                          ? 'Masuk kontestasi Pilkada sebagai Calon Wakil Wali Kota dengan dukungan koalisi.'
                          : 'Masuk kontestasi Pemilu Wakil Presiden dengan bonus dukungan koalisi.'}
                    </div>
                  </button>
                  <button
                    onClick={() => setGame((g) => (g ? respondPoliticalOffer(g, 'independent') : g))}
                    className="w-full text-left p-3 rounded-2xl bg-amber-50 text-stone-900 border border-amber-300"
                  >
                    <div className="text-xs font-medium">
                      {game.pendingPoliticalOffer.kind === 'minister'
                        ? 'B. Terima dengan Syarat Independensi'
                        : game.pendingPoliticalOffer.kind === 'mayor_running_mate'
                          ? 'B. Terima & Minta Dukungan Dana Pilkada (+$15.000)'
                          : 'B. Terima & Minta Dukungan Dana Kampanye (+$15.000)'}
                    </div>
                    <div className="text-[11px] text-stone-600 mt-0.5">
                      {game.pendingPoliticalOffer.kind === 'minister'
                        ? 'Menjabat Menteri dengan Etika Publik +6.'
                        : 'Modal kampanye besar, namun Etika Publik -6.'}
                    </div>
                  </button>
                  <button
                    onClick={() => setGame((g) => (g ? respondPoliticalOffer(g, 'decline') : g))}
                    className="w-full text-left p-3 rounded-2xl bg-white text-stone-900 border border-stone-300 hover:border-stone-900"
                  >
                    <div className="text-xs font-medium">C. Tolak Secara Halus</div>
                    <div className="text-[11px] text-stone-600 mt-0.5">Tetap di jalur Anda sekarang (+Rep 4).</div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* NEWS DECISION MODAL */}
        {activeNewsId && isAlive && (() => {
          const art = (game.news ?? []).find((n) => n.id === activeNewsId);
          if (!art) return null;
          const opts = getNewsDecisionOptions(game, art);
          return (
            <BottomSheet onClose={() => setActiveNewsId(null)} zIndexClass="z-[58]">
                <div className="bg-[#1C1917] text-[#FAF7F0] px-4 py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <NewsIcon className="w-4 h-4 text-amber-200 shrink-0" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                      {art.kind === 'forecast' ? `Sinyal Prediksi ${art.forecastYear ?? ''}` : 'Keputusan Berita'}
                    </span>
                  </div>
                  <button
                    onClick={() => setActiveNewsId(null)}
                    className="text-xs font-medium text-stone-300 hover:text-white px-2 py-0.5 rounded-lg bg-stone-800"
                  >
                    Tutup
                  </button>
                </div>
                <div className="p-4 space-y-3 max-h-[78dvh] overflow-y-auto">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-800">
                      {NEWS_CATEGORY_LABELS[art.category]} · {art.source}
                    </span>
                    <h3 className="text-sm font-semibold text-stone-900 leading-snug mt-0.5">{art.headline}</h3>
                    <p className="text-xs text-stone-600 mt-1 leading-relaxed">{art.summary}</p>
                  </div>
                  <div className="space-y-1.5">
                    {opts.map((opt, idx) => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          setActiveNewsId(null);
                          setGame((g) => (g ? resolveNewsDecision(g, art.id, opt.id) : g));
                        }}
                        className={`w-full text-left p-2.5 rounded-xl border flex gap-2.5 transition ${
                          opt.careerBadge
                            ? 'bg-amber-50 border-amber-300 hover:border-amber-600'
                            : 'bg-white border-stone-300 hover:border-stone-900'
                        }`}
                      >
                        <span className="w-6 h-6 rounded-lg bg-stone-900 text-[#FAF7F0] text-xs font-semibold flex items-center justify-center shrink-0">
                          {'ABCD'[idx] ?? idx + 1}
                        </span>
                        <span className="min-w-0">
                          {opt.careerBadge && (
                            <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-200 text-amber-950 mb-0.5">
                              Khusus {opt.careerBadge}
                            </span>
                          )}
                          <span className="block text-[13px] font-semibold text-stone-900 leading-snug">{opt.label}</span>
                          <span className="block text-[11px] text-stone-600 mt-0.5">{opt.hint}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                  {character.socialMedia?.isActive && !((character.prisonYearsLeft ?? 0) > 0 && !character.prisonVipCell) && (
                    <div className="pt-2.5 border-t border-stone-200 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-700">
                          Bagikan & Respon ke Sosmed
                        </span>
                        {art.sharedToSocial && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 whitespace-nowrap">
                            Sudah Dibagikan
                          </span>
                        )}
                      </div>
                      {!art.sharedToSocial && (
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            onClick={() => {
                              setActiveNewsId(null);
                              setGame((g) => (g ? shareNewsToSocial(g, art.id, 'analytical') : g));
                            }}
                            className="p-2 rounded-xl bg-white border border-stone-300 hover:border-stone-900 text-left transition"
                          >
                            <div className="text-[11px] font-semibold text-stone-900">Analisis</div>
                            <div className="text-[10px] text-stone-500 leading-tight mt-0.5">Uji Smarts, stabil</div>
                          </button>
                          <button
                            onClick={() => {
                              setActiveNewsId(null);
                              setGame((g) => (g ? shareNewsToSocial(g, art.id, 'bold') : g));
                            }}
                            className="p-2 rounded-xl bg-rose-50 border border-rose-300 hover:border-rose-700 text-left transition"
                          >
                            <div className="text-[11px] font-semibold text-rose-900">Opini Tajam</div>
                            <div className="text-[10px] text-rose-700 leading-tight mt-0.5">Potensi viral / backlash</div>
                          </button>
                          <button
                            onClick={() => {
                              setActiveNewsId(null);
                              setGame((g) => (g ? shareNewsToSocial(g, art.id, 'empathetic') : g));
                            }}
                            className="p-2 rounded-xl bg-emerald-50 border border-emerald-300 hover:border-emerald-700 text-left transition"
                          >
                            <div className="text-[11px] font-semibold text-emerald-900">Empati</div>
                            <div className="text-[10px] text-emerald-700 leading-tight mt-0.5">Sentimen positif</div>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
            </BottomSheet>
          );
        })()}

        {/* MEDIA / DEBATE MODAL */}
        {media && isAlive && game.activeCrisis && (() => {
          const step = media.picks.length;
          const q = media.qs[step];
          const odds = Math.round(boldOdds(game) * 100);
          return (
            <div className="fixed inset-0 z-[55] bg-stone-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
              <div className="w-full max-w-md max-h-[86dvh] overflow-y-auto bg-[#FAF7F0] rounded-t-3xl sm:rounded-2xl border-t sm:border border-stone-300 shadow-2xl">
                <div className="bg-[#1C1917] text-[#FAF7F0] px-4 py-3 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-widest text-amber-200">{MEDIA_META[media.kind].label}</span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-stone-800 text-stone-200">
                    {Math.min(step + 1, media.qs.length)}/{media.qs.length}
                  </span>
                </div>
                {q && (
                  <div className="p-5 space-y-3">
                    <p className="text-sm font-semibold text-stone-900 leading-snug">{q.q}</p>
                    <p className="text-[11px] text-stone-500">Peluang jawaban berani berhasil: ±{odds}% (makin tinggi jabatan, makin sulit)</p>
                    <div className="space-y-2">
                      {q.options.map((o, i) => (
                        <button
                          key={o.style}
                          onClick={() => {
                            const picks = [...media.picks, o.style];
                            if (picks.length >= media.qs.length) {
                              const kind = media.kind;
                              setMedia(null);
                              setGame((g) => (g ? resolveCampaignMedia(g, kind, picks) : g));
                            } else {
                              setMedia({ ...media, picks });
                            }
                          }}
                          className={`w-full text-left p-3 rounded-xl border flex gap-2.5 ${
                            o.style === 'bold' ? 'bg-amber-50 border-amber-700' : o.style === 'evade' ? 'bg-stone-100 border-stone-400' : 'bg-white border-stone-800'
                          }`}
                        >
                          <span className="w-6 h-6 rounded-lg bg-stone-900 text-[#FAF7F0] text-xs font-semibold flex items-center justify-center shrink-0">{'ABC'[i]}</span>
                          <span>
                            <span className="block text-[13px] font-semibold text-stone-900 leading-snug">{o.label}</span>
                            <span className="block text-[11px] text-stone-500 mt-0.5">{o.hint}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* MILESTONE INFO MODAL */}
        {game.pendingMilestone && isAlive && (
          <BottomSheet onClose={() => setGame((g) => (g ? { ...g, pendingMilestone: null } : g))} zIndexClass="z-[60]" sheetClassName="p-4 space-y-3">
              <div className="bg-[#1C1917] text-[#FAF7F0] px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-amber-200">{game.pendingMilestone.badge}</span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-stone-800 text-stone-200">Usia {game.character.age}</span>
              </div>
              <div className="p-5 space-y-3">
                <h3 className="text-lg font-medium text-stone-900 leading-tight">{game.pendingMilestone.title}</h3>
                <p className="text-sm text-stone-700 leading-relaxed">{game.pendingMilestone.description}</p>
                <div className="rounded-2xl border border-stone-300 bg-white/60 p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-amber-800 mb-1.5">Langkah Selanjutnya</div>
                  <ul className="space-y-1.5">
                    {game.pendingMilestone.nextSteps.map((st, i) => (
                      <li key={i} className="flex gap-2 text-[13px] text-stone-800 leading-snug">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-stone-900 shrink-0" />
                        <span>{st}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex gap-2 pt-1">
                  {game.pendingMilestone.ctaLabel && (
                    <button
                      onClick={() => {
                        const m = game.pendingMilestone!;
                        if (m.ctaTab) setActiveTab(m.ctaTab);
                        setSubPage(m.ctaSubPage ?? null);
                        setGame((g) => (g ? { ...g, pendingMilestone: null } : g));
                      }}
                      className="flex-1 rounded-xl bg-stone-900 text-[#FAF7F0] text-sm font-medium py-2.5 border border-stone-300 active:translate-y-0.5"
                    >
                      {game.pendingMilestone.ctaLabel}
                    </button>
                  )}
                  <button
                    onClick={() => setGame((g) => (g ? { ...g, pendingMilestone: null } : g))}
                    className="flex-1 rounded-xl bg-white text-stone-900 text-sm font-medium py-2.5 border border-stone-300 active:translate-y-0.5"
                  >
                    Mengerti
                  </button>
                </div>
              </div>
          </BottomSheet>
        )}

        {/* DECISION EVENT MODAL POPUP (MOBILE BOTTOM SHEET) */}
        {activeEvent && isAlive && !eventMinimized && (
          <BottomSheet onClose={() => setEventMinimized(true)} zIndexClass="z-50">
              {/* Primary Red Game Header */}
              <div className="bg-[#B91C1C] text-white px-4 py-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-tight text-amber-50 truncate">
                  Keputusan Hidup · {character.age} thn
                </span>
                <button
                  type="button"
                  onClick={() => setEventMinimized(true)}
                  className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white shrink-0 transition"
                >
                  Perkecil
                </button>
              </div>

              {/* Parchment Body */}
              <div className="p-3.5 sm:p-4 space-y-3 max-h-[78dvh] overflow-y-auto">
                <div className="bg-white rounded-2xl p-3 border border-stone-200 space-y-2">
                  <div className="w-full h-24 rounded-xl bg-[#FAF7F0] flex items-center justify-center overflow-hidden">
                    <ActionIllustration
                      scene={inferSceneFromText(`${activeEvent.title} ${activeEvent.description}`, character.careerId, activeEvent.category)}
                      className="h-22 w-auto"
                    />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-stone-900 leading-snug">
                      {activeEvent.title}
                    </h2>
                    <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                      {activeEvent.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {activeEvent.choices.map((ch, idx) => {
                    const disabled = ch.minMoney !== undefined && character.money < ch.minMoney;
                    const badge = String.fromCharCode(65 + idx);
                    return (
                      <button
                        key={ch.id}
                        disabled={disabled}
                        onClick={() => setGame((g) => (g ? resolveEventChoice(g, ch.id) : g))}
                        className={`w-full text-left p-2.5 rounded-xl border transition flex items-start gap-2.5 ${
                          disabled
                            ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed'
                            : 'bg-white border-stone-300 hover:border-stone-900 active:bg-amber-50'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5 ${
                            disabled
                              ? 'bg-stone-200 text-stone-500'
                              : 'bg-stone-900 text-amber-100'
                          }`}
                        >
                          {badge}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className={`font-semibold text-[13px] leading-snug ${disabled ? 'text-stone-500' : 'text-stone-900'}`}>
                            {ch.label}
                          </div>
                          <div className={`text-[11px] mt-0.5 leading-snug ${disabled ? 'text-stone-400' : 'text-stone-500'}`}>
                            {ch.hint}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
          </BottomSheet>
        )}

        {/* DYNAMIC ZOOM CRISIS MODAL POPUP (ELECTION / PARLIAMENT BILL) */}
        {activeCrisis && isAlive && !activeEvent && (
          <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md max-h-[86dvh] overflow-y-auto bg-[#FAF7F0] rounded-t-3xl sm:rounded-2xl border-t sm:border border-stone-300 shadow-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-stone-300 pb-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-800">
                  Dynamic Zoom · Kuarter {activeCrisis.quarter}/{activeCrisis.maxQuarters}
                </span>
                <span className="text-base font-semibold text-stone-900">{activeCrisis.progress}%</span>
              </div>
              <div>
                <h2 className="text-lg font-semibold text-stone-900">{activeCrisis.title}</h2>
                <p className="text-xs sm:text-sm text-stone-700 mt-1">{activeCrisis.description}</p>
              </div>
              <div className="relative h-3 w-full bg-stone-200 rounded-full border border-stone-300 overflow-hidden">
                <div
                  className="h-full bg-amber-600 transition-all duration-300"
                  style={{ width: `${activeCrisis.progress}%` }}
                />
                {activeCrisis.winThreshold != null && (
                  <div className="absolute top-0 bottom-0 w-0.5 bg-stone-900" style={{ left: `${activeCrisis.winThreshold}%` }} />
                )}
              </div>

              {activeCrisis.type === 'PARLIAMENT_BILL' && (
                <div className="space-y-2">
                  <button
                    onClick={() => setGame((g) => (g ? executeCrisisAction(g, 'systemic_lobby') : g))}
                    className="w-full p-3 rounded-xl bg-white border border-stone-300 hover:bg-emerald-50 text-left"
                  >
                    <div className="font-semibold text-xs text-stone-900">Sistemis: Lobi Fraksi DPR</div>
                    <div className="text-[11px] text-stone-600">Aman & konstitusional.</div>
                  </button>
                  <button
                    onClick={() => setGame((g) => (g ? executeCrisisAction(g, 'systemic_concession') : g))}
                    className="w-full p-3 rounded-xl bg-white border border-stone-300 hover:bg-emerald-50 text-left"
                  >
                    <div className="font-semibold text-xs text-stone-900">Sistemis: Konsesi Pajak (-1%)</div>
                    <div className="text-[11px] text-stone-600">Dukungan besar di parlemen.</div>
                  </button>
                  <button
                    onClick={() => setGame((g) => (g ? executeCrisisAction(g, 'nonsystemic_bribe') : g))}
                    className="w-full p-3 rounded-xl bg-rose-50 border border-rose-300 text-left"
                  >
                    <div className="font-semibold text-xs text-rose-900">Non-Sistemis: Suap Fraksi ($25.000)</div>
                    <div className="text-[11px] text-rose-700">Suara cepat, korupsi & heat naik.</div>
                  </button>
                  <button
                    onClick={() => setGame((g) => (g ? executeCrisisAction(g, 'nonsystemic_decree') : g))}
                    className="w-full p-3 rounded-xl bg-rose-700 text-white border border-stone-300 text-left"
                  >
                    <div className="font-semibold text-xs">Non-Sistemis: Dekret Darurat!</div>
                    <div className="text-[11px] text-rose-100">Langsung sah, stabilitas anjlok.</div>
                  </button>
                </div>
              )}

              {activeCrisis.type === 'ELECTION' && (
                <div className="space-y-2">
                  {activeCrisis.partnerName && (
                    <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] text-emerald-950 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span>
                          {activeCrisis.isDeputyRole ? 'Calon Kepala:' : 'Pasangan Wakil:'}{' '}
                          <strong>{activeCrisis.partnerName}</strong> ({activeCrisis.partnerPartyName})
                        </span>
                        {activeCrisis.coalitionSeatsPct && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-200/70 tabular-nums">
                            Koalisi {activeCrisis.coalitionSeatsPct}%
                          </span>
                        )}
                      </div>
                      {activeCrisis.isDeputyRole && (
                        <div className="flex items-center justify-between text-[10px] text-emerald-800 tabular-nums">
                          <span>Peran Anda: Pendukung Pasangan (35% bobot)</span>
                          <span>
                            Soliditas Pasangan:{' '}
                            <strong className={(activeCrisis.ticketSolidarity ?? 75) < 45 ? 'text-rose-700' : 'text-emerald-900'}>
                              {activeCrisis.ticketSolidarity ?? 75}%
                            </strong>
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                  {activeCrisis.rivalName && (
                    <div className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] text-amber-950 flex items-center justify-between gap-2">
                      <span>Lawan Utama: <strong>{activeCrisis.rivalName}</strong></span>
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-200/70">{activeCrisis.rivalStyle}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[11px] font-semibold text-stone-600">
                    <span>Ambang menang: {activeCrisis.winThreshold ?? 51}%</span>
                    <span>{activeCrisis.isDeputyRole ? 'Mode: Kampanye Wakil' : `Kesiapan debat: ${activeCrisis.prep ?? 0}/45`}</span>
                  </div>
                  {!activeCrisis.isDeputyRole && (
                    <>
                      <p className="text-[11px] uppercase tracking-widest font-semibold text-amber-800">Media & Debat (sekali per pemilu)</p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(['doorstop', 'interview', 'debate'] as MediaKind[]).map((k) => {
                          const used = (activeCrisis.mediaUsed ?? []).includes(k);
                          return (
                            <button
                              key={k}
                              disabled={used}
                              onClick={() => setMedia({ kind: k, qs: buildMediaSession(k), picks: [] })}
                              className="p-2 rounded-xl bg-stone-900 text-[#FAF7F0] text-[11px] font-medium disabled:opacity-40 text-center leading-tight"
                            >
                              {MEDIA_META[k].label}
                              <div className="font-normal text-[11px] text-stone-300 mt-0.5">{used ? 'Sudah' : `${MEDIA_META[k].count} pertanyaan`}</div>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                  <p className="text-[11px] uppercase tracking-widest font-semibold text-amber-800 pt-1">
                    {activeCrisis.isDeputyRole ? 'Aksi Kampanye Pendukung (1 kuartal)' : 'Aksi Lapangan (tiap aksi memakai 1 kuartal)'}
                  </p>
                  {(activeCrisis.isDeputyRole
                    ? [
                        { a: 'deputy_complement_base', t: 'Garap Basis Suara Pelengkap ($2.500)', d: 'Tambal segmen pemilih lemah Calon Kepala · Suara & Soliditas naik.', c: '' },
                        { a: 'deputy_debate', t: 'Debat Khusus Wakil (Gratis)', d: 'Tampil taktis di isu teknis & ekonomi · Ikut Smarts Anda.', c: '' },
                        { a: 'deputy_coalition_guard', t: 'Jaga Soliditas Koalisi & Logistik ($4.000)', d: 'Soliditas Pasangan +10 agar partai pendukung tidak membelot.', c: '' },
                        { a: 'deputy_damage_control', t: 'Pasang Badan di Media (Gratis)', d: 'Redam serangan ke Calon Kepala · Soliditas +12, tapi Heat +5.', c: '' },
                        { a: 'deputy_overshadow', t: 'Manuver Panggung Pribadi ("Matahari Kembar")', d: 'Naikkan Reputasi pribadi (+4), tapi Soliditas Pasangan anjlok -14!', c: 'bad' },
                      ]
                    : [
                        { a: 'election_campaign', t: 'Kampanye Terbuka ($5.000)', d: 'Naikkan suara secara legal.', c: '' },
                        { a: 'election_rally', t: 'Blusukan ($2.000)', d: 'Suara naik, Health -3 & Stres +6.', c: '' },
                        { a: 'election_ad', t: 'Iklan & Baliho ($8.000)', d: `Suara besar, efek menurun bila diulang${(activeCrisis.adUses ?? 0) > 0 ? ` (sudah ${activeCrisis.adUses}x)` : ''}.`, c: '' },
                        { a: 'election_coalition', t: 'Bangun Koalisi', d: 'Suara naik, Etika -3 & utang politik.', c: '' },
                        { a: 'election_prep', t: 'Latihan Debat ($1.500)', d: 'Kesiapan debat +15 (suara tidak naik).', c: '' },
                        { a: 'election_black', t: 'Politik Uang & Kampanye Gelap ($12.000)', d: 'Suara melonjak, risiko Heat naik.', c: 'bad' },
                      ]
                  ).map((x) => (
                    <button
                      key={x.a}
                      onClick={() => setGame((g) => (g ? executeCrisisAction(g, x.a as Parameters<typeof executeCrisisAction>[1]) : g))}
                      className={`w-full p-2.5 rounded-xl border text-left ${x.c === 'bad' ? 'bg-rose-50 border-rose-700' : 'bg-white border-stone-800 hover:bg-emerald-50'}`}
                    >
                      <div className={`font-semibold text-xs ${x.c === 'bad' ? 'text-rose-900' : 'text-stone-900'}`}>{x.t}</div>
                      <div className={`text-[11px] ${x.c === 'bad' ? 'text-rose-700' : 'text-stone-600'}`}>{x.d}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* OBITUARY & LEGACY MODAL */}
        {!isAlive && obituary && (
          <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-[#FAF7F0] rounded-3xl max-w-md w-full max-h-[88dvh] overflow-y-auto p-5 space-y-3.5 border border-stone-300 shadow-xl">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-rose-700">
                  Akhir Perjalanan · Gen #{game.generation}
                </span>
                <h2 className="text-xl font-semibold text-stone-900 mt-0.5">
                  {character.name} ({obituary.finalAge} Tahun)
                </h2>
                <p className="text-sm text-stone-700 mt-1">{obituary.causeOfDeath}</p>
              </div>

              <div className="bg-white rounded-2xl p-3.5 space-y-1.5 text-xs border border-stone-200">
                <div className="flex justify-between">
                  <span className="text-stone-500">Gelar Warisan</span>
                  <strong className="text-stone-900">{obituary.legacyTitle}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Puncak Karier</span>
                  <strong className="text-stone-900">{obituary.peakCareerTitle}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Kekayaan Bersih</span>
                  <strong className="text-emerald-700">{formatMoney(obituary.finalNetWorth)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Warisan Bersih</span>
                  <strong className="text-stone-900">{formatMoney(obituary.netInheritance)}</strong>
                </div>
              </div>

              <div className="space-y-2.5">
                {(() => {
                  const livingChildren = (character.children ?? []).filter((c) => c.isAlive !== false);
                  if (livingChildren.length > 0) {
                    const activeId = selectedHeirId && livingChildren.some((c) => c.id === selectedHeirId)
                      ? selectedHeirId
                      : livingChildren[0].id;
                    const activeChild = livingChildren.find((c) => c.id === activeId) ?? livingChildren[0];
                    return (
                      <div className="space-y-2">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-600">
                          Pilih Keturunan Penerus Dinasti ({livingChildren.length} anak)
                        </div>
                        <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
                          {livingChildren.map((ch) => {
                            const isSel = ch.id === activeId;
                            return (
                              <button
                                key={ch.id}
                                type="button"
                                onClick={() => setSelectedHeirId(ch.id)}
                                className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between gap-2.5 transition ${
                                  isSel ? 'bg-emerald-50 border-emerald-700' : 'bg-white border-stone-200 hover:border-stone-500'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <LayeredPortrait
                                    age={ch.age}
                                    gender={ch.gender}
                                    countryId={character.countryId}
                                    seed={ch.name}
                                    health={90}
                                    stress={10}
                                    careerId="unemployed"
                                    hasScar={false}
                                    mood="happy"
                                    size={36}
                                  />
                                  <div className="min-w-0">
                                    <div className="text-xs font-medium text-stone-900 truncate">
                                      {ch.name}
                                      {ch.degrees && ch.degrees.length > 0 ? `, ${ch.degrees.join(', ')}` : ''}
                                    </div>
                                    <div className="text-[11px] text-stone-600">
                                      {ch.age} thn · {ch.careerTitle ?? (ch.educationStage === 'university' ? 'Mahasiswa' : 'Pelajar / Umum')}
                                      {ch.relationshipStatus === 'married'
                                        ? ` · Menikah${ch.childrenCount ? ` (${ch.childrenCount} anak)` : ''}`
                                        : ch.relationshipStatus === 'dating'
                                          ? ' · Berpacaran'
                                          : ''}
                                    </div>
                                  </div>
                                </div>
                                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${isSel ? 'bg-emerald-700 text-white' : 'bg-stone-100 text-stone-600'}`}>
                                  {isSel ? 'Dipilih' : 'Pilih'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        <button
                          onClick={() => {
                            setGame((g) => (g ? continueAsHeir(g, activeChild.id) : g));
                            setSelectedHeirId(null);
                          }}
                          className="w-full py-3 rounded-2xl bg-emerald-700 text-white font-semibold text-sm border border-stone-300 flex items-center justify-center gap-2 hover:bg-emerald-800 transition"
                        >
                          <UserPlus className="w-4 h-4" />
                          Lanjut sebagai {activeChild.name}
                        </button>
                      </div>
                    );
                  }
                  if (character.heir) {
                    return (
                      <button
                        onClick={() => setGame((g) => (g ? continueAsHeir(g) : g))}
                        className="w-full py-3 rounded-2xl bg-emerald-700 text-white font-semibold text-sm border border-stone-300 flex items-center justify-center gap-2"
                      >
                        <UserPlus className="w-4 h-4" />
                        Lanjut sebagai {character.heir.name}
                      </button>
                    );
                  }
                  return null;
                })()}
                <button
                  onClick={() => setShowHistoryModal(true)}
                  className="w-full py-2 rounded-2xl bg-white border border-stone-300 text-stone-800 font-medium text-xs hover:border-stone-900 transition"
                >
                  Lihat Sejarah Generasi ({(game.dynastyHistory ?? []).length})
                </button>
                <button
                  onClick={handleReset}
                  className="w-full py-2.5 rounded-2xl bg-stone-900 text-amber-100 font-medium text-sm"
                >
                  Mulai Kehidupan Baru
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL SEJARAH GENERASI / DINASTI */}
        {showHistoryModal && (
          <BottomSheet onClose={() => setShowHistoryModal(false)} zIndexClass="z-50" sheetClassName="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-300">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-800">
                    Arsip Dinasti
                  </span>
                  <h2 className="text-lg font-semibold text-stone-900">Sejarah Generasi</h2>
                </div>
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="px-3 py-1 rounded-xl bg-stone-900 text-white text-xs font-medium"
                >
                  Tutup
                </button>
              </div>

              {/* Generasi Aktif */}
              {isAlive && (
                <div className="bg-emerald-50 border-2 border-emerald-700 rounded-2xl p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase text-emerald-800">
                      Generasi #{game.generation} · Aktif
                    </span>
                    <span className="text-xs font-semibold text-emerald-800">
                      {formatMoney(getNetWorth(game))}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-stone-900">
                    {formatNameWithDegrees(character.name, character.degrees, character.hasDegree, character.universityMajor, character.professorStatus)}
                  </div>
                  <div className="text-[11px] text-stone-600">
                    {character.age} thn · {currentTier ? currentTier.title : character.peakCareerTitle} · {country.name}
                  </div>
                </div>
              )}

              {(game.dynastyHistory ?? []).length === 0 ? (
                <p className="text-xs text-stone-500 text-center py-4">
                  Belum ada generasi sebelumnya yang selesai. Riwayat pencapaian dan kekayaan tiap generasi akan tercatat otomatis di sini.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {[...(game.dynastyHistory ?? [])].reverse().map((gen) => (
                    <div key={`${gen.generation}-${gen.deathYear}`} className="bg-white border border-stone-200 rounded-2xl p-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase text-stone-500">
                          Gen #{gen.generation} · {gen.birthYear}–{gen.deathYear} ({gen.ageAtDeath} thn)
                        </span>
                        <span className="text-xs font-semibold text-emerald-700">
                          {formatMoney(gen.netWorth)}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-stone-900">{gen.name}</div>
                      <div className="text-[11px] font-semibold text-stone-700">
                        Puncak: {gen.peakCareerTitle} · {gen.countryName}
                      </div>
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {gen.achievements.map((ach, i) => (
                          <span key={i} className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#FAF7F0] border border-stone-200 text-stone-700">
                            ★ {ach}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </BottomSheet>
        )}

        {/* MODAL UNDANGAN & SESI MEDIA (PODCAST / WAWANCARA TV / TALKSHOW) */}
        {(mediaShowSession || game.pendingMediaInvite) && isAlive && !activeEvent && !activeCrisis && (
          <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-[#FAF7F0] rounded-3xl max-w-md w-full max-h-[88dvh] overflow-y-auto p-5 space-y-3.5 border border-stone-300 shadow-xl">
              {!mediaShowSession && game.pendingMediaInvite ? (
                <>
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-800">
                      Undangan Media · {SHOW_META[game.pendingMediaInvite.kind].label}
                    </span>
                    <h2 className="text-lg font-semibold text-stone-900 mt-0.5">
                      {game.pendingMediaInvite.showTitle}
                    </h2>
                    <p className="text-xs text-stone-600 mt-1">
                      Host: <strong>{game.pendingMediaInvite.hostName}</strong> · Honor: <strong className="text-emerald-700">${game.pendingMediaInvite.honorarium.toLocaleString()}</strong>
                    </p>
                  </div>
                  <p className="text-xs text-stone-700 bg-white border border-stone-200 rounded-xl p-3 leading-relaxed">
                    {game.pendingMediaInvite.reason}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const inv = game.pendingMediaInvite!;
                        const questions = buildEntertainmentSession(character, inv.kind);
                        setMediaShowSession({ invite: inv, questions, idx: 0, picks: [] });
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-stone-900 text-amber-100 text-xs font-medium hover:bg-stone-800 transition"
                    >
                      Terima & Mulai Tampil
                    </button>
                    <button
                      onClick={() => setGame((g) => (g ? declineMediaInvite(g) : g))}
                      className="px-4 py-2.5 rounded-xl bg-white border border-stone-300 text-stone-700 text-xs font-medium hover:border-stone-900 transition"
                    >
                      Tolak
                    </button>
                  </div>
                </>
              ) : mediaShowSession ? (() => {
                const curQ = mediaShowSession.questions[mediaShowSession.idx];
                return (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-800">
                        {mediaShowSession.invite.showTitle}
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-stone-200 text-stone-800">
                        Pertanyaan {mediaShowSession.idx + 1}/{mediaShowSession.questions.length}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-stone-900 leading-snug bg-white border border-stone-200 rounded-xl p-3">
                      {curQ.q}
                    </p>
                    <div className="space-y-2">
                      {curQ.options.map((o) => (
                        <button
                          key={o.style}
                          onClick={() => {
                            const nextPicks = [...mediaShowSession.picks, o.style];
                            if (mediaShowSession.idx + 1 < mediaShowSession.questions.length) {
                              setMediaShowSession({ ...mediaShowSession, idx: mediaShowSession.idx + 1, picks: nextPicks });
                            } else {
                              const inv = mediaShowSession.invite;
                              setMediaShowSession(null);
                              setGame((g) => (g ? completeMediaShow(g, inv, nextPicks) : g));
                            }
                          }}
                          className="w-full text-left p-3 rounded-xl bg-white border border-stone-200 hover:border-stone-900 transition space-y-0.5"
                        >
                          <div className="text-xs font-medium text-stone-900 leading-snug">{o.label}</div>
                          <div className="text-[11px] text-stone-500">{o.hint}</div>
                        </button>
                      ))}
                    </div>
                  </>
                );
              })() : null}
            </div>
          </div>
        )}

        {/* FULL-SCREEN COMPACT CHARACTER PROFILE */}
        {showProfileModal && (
          <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-[#FAF7F0] sm:bg-stone-950/75 sm:backdrop-blur-xs flex justify-center sm:p-4">
            <div className="bg-[#FAF7F0] w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-xl sm:rounded-2xl sm:border sm:border-stone-300 shadow-xl flex flex-col overflow-hidden">
              {/* Sticky Compact Top Bar */}
              <div className="bg-[#B91C1C] text-white px-3.5 py-2.5 flex items-center justify-between shrink-0">
                <span className="text-xs font-medium tracking-tight text-amber-200">
                  Profil · Gen #{game.generation}
                </span>
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white transition"
                >
                  Tutup
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                {/* Compact Identity Card */}
                <div className="flex items-center gap-3 bg-white rounded-xl p-2.5 border border-stone-200 shadow-2xs">
                  <LayeredPortrait
                    age={character.age}
                    gender={character.gender}
                    countryId={character.countryId}
                    seed={character.avatarSeed ?? character.name}
                    health={character.health}
                    stress={character.stress}
                    careerId={character.careerId}
                    hasScar={character.hasScar}
                    mood={game.currentMood}
                    size={52}
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-medium text-stone-900 truncate">
                      {formatNameWithDegrees(character.name, character.degrees, character.hasDegree, character.universityMajor, character.professorStatus)}
                    </h2>
                    <p className="text-[11px] text-stone-600 truncate">
                      {character.gender === 'male' ? 'Laki-laki' : 'Perempuan'} · {character.age} thn ({character.birthYear}) · {country.flag} {country.name}
                    </p>
                    <p className="text-[11px] text-stone-500 truncate">
                      Kelas {character.socialClass === 'upper' ? 'Atas' : character.socialClass === 'middle' ? 'Menengah' : 'Pekerja'} ·{' '}
                      {STAGE_LABELS[character.educationStage]}
                    </p>
                  </div>
                </div>

                {/* All Indicators as Clean Horizontal Bars */}
                <div className="bg-white rounded-xl p-3 border border-stone-200 space-y-2 shadow-2xs">
                  <h3 className="text-[11px] font-medium uppercase tracking-wider text-stone-500">
                    Indikator Karakter
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                    {(
                      [
                        { label: 'Health', value: character.health, invert: false },
                        { label: 'Happy', value: character.happiness, invert: false },
                        { label: 'Smarts', value: character.smarts, invert: false },
                        { label: 'Looks', value: character.looks ?? 60, invert: false },
                        { label: 'Kesuburan', value: character.age < 18 ? (character.fertility ?? 78) : getEffectiveFertility(character.age, character.fertility ?? 78), invert: false },
                        { label: 'Reputasi', value: character.reputation, invert: false },
                        { label: 'Etika', value: character.publicEthics ?? 85, invert: false },
                        { label: 'Luck', value: character.luck ?? 50, invert: false },
                        { label: 'Stress', value: character.stress, invert: true },
                        { label: 'Heat', value: character.heat, invert: true },
                      ] as const
                    ).map((s) => {
                      const v = Math.max(0, Math.min(100, Math.round(s.value)));
                      const barColor = s.invert
                        ? v >= 65
                          ? 'bg-rose-600'
                          : v >= 35
                            ? 'bg-amber-500'
                            : 'bg-emerald-600'
                        : v >= 60
                          ? 'bg-emerald-600'
                          : v >= 35
                            ? 'bg-amber-500'
                            : 'bg-rose-600';
                      return (
                        <div key={s.label} className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold text-stone-700 w-16 shrink-0">{s.label}</span>
                          <div className="flex-1 h-3.5 rounded-full bg-stone-200 overflow-hidden relative">
                            <div className={`h-full rounded-full ${barColor}`} style={{ width: `${v}%` }} />
                            <span className="absolute inset-0 flex items-center justify-end pr-1.5 text-[11px] font-medium text-stone-900 drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]">
                              {v}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Compact Family & Parents */}
                <div className="bg-white rounded-xl p-3 border border-stone-200 space-y-1.5 shadow-2xs">
                  <h3 className="text-[11px] font-medium uppercase tracking-wider text-stone-500">
                    Keluarga
                  </h3>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                    {[
                      { label: 'Dekat Ortu', v: Math.round(character.parents.relationship) },
                      { label: 'Nurut', v: Math.round(character.parents.obedience ?? 75) },
                    ].map((s) => (
                      <div key={s.label} className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-stone-700 w-16 shrink-0">{s.label}</span>
                        <div className="flex-1 h-3.5 rounded-full bg-stone-200 overflow-hidden relative">
                          <div
                            className={`h-full rounded-full ${s.v >= 60 ? 'bg-emerald-600' : s.v >= 35 ? 'bg-amber-500' : 'bg-rose-600'}`}
                            style={{ width: `${s.v}%` }}
                          />
                          <span className="absolute inset-0 flex items-center justify-end pr-1.5 text-[11px] font-medium text-stone-900 drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]">
                            {s.v}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="text-xs text-stone-600 flex justify-between pt-1 border-t border-stone-100">
                    <span>Uang Jajan</span>
                    <strong className={character.parents.allowanceCutOff ? 'text-rose-700' : 'text-stone-900'}>
                      {character.age > 16
                        ? 'Selesai (17+)'
                        : character.parents.allowanceCutOff
                          ? 'Dihentikan'
                          : 'Aktif'}
                    </strong>
                  </div>
                </div>

                {/* Compact Records */}
                <div className="bg-white rounded-xl p-3 border border-stone-200 space-y-1.5 text-xs shadow-2xs">
                  <h3 className="text-[11px] font-medium uppercase tracking-wider text-stone-500">
                    Rekam Jejak
                  </h3>
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500">Pekerjaan</span>
                    <strong className="text-stone-900 text-right">{currentTier ? currentTier.title : 'Belum Bekerja'}</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500">Side Hustle</span>
                    <strong className="text-stone-900 truncate max-w-[60%] text-right">
                      {(character.activeSideHustleIds ?? []).length > 0
                        ? (character.activeSideHustleIds ?? [])
                            .map((id) => SIDE_HUSTLES.find((h) => h.id === id)?.name)
                            .filter(Boolean)
                            .join(', ')
                        : '-'}
                    </strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500">Kas · Net Worth</span>
                    <strong className="text-emerald-700">
                      {formatMoney(character.money)} · {formatMoney(netWorth)}
                    </strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500">Catatan Hukum</span>
                    <strong className={character.criminalRecord ? 'text-rose-700' : 'text-emerald-700'}>
                      {character.criminalRecord ? 'Ada Catatan' : 'Bersih'}
                    </strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500">UU Diubah</span>
                    <strong className="text-stone-900">{character.lawsChangedCount}</strong>
                  </div>
                  {character.flags.length > 0 && (
                    <div className="pt-1.5 border-t border-stone-100 flex flex-wrap gap-1">
                      {character.flags.map((fl) => (
                        <span
                          key={fl}
                          className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-medium capitalize"
                        >
                          {fl.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {(character.publishedBooks ?? []).length > 0 && (
                  <div className="bg-white rounded-xl p-3 border border-stone-200 space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[11px] font-medium uppercase tracking-wider text-stone-500">
                        Katalog Buku Terbit ({(character.publishedBooks ?? []).length})
                      </h3>
                      <span className="text-[10px] font-semibold text-emerald-700">
                        Total {formatMoney((character.publishedBooks ?? []).reduce((s, b) => s + b.totalRoyalty, 0))}
                      </span>
                    </div>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {(character.publishedBooks ?? []).map((b) => (
                        <div key={b.id} className="flex items-center justify-between gap-2 text-[11px] py-1 border-t border-stone-100 first:border-t-0">
                          <div className="min-w-0">
                            <div className="font-medium text-stone-900 truncate">{b.title}</div>
                            <div className="text-[10px] text-stone-500">
                              {b.year} · {b.outcome === 'bestseller' ? 'Bestseller' : b.outcome === 'controversial' ? 'Kontroversial' : b.outcome === 'solid' ? 'Laris' : 'Sepi'}
                              {b.yearsLeft > 0 ? ` · +${formatMoney(b.annualRoyalty)}/thn (${b.yearsLeft} thn)` : ''}
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                            {formatMoney(b.totalRoyalty)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bottom Actions */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileModal(false);
                      setShowHistoryModal(true);
                    }}
                    className="py-2 px-3 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white font-semibold text-xs transition"
                  >
                    Riwayat Generasi
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileModal(false);
                      setShowResetConfirm(true);
                    }}
                    className="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Mulai Ulang
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BIRO JODOH / DATING APP MODAL (18+) */}
        {datingAppCandidates && (
          <BottomSheet onClose={() => setDatingAppCandidates(null)} zIndexClass="z-50" sheetClassName="p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-stone-300 pb-2.5">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-rose-700">
                    Aplikasi Biro Jodoh (18+)
                  </span>
                  <h2 className="text-base font-semibold text-stone-900">Kandidat Pasangan di {country.name}</h2>
                </div>
                <button
                  onClick={() => setDatingAppCandidates(null)}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-stone-200 text-stone-700 hover:bg-stone-300"
                >
                  Tutup
                </button>
              </div>

              <div className="space-y-3">
                {datingAppCandidates.map((cand) => (
                  <div
                    key={cand.id}
                    className="bg-white border border-stone-200 rounded-2xl p-3.5 flex items-center gap-3.5"
                  >
                    <LayeredPortrait
                      age={cand.age}
                      gender={cand.gender}
                      countryId={character.countryId}
                      health={90}
                      stress={15}
                      careerId={cand.careerId}
                      hasScar={false}
                      mood="happy"
                      size={64}
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-sm text-stone-900 truncate">
                          {cand.name}, {cand.age}
                        </h3>
                        <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full shrink-0">
                          Looks {cand.looks}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-stone-700">{cand.job}</p>
                      <p className="text-[11px] text-stone-500 line-clamp-2">{cand.bio}</p>
                      <button
                        onClick={() => {
                          setGame((g) => (g ? matchWithCandidate(g, cand) : g));
                          setDatingAppCandidates(null);
                        }}
                        className="mt-1 w-full py-1.5 rounded-xl bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 transition"
                      >
                        Ajak Kenalan / Match
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-white border border-stone-200 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium text-stone-700">Rentang Umur</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={18}
                      max={85}
                      value={datingMinAge}
                      onChange={(e) => setDatingMinAge(Math.max(18, Number(e.target.value) || 18))}
                      className="w-14 px-2 py-1 rounded-lg border border-stone-300 text-center text-xs font-medium text-stone-900"
                    />
                    <span className="text-stone-400">–</span>
                    <input
                      type="number"
                      min={18}
                      max={90}
                      value={datingMaxAge}
                      onChange={(e) => setDatingMaxAge(Math.max(18, Number(e.target.value) || 18))}
                      className="w-14 px-2 py-1 rounded-lg border border-stone-300 text-center text-xs font-medium text-stone-900"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      [18, 25],
                      [25, 35],
                      [35, 50],
                      [50, 70],
                    ] as const
                  ).map(([lo, hi]) => (
                    <button
                      key={`${lo}-${hi}`}
                      onClick={() => {
                        setDatingMinAge(lo);
                        setDatingMaxAge(hi);
                        setDatingAppCandidates(generateDatingCandidates(game, lo, hi));
                      }}
                      className="px-2 py-0.5 rounded-md bg-stone-100 hover:bg-stone-200 text-[11px] font-semibold text-stone-700"
                    >
                      {lo}–{hi} thn
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setDatingAppCandidates(generateDatingCandidates(game, datingMinAge, Math.max(datingMinAge, datingMaxAge)))}
                className="w-full py-2.5 rounded-2xl bg-stone-900 text-amber-100 text-xs font-semibold hover:bg-stone-800 transition"
              >
                Cari Kandidat ({datingMinAge}–{Math.max(datingMinAge, datingMaxAge)} thn)
              </button>
          </BottomSheet>
        )}

        {/* PARTNER GIFT MODAL */}
        {showGiftModal && character.partner && (
          <BottomSheet onClose={() => setShowGiftModal(false)} zIndexClass="z-50" sheetClassName="p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-stone-300 pb-2.5">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-800">
                    Beri Hadiah
                  </span>
                  <h2 className="text-base font-semibold text-stone-900">Untuk {character.partner.name}</h2>
                </div>
                <button
                  onClick={() => setShowGiftModal(false)}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-stone-200 text-stone-700 hover:bg-stone-300"
                >
                  Tutup
                </button>
              </div>
              <div className="space-y-2">
                {PARTNER_GIFTS.map((gift) => {
                  const canAfford = character.money >= gift.cost;
                  return (
                    <button
                      key={gift.id}
                      disabled={!canAfford}
                      onClick={() => {
                        setGame((g) => (g ? givePartnerGift(g, gift.id) : g));
                        setShowGiftModal(false);
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition ${
                        canAfford
                          ? 'bg-white border-stone-300 hover:border-stone-900'
                          : 'bg-stone-100 border-stone-200 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-stone-900">{gift.name}</span>
                        <span className="text-xs font-semibold text-emerald-700">
                          {gift.cost === 0 ? 'GRATIS' : `$${gift.cost.toLocaleString()}`}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600 mt-0.5">{gift.description}</p>
                    </button>
                  );
                })}
              </div>
          </BottomSheet>
        )}

        {/* INTIMACY SAFE VS UNSAFE MODAL */}
        {/* BOOK PUBLISHING MODAL */}
        {showBookModal && isAlive && (() => {
          const availGenres = getAvailableBookGenres(character);
          const selectedGenre = availGenres.find((g) => g.id === bookGenre) ?? availGenres[0];
          const selectedPub = BOOK_PUBLISHERS.find((p) => p.id === bookPublisher) ?? BOOK_PUBLISHERS[0];
          const hasPostgrad = (character.degrees ?? []).some((d) => d.level === 'S2' || d.level === 'S3');
          const pubLocked = !!(selectedPub.minRep && character.reputation < selectedPub.minRep && !(selectedPub.allowPostgradBypass && hasPostgrad));
          const canAfford = character.money >= selectedPub.cost;
          return (
            <BottomSheet onClose={() => setShowBookModal(false)} zIndexClass="z-[57]" sheetClassName="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-stone-900">Terbitkan Buku Baru</h2>
                    <p className="text-[11px] text-stone-500">Genre disaring sesuai profesi & rekam jejak Anda</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowBookModal(false)}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-stone-200 text-stone-700 hover:bg-stone-300"
                  >
                    Tutup
                  </button>
                </div>

                {/* 1. Genre relevan */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">1. Pilih Genre Relevan</div>
                  <div className="space-y-1.5">
                    {availGenres.map((g) => {
                      const active = selectedGenre?.id === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setBookGenre(g.id)}
                          className={`w-full text-left p-2.5 rounded-xl border transition ${
                            active ? 'bg-amber-50 border-[#B91C1C] ring-1 ring-[#B91C1C]' : 'bg-white border-stone-200 hover:border-stone-500'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-stone-900">{g.label}</span>
                            <span className="text-[10px] text-stone-500 whitespace-nowrap">{g.riskTag}</span>
                          </div>
                          <div className="text-[11px] text-stone-600 mt-0.5">{g.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Jalur Penerbit */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">2. Jalur Penerbitan</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {BOOK_PUBLISHERS.map((p) => {
                      const locked = !!(p.minRep && character.reputation < p.minRep && !(p.allowPostgradBypass && hasPostgrad));
                      const active = bookPublisher === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setBookPublisher(p.id)}
                          className={`p-2 rounded-xl border text-left transition ${
                            active
                              ? 'bg-stone-900 text-white border-stone-900'
                              : locked
                                ? 'bg-stone-100 text-stone-400 border-stone-200'
                                : 'bg-white text-stone-900 border-stone-200 hover:border-stone-600'
                          }`}
                        >
                          <div className="text-[11px] font-semibold leading-tight">{p.label}</div>
                          <div className={`text-[10px] mt-0.5 font-medium ${active ? 'text-amber-300' : 'text-emerald-700'}`}>
                            {formatMoney(p.cost)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-stone-600">{selectedPub.desc}</p>
                </div>

                {/* 3. Judul Kustom */}
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 block">
                    3. Judul Buku (Opsional)
                  </label>
                  <input
                    type="text"
                    value={bookCustomTitle}
                    onChange={(e) => setBookCustomTitle(e.target.value)}
                    placeholder={selectedGenre?.suggestedTitle ?? 'Judul buku...'}
                    maxLength={70}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-stone-300 text-xs text-stone-900 focus:outline-none focus:border-stone-900"
                  />
                </div>

                <button
                  type="button"
                  disabled={!selectedGenre || pubLocked || !canAfford}
                  onClick={() => {
                    if (!selectedGenre) return;
                    setShowBookModal(false);
                    setGame((g) =>
                      g
                        ? publishBook(g, {
                            genre: selectedGenre.id,
                            publisher: selectedPub.id,
                            customTitle: bookCustomTitle,
                          })
                        : g
                    );
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold disabled:opacity-45 transition"
                >
                  {pubLocked
                    ? `Butuh Rep ≥ ${selectedPub.minRep}% atau S2/S3`
                    : !canAfford
                      ? `Dana Kurang (${formatMoney(selectedPub.cost)})`
                      : `Terbitkan Sekarang (${formatMoney(selectedPub.cost)})`}
                </button>
            </BottomSheet>
          );
        })()}

        {showIntimacyModal && character.partner && (
          <BottomSheet onClose={() => setShowIntimacyModal(false)} zIndexClass="z-50" sheetClassName="p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-stone-300 pb-2.5">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-pink-800">
                    Momen Intim (18+)
                  </span>
                  <h2 className="text-base font-semibold text-stone-900">Bersama {character.partner.name}</h2>
                </div>
                <button
                  onClick={() => setShowIntimacyModal(false)}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-stone-200 text-stone-700 hover:bg-stone-300"
                >
                  Tutup
                </button>
              </div>
              <p className="text-xs text-stone-600">
                Pasangan dapat menerima atau menolak tergantung <strong>Mood</strong>, <strong>Sayang</strong>, dan <strong>Keterbukaan</strong>. Pilih pendekatanmu:
              </p>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    setShowIntimacyModal(false);
                    setGame((g) => (g ? partnerAction(g, 'intimacy_safe') : g));
                  }}
                  className="w-full text-left p-3.5 rounded-2xl bg-white border border-stone-300 hover:bg-emerald-50 transition"
                >
                  <div className="font-semibold text-sm text-stone-900">Main Aman (Pakai Pengaman)</div>
                  <div className="text-[11px] text-stone-600 mt-0.5">Risiko kehamilan sangat kecil (~2%), aman & nyaman.</div>
                </button>
                <button
                  onClick={() => {
                    setShowIntimacyModal(false);
                    setGame((g) => (g ? partnerAction(g, 'intimacy_unsafe') : g));
                  }}
                  className="w-full text-left p-3.5 rounded-2xl bg-rose-50 border border-rose-300 hover:bg-rose-100 transition"
                >
                  {(() => {
                    const p = character.partner;
                    const fAge = character.gender === 'female' ? character.age : (p?.age ?? 25);
                    const fBase = character.gender === 'female' ? (character.fertility ?? 78) : (p?.fertility ?? 78);
                    const eff = getEffectiveFertility(fAge, fBase);
                    const bonus = p?.status === 'married' ? 0.14 : 0;
                    const pct = Math.round(Math.min(0.85, Math.max(0.1, (eff / 100) * 0.72 + bonus)) * 100);
                    return (
                      <>
                        <div className="font-semibold text-sm text-rose-900">Tanpa Pengaman</div>
                        <div className="text-[11px] text-rose-700 mt-0.5">
                          Kesuburan efektif: <strong>{eff}%</strong> · Peluang hamil sekitar <strong>~{pct}%</strong>{p?.status === 'married' ? ' (bonus menikah)' : ''}.
                        </div>
                      </>
                    );
                  })()}
                </button>
              </div>
          </BottomSheet>
        )}

        {/* FRIEND INTERACTION MODAL */}
        {selectedFriendId && (() => {
          const fr = (character.friends ?? []).find((x) => x.id === selectedFriendId);
          if (!fr) return null;
          const isOppositeGender = fr.gender !== character.gender;
          return (
            <BottomSheet onClose={() => setSelectedFriendId(null)} zIndexClass="z-50" sheetClassName="p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-stone-300 pb-3">
                  <div className="flex items-center gap-3">
                    <LayeredPortrait
                      age={fr.age}
                      gender={fr.gender}
                      countryId={character.countryId}
                      health={90}
                      stress={15}
                      careerId={fr.careerId}
                      hasScar={false}
                      mood="happy"
                      size={58}
                    />
                    <div>
                      <h2 className="text-base font-semibold text-stone-900">
                        {fr.name} ({fr.age} thn)
                      </h2>
                      <p className="text-xs text-stone-600">{fr.jobTitle}</p>
                      {fr.age >= 18 && (
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          Status:{' '}
                          <span className="font-medium text-stone-700">
                            {fr.relationshipStatus === 'married'
                              ? `Menikah (${fr.partnerName ?? 'Pasangan'})`
                              : fr.relationshipStatus === 'dating'
                                ? `Berpacaran (${fr.partnerName ?? 'Pasangan'})`
                                : 'Lajang'}
                          </span>
                        </p>
                      )}
                      <p className="text-[11px] text-stone-500">
                        Estimasi Finansial: ~${fr.wealth.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedFriendId(null)}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-stone-200 text-stone-700 hover:bg-stone-300"
                  >
                    Tutup
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <StatGauge label="Keakraban" value={fr.closeness} barColor="bg-sky-600" />
                  <StatGauge label="Kepercayaan" value={fr.trust} barColor="bg-emerald-600" />
                  {isOppositeGender && character.age >= 14 && (
                    <StatGauge label="Ketertarikan" value={fr.attraction} barColor="bg-pink-600" />
                  )}
                </div>

                {fr.debtOwed > 0 && (
                  <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5 font-medium">
                    Kamu memiliki utang sebesar <strong>${fr.debtOwed.toLocaleString()}</strong> ke {fr.name}.
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setGame((g) => (g ? friendAction(g, fr.id, 'hangout') : g));
                      setSelectedFriendId(null);
                    }}
                    className="py-2 px-2.5 rounded-xl bg-white border border-stone-300 hover:border-stone-900 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0 text-stone-700" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                      <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                      <line x1="6" y1="2" x2="6" y2="4" />
                      <line x1="10" y1="2" x2="10" y2="4" />
                    </svg>
                    Nongkrong
                  </button>
                  {fr.debtOwed > 0 ? (
                    <button
                      onClick={() => {
                        setGame((g) => (g ? friendAction(g, fr.id, 'repay') : g));
                        setSelectedFriendId(null);
                      }}
                      className="py-2 px-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 flex items-center justify-center gap-1.5"
                    >
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M14.5 9.5a2.5 2.5 0 0 0-5 0c0 2 5 2 5 4a2.5 2.5 0 0 1-5 0" />
                        <path d="M12 6v12" />
                      </svg>
                      Bayar (${fr.debtOwed.toLocaleString()})
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setGame((g) => (g ? friendAction(g, fr.id, 'borrow') : g));
                        setSelectedFriendId(null);
                      }}
                      className="py-2 px-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold hover:border-amber-600 flex items-center justify-center gap-1.5"
                    >
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0 text-amber-700" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="6" width="20" height="12" rx="2" />
                        <circle cx="12" cy="12" r="2.5" />
                      </svg>
                      Pinjam Uang
                    </button>
                  )}
                  {character.careerId === 'politician' && character.careerTier >= 3 && (
                    <button
                      onClick={() => {
                        setGame((g) => (g ? friendAction(g, fr.id, 'directive') : g));
                        setSelectedFriendId(null);
                      }}
                      className="py-2 px-2.5 rounded-xl bg-amber-50 border-2 border-amber-600 text-amber-950 text-xs font-semibold hover:bg-amber-100 flex items-center justify-center gap-1.5"
                    >
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0 text-amber-800" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                        <line x1="4" y1="22" x2="4" y2="15" />
                      </svg>
                      Beri Direktif
                    </button>
                  )}
                  {character.age >= 18 && fr.careerId !== 'unemployed' && (
                    <button
                      onClick={() => {
                        setGame((g) => (g ? friendAction(g, fr.id, 'work_collab') : g));
                        setSelectedFriendId(null);
                      }}
                      className="py-2 px-2.5 rounded-xl bg-sky-50 border-2 border-sky-300 text-sky-900 text-xs font-semibold hover:border-sky-600 flex items-center justify-center gap-1.5"
                    >
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0 text-sky-700" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="7" width="20" height="14" rx="2" />
                        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                      </svg>
                      Kolaborasi
                    </button>
                  )}
                  {isOppositeGender && character.age >= 14 && (
                    <button
                      onClick={() => {
                        setGame((g) => (g ? friendAction(g, fr.id, 'flirt') : g));
                        setSelectedFriendId(null);
                      }}
                      className="py-2 px-2.5 rounded-xl bg-pink-50 border-2 border-pink-300 text-pink-900 text-xs font-semibold hover:border-pink-600 flex items-center justify-center gap-1.5"
                    >
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0 text-pink-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                      Flirt
                    </button>
                  )}
                  {isOppositeGender && character.age >= 15 && !character.partner && (
                    <button
                      onClick={() => {
                        setGame((g) => (g ? friendAction(g, fr.id, 'ask_dating') : g));
                        setSelectedFriendId(null);
                      }}
                      className="py-2 px-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 flex items-center justify-center gap-1.5"
                    >
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="currentColor">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                      </svg>
                      Ajak Jadian
                    </button>
                  )}
                  {isOppositeGender && character.age >= 18 && fr.age >= 18 && (
                    <button
                      onClick={() => {
                        setGame((g) => (g ? initiateSecretAffair(g, fr.id) : g));
                        setSelectedFriendId(null);
                      }}
                      className="py-2 px-2.5 rounded-xl bg-rose-900 text-rose-50 text-xs font-semibold hover:bg-rose-950 flex items-center justify-center gap-1.5"
                    >
                      Hubungan Rahasia
                    </button>
                  )}
                  {isOppositeGender && character.age >= 18 && (
                    <button
                      onClick={() => {
                        setSelectedFriendId(null);
                        setFriendIntimacyTargetId(fr.id);
                      }}
                      className="py-2 px-2.5 rounded-xl bg-rose-50 border-2 border-rose-400 text-rose-900 text-xs font-semibold hover:bg-rose-100 flex items-center justify-center gap-1.5"
                    >
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0 text-rose-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
                      </svg>
                      Bermain
                    </button>
                  )}
                  {character.age >= 12 && (
                    <button
                      onClick={() => setShowFriendGiftMenu((v) => !v)}
                      className={`py-2 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                        showFriendGiftMenu
                          ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
                          : 'bg-white border-stone-300 text-stone-900 hover:border-[#B91C1C]'
                      }`}
                    >
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="8" width="18" height="4" rx="1" />
                        <path d="M12 8v13" />
                        <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
                        <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
                      </svg>
                      Beri Hadiah
                    </button>
                  )}
                </div>

                {/* PILIHAN HADIAH RINGKAS (MUNCUL SAAT DITEKAN) */}
                {showFriendGiftMenu && character.age >= 12 && (() => {
                  const giftSt = getActionStatus(game, `friend:gift:${fr.id}`, 2);
                  return (
                    <div className="pt-2 border-t border-stone-200 space-y-1.5">
                      {giftSt.blocked && (
                        <div className="text-[11px] text-stone-500">Jeda hadiah · tersedia {giftSt.availableLabel}</div>
                      )}
                      <div className="grid grid-cols-2 gap-1.5">
                        {FRIEND_GIFTS.map((gf) => (
                          <button
                            key={gf.id}
                            disabled={giftSt.blocked || character.money < gf.cost}
                            onClick={() => {
                              setGame((g) => (g ? giveFriendGift(g, fr.id, gf.id) : g));
                              setShowFriendGiftMenu(false);
                              setSelectedFriendId(null);
                            }}
                            className={`py-2 px-2.5 rounded-xl border text-xs font-medium text-center disabled:opacity-45 disabled:cursor-not-allowed transition ${
                              fr.isOfficialContact && gf.gratificationRisk
                                ? 'bg-amber-50/70 border-amber-300 text-amber-950 hover:border-amber-600'
                                : 'bg-white border-stone-200 text-stone-900 hover:border-[#B91C1C]'
                            }`}
                          >
                            {gf.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}
            </BottomSheet>
          );
        })()}

        {/* FRIEND INTIMACY CONFIRMATION MODAL (BERMAIN) */}
        {friendIntimacyTargetId && (() => {
          const fr = (character.friends ?? []).find((x) => x.id === friendIntimacyTargetId);
          if (!fr) return null;
          return (
            <BottomSheet onClose={() => setFriendIntimacyTargetId(null)} zIndexClass="z-50" sheetClassName="p-4 space-y-3">
                <div className="bg-[#1C1917] text-[#FAF7F0] px-4 py-3 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-widest text-rose-300">
                    Konfirmasi Bermain
                  </span>
                  <button
                    onClick={() => setFriendIntimacyTargetId(null)}
                    className="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-stone-800 text-stone-300 hover:bg-stone-700"
                  >
                    Batal
                  </button>
                </div>
                <div className="p-4 space-y-3">
                  <p className="text-xs text-stone-700 leading-relaxed">
                    Ajak <strong>{fr.name}</strong> bermain secara intim? Pilih cara yang ingin dilakukan:
                    {character.partner && (
                      <span className="block mt-1 text-rose-700 font-semibold">
                        Peringatan: Kamu sedang berpasangan dengan {character.partner.name} (risiko skandal perselingkuhan!).
                      </span>
                    )}
                  </p>
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        setGame((g) => (g ? friendAction(g, fr.id, 'intimacy_safe') : g));
                        setFriendIntimacyTargetId(null);
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-white border border-stone-300 hover:bg-emerald-50 text-left transition"
                    >
                      <div className="text-xs font-semibold text-stone-900">Gunakan Pengaman</div>
                      <div className="text-[11px] text-stone-600">Risiko kehamilan sangat rendah (~3%).</div>
                    </button>
                    <button
                      onClick={() => {
                        setGame((g) => (g ? friendAction(g, fr.id, 'intimacy_unsafe') : g));
                        setFriendIntimacyTargetId(null);
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-rose-50 border-2 border-rose-500 hover:bg-rose-100 text-left transition"
                    >
                      <div className="text-xs font-semibold text-rose-900">Tanpa Pengaman</div>
                      <div className="text-[11px] text-rose-700">Rawan kehamilan (~38%) & konsekuensi etika lebih berat.</div>
                    </button>
                  </div>
                </div>
            </BottomSheet>
          );
        })()}

        {/* RESET CONFIRMATION MODAL */}
        {showResetConfirm && (
          <BottomSheet onClose={() => setShowResetConfirm(false)} zIndexClass="z-50" sheetClassName="p-4 space-y-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-rose-700">
                  Konfirmasi Reset
                </span>
                <h2 className="text-lg font-semibold text-stone-900 mt-1">
                  Mulai Ulang Kehidupan?
                </h2>
                <p className="text-sm text-stone-600 mt-1">
                  Progres karakter <strong>{character.name}</strong> saat ini akan dihapus dan Anda kembali ke layar kelahiran.
                </p>
              </div>
              <div className="flex gap-2.5 pt-1">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-2.5 rounded-2xl bg-white border border-stone-300 text-stone-800 font-semibold text-sm hover:border-stone-500 transition"
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    setShowResetConfirm(false);
                    handleReset();
                  }}
                  className="flex-1 py-2.5 rounded-2xl bg-rose-700 text-white border border-stone-300 font-semibold text-sm hover:bg-rose-800 transition"
                >
                  Ya, Reset
                </button>
              </div>
          </BottomSheet>
        )}

        {/* BOTTOM GAME CONSOLE — COMPACT ERGONOMIC DOCK & SLIM STATS */}
        <footer className="sticky bottom-0 z-20 shrink-0 border-t border-stone-200/80">
          {/* Action Dock with Raised Central Age Button */}
          <div className="bg-[#B91C1C] px-2 py-1 relative">
            <nav className="grid grid-cols-5 items-center gap-1">
              {(
                [
                  { id: 'timeline', label: 'Kronik', icon: ChronicleIcon },
                  { id: 'career', label: 'Hidup', icon: LifeIcon },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const isAct = activeTab === id;
                return (
                  <button
                    key={id}
                    aria-label={label}
                    onClick={() => {
                      setActiveTab(id);
                      setSubPage(null);
                    }}
                    className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                      isAct ? 'bg-white/15 text-white' : 'text-rose-100/80 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[10px] font-medium mt-0.5 leading-none">{label}</span>
                  </button>
                );
              })}

              {/* Center Raised +1 Tahun / +3 Bln Circle Button */}
              <div className="flex justify-center">
                <button
                  id="advance-time-btn"
                  disabled={!isAlive || (Boolean(activeEvent) && !eventMinimized) || Boolean(activeCrisis)}
                  onClick={() => setGame((g) => (g ? advanceTime(g) : g))}
                  className="-mt-5 w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white border-[3px] border-[#FAF7F0] shadow-md flex flex-col items-center justify-center disabled:bg-stone-400 disabled:border-stone-200 transition"
                >
                  <span className="text-lg font-semibold leading-none">+</span>
                  <span className="text-[10px] font-semibold uppercase tracking-tight leading-tight">
                    {game.timeScale === 'QUARTER' ? '3 Bln' : '1 Thn'}
                  </span>
                </button>
              </div>

              {(
                [
                  { id: 'finance', label: 'Aset', icon: AssetsIcon },
                  { id: 'politics', label: 'Negara', icon: NationIcon },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const isAct = activeTab === id;
                return (
                  <button
                    key={id}
                    aria-label={label}
                    onClick={() => {
                      setActiveTab(id);
                      setSubPage(null);
                    }}
                    className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                      isAct ? 'bg-white/15 text-white' : 'text-rose-100/80 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[10px] font-medium mt-0.5 leading-none">{label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Slim Horizontal Stat Strip */}
          <div className="bg-white px-3 py-1.5 grid grid-cols-2 gap-x-4 gap-y-1">
            {(
              [
                { label: 'Happy', value: character.happiness, invert: false },
                { label: 'Health', value: character.health, invert: false },
                { label: 'Smarts', value: character.smarts, invert: false },
                { label: 'Stress', value: character.stress, invert: true },
              ] as const
            ).map((s) => {
              const v = Math.max(0, Math.min(100, Math.round(s.value)));
              const barColor = s.invert
                ? v >= 70
                  ? 'bg-rose-600'
                  : v >= 45
                    ? 'bg-amber-500'
                    : 'bg-emerald-600'
                : v >= 60
                  ? 'bg-emerald-600'
                  : v >= 35
                    ? 'bg-amber-500'
                    : 'bg-rose-600';
              return (
                <div key={s.label} className="flex items-center gap-1.5">
                  <span className="text-[10px] font-medium text-stone-600 w-10 shrink-0">{s.label}</span>
                  <div className="flex-1 h-1.5 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${v}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-stone-800 w-6 text-right tabular-nums shrink-0">
                    {v}
                  </span>
                </div>
              );
            })}
          </div>
        </footer>
      </div>
    </div>
  );
}
