import {
  CareerId,
  CharacterState,
  Country,
  FriendState,
  PendingScandalEvent,
  PersonalBusiness,
} from '@/types/game';
import { randomFullName } from '@/engine/names';
import { getCountryFlavor } from '@/engine/countryFlavor';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rr = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const pid = () => Math.random().toString(36).slice(2, 10);

// ===== 1. PERSONAL BUSINESS CATALOG (OUTSIDE MAIN CAREER) =====

export interface PersonalBusinessDef {
  typeId: PersonalBusiness['typeId'];
  name: string;
  sectorLabel: string;
  startupCost: number;
  baseAnnualReturn: number; // baseline net profit at level 1
  volatility: number; // 0.15 - 0.55
  conflictRisk: number; // conflict of interest / LHKPN scrutiny for politicians
  description: string;
}

export const PERSONAL_BUSINESS_CATALOG: PersonalBusinessDef[] = [
  {
    typeId: 'cafe',
    name: 'Kedai Kopi & Kuliner',
    sectorLabel: 'F&B',
    startupCost: 12000,
    baseAnnualReturn: 3400,
    volatility: 0.28,
    conflictRisk: 2,
    description: 'Bisnis kuliner ritel dengan modal terjangkau dan arus kas stabil.',
  },
  {
    typeId: 'agency',
    name: 'Agensi Media & Digital',
    sectorLabel: 'Media',
    startupCost: 25000,
    baseAnnualReturn: 7600,
    volatility: 0.42,
    conflictRisk: 6,
    description: 'Margin tinggi dan mendapat bonus omzet dari Reputasi & pengikut sosmed.',
  },
  {
    typeId: 'clinic',
    name: 'Klinik Kesehatan & Gym',
    sectorLabel: 'Kesehatan',
    startupCost: 35000,
    baseAnnualReturn: 9800,
    volatility: 0.2,
    conflictRisk: 4,
    description: 'Tahan resesi dengan permintaan konstan dari kelas menengah.',
  },
  {
    typeId: 'contractor',
    name: 'Properti & Kontraktor',
    sectorLabel: 'Konstruksi',
    startupCost: 95000,
    baseAnnualReturn: 29000,
    volatility: 0.48,
    conflictRisk: 18,
    description: 'Laba besar saat ekonomi tumbuh, tapi rawan sorotan konflik kepentingan bagi pejabat.',
  },
  {
    typeId: 'energy',
    name: 'Ekspor, Tambang & Energi',
    sectorLabel: 'Energi',
    startupCost: 240000,
    baseAnnualReturn: 78000,
    volatility: 0.55,
    conflictRisk: 24,
    description: 'Profit jumbo skala korporasi; risiko regulasi, audit LHKPN, & gejolak pasar sangat tinggi.',
  },
  {
    typeId: 'fintech',
    name: 'Bank Swasta & Fintech',
    sectorLabel: 'Keuangan',
    startupCost: 1500000,
    baseAnnualReturn: 440000,
    volatility: 0.36,
    conflictRisk: 20,
    description: 'Sektor keuangan skala konglomerasi dengan arus kas masif dan valuasi tinggi.',
  },
  {
    typeId: 'aviation',
    name: 'Maskapai & Logistik Maritim',
    sectorLabel: 'Transportasi',
    startupCost: 8000000,
    baseAnnualReturn: 2350000,
    volatility: 0.44,
    conflictRisk: 18,
    description: 'Armada lintas benua. Modal raksasa dengan dominasi jalur perdagangan global.',
  },
  {
    typeId: 'semiconductor',
    name: 'Semikonduktor & Data Center AI',
    sectorLabel: 'Teknologi',
    startupCost: 35000000,
    baseAnnualReturn: 11200000,
    volatility: 0.48,
    conflictRisk: 15,
    description: 'Puncak industri abad ke-21. Valuasi luar biasa & mendongkrak peringkat Forbes.',
  },
];

