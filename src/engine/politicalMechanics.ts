import {
  ActiveCoalition,
  CampaignPromise,
  CampaignPromiseKey,
  CareerAction,
  CharacterState,
  Country,
  PartyRank,
  PoliticalDecisionEvent,
  PoliticalPartner,
  StateBudget,
} from '@/types/game';
import { getCountryFlavor } from '@/engine/countryFlavor';
import { getPartiesForCountry, getPartyById } from '@/engine/parties';
import { PolicyProposal } from '@/engine/powerSystems';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rr = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const pid = () => Math.random().toString(36).slice(2, 10);

// ===== 1. ROLE-SCOPED ACTION FILTERING =====

export function isCareerActionAllowedForTier(action: CareerAction, tier: number): boolean {
  if (action.allowedTiers && action.allowedTiers.length > 0) {
    return action.allowedTiers.includes(tier);
  }
  if (action.minTier && tier < action.minTier) return false;
  if (action.maxTier && tier > action.maxTier) return false;
  return true;
}

export function isCareerActionFutureLocked(action: CareerAction, tier: number): boolean {
  if (isCareerActionAllowedForTier(action, tier)) return false;
  if (action.allowedTiers && action.allowedTiers.length > 0) {
    return action.allowedTiers.some((t) => t > tier);
  }
  return Boolean(action.minTier && tier < action.minTier);
}

export function getActionUnlockLabel(action: CareerAction): string {
  if (action.allowedTiers && action.allowedTiers.length > 0) {
    return `Khusus jenjang ${action.allowedTiers.join(', ')}`;
  }
  return `Terbuka di jenjang ${action.minTier ?? 1}`;
}

export function isDeputyPoliticalTier(tier: number): boolean {
  return tier === 3 || tier === 5 || tier === 8;
}

export function isExecutiveHeadTier(tier: number): boolean {
  return tier === 4 || tier === 6 || tier === 9;
}

// ===== 2. CAMPAIGN PROMISES CATALOG =====

export interface CampaignPromiseDef {
  key: CampaignPromiseKey;
  title: string;
  description: string;
  targetDesc: string;
}

export const CAMPAIGN_PROMISE_CATALOG: CampaignPromiseDef[] = [
  {
    key: 'infra',
    title: 'Percepatan Infrastruktur & Ekonomi',
    description: 'Mendorong pertumbuhan ekonomi lewat alokasi infrastruktur >= 35% atau kebijakan ekonomi.',
    targetDesc: 'Alokasi Infrastruktur >= 35% atau PDB tumbuh +0.4%',
  },
  {
    key: 'health',
    title: 'Layanan Kesehatan Merata',
    description: 'Memperkuat subsidi kesehatan publik dan kualitas layanan rumah sakit.',
    targetDesc: 'Subsidi Kesehatan naik +5 atau Alokasi Kesehatan >= 30%',
  },
  {
    key: 'clean',
    title: 'Pemerintahan Bersih Anti-Korupsi',
    description: 'Menjaga integritas anggaran bebas skandal OTT dan menurunkan indeks korupsi.',
    targetDesc: 'Heat <= 25 & Risiko Audit <= 25% tanpa skandal korupsi',
  },
  {
    key: 'jobs',
    title: 'Bansos & Perlindungan Rakyat',
    description: 'Memperluas jaring pengaman sosial dan menjaga kepuasan publik tinggi.',
    targetDesc: 'Alokasi Bansos >= 30% & Acceptance >= 62%',
  },
  {
    key: 'stability',
    title: 'Stabilitas & Keamanan Wilayah',
    description: 'Menjaga ketertiban, meredam konflik sosial, dan memperkuat kepercayaan publik.',
    targetDesc: 'Stabilitas >= 65 & Kepercayaan Publik >= 60',
  },
];

export function createCampaignPromises(
  keys: CampaignPromiseKey[],
  country: Country,
  year: number,
  targetTier: number
): CampaignPromise[] {
  const unique = Array.from(new Set(keys)).slice(0, 2);
  return unique
    .map((k): CampaignPromise | null => {
      const def = CAMPAIGN_PROMISE_CATALOG.find((c) => c.key === k);
      if (!def) return null;
      const baselineVal =
        k === 'infra'
          ? country.economy.gdpGrowth
          : k === 'health'
            ? country.economy.healthcareSubsidy
            : k === 'clean'
              ? country.politics.corruption
              : k === 'stability'
                ? country.politics.stability
                : 55;
      return {
        id: `prm_${pid()}`,
        key: k,
        title: def.title,
        description: def.description,
        targetDesc: def.targetDesc,
        yearSet: year,
        targetTier,
        baselineVal,
        status: 'active',
      };
    })
    .filter((x): x is CampaignPromise => x !== null);
}

