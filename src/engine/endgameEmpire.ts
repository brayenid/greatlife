import {
  CharacterState,
  Country,
  EndgameEmpireState,
  GameState,
  MegaprojectId,
  MegaprojectProgress,
} from '@/types/game';
import { randomFullName } from '@/engine/names';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const uid = () => Math.random().toString(36).slice(2, 10);

export interface MegaprojectDef {
  id: MegaprojectId;
  name: string;
  cost: number;
  years: number;
  annualPassiveIncome: number;
  gdpBoost: number;
  perkSummary: string;
}

export const MEGAPROJECT_CATALOG: MegaprojectDef[] = [
  {
    id: 'smart_city',
    name: 'Kota Mandiri & KEK Dinasti',
    cost: 150000000,
    years: 3,
    annualPassiveIncome: 18000000,
    gdpBoost: 1.2,
    perkSummary: '+$18M/thn pasif permanen & dongkrak PDB negara +1.2%.',
  },
  {
    id: 'private_space',
    name: 'Perusahaan Roket & Satelit Swasta',
    cost: 250000000,
    years: 4,
    annualPassiveIncome: 32000000,
    gdpBoost: 0.8,
    perkSummary: '+$32M/thn pasif, Reputasi puncak & status Visioner Dunia.',
  },
  {
    id: 'fusion_longevity',
    name: 'Riset Energi Fusi & Umur Panjang',
    cost: 500000000,
    years: 5,
    annualPassiveIncome: 55000000,
    gdpBoost: 1.6,
    perkSummary: '+$55M/thn lisensi paten & jaga kesehatan/umur panjang dinasti.',
  },
];

export const MEDIA_EMPIRE_COST = 80000000;
export const KINGMAKER_COST = 45000000;

export function defaultEndgameEmpire(): EndgameEmpireState {
  return {
    ownsMediaEmpire: false,
    kingmakerYearsLeft: 0,
    megaprojects: [],
    takeoversCompleted: 0,
    antitrustScrutiny: 0,
  };
}

export function getEmpire(char: CharacterState): EndgameEmpireState {
  return char.endgameEmpire ?? defaultEndgameEmpire();
}

// ===== 1. MEDIA EMPIRE & KINGMAKER =====

export function acquireMediaEmpire(state: GameState): GameState {
  const char = { ...state.character };
  const emp = { ...getEmpire(char) };
  if (emp.ownsMediaEmpire) {
    return { ...state, lastActionFeedback: 'Anda sudah memiliki Konglomerasi Media Nasional.' };
  }
  if (char.money < MEDIA_EMPIRE_COST) {
    return { ...state, lastActionFeedback: `Butuh $${MEDIA_EMPIRE_COST.toLocaleString()} untuk mengakuisisi Konglomerasi Media.` };
  }
  char.money -= MEDIA_EMPIRE_COST;
  char.reputation = clamp(char.reputation + 10, 0, 100);
  emp.ownsMediaEmpire = true;
  char.endgameEmpire = emp;
  const msg = `Konglomerasi Media Nasional resmi diakuisisi (-$80M)! Anda kini bisa membungkam skandal & mengendalikan opini publik.`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'finance', title: 'Akuisisi Konglomerasi Media', detail: msg, mood: 'good' },
      ...state.timeline,
    ],
  };
}