export const BUSINESS_LEVEL_LABELS: Record<number, string> = {
  1: 'Rintisan Lokal',
  2: 'Ekspansi Kota',
  3: 'Jaringan Regional',
  4: 'Korporasi Nasional',
  5: 'Korporasi Tbk',
  6: 'Konglomerasi Multinasional',
  7: 'Raksasa Global',
};

export function getBusinessExpandCost(biz: PersonalBusiness): number {
  const mults = [0, 0.75, 1.05, 1.45, 2.0, 2.7, 3.6];
  const m = mults[biz.level] ?? 3.6;
  return Math.round(biz.investedCapital * m);
}

export function getBusinessBranchCost(biz: PersonalBusiness): number {
  const def = PERSONAL_BUSINESS_CATALOG.find((d) => d.typeId === biz.typeId);
  const base = def?.startupCost ?? 25000;
  const branches = biz.branches ?? 1;
  return Math.round(base * (0.45 + branches * 0.14) * (1 + (biz.level - 1) * 0.35));
}

export function getBusinessUpgradeCost(
  biz: PersonalBusiness,
  track: 'automation' | 'branding' | 'rnd' | 'legal'
): number {
  const up = biz.upgrades ?? { automation: 0, branding: 0, rnd: 0, legal: 0 };
  const cur = up[track] ?? 0;
  const base = Math.max(8000, Math.round(biz.valuation * 0.14));
  return Math.round(base * Math.pow(1.65, cur));
}