export function evaluateCampaignPromisesYearly(
  char: CharacterState,
  country: Country
): { notes: string[]; fulfilledDelta: number; brokenDelta: number } {
  const notes: string[] = [];
  let fulfilledDelta = 0;
  let brokenDelta = 0;
  if (!char.campaignPromises || char.campaignPromises.length === 0) {
    return { notes, fulfilledDelta, brokenDelta };
  }

  const alloc = char.stateBudget?.allocations;
  const auditRisk = char.stateBudget?.auditRisk ?? 15;
  const yearsLeft = char.officeTermYearsLeft ?? 5;

  char.campaignPromises = char.campaignPromises.map((p) => {
    if (p.status !== 'active') return p;
    let met = false;
    let violated = false;

    if (p.key === 'infra') {
      met = (alloc?.infrastructure ?? 0) >= 35 || country.economy.gdpGrowth >= p.baselineVal + 0.4;
    } else if (p.key === 'health') {
      met = (alloc?.health ?? 0) >= 30 || country.economy.healthcareSubsidy >= p.baselineVal + 5;
    } else if (p.key === 'clean') {
      if (char.heat >= 45 || auditRisk >= 45 || (char.kpkStage ?? 0) >= 1) {
        violated = true;
      } else if (yearsLeft <= 2 && char.heat <= 25 && auditRisk <= 25) {
        met = true;
      }
    } else if (p.key === 'jobs') {
      met = (alloc?.welfare ?? 0) >= 30 && (char.approvalRating ?? 50) >= 62;
    } else if (p.key === 'stability') {
      met = country.politics.stability >= 65 && country.politics.publicTrust >= 60;
    }

    if (violated) {
      brokenDelta += 1;
      char.approvalRating = clamp((char.approvalRating ?? 55) - 6, 0, 100);
      notes.push(`Janji Kampanye Ingkar: "${p.title}" dilanggar! Publik & media menyorot keras (Acceptance -6).`);
      return { ...p, status: 'broken' as const };
    }
    if (met && yearsLeft <= 3) {
      fulfilledDelta += 1;
      char.approvalRating = clamp((char.approvalRating ?? 55) + 5, 0, 100);
      char.reputation = clamp(char.reputation + 4, 0, 100);
      notes.push(`Janji Kampanye Terpenuhi: "${p.title}"! Kepercayaan pemilih melonjak (Acceptance +5, Rep +4).`);
      return { ...p, status: 'fulfilled' as const };
    }
    if (yearsLeft <= 1) {
      brokenDelta += 1;
      char.approvalRating = clamp((char.approvalRating ?? 55) - 5, 0, 100);
      notes.push(`Janji Kampanye Belum Terpenuhi: "${p.title}" ditagih publik jelang akhir periode (Acceptance -5).`);
      return { ...p, status: 'broken' as const };
    }
    return p;
  });

  return { notes, fulfilledDelta, brokenDelta };
}

export function getPromiseElectionBonus(char: CharacterState): { bonus: number; summary: string | null } {
  const promises = char.campaignPromises ?? [];
  if (promises.length === 0) return { bonus: 0, summary: null };
  const fulfilled = promises.filter((p) => p.status === 'fulfilled').length;
  const broken = promises.filter((p) => p.status === 'broken').length;
  const bonus = fulfilled * 5 - broken * 5;
  if (bonus === 0) return { bonus: 0, summary: null };
  return {
    bonus,
    summary:
      bonus > 0
        ? `Rekam Jejak Amanah (+${bonus}% suara dari ${fulfilled} janji terpenuhi)`
        : `Tagihan Janji Kampanye (${bonus}% suara karena ${broken} janji meleset)`,
  };
}

// ===== 3. DUET HARMONY (KEPALA <-> WAKIL) =====

