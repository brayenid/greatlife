import {
  CharacterState,
  Country,
  EndgameEmpireState,
  GameState,
  MegaprojectId,
  MegaprojectProgress,
  StatePartnershipContract,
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

export function hasPhilanthropyTaxExemption(char: CharacterState): boolean {
  const hasBailout = (getEmpire(char).stateContracts ?? []).some((c) => c.kind === 'bailout');
  const hasUniHospital = (char.ownedLifestyleAssets ?? []).some((a) => a.assetId === 'dynasty_university_hospital');
  return hasBailout || hasUniHospital;
}

export function lobbyWealthTaxHoliday(state: GameState): GameState {
  const char = { ...state.character };
  const emp = { ...getEmpire(char) };
  const isHeadOfState = char.careerId === 'politician' && char.careerTier >= 9;
  if (!isHeadOfState && emp.kingmakerYearsLeft <= 0) {
    return { ...state, lastActionFeedback: 'Butuh status Kepala Negara atau Kingmaker aktif untuk melobi Tax Holiday.' };
  }
  if ((emp.taxHolidayYearsLeft ?? 0) > 0) {
    return { ...state, lastActionFeedback: `Tax Holiday sudah aktif (${emp.taxHolidayYearsLeft} thn tersisa).` };
  }
  const cost = 35000000;
  if (char.money < cost) {
    return { ...state, lastActionFeedback: `Butuh $${cost.toLocaleString()} untuk biaya lobi Tax Holiday.` };
  }
  char.money -= cost;
  char.reputation = clamp(char.reputation - 6, 0, 100);
  char.heat = clamp(char.heat + 8, 0, 100);
  emp.taxHolidayYearsLeft = 10;
  emp.wealthTaxPaidLastYear = 0;
  char.endgameEmpire = emp;
  const msg = 'Lobi Tax Holiday lolos (-$35M)! Bebas Wealth Tax 10 tahun (Reputasi -6, Heat +8).';
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'politics', title: 'Tax Holiday Miliarder Disahkan', detail: msg, mood: 'neutral' },
      ...state.timeline,
    ],
  };
}

export function toggleOffshoreTaxHaven(state: GameState): GameState {
  const char = { ...state.character };
  const emp = { ...getEmpire(char) };
  if (emp.offshoreTaxHaven) {
    emp.offshoreTaxHaven = false;
    char.endgameEmpire = emp;
    return { ...state, character: char, lastActionFeedback: 'Rekening Offshore ditutup. Risiko kebocoran Panama Papers hilang.' };
  }
  const setupCost = 15000000;
  if (char.money < setupCost) {
    return { ...state, lastActionFeedback: `Butuh $${setupCost.toLocaleString()} untuk membuka Trust Offshore.` };
  }
  char.money -= setupCost;
  emp.offshoreTaxHaven = true;
  emp.wealthTaxPaidLastYear = 0;
  char.endgameEmpire = emp;
  const msg = 'Trust Offshore aktif (-$15M)! Wealth Tax 0%, namun ada risiko 6%/thn bocor ("Panama Papers").';
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'finance', title: 'Buka Rekening Offshore', detail: msg, mood: 'neutral' },
      ...state.timeline,
    ],
  };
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

  // Tax Holiday countdown
  if ((emp.taxHolidayYearsLeft ?? 0) > 0) {
    emp.taxHolidayYearsLeft = (emp.taxHolidayYearsLeft ?? 0) - 1;
  }

  // Billionaire Challenges: Wealth Tax (> $100M) with 3 strategic exemptions
  const exemptPhilanthropy = hasPhilanthropyTaxExemption(char);
  const exemptHoliday = (emp.taxHolidayYearsLeft ?? 0) > 0;
  const exemptOffshore = Boolean(emp.offshoreTaxHaven);

  if (approxNetWorth > 100000000 && !exemptPhilanthropy && !exemptHoliday && !exemptOffshore) {
    const rate = emp.kingmakerYearsLeft > 0 ? 0.0075 : 0.015;
    const tax = Math.round((approxNetWorth - 100000000) * rate);
    if (tax > 0) {
      netDelta -= tax;
      emp.wealthTaxPaidLastYear = tax;
      notes.push(`Wealth Tax: -$${tax.toLocaleString()}${emp.kingmakerYearsLeft > 0 ? ' (diskon 50% Kingmaker)' : ''}.`);
    }
  } else {
    emp.wealthTaxPaidLastYear = 0;
  }

  // Offshore Tax Haven leak risk ("Panama Papers")
  if (exemptOffshore) {
    const hasTaxAdv = (char.hiredAdvisors ?? []).includes('tax_advisor');
    const leakChance = emp.ownsMediaEmpire || hasTaxAdv ? 0.03 : 0.06;
    if (Math.random() < leakChance) {
      const fine = Math.round(approxNetWorth * 0.06);
      netDelta -= fine;
      char.heat = clamp(char.heat + 25, 0, 100);
      char.reputation = clamp(char.reputation - 8, 0, 100);
      emp.offshoreTaxHaven = false;
      notes.push(`BOCOR "PANAMA PAPERS"! Rekening Offshore terbongkar: denda -$${fine.toLocaleString()} & Heat +25!`);
    }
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

  // State Partnerships (Bailout coupons, PPP concessions & Foreign Sovereign Loans)
  const nextContracts: StatePartnershipContract[] = [];
  for (const c of getEmpire(char).stateContracts ?? []) {
    const copy = { ...c };
    netDelta += copy.annualReturn;
    copy.yearsLeft -= 1;
    if (copy.yearsLeft <= 0) {
      if (copy.returnsPrincipal) {
        const haircut = copy.kind === 'foreign_loan' && Math.random() < 0.12 ? 0.7 : 1;
        const payout = Math.round(copy.principal * haircut);
        netDelta += payout;
        notes.push(
          haircut < 1
            ? `${copy.title} (${copy.countryName}) jatuh tempo dengan restrukturisasi utang: pokok kembali +$${payout.toLocaleString()}.`
            : `${copy.title} (${copy.countryName}) jatuh tempo! Pokok +$${payout.toLocaleString()} kembali ke kas Anda.`
        );
      } else {
        notes.push(`Masa konsesi ${copy.title} (${copy.countryName}) telah selesai.`);
      }
    } else {
      nextContracts.push(copy);
    }
  }
  emp.stateContracts = nextContracts;

  // Succession Drama (> $100M, age >= 58, >= 2 adult children)
  const adultKids = (char.children ?? []).filter((c) => c.age >= 18);
  if (approxNetWorth > 100000000 && char.age >= 58 && adultKids.length >= 2 && Math.random() < 0.18) {
    char.stress = clamp(char.stress + 5, 0, 100);
    notes.push(`Drama Suksesi: ${adultKids[0].name} & ${adultKids[1].name} mulai bersaing memperebutkan kendali Holding keluarga!`);
  }

  char.endgameEmpire = emp;
  return { netDelta, notes };
}