export function tickPersonalBusinessesYearly(
  char: CharacterState,
  country: Country
): { totalNet: number; notes: string[] } {
  const list = char.personalBusinesses ?? [];
  if (list.length === 0) return { totalNet: 0, notes: [] };

  const notes: string[] = [];
  let totalNet = 0;
  const isOfficial = char.careerId === 'politician' && char.careerTier >= 2;
  const gdpFactor = 1 + (country.economy.gdpGrowth - 2.5) * 0.09;
  const inflationDrag = Math.max(0, (country.economy.inflation - 4.5) * 0.03);
  const smartsBoost = 0.85 + (char.smarts / 100) * 0.35;

  const LEVEL_MULTS: Record<number, number> = {
    1: 1,
    2: 1.65,
    3: 2.6,
    4: 4.2,
    5: 6.8,
    6: 11.2,
    7: 18.5,
  };

  char.personalBusinesses = list.map((b) => {
    const def = PERSONAL_BUSINESS_CATALOG.find((d) => d.typeId === b.typeId);
    if (!def) return b;

    const up = b.upgrades ?? { automation: 0, branding: 0, rnd: 0, legal: 0 };
    const branches = b.branches ?? 1;
    const lvlMult = LEVEL_MULTS[b.level] ?? 1;
    const branchMult = 1 + (branches - 1) * 0.28;
    const autoMult = 1 + up.automation * 0.1;
    const brandMult = 1 + up.branding * 0.12;
    const repBonus =
      b.typeId === 'agency' ? 1 + (char.reputation / 100) * 0.25 : 1;
    const swing = 1 + (Math.random() * 2 - 1) * def.volatility;
    let net = Math.round(
      def.baseAnnualReturn * lvlMult * branchMult * autoMult * brandMult * gdpFactor * smartsBoost * repBonus * swing * (1 - inflationDrag)
    );

    // R&D Breakthrough chance
    if (up.rnd > 0 && Math.random() < up.rnd * 0.07) {
      net = Math.round(net * 1.65);
      notes.push(`Inovasi R&D ${b.name} mencetak terobosan pasar! Laba melonjak 1.65×.`);
    }

    // Recession / severe bad luck (mitigated by Automation)
    const lossChance = Math.max(0.03, def.volatility * (0.28 - up.automation * 0.035));
    if (Math.random() < lossChance) {
      net = -Math.round(def.baseAnnualReturn * lvlMult * branchMult * (0.22 + Math.random() * 0.38));
    }

    // Branding gives passive reputation boost
    if (up.branding >= 2 && Math.random() < 0.45) {
      char.reputation = clamp(char.reputation + 1, 0, 100);
    }

    if (b.isPublic && net > 0) {
      net = Math.round(net * 0.75); // 25% public shareholders
    }

    if (b.managedByPro) {
      if (net > 0) net = Math.round(net * 0.78); // 22% professional management cut
    } else {
      char.stress = clamp(char.stress + 3, 0, 100);
    }

    totalNet += net;

    // Update valuation smoothly based on profitability & branding
    const valGrowth = net >= 0 ? 1.04 + up.branding * 0.015 + (b.isPublic ? 0.02 : 0) : 0.92;
    const nextValuation = Math.max(
      Math.round(b.investedCapital * 0.4),
      Math.round(b.valuation * valGrowth + net * 0.35)
    );

    // Conflict of interest for public officials (mitigated by Legal division)
    const legalShield = 1 - up.legal * 0.25;
    if (isOfficial && def.conflictRisk >= 10) {
      if (!b.blindTrust && Math.random() < 0.42 * legalShield) {
        char.heat = clamp(char.heat + Math.round(def.conflictRisk * 0.4 * legalShield), 0, 100);
        if (char.stateBudget) {
          char.stateBudget = {
            ...char.stateBudget,
            auditRisk: clamp(char.stateBudget.auditRisk + Math.round(def.conflictRisk * 0.45 * legalShield), 0, 100),
          };
        }
        notes.push(`Sorotan konflik kepentingan dari kepemilikan ${b.name} (Heat naik). Pertimbangkan Blind Trust atau Divisi Legal.`);
      } else if (b.blindTrust && Math.random() < 0.1 * legalShield) {
        char.heat = clamp(char.heat + 3, 0, 100);
        notes.push(`Investigasi media mengendus keterkaitan Blind Trust ${b.name} dengan Anda (Heat +3).`);
      }
    }

    if (net < 0) {
      notes.push(`Bisnis ${b.name} mengalami kerugian -$${Math.abs(net).toLocaleString()} tahun ini.`);
    }

    return {
      ...b,
      lastNetProfit: net,
      valuation: nextValuation,
    };
  });

  if (totalNet > 0) {
    notes.unshift(`Total laba bersih bisnis pribadi (${list.length} unit): +$${totalNet.toLocaleString()}.`);
  }

  return { totalNet, notes };
}

// ===== 2. VIP COLLEAGUE GENERATOR (PRESIDEN, GUBERNUR, MENTERI, KONGLOMERAT) =====

export function canNetworkVipColleague(char: CharacterState): { ok: boolean; reason?: string; cost: number } {
  if (char.age < 21) return { ok: false, reason: 'Minimal usia 21 tahun untuk membangun jejaring elit.', cost: 4000 };
  const qualified =
    char.reputation >= 45 ||
    (char.prestige ?? 0) >= 25 ||
    char.careerTier >= 3 ||
    char.money >= 50000 ||
    (char.personalBusinesses?.length ?? 0) >= 1;
  if (!qualified) {
    return {
      ok: false,
      reason: 'Butuh Reputasi >= 45, Prestise >= 25, Jenjang Karier >= 3, punya Bisnis, atau Kas >= $50K.',
      cost: 4000,
    };
  }
  return { ok: true, cost: char.careerTier >= 6 ? 8000 : 4000 };
}