export function initPoliticalPartnerForOffice(
  char: CharacterState,
  country: Country,
  partnerName?: string,
  partnerPartyName?: string
): PoliticalPartner | null {
  if (char.careerId !== 'politician') return null;
  const tier = char.careerTier;
  if (![3, 4, 5, 6, 8, 9].includes(tier)) return null;

  const isPlayerDeputy = isDeputyPoliticalTier(tier);
  const flavor = getCountryFlavor(country.id);
  const parties = getPartiesForCountry(country.id);
  const fallbackParty = pick(parties);
  const resolvedName =
    partnerName || `${pick(flavor.leaderFirstNames)} ${pick(flavor.leaderLastNames)}`;
  const resolvedParty = partnerPartyName || fallbackParty?.shortName || 'Koalisi';

  const roleLabel =
    tier === 3
      ? 'Wali Kota (Kepala)'
      : tier === 4
        ? 'Wakil Wali Kota'
        : tier === 5
          ? 'Gubernur (Kepala)'
          : tier === 6
            ? 'Wakil Gubernur'
            : tier === 8
              ? 'Presiden (Kepala Negara)'
              : 'Wakil Presiden';

  return {
    name: resolvedName,
    partyName: resolvedParty,
    roleLabel,
    isPlayerDeputy,
    harmony: rr(68, 82),
    loyalty: rr(64, 80),
    scandalRisk: rr(8, 22),
  };
}

// ===== 4. POST-ELECTION ACTIVE COALITION =====

export function initActiveCoalitionForOffice(
  char: CharacterState,
  country: Country,
  seatsPct?: number,
  partyIds?: string[],
  partyNames?: string[]
): ActiveCoalition | null {
  if (char.careerId !== 'politician' || char.careerTier < 3) return null;
  const allParties = getPartiesForCountry(country.id);
  const ownParty = getPartyById(country.id, char.partyId);
  const ids =
    partyIds && partyIds.length > 0
      ? partyIds
      : ownParty
        ? [ownParty.id, ...(allParties.filter((p) => p.id !== ownParty.id).slice(0, 1).map((p) => p.id))]
        : allParties.slice(0, 2).map((p) => p.id);
  const names =
    partyNames && partyNames.length > 0
      ? partyNames
      : ids.map((id) => allParties.find((p) => p.id === id)?.shortName ?? id);

  return {
    seatsPct: clamp(seatsPct ?? rr(36, 58), 18, 85),
    partyIds: ids,
    partyNames: names,
    satisfaction: rr(66, 80),
    broken: false,
  };
}

// ===== 5. PARLIAMENT VOTING FOR POLICIES =====

export function getParliamentVoteOdds(
  char: CharacterState,
  country: Country,
  proposal: PolicyProposal
): { odds: number; coalitionSupport: number; reason: string } {
  const coal = char.activeCoalition;
  const seats = coal?.broken ? Math.round((coal.seatsPct ?? 30) * 0.45) : (coal?.seatsPct ?? 42);
  const sat = coal?.broken ? 25 : (coal?.satisfaction ?? 65);
  const approval = char.approvalRating ?? 55;
  const rep = char.reputation ?? 50;
  const partyBonus = char.partyRank === 'ketum' ? 10 : char.partyRank === 'sekjen' ? 6 : char.partyRank === 'dpd' ? 3 : 0;

  // Perppu / RUU needs stronger parliamentary backing than Perda/Permen
  const difficultyPenalty =
    proposal.level === 'perppu' ? 14 : proposal.level === 'ruu' ? 10 : proposal.level === 'permen' ? 4 : 6;

  const rawOdds = Math.round(
    seats * 0.55 + sat * 0.25 + approval * 0.2 + rep * 0.12 + partyBonus - difficultyPenalty
  );
  const odds = clamp(rawOdds, 22, 96);
  const coalitionSupport = clamp(Math.round(seats * (sat / 80)), 12, 90);
  const reason = coal?.broken
    ? 'Koalisi retak — oposisi parlemen dominan'
    : coalitionSupport >= 50
      ? 'Mayoritas koalisi parlemen mendukung'
      : 'Kursi koalisi tipis — perlu dukungan publik kuat';

  return { odds, coalitionSupport, reason };
}

// ===== 6. ACTIVE BUDGET ALLOCATION =====

export type BudgetSector = keyof StateBudget['allocations'];