export function mediaEmpireAction(state: GameState, kind: 'suppress_heat' | 'shape_opinion'): GameState {
  const char = { ...state.character };
  const emp = { ...getEmpire(char) };
  if (!emp.ownsMediaEmpire) {
    return { ...state, lastActionFeedback: 'Anda belum memiliki Konglomerasi Media.' };
  }
  if ((emp.mediaSuppressCooldownYear ?? 0) >= state.currentYear) {
    return { ...state, lastActionFeedback: 'Operasi narasi media hanya bisa dilakukan 1× per tahun.' };
  }
  emp.mediaSuppressCooldownYear = state.currentYear;
  let msg = '';
  if (kind === 'suppress_heat') {
    char.heat = clamp(char.heat - 22, 0, 100);
    emp.antitrustScrutiny = clamp(emp.antitrustScrutiny - 18, 0, 100);
    msg = 'Imperium Media Anda mengalihkan isu nasional: Heat turun -22 & sorotan Antimonopoli mereda!';
  } else {
    char.reputation = clamp(char.reputation + 8, 0, 100);
    char.happiness = clamp(char.happiness + 4, 0, 100);
    msg = 'Kampanye citra lintas stasiun TV & koran melambungkan Reputasi Anda (+8)!';
  }
  char.endgameEmpire = emp;
  return { ...state, character: char, lastActionFeedback: msg };
}

export function sponsorKingmakerCandidate(state: GameState): GameState {
  const char = { ...state.character };
  const emp = { ...getEmpire(char) };
  if (emp.kingmakerYearsLeft > 0) {
    return { ...state, lastActionFeedback: `Sekutu Kingmaker (${emp.kingmakerAllyName}) masih menjabat (${emp.kingmakerYearsLeft} thn tersisa).` };
  }
  if (char.money < KINGMAKER_COST) {
    return { ...state, lastActionFeedback: `Butuh $${KINGMAKER_COST.toLocaleString()} untuk mensponsori kandidat elit (Kingmaker).` };
  }
  char.money -= KINGMAKER_COST;
  const ally = randomFullName(Math.random() < 0.5 ? 'male' : 'female', char.countryId);
  emp.kingmakerYearsLeft = 4;
  emp.kingmakerAllyName = ally;
  emp.antitrustScrutiny = clamp(emp.antitrustScrutiny - 25, 0, 100);
  char.heat = clamp(char.heat + 6, 0, 100);
  char.endgameEmpire = emp;
  const msg = `Kingmaker Aktif! Anda mendanai ${ally} (-$45M). Selama 4 tahun ke depan: Pajak Kekayaan dipangkas 50% & perisai Antimonopoli aktif.`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: `Kingmaker: ${ally}`, detail: msg, mood: 'good' },
      ...state.timeline,
    ],
  };
}

// ===== 2. MEGAPROYEK PERADABAN =====

export function startMegaproject(state: GameState, projectId: MegaprojectId): GameState {
  const char = { ...state.character };
  const emp = { ...getEmpire(char), megaprojects: [...getEmpire(char).megaprojects] };
  const def = MEGAPROJECT_CATALOG.find((m) => m.id === projectId);
  if (!def) return state;
  if (emp.megaprojects.some((m) => m.id === projectId)) {
    return { ...state, lastActionFeedback: `${def.name} sudah dibangun atau sedang berjalan.` };
  }
  if (char.money < def.cost) {
    return { ...state, lastActionFeedback: `Dana tidak cukup untuk ${def.name} (butuh $${def.cost.toLocaleString()}).` };
  }
  char.money -= def.cost;
  const prog: MegaprojectProgress = {
    id: def.id,
    name: def.name,
    yearsRemaining: def.years,
    totalYears: def.years,
    completed: false,
    annualPassiveIncome: def.annualPassiveIncome,
  };
  emp.megaprojects.push(prog);
  char.reputation = clamp(char.reputation + 8, 0, 100);
  char.endgameEmpire = emp;
  const msg = `Konstruksi ${def.name} dimulai (-$${def.cost.toLocaleString()})! Estimasi selesai dalam ${def.years} tahun.`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'finance', title: `Megaproyek: ${def.name}`, detail: msg, mood: 'good' },
      ...state.timeline,
    ],
  };
}

// ===== 3. HOSTILE TAKEOVER DINASTI FORBES =====