export function generateVipColleague(
  char: CharacterState,
  country: Country
): FriendState {
  const flavor = getCountryFlavor(country.id);
  const existingTitles = new Set((char.friends ?? []).map((f) => f.jobTitle));
  const standing =
    char.reputation * 0.45 +
    (char.prestige ?? 10) * 0.45 +
    char.careerTier * 5 +
    (char.money >= 150000 ? 15 : char.money >= 50000 ? 8 : 0);

  const pool: { title: string; careerId: CareerId; wealth: number; minStanding: number; usePresName?: boolean }[] = [
    { title: 'Wali Kota', careerId: 'politician', wealth: 55000, minStanding: 0 },
    { title: 'Ketua DPRD Provinsi', careerId: 'politician', wealth: 48000, minStanding: 0 },
    { title: 'Pengusaha Properti Elit', careerId: 'entrepreneur', wealth: 180000, minStanding: 0 },
    { title: 'Pemilik Media Nasional', careerId: 'journalist', wealth: 160000, minStanding: 35 },
    { title: 'Gubernur', careerId: 'politician', wealth: 95000, minStanding: 40 },
    { title: 'Menteri Kabinet', careerId: 'politician', wealth: 120000, minStanding: 48 },
    { title: 'Jenderal / Panglima Wilayah', careerId: 'military', wealth: 90000, minStanding: 48 },
    { title: 'Konglomerat Nasional', careerId: 'entrepreneur', wealth: 450000, minStanding: 52 },
    { title: 'Ketua Parlemen Nasional', careerId: 'politician', wealth: 130000, minStanding: 58 },
  ];

  // Include active President if player is not President themselves
  if (!(char.careerId === 'politician' && char.careerTier >= 9)) {
    pool.push({
      title: `${flavor.leaderTitle} (Kepala Negara)`,
      careerId: 'politician',
      wealth: 320000,
      minStanding: 62,
      usePresName: true,
    });
  }

  const eligible = pool.filter((p) => standing >= p.minStanding && !existingTitles.has(p.title));
  const fallback = pool.filter((p) => standing >= p.minStanding);
  const chosen = pick(eligible.length > 0 ? eligible : fallback.length > 0 ? fallback : pool.slice(0, 3));

  const gender = Math.random() < 0.5 ? 'male' : 'female';
  const name =
    chosen.usePresName && country.president?.name
      ? country.president.name
      : randomFullName(gender, country.id);

  return {
    id: `vip_${pid()}`,
    name,
    gender,
    age: clamp(Math.max(34, char.age + rr(-4, 14)), 34, 68),
    origin: 'work',
    careerId: chosen.careerId,
    jobTitle: chosen.title,
    closeness: rr(40, 58),
    trust: rr(42, 62),
    attraction: rr(20, 68),
    wealth: chosen.wealth,
    debtOwed: 0,
    rebelliousness: rr(15, 55),
    fertility: rr(25, 70),
    isOfficialContact: true,
    isVipColleague: true,
  };
}

// ===== 3. TWO-WAY ROMANCE & HOT SCANDAL ENGINE =====