export const BUDGET_PRESETS: {
  id: string;
  label: string;
  desc: string;
  allocations: StateBudget['allocations'];
}[] = [
  {
    id: 'balanced',
    label: 'Berimbang',
    desc: 'Stabil di semua sektor tanpa gejolak',
    allocations: { welfare: 25, health: 25, infrastructure: 30, security: 20 },
  },
  {
    id: 'infra_push',
    label: 'Genjot Infrastruktur',
    desc: 'PDB naik cepat, tapi bansos sedikit terpangkas',
    allocations: { welfare: 18, health: 22, infrastructure: 42, security: 18 },
  },
  {
    id: 'pro_rakyat',
    label: 'Pro-Bansos & Kesehatan',
    desc: 'Acceptance & subsidi kesehatan melesat',
    allocations: { welfare: 35, health: 32, infrastructure: 20, security: 13 },
  },
  {
    id: 'security_first',
    label: 'Stabilitas & Keamanan',
    desc: 'Stabilitas naik, cocok saat rawan krisis',
    allocations: { welfare: 20, health: 20, infrastructure: 25, security: 35 },
  },
];

export function applyBudgetAllocationYearly(
  char: CharacterState,
  country: Country
): string | null {
  if (!char.stateBudget || char.careerId !== 'politician' || char.careerTier < 4) return null;
  if (isDeputyPoliticalTier(char.careerTier)) return null;

  const a = char.stateBudget.allocations;
  const effects: string[] = [];

  if (a.infrastructure >= 38) {
    country.economy.gdpGrowth = clamp(Number((country.economy.gdpGrowth + 0.3).toFixed(1)), -5, 12);
    effects.push('PDB +0.3%');
  }
  if (a.welfare >= 32) {
    char.approvalRating = clamp((char.approvalRating ?? 55) + 3, 0, 100);
    country.politics.publicTrust = clamp(country.politics.publicTrust + 2, 0, 100);
    effects.push('Acceptance +3');
  } else if (a.welfare <= 16) {
    char.approvalRating = clamp((char.approvalRating ?? 55) - 3, 0, 100);
    effects.push('Bansos tipis (Acceptance -3)');
  }
  if (a.health >= 30) {
    country.economy.healthcareSubsidy = clamp(country.economy.healthcareSubsidy + 3, 0, 100);
    effects.push('Kesehatan +3');
  }
  if (a.security >= 30) {
    country.politics.stability = clamp(country.politics.stability + 3, 0, 100);
    effects.push('Stabilitas +3');
  } else if (a.security <= 14) {
    country.politics.stability = clamp(country.politics.stability - 2, 0, 100);
    effects.push('Stabilitas -2');
  }

  if (effects.length === 0) return null;
  return `Realisasi alokasi ${char.stateBudget.scopeLabel}: ${effects.join(', ')}.`;
}

// ===== 7. INTERNAL PARTY STRUCTURAL TRACK =====

export const PARTY_RANK_META: Record<
  PartyRank,
  {
    label: string;
    shortLabel: string;
    order: number;
    campaignDiscount: number; // 0-0.30
    seatBonus: number; // bonus % kursi awal koalisi
    annualPrestige: number;
    nextRank?: PartyRank;
    reqInfluence?: number;
    reqRep?: number;
    cost?: number;
  }
> = {
  none: {
    label: 'Non-Partai',
    shortLabel: 'Independen',
    order: 0,
    campaignDiscount: 0,
    seatBonus: 0,
    annualPrestige: 0,
  },
  member: {
    label: 'Kader Partai',
    shortLabel: 'Kader',
    order: 1,
    campaignDiscount: 0,
    seatBonus: 0,
    annualPrestige: 0,
    nextRank: 'dpd',
    reqInfluence: 35,
    reqRep: 35,
    cost: 6000,
  },
  dpd: {
    label: 'Pengurus Daerah (DPD)',
    shortLabel: 'DPD',
    order: 2,
    campaignDiscount: 0.1,
    seatBonus: 4,
    annualPrestige: 2,
    nextRank: 'sekjen',
    reqInfluence: 60,
    reqRep: 55,
    cost: 22000,
  },
  sekjen: {
    label: 'Sekretaris Jenderal Partai',
    shortLabel: 'Sekjen',
    order: 3,
    campaignDiscount: 0.2,
    seatBonus: 8,
    annualPrestige: 4,
    nextRank: 'ketum',
    reqInfluence: 82,
    reqRep: 72,
    cost: 65000,
  },
  ketum: {
    label: 'Ketua Umum Partai (Kingmaker)',
    shortLabel: 'Ketum',
    order: 4,
    campaignDiscount: 0.3,
    seatBonus: 14,
    annualPrestige: 7,
  },
};