// ===== 5. KEMITRAAN & BANTU NEGARA (BAILOUT, PPP, SOVEREIGN LENDING) =====

export interface PPPInfraDef {
  id: 'toll_road' | 'intl_port' | 'power_grid';
  name: string;
  cost: number;
  annualReturn: number;
  years: number;
  perkSummary: string;
}

export const PPP_INFRA_CATALOG: PPPInfraDef[] = [
  {
    id: 'toll_road',
    name: 'Jalan Tol Trans-Nasional',
    cost: 80000000,
    annualReturn: 11000000,
    years: 12,
    perkSummary: '+$11M/thn (12 thn) · Iklim Bisnis +6 & Stabilitas +4',
  },
  {
    id: 'intl_port',
    name: 'Pelabuhan & Bandara Internasional',
    cost: 180000000,
    annualReturn: 26000000,
    years: 15,
    perkSummary: '+$26M/thn (15 thn) · PDB +0.8% & Reputasi +8',
  },
  {
    id: 'power_grid',
    name: 'Jaringan Pembangkit Listrik Nasional',
    cost: 350000000,
    annualReturn: 52000000,
    years: 20,
    perkSummary: '+$52M/thn (20 thn) · Stabilitas +8 & tekan Inflasi',
  },
];

export function bailoutCountry(state: GameState, amount: number): GameState {
  const char = { ...state.character };
  const country = state.countries[char.countryId];
  if (!country) return state;
  if (char.money < amount) {
    return { ...state, lastActionFeedback: `Kas tidak cukup (butuh $${amount.toLocaleString()}).` };
  }
  const emp = { ...getEmpire(char), stateContracts: [...(getEmpire(char).stateContracts ?? [])] };
  if (emp.stateContracts.length >= 6) {
    return { ...state, lastActionFeedback: 'Maksimal 6 kontrak kemitraan negara aktif bersamaan.' };
  }

  char.money -= amount;
  const annualCoupon = Math.round(amount * 0.09);
  const nextCountry: Country = {
    ...country,
    politics: { ...country.politics, stability: clamp(country.politics.stability + (amount >= 100000000 ? 10 : 5), 0, 100) },
    economy: {
      ...country.economy,
      gdpGrowth: Number((country.economy.gdpGrowth + (amount >= 100000000 ? 0.9 : 0.4)).toFixed(2)),
      inflation: Math.max(0.5, Number((country.economy.inflation - 0.5).toFixed(2))),
    },
  };

  char.reputation = clamp(char.reputation + 10, 0, 100);
  char.heat = clamp(char.heat - 18, 0, 100);
  emp.antitrustScrutiny = clamp(emp.antitrustScrutiny - 22, 0, 100);
  emp.stateContracts.unshift({
    id: `bail_${uid()}`,
    kind: 'bailout',
    title: 'Obligasi Talangan Negara (9%/thn)',
    countryId: country.id,
    countryName: country.name,
    principal: amount,
    annualReturn: annualCoupon,
    returnsPrincipal: true,
    yearsLeft: 5,
    totalYears: 5,
  });
  char.endgameEmpire = emp;

  const msg = `Dana Talangan $${amount.toLocaleString()} untuk ${country.name} berhasil! Kupon +$${annualCoupon.toLocaleString()}/thn (5 thn) + pokok kembali, Stabilitas & PDB naik, Heat & Antimonopoli turun!`;
  return {
    ...state,
    character: char,
    countries: { ...state.countries, [country.id]: nextCountry },
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'finance', title: `Penyelamat Ekonomi: ${country.name}`, detail: msg, mood: 'good' },
      ...state.timeline,
    ],
  };
}