export function tickScandalsYearly(
  char: CharacterState,
  country: Country,
  currentYear: number
): { notes: string[]; event: PendingScandalEvent | null } {
  const notes: string[] = [];
  if (char.age < 18 || (char.prisonYearsLeft ?? 0) > 0) return { notes, event: null };

  const affairs = (char.secretAffairs ?? []).map((a) => ({ ...a }));
  const isHighProfile =
    char.reputation >= 55 ||
    (char.careerId === 'politician' && char.careerTier >= 2) ||
    char.careerId === 'artist';

  // 1. Existing secret affairs heat up & can explode into hot scandals or extortion!
  if (affairs.length > 0) {
    for (const af of affairs) {
      const rawGain = rr(6, 14) + (isHighProfile ? 6 : 0) + (char.partner ? 6 : 0) + (af.isVip ? 5 : 0);
      const heatGain = af.isDiscreetStaff ? Math.max(1, Math.round(rawGain * 0.35)) : rawGain;
      af.heatRisk = clamp(af.heatRisk + heatGain, 5, 100);
    }
    char.secretAffairs = affairs;

    const hottest = [...affairs].sort((a, b) => b.heatRisk - a.heatRisk)[0];
    const leakChance = hottest.heatRisk >= 45 ? (hottest.heatRisk - 30) / 115 : 0.05;

    if (Math.random() < leakChance) {
      const isExtortion = Math.random() < 0.42;
      if (isExtortion) {
        const event: PendingScandalEvent = {
          id: `scn_${pid()}`,
          kind: 'extortion',
          year: currentYear,
          badge: 'Pemerasan Skandal Panas',
          title: `Foto Mesra dengan ${hottest.name} Dijadikan Bahan Pemerasan!`,
          description: `Paparazzi / pihak misterius mengirim bukti rekaman pertemuan rahasia Anda dengan ${hottest.name} (${hottest.roleLabel}) di hotel mewah. Mereka mengancam menyebarkannya ke media dan ${char.partner ? `pasangan Anda (${char.partner.name})` : 'publik'} malam ini juga!`,
          npcId: hottest.npcId,
          npcName: hottest.name,
          npcRole: hottest.roleLabel,
          affairId: hottest.id,
          isVip: hottest.isVip,
          options: [
            {
              id: 'pay_hush',
              label: 'Bayar Uang Tutup Mulut ($25K)',
              hint: 'Foto ditarik & skandal reda sementara (HeatRisk -30), tapi saldo berkurang',
              tone: 'primary',
            },
            {
              id: 'deny_counter',
              label: 'Bantah Keras & Laporkan Fitnah',
              hint: 'Peluang 45% meredam isu; jika gagal, meledak jadi skandal nasional!',
              tone: 'neutral',
            },
            {
              id: 'confess_end',
              label: 'Akui & Akhiri Hubungan Rahasia Sekarang',
              hint: 'Hubungan berakhir, pasangan murka/cerai, tapi hentikan pemerasan permanen',
              tone: 'danger',
            },
          ],
        };
        return { notes, event };
      }

      const event: PendingScandalEvent = {
        id: `scn_${pid()}`,
        kind: 'hot_scandal_leak',
        year: currentYear,
        badge: 'Skandal Hubungan Panas!',
        title: `Skandal Panas dengan ${hottest.name} Bocor & Viral!`,
        description: `Potongan chat intim dan foto liburan rahasia Anda bersama ${hottest.name} (${hottest.roleLabel}) mendadak viral di media sosial! ${char.partner ? `${char.partner.name} langsung murka dan menuntut penjelasan.` : 'Media gosip & netizen memburu komentar Anda.'}`,
        npcId: hottest.npcId,
        npcName: hottest.name,
        npcRole: hottest.roleLabel,
        affairId: hottest.id,
        isVip: hottest.isVip,
        options: [
          {
            id: 'apologize_cut',
            label: 'Minta Maaf Terbuka & Putuskan Selingkuhan',
            hint: 'Redam amarah publik/pasangan secara bertahap; Rep -10, Etika -8',
            tone: 'primary',
          },
          {
            id: 'pr_spin',
            label: 'Sewa Tim PR Krisis & Alihkan Isu ($18K)',
            hint: 'Kurangi kerusakan reputasi & Acceptance, tapi hubungan rahasia tetap riskan',
            tone: 'neutral',
          },
          {
            id: 'brazen_embrace',
            label: 'Tidak Peduli & Pertahankan Hubungan Panas',
            hint: 'Risiko perceraian sangat tinggi, Rep -18, Heat +12, viral keras di sosmed!',
            tone: 'danger',
          },
        ],
      };
      return { notes, event };
    }
  }

  // 2. Organic NPC-Initiated Romance Advance (rarer so it doesn't spam every year)
  const affairNpcIds = new Set(affairs.map((a) => a.npcId).filter(Boolean));
  const candidateFriends = (char.friends ?? []).filter(
    (f) => f.age >= 18 && !affairNpcIds.has(f.id) && (f.closeness >= 48 || f.attraction >= 55 || f.isVipColleague)
  );
  const advanceChance = clamp(
    0.04 +
      (char.looks >= 70 ? 0.025 : 0) +
      (char.reputation >= 60 ? 0.02 : 0) +
      (char.partner && char.partner.affection < 50 ? 0.035 : 0) +
      (candidateFriends.length > 0 ? 0.015 : 0),
    0.04,
    0.11
  );

  if (affairs.length < 2 && Math.random() < advanceChance) {
    const pickedFriend = candidateFriends.length > 0 ? pick(candidateFriends) : null;
    const npcName = pickedFriend
      ? pickedFriend.name
      : randomFullName(char.gender === 'male' ? 'female' : 'male', country.id);
    const npcRole = pickedFriend
      ? pickedFriend.jobTitle
      : pick(['Asisten Pribadi', 'Kolega Bisnis Elit', 'Artis Pendatang Baru', 'Staf Ahli', 'Pengusaha Muda']);
    const isVip = Boolean(pickedFriend?.isVipColleague);

    const contextLine = pickedFriend
      ? `Orang dekat Anda sendiri—${npcName} (${npcRole})—`
      : `${npcName} (${npcRole}) `;
    const partnerWarning = char.partner
      ? ` Padahal Anda sedang bersama ${char.partner.name}.`
      : '';

    const boldMessages = [
      `${contextLine}mengirim chat jam 1 malam: "Lagi sendirian di penthouse nih, aku nggak pakai apa-apa selain kemeja tipis. Mampir dong, jangan b***g kalau takut ketahuan."${partnerWarning}`,
      `${contextLine}berbisik panas tepat di telingamu usai acara: "Kamar 3802. Kuncinya udah aku selipin di jasmu. Malam ini kita lupakan aturan—cuma kita berdua sampai pagi."${partnerWarning}`,
      `${contextLine}mengirim foto siluet nakal dari kamar mandi hotel dengan pesan singkat: "Bosan sama acara formal. Aku butuh sesuatu yang lebih b*** dan liar malam ini. Berani datang?"${partnerWarning}`,
      `${contextLine}menarik tanganmu ke lorong sepi sambil tersenyum nakal: "Dari tadi aku nggak bisa fokus lihat kamu. Yuk kabur ke vila pribadiku sekarang, hp matiin semua."${partnerWarning}`,
      `${contextLine}mengirim voice note berbisik larut malam: "Sumpah aku kepikiran kamu terus... kalau kamu datang ke apartemenku malam ini, aku jamin kamu nggak bakal nyesel."${partnerWarning}`,
    ];

    const event: PendingScandalEvent = {
      id: `adv_${pid()}`,
      kind: 'npc_advance',
      year: currentYear,
      badge: isVip ? 'Godaan Tokoh Elit' : 'Godaan Romans Rahasia',
      title: `${npcName} Mengajak Pertemuan Panas Rahasia`,
      description: pick(boldMessages),
      npcId: pickedFriend?.id,
      npcName,
      npcRole,
      isVip,
      options: [
        {
          id: 'accept_affair',
          label: 'Sambut Godaan & Mulai Hubungan Rahasia',
          hint: 'Kebahagiaan +10, sensasi tinggi, tapi memicu risiko Skandal Panas & perceraian!',
          tone: 'danger',
        },
        {
          id: 'flirt_back_safe',
          label: 'Balas Menggoda Tanpa Ketemuan (Main Aman)',
          hint: 'Kebahagiaan +4, kedekatan naik, risiko skandal rendah',
          tone: 'neutral',
        },
        {
          id: 'reject_firmly',
          label: 'Tolak Tegas & Jaga Batas Profesional',
          hint: 'Etika Publik +5, Reputasi +2, aman dari skandal',
          tone: 'primary',
        },
      ],
    };
    return { notes, event };
  }

  return { notes, event: null };
}