export function hostileTakeoverDynasty(state: GameState, dynastyId: string): GameState {
  const char = { ...state.character };
  const emp = { ...getEmpire(char) };
  const dynasties = (state.forbesDynasties ?? []).map((d) => ({ ...d, history: [...d.history] }));
  const idx = dynasties.findIndex((d) => d.id === dynastyId);
  if (idx < 0) return state;
  const target = dynasties[idx];
  if (target.status === 'fallen') {
    return { ...state, lastActionFeedback: `Dinasti ${target.familyName} sudah tumbang.` };
  }

  const takeoverCost = Math.max(50000000, Math.round(target.netWorth * 0.65));
  if (char.money < takeoverCost) {
    return {
      ...state,
      lastActionFeedback: `Butuh kas $${takeoverCost.toLocaleString()} untuk melancarkan Hostile Takeover terhadap ${target.companyName}.`,
    };
  }

  char.money -= takeoverCost;
  const odds = clamp(
    0.45 + (char.smarts / 100) * 0.2 + (char.reputation / 100) * 0.15 + (emp.ownsMediaEmpire ? 0.12 : 0),
    0.35,
    0.88
  );
  const won = Math.random() < odds;

  if (won) {
    const absorbedGain = Math.round(target.netWorth * 0.95);
    char.money += absorbedGain;
    emp.takeoversCompleted += 1;
    emp.antitrustScrutiny = clamp(emp.antitrustScrutiny + 18, 0, 100);
    char.reputation = clamp(char.reputation + 5, 0, 100);
    char.heat = clamp(char.heat + 8, 0, 100);

    target.status = 'fallen';
    target.fallenYear = state.currentYear;
    target.fallReason = `Diakuisisi paksa (Hostile Takeover) oleh imperium ${char.name} pada ${state.currentYear}.`;
    target.netWorth = Math.round(target.netWorth * 0.08);
    target.history.unshift({
      year: state.currentYear,
      title: 'Hostile Takeover',
      detail: `${target.companyName} diambil alih paksa oleh ${char.name}. Dinasti terlempar dari daftar Forbes.`,
      tone: 'neg',
    });

    // 55% chance to spark a Generational Vendetta
    if (Math.random() < 0.55) {
      const vendettas = [...(char.legacyVendettas ?? [])];
      vendettas.unshift({
        id: `vend_${uid()}`,
        targetName: target.currentLeader,
        targetRole: `Eks-Taipan ${target.companyName}`,
        victimName: char.name,
        victimRelation: 'Orang Tua',
        reason: `Dendam atas akuisisi paksa ${target.companyName}`,
        generationsLeft: 2,
      });
      char.legacyVendettas = vendettas.slice(0, 6);
    }

    char.endgameEmpire = emp;
    const msg = `HOSTILE TAKEOVER SUKSES! ${target.companyName} (Dinasti ${target.familyName}) resmi Anda kuasai. Aset +$${absorbedGain.toLocaleString()} diserap ke kas Anda!`;
    return {
      ...state,
      character: char,
      forbesDynasties: dynasties,
      lastActionFeedback: msg,
      timeline: [
        { id: uid(), year: state.currentYear, age: char.age, type: 'finance', title: `Hostile Takeover: ${target.companyName}`, detail: msg, mood: 'good' },
        ...state.timeline,
      ],
    };
  }

  // Failed takeover
  const refund = Math.round(takeoverCost * 0.55);
  char.money += refund;
  char.stress = clamp(char.stress + 12, 0, 100);
  emp.antitrustScrutiny = clamp(emp.antitrustScrutiny + 10, 0, 100);
  char.endgameEmpire = emp;
  const msg = `Hostile Takeover terhadap ${target.companyName} digagalkan dewan direksi mereka! Kerugian biaya perang saham -$${(takeoverCost - refund).toLocaleString()}.`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'finance', title: `Takeover Gagal: ${target.companyName}`, detail: msg, mood: 'bad' },
      ...state.timeline,
    ],
  };
}