export function investPPPInfrastructure(state: GameState, pppId: PPPInfraDef['id']): GameState {
  const char = { ...state.character };
  const country = state.countries[char.countryId];
  const def = PPP_INFRA_CATALOG.find((p) => p.id === pppId);
  if (!country || !def) return state;
  if (char.money < def.cost) {
    return { ...state, lastActionFeedback: `Kas tidak cukup untuk ${def.name} (butuh $${def.cost.toLocaleString()}).` };
  }
  const emp = { ...getEmpire(char), stateContracts: [...(getEmpire(char).stateContracts ?? [])] };
  if (emp.stateContracts.length >= 6) {
    return { ...state, lastActionFeedback: 'Maksimal 6 kontrak kemitraan negara aktif bersamaan.' };
  }

  char.money -= def.cost;
  const nextCountry: Country = {
    ...country,
    politics: { ...country.politics, stability: clamp(country.politics.stability + (pppId === 'power_grid' ? 8 : 4), 0, 100) },
    economy: {
      ...country.economy,
      businessClimate: clamp(country.economy.businessClimate + 6, 0, 100),
      gdpGrowth: Number((country.economy.gdpGrowth + (pppId === 'intl_port' ? 0.8 : 0.4)).toFixed(2)),
    },
  };
  char.reputation = clamp(char.reputation + 8, 0, 100);
  emp.antitrustScrutiny = clamp(emp.antitrustScrutiny - 12, 0, 100);
  emp.stateContracts.unshift({
    id: `ppp_${uid()}`,
    kind: 'ppp',
    title: `Konsesi ${def.name}`,
    countryId: country.id,
    countryName: country.name,
    principal: def.cost,
    annualReturn: def.annualReturn,
    returnsPrincipal: false,
    yearsLeft: def.years,
    totalYears: def.years,
  });
  char.endgameEmpire = emp;

  const msg = `Kontrak KPBU ${def.name} diteken (-$${def.cost.toLocaleString()})! Anda menerima hak konsesi +$${def.annualReturn.toLocaleString()}/thn selama ${def.years} tahun.`;
  return {
    ...state,
    character: char,
    countries: { ...state.countries, [country.id]: nextCountry },
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'finance', title: `Proyek KPBU: ${def.name}`, detail: msg, mood: 'good' },
      ...state.timeline,
    ],
  };
}

export function lendToForeignCountry(state: GameState, targetCountryId: string, amount: number): GameState {
  const char = { ...state.character };
  const target = state.countries[targetCountryId];
  if (!target || target.id === char.countryId) return state;
  if (char.money < amount) {
    return { ...state, lastActionFeedback: `Kas tidak cukup (butuh $${amount.toLocaleString()}).` };
  }
  const emp = { ...getEmpire(char), stateContracts: [...(getEmpire(char).stateContracts ?? [])] };
  if (emp.stateContracts.length >= 6) {
    return { ...state, lastActionFeedback: 'Maksimal 6 kontrak kemitraan negara aktif bersamaan.' };
  }

  char.money -= amount;
  const annualInterest = Math.round(amount * 0.12);
  emp.stateContracts.unshift({
    id: `loan_${uid()}`,
    kind: 'foreign_loan',
    title: 'Pinjaman Antarnegara (12%/thn)',
    countryId: target.id,
    countryName: target.name,
    principal: amount,
    annualReturn: annualInterest,
    returnsPrincipal: true,
    yearsLeft: 5,
    totalYears: 5,
  });
  char.reputation = clamp(char.reputation + 4, 0, 100);
  char.endgameEmpire = emp;

  const msg = `Pinjaman negara $${amount.toLocaleString()} ke ${target.name} disetujui! Bunga +$${annualInterest.toLocaleString()}/thn selama 5 tahun + pokok kembali.`;
  return {
    ...state,
    character: char,
    lastActionFeedback: msg,
    timeline: [
      { id: uid(), year: state.currentYear, age: char.age, type: 'finance', title: `Kredit Negara: ${target.name}`, detail: msg, mood: 'good' },
      ...state.timeline,
    ],
  };
}