export function getEffectivePartyRank(char: CharacterState): PartyRank {
  if (!char.partyId) return 'none';
  return char.partyRank && char.partyRank !== 'none' ? char.partyRank : 'member';
}

// ===== 8. LINKING CAREER ACTIONS TO NEW POLITICAL SYSTEMS =====

export function applyPoliticalActionSynergy(
  char: CharacterState,
  actionId: string,
  succeeded: boolean
): string[] {
  const notes: string[] = [];
  if (char.careerId !== 'politician') return notes;

  // Party influence growth on party/legislative actions
  if (char.partyId) {
    if (['pol_grassroots', 'pol_lobby_coalition', 'pol_hak_angket', 'pol_veto_rapbd'].includes(actionId)) {
      const gain = succeeded ? rr(5, 9) : rr(1, 3);
      char.partyInfluence = clamp((char.partyInfluence ?? 20) + gain, 0, 100);
      notes.push(`Pengaruh Partai +${gain}`);
    }
  }

  // Coalition satisfaction boost on lobby/reshuffle
  if (char.activeCoalition) {
    if (actionId === 'pol_lobby_coalition') {
      const delta = succeeded ? rr(6, 11) : -3;
      char.activeCoalition = {
        ...char.activeCoalition,
        satisfaction: clamp(char.activeCoalition.satisfaction + delta, 0, 100),
        broken: char.activeCoalition.satisfaction + delta >= 35 ? false : char.activeCoalition.broken,
      };
      notes.push(`Kepuasan Koalisi ${delta >= 0 ? '+' : ''}${delta}`);
    } else if (actionId === 'pol_reshuffle' && succeeded) {
      char.activeCoalition = {
        ...char.activeCoalition,
        satisfaction: clamp(char.activeCoalition.satisfaction + 8, 0, 100),
      };
      char.impeachmentRisk = clamp((char.impeachmentRisk ?? 0) - 12, 0, 100);
      notes.push('Koalisi +8, Risiko Pemakzulan -12');
    }
  }

  // Duet Harmony updates for Deputy actions
  if (char.politicalPartner && isDeputyPoliticalTier(char.careerTier)) {
    if (actionId === 'pol_deputy_represent') {
      const d = succeeded ? rr(4, 7) : -4;
      char.politicalPartner = {
        ...char.politicalPartner,
        harmony: clamp(char.politicalPartner.harmony + d, 0, 100),
      };
      notes.push(`Harmoni Duet ${d >= 0 ? '+' : ''}${d}`);
    } else if (actionId === 'pol_deputy_memo') {
      const d = succeeded ? rr(5, 8) : -3;
      char.politicalPartner = {
        ...char.politicalPartner,
        harmony: clamp(char.politicalPartner.harmony + d, 0, 100),
      };
      notes.push(
        succeeded
          ? `Nota disetujui ${char.politicalPartner.name} (Harmoni +${d})`
          : `Nota diabaikan lingkaran Kepala (Harmoni ${d})`
      );
    } else if (actionId === 'pol_deputy_lobby_scope') {
      const d = succeeded ? rr(7, 11) : -8;
      char.politicalPartner = {
        ...char.politicalPartner,
        harmony: clamp(char.politicalPartner.harmony + d, 0, 100),
        loyalty: clamp(char.politicalPartner.loyalty + (succeeded ? 5 : -5), 0, 100),
      };
      notes.push(`Harmoni Duet ${d >= 0 ? '+' : ''}${d}`);
    } else if (actionId === 'pol_deputy_steal_spotlight') {
      const d = succeeded ? -rr(14, 20) : -rr(18, 26);
      char.politicalPartner = {
        ...char.politicalPartner,
        harmony: clamp(char.politicalPartner.harmony + d, 0, 100),
      };
      notes.push(`Harmoni Duet ${d} (Kepala gerah!)`);
    }
  }

  // DPRD Veto RAPBD & Minister Pagu boost stateBudget
  if (actionId === 'pol_veto_rapbd' && succeeded && char.stateBudget) {
    const bonus = Math.round(char.stateBudget.annualRevenue * 0.25);
    char.stateBudget = { ...char.stateBudget, treasury: char.stateBudget.treasury + bonus };
    notes.push(`Kas Fraksi +$${bonus.toLocaleString()}`);
  }
  if (actionId === 'pol_pagu_kementerian' && succeeded && char.stateBudget) {
    const bonus = Math.round(char.stateBudget.annualRevenue * 0.3);
    char.stateBudget = { ...char.stateBudget, treasury: char.stateBudget.treasury + bonus };
    notes.push(`Kas Kementerian +$${bonus.toLocaleString()}`);
  }

  // Illegal kickback increases KPK risk
  if (actionId === 'pol_kickback') {
    if (char.stateBudget) {
      char.stateBudget = { ...char.stateBudget, auditRisk: clamp(char.stateBudget.auditRisk + 14, 0, 100) };
    }
    if (!succeeded && (char.kpkStage ?? 0) < 1) {
      char.kpkStage = 1;
      notes.push('Status KPK: Tahap Penyelidikan!');
    }
  }

  return notes;
}