// ===== 4. YEARLY TICK: MEGAPROJECTS, WEALTH TAX, ANTITRUST & SUCCESSION =====

export function tickEndgameEmpireYearly(
  char: CharacterState,
  country: Country,
  year: number,
  approxNetWorth: number
): { netDelta: number; notes: string[] } {
  const notes: string[] = [];
  let netDelta = 0;
  const emp: EndgameEmpireState = {
    ...getEmpire(char),
    megaprojects: getEmpire(char).megaprojects.map((m) => ({ ...m })),
  };

  // Kingmaker countdown
  if (emp.kingmakerYearsLeft > 0) {
    emp.kingmakerYearsLeft -= 1;
    if (emp.kingmakerYearsLeft === 0) {
      notes.push(`Masa jabatan sekutu Kingmaker (${emp.kingmakerAllyName}) berakhir. Perisai pajak & antimonopoli kembali normal.`);
      emp.kingmakerAllyName = undefined;
    }
  }

  // Megaproject construction & passive yield
  for (const mp of emp.megaprojects) {
    if (!mp.completed) {
      mp.yearsRemaining -= 1;
      if (mp.yearsRemaining <= 0) {
        mp.completed = true;
        mp.completedYear = year;
        const def = MEGAPROJECT_CATALOG.find((d) => d.id === mp.id);
        if (def) {
          country.economy.gdpGrowth = Number((country.economy.gdpGrowth + def.gdpBoost).toFixed(2));
        }
        char.reputation = clamp(char.reputation + 10, 0, 100);
        notes.push(`MEGAPROYEK SELESAI! ${mp.name} kini beroperasi penuh (+$${mp.annualPassiveIncome.toLocaleString()}/thn).`);
      }
    } else {
      netDelta += mp.annualPassiveIncome;
      if (mp.id === 'fusion_longevity') {
        char.health = clamp(char.health + 4, 0, 100);
      }
    }
  }

  // Billionaire Challenges: Wealth Tax (> $100M)
  if (approxNetWorth > 100000000) {
    const rate = emp.kingmakerYearsLeft > 0 ? 0.0075 : 0.015;
    const tax = Math.round((approxNetWorth - 100000000) * rate);
    if (tax > 0) {
      netDelta -= tax;
      emp.wealthTaxPaidLastYear = tax;
      notes.push(`Pajak Kekayaan Ekstrem (Wealth Tax): -$${tax.toLocaleString()}${emp.kingmakerYearsLeft > 0 ? ' (diskon 50% Kingmaker)' : ''}.`);
    }
  } else {
    emp.wealthTaxPaidLastYear = 0;
  }

  // Antitrust Scrutiny (> $150M)
  if (approxNetWorth > 150000000) {
    const gain = emp.kingmakerYearsLeft > 0 ? 4 : 11;
    emp.antitrustScrutiny = clamp(emp.antitrustScrutiny + gain, 0, 100);
    if (emp.antitrustScrutiny >= 80 && Math.random() < 0.45) {
      const fine = Math.round(approxNetWorth * 0.04);
      netDelta -= fine;
      emp.antitrustScrutiny = 35;
      char.stress = clamp(char.stress + 8, 0, 100);
      notes.push(`Gugatan Antimonopoli! Otoritas menjatuhkan denda dominasi pasar -$${fine.toLocaleString()}.`);
    }
  }

  // Succession Drama (> $100M, age >= 58, >= 2 adult children)
  const adultKids = (char.children ?? []).filter((c) => c.age >= 18);
  if (approxNetWorth > 100000000 && char.age >= 58 && adultKids.length >= 2 && Math.random() < 0.18) {
    char.stress = clamp(char.stress + 5, 0, 100);
    notes.push(`Drama Suksesi: ${adultKids[0].name} & ${adultKids[1].name} mulai bersaing memperebutkan kendali Holding keluarga!`);
  }

  char.endgameEmpire = emp;
  return { netDelta, notes };
}