// ===== 9. ANNUAL POLITICAL DECISIONS (KPK/OTT, IMPEACHMENT, COALITION DEMAND, DUET DILEMMA) =====

export function tickPoliticalDynamicsYearly(
  char: CharacterState,
  country: Country,
  currentYear: number
): { notes: string[]; decision: PoliticalDecisionEvent | null; succeededToHead?: { newTier: number; oldBossName: string } } {
  const notes: string[] = [];
  let decision: PoliticalDecisionEvent | null = null;
  let succeededToHead: { newTier: number; oldBossName: string } | undefined;

  if (char.careerId !== 'politician') {
    return { notes, decision };
  }

  const tier = char.careerTier;

  // Ensure partner & coalition initialized for existing saves
  if ([3, 4, 5, 6, 8, 9].includes(tier) && !char.politicalPartner) {
    char.politicalPartner = initPoliticalPartnerForOffice(char, country);
  }
  if (tier >= 3 && !char.activeCoalition) {
    char.activeCoalition = initActiveCoalitionForOffice(char, country);
  }
  if (char.partyId && (!char.partyRank || char.partyRank === 'none')) {
    char.partyRank = 'member';
    char.partyInfluence = char.partyInfluence ?? 20;
  }

  // Party rank annual perks
  const rank = getEffectivePartyRank(char);
  if (rank !== 'none') {
    const meta = PARTY_RANK_META[rank];
    if (meta.annualPrestige > 0) {
      char.prestige = clamp((char.prestige ?? 0) + Math.round(meta.annualPrestige * 0.5), 0, 100);
    }
  }

  // Budget allocation effects
  const budgetNote = applyBudgetAllocationYearly(char, country);
  if (budgetNote) notes.push(budgetNote);

  // Campaign promises evaluation
  const prmRes = evaluateCampaignPromisesYearly(char, country);
  notes.push(...prmRes.notes);

  // Partner passive drift & automatic Deputy succession if Head falls to scandal
  if (char.politicalPartner) {
    const p = { ...char.politicalPartner };
    p.scandalRisk = clamp(p.scandalRisk + rr(-2, 4), 5, 85);
    if (p.isPlayerDeputy && isDeputyPoliticalTier(tier)) {
      // Chance that NPC Head gets caught in scandal/OTT -> automatic succession!
      if (p.scandalRisk >= 32 && Math.random() < 0.08) {
        const nextTier = tier + 1;
        succeededToHead = { newTier: nextTier, oldBossName: p.name };
        char.careerTier = nextTier;
        char.politicalPartner = initPoliticalPartnerForOffice(char, country);
        notes.push(
          `SUKSESI DARURAT! ${p.name} (${p.roleLabel}) tersandung kasus hukum & diberhentikan. Anda resmi naik menjadi Kepala Definitif!`
        );
      }
    } else if (!p.isPlayerDeputy && p.harmony < 35 && Math.random() < 0.35) {
      char.approvalRating = clamp((char.approvalRating ?? 55) - 4, 0, 100);
      notes.push(`Wakil Anda (${p.name}) mulai berbeda haluan di media karena Harmoni Duet rendah (Acceptance -4).`);
    }
    if (!succeededToHead) {
      char.politicalPartner = p;
    }
  }

  // Coalition passive drift
  if (char.activeCoalition) {
    const c = { ...char.activeCoalition };
    c.satisfaction = clamp(c.satisfaction - rr(2, 5), 0, 100);
    if (c.satisfaction <= 22 && !c.broken) {
      c.broken = true;
      notes.push('KOALISI PECAH! Partai pengusung menarik dukungan di parlemen; kebijakan akan sulit lolos.');
    }
    char.activeCoalition = c;
  }

  // Impeachment risk calculation (Heads Tier 4, 6, 9)
  if (isExecutiveHeadTier(tier)) {
    const approval = char.approvalRating ?? 55;
    const coalBroken = char.activeCoalition?.broken ?? false;
    let riskDelta = -6;
    if (approval < 25) riskDelta += 22;
    else if (approval < 35) riskDelta += 10;
    if (coalBroken) riskDelta += 18;
    if (char.heat >= 60) riskDelta += 12;
    char.impeachmentRisk = clamp((char.impeachmentRisk ?? 0) + riskDelta, 0, 100);
  } else {
    char.impeachmentRisk = 0;
  }

  // KPK stage escalation if Heat & AuditRisk are dangerously high
  const auditRisk = char.stateBudget?.auditRisk ?? 0;
  const corruptHistory = char.flags.includes('corrupt_politician') || auditRisk >= 35;
  if (tier >= 2 && (char.heat >= 55 || auditRisk >= 52) && corruptHistory) {
    if ((char.kpkStage ?? 0) === 0 && Math.random() < 0.38) {
      char.kpkStage = 1;
      notes.push('SURAT PANGGILAN KPK! Penyidik menemukan indikasi aliran dana mencurigakan (Tahap Penyelidikan).');
    } else if (char.kpkStage === 1 && Math.random() < 0.42) {
      char.kpkStage = 2;
      notes.push('STATUS TERSANGKA KPK! Risiko OTT & penahanan sangat tinggi jika tidak segera ditangani.');
    }
  } else if ((char.kpkStage ?? 0) > 0 && char.heat <= 22 && auditRisk <= 22) {
    char.kpkStage = 0;
    notes.push('Penyelidikan KPK terhadap Anda dihentikan (SP3) karena bukti tidak cukup.');
  }

  // Priority 1: Impeachment Motion Modal (Tier 4, 6, 9)
  if (isExecutiveHeadTier(tier) && (char.impeachmentRisk ?? 0) >= 60 && Math.random() < 0.65) {
    decision = {
      id: `imp_${pid()}`,
      kind: 'impeachment_motion',
      year: currentYear,
      badge: 'Hak Angket & Pemakzulan',
      title: 'Parlemen Menggulirkan Sidang Pemakzulan!',
      description: `Anjloknya tingkat penerimaan publik (${char.approvalRating ?? 50}%) dan retaknya koalisi membuat fraksi oposisi resmi mengajukan mosi tidak percaya dan pemakzulan terhadap Anda.`,
      severity: 'rose',
      options: [
        {
          id: 'lobby_rescue',
          label: 'Lobi Darurat & Bagi Konsesi Proyek ($35K)',
          hint: 'Peluang tinggi gagalkan pemakzulan, tapi Heat +12 & Etika -10',
          tone: 'primary',
        },
        {
          id: 'fight_floor',
          label: 'Hadapi Terbuka di Sidang Paripurna',
          hint: 'Uji Reputasi & dukungan publik; lolos jika kuat, lengser jika kalah suara',
          tone: 'neutral',
        },
        {
          id: 'resign_graceful',
          label: 'Mundur Terhormat Sebelum Dimakzulkan',
          hint: 'Lepas jabatan tanpa stigma pemakzulan, purna tugas sebagai Tokoh Politik',
          tone: 'danger',
        },
      ],
    };
    return { notes, decision, succeededToHead };
  }

  // Priority 2: KPK / OTT Investigation Modal (Tier 2+)
  if (tier >= 2 && (char.kpkStage ?? 0) >= 1 && Math.random() < (char.kpkStage === 2 ? 0.72 : 0.48)) {
    const isStage2 = char.kpkStage === 2;
    decision = {
      id: `kpk_${pid()}`,
      kind: 'kpk_investigation',
      year: currentYear,
      badge: isStage2 ? 'Ancaman OTT KPK' : 'Pemeriksaan KPK',
      title: isStage2
        ? 'KPK Siapkan Penahanan & OTT Terhadap Anda!'
        : 'KPK Memanggil Anda untuk Klarifikasi Anggaran',
      description: isStage2
        ? `Tim penindakan KPK mengantongi bukti kuat dari pos ${char.stateBudget?.scopeLabel ?? 'anggaran'} dan Heat Anda (${char.heat}). Langkah salah akan langsung berujung penjara & pencabutan hak politik!`
        : `Penyidik KPK menyoroti lonjakan kekayaan & celah audit (${auditRisk}%). Anda diminta hadir memberi keterangan resmi.`,
      severity: 'rose',
      options: [
        {
          id: 'cooperate_return',
          label: isStage2 ? 'Kembalikan Kerugian Negara ($60K) & Kooperatif' : 'Kooperatif & Audit Transparan ($18K)',
          hint: isStage2
            ? 'Turunkan status KPK & hindari OTT, tapi Acceptance -10'
            : 'Audit Risk -20%, Heat -10, peluang besar kasus ditutup',
          tone: 'primary',
        },
        {
          id: 'legal_team',
          label: 'Kerahkan Tim Pengacara Elit ($30K)',
          hint: 'Lawan lewat praperadilan; peluang 60% lolos, gagal = naik status/penjara',
          tone: 'neutral',
        },
        {
          id: 'pull_strings',
          label: 'Intervensi Politik via Jaringan Elit',
          hint: 'Butuh Pengaruh Partai/Koalisi kuat; gagal = OTT langsung & penjara 4 thn!',
          tone: 'danger',
        },
      ],
    };
    return { notes, decision, succeededToHead };
  }

  // Priority 3: Post-Election Coalition Demand (Tier 4, 6, 9)
  if (isExecutiveHeadTier(tier) && char.activeCoalition && !char.activeCoalition.broken && Math.random() < 0.42) {
    const partyName = pick(char.activeCoalition.partyNames) || 'Partai Koalisi';
    decision = {
      id: `coal_${pid()}`,
      kind: 'coalition_demand',
      year: currentYear,
      badge: 'Tagihan Balas Budi Koalisi',
      title: `${partyName} Menagih Komitmen Koalisi`,
      description: `Pimpinan ${partyName} mendatangi Anda dan meminta jatah proyek infrastruktur strategis serta posisi kepala dinas/komisaris bagi kader mereka sebagai balas budi kemenangan pemilu.`,
      severity: 'amber',
      partyName,
      options: [
        {
          id: 'grant_demand',
          label: 'Penuhi Permintaan (Jatah Proyek & Kursi)',
          hint: 'Kepuasan Koalisi +18, tapi Audit Risk +14%, Heat +8, Etika -8',
          tone: 'primary',
        },
        {
          id: 'compromise_demand',
          label: 'Tawarkan Kompromi Teknis (Tender Terbuka)',
          hint: 'Koalisi +5, Audit Risk +4%, aman secara hukum',
          tone: 'neutral',
        },
        {
          id: 'reject_demand',
          label: 'Tolak Tegas Demi Pemerintahan Bersih',
          hint: 'Etika +8, Acceptance +5, tapi Kepuasan Koalisi -20 (rawan pecah!)',
          tone: 'danger',
        },
      ],
    };
    return { notes, decision, succeededToHead };
  }

  // Priority 4: Duet Dilemma for Deputies (Tier 3, 5, 8)
  if (isDeputyPoliticalTier(tier) && char.politicalPartner && Math.random() < 0.4) {
    const boss = char.politicalPartner;
    decision = {
      id: `duet_${pid()}`,
      kind: 'duet_dilemma',
      year: currentYear,
      badge: 'Dinamika Duet Pimpinan',
      title: `Dilema Peran Bersama ${boss.name}`,
      description: `Media menyoroti kebijakan ${boss.roleLabel} (${boss.name}) yang kurang populer. Wartawan menodongkan mikrofon kepada Anda untuk berkomentar di depan publik.`,
      severity: 'amber',
      partnerName: boss.name,
      options: [
        {
          id: 'defend_boss',
          label: 'Pasang Badan & Bela Kebijakan Kepala',
          hint: 'Harmoni Duet +14, Loyalitas +10, Acceptance -3',
          tone: 'primary',
        },
        {
          id: 'diplomatic_neutral',
          label: 'Jawab Diplomatis & Tawarkan Solusi Teknis',
          hint: 'Harmoni +4, Rep +3, Smarts +1 — aman & profesional',
          tone: 'neutral',
        },
        {
          id: 'distance_spotlight',
          label: 'Jaga Jarak & Kritik Halus demi Elektabilitas',
          hint: 'Rep +8, Acceptance +6, tapi Harmoni Duet -18!',
          tone: 'danger',
        },
      ],
    };
    return { notes, decision, succeededToHead };
  }

  return { notes, decision, succeededToHead };
}
