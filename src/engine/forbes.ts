import { Country, GameState, TycoonDynasty } from '@/types/game';
import { randomFullName } from '@/engine/names';

const rr = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const pid = () => Math.random().toString(36).slice(2, 10);

export function calculatePlayerNetWorth(state: GameState): number {
  const char = state.character;
  const portfolioVal = (state.portfolio ?? []).reduce((sum, h) => {
    const px = state.marketPrices?.[h.assetId] ?? h.avgBuyPrice;
    return sum + h.units * px;
  }, 0);
  const businessVal = (char.personalBusinesses ?? []).reduce((sum, b) => sum + b.valuation, 0);
  const lifestyleVal = (char.ownedLifestyleAssets ?? []).reduce((sum, a) => sum + a.currentValue, 0);
  return Math.round(char.money + portfolioVal + businessVal + lifestyleVal);
}

const SEED_DYNASTIES: Omit<TycoonDynasty, 'id' | 'peakNetWorth' | 'status' | 'history'>[] = [
  // Nusantara
  {
    familyName: 'Wijaya',
    currentLeader: 'Surya Wijaya',
    gender: 'male',
    age: 62,
    generation: 2,
    countryId: 'nusantara',
    companyName: 'Wijaya Raya Holding',
    sector: 'Perbankan & Energi',
    netWorth: 28500000,
    originStory: 'Dirintis sang ayah dari usaha perdagangan cengkeh & logistik pelabuhan pada 1980-an, lalu bertransformasi menjadi bank swasta terbesar di Nusantara.',
  },
  {
    familyName: 'Santoso',
    currentLeader: 'Hendra Santoso',
    gender: 'male',
    age: 54,
    generation: 2,
    countryId: 'nusantara',
    companyName: 'Nusa Mineral & Tambang',
    sector: 'Tambang & Komoditas',
    netWorth: 16400000,
    originStory: 'Memulai dari konsesi batu bara dan nikel di timur Nusantara; lonjakan harga komoditas global melambungkan keluarga ini ke puncak konglomerasi.',
  },
  {
    familyName: 'Kusuma',
    currentLeader: 'Nadia Kusuma',
    gender: 'female',
    age: 41,
    generation: 1,
    countryId: 'nusantara',
    companyName: 'KaryaTech Digital',
    sector: 'Teknologi & Fintech',
    netWorth: 9200000,
    originStory: 'Pendiri generasi pertama yang membangun aplikasi pembayaran dan e-commerce nasional hingga sukses melantai di bursa saham.',
  },
  {
    familyName: 'Pratama',
    currentLeader: 'Darma Pratama',
    gender: 'male',
    age: 58,
    generation: 3,
    countryId: 'nusantara',
    companyName: 'Pratama Land & Media',
    sector: 'Properti & Media',
    netWorth: 5400000,
    originStory: 'Dinasti properti tua pemilik kawasan pusat bisnis ibu kota dan jaringan televisi swasta yang diwariskan sejak generasi kakeknya.',
  },
  // Aurelia
  {
    familyName: 'Sterling',
    currentLeader: 'Victor Sterling',
    gender: 'male',
    age: 59,
    generation: 2,
    countryId: 'aurelia',
    companyName: 'Sterling Capital Group',
    sector: 'Keuangan & Hedge Fund',
    netWorth: 46000000,
    originStory: 'Mewarisi perusahaan pialang saham di Aurelia lalu mengembangkannya menjadi dana kelolaan global bernilai puluhan juta.',
  },
  {
    familyName: 'Vance',
    currentLeader: 'Elena Vance',
    gender: 'female',
    age: 39,
    generation: 1,
    countryId: 'aurelia',
    companyName: 'NovaCloud AI',
    sector: 'Teknologi & AI',
    netWorth: 34200000,
    originStory: 'Mantan peneliti komputer yang mendirikan raksasa komputasi awan dan semikonduktor dari garasi kampus.',
  },
  {
    familyName: 'Mercer',
    currentLeader: 'Arthur Mercer',
    gender: 'male',
    age: 66,
    generation: 3,
    countryId: 'aurelia',
    companyName: 'Mercer Retail & Logistics',
    sector: 'Ritel & Logistik',
    netWorth: 18900000,
    originStory: 'Jaringan supermarket dan gudang logistik lintas benua yang tetap kokoh di tangan generasi ketiga keluarga Mercer.',
  },
  {
    familyName: 'Harrington',
    currentLeader: 'Claire Harrington',
    gender: 'female',
    age: 48,
    generation: 2,
    countryId: 'aurelia',
    companyName: 'Harrington BioMed',
    sector: 'Farmasi & Kesehatan',
    netWorth: 8700000,
    originStory: 'Memegang puluhan paten obat modern dan jaringan rumah sakit premium di seluruh Aurelia.',
  },
  // Nordland
  {
    familyName: 'Lindqvist',
    currentLeader: 'Henrik Lindqvist',
    gender: 'male',
    age: 61,
    generation: 3,
    countryId: 'nordland',
    companyName: 'Nordic Green Energy',
    sector: 'Energi Terbarukan',
    netWorth: 24800000,
    originStory: 'Berawal dari industri galangan kapal keluarga, lalu beralih total ke turbin angin lepas pantai dan baterai hijau.',
  },
  {
    familyName: 'Bergstrom',
    currentLeader: 'Freja Bergstrom',
    gender: 'female',
    age: 46,
    generation: 2,
    countryId: 'nordland',
    companyName: 'Bergstrom Design & Home',
    sector: 'Ritel & Manufaktur',
    netWorth: 14500000,
    originStory: 'Merek furnitur minimalis Nordland yang mendunia dan menjaga kekayaan keluarga tetap stabil turun-temurun.',
  },
  {
    familyName: 'Solberg',
    currentLeader: 'Mikkel Solberg',
    gender: 'male',
    age: 52,
    generation: 2,
    countryId: 'nordland',
    companyName: 'Solberg Maritime',
    sector: 'Pelayaran & Logistik',
    netWorth: 7900000,
    originStory: 'Menguasai armada kapal kargo kutub dan pelabuhan otomatis di kawasan utara.',
  },
  // Valdoria
  {
    familyName: 'Volkov',
    currentLeader: 'Nikolai Volkov',
    gender: 'male',
    age: 64,
    generation: 2,
    countryId: 'valdoria',
    companyName: 'Valdoria Heavy Steel & Gas',
    sector: 'Energi & Industri Berat',
    netWorth: 31500000,
    originStory: 'Menguasai jalur pipa gas strategis dan pabrik baja utama sejak privatisasi besar industri Valdoria.',
  },
  {
    familyName: 'Kovacs',
    currentLeader: 'Irina Kovacs',
    gender: 'female',
    age: 49,
    generation: 2,
    countryId: 'valdoria',
    companyName: 'Kovacs Defense & Aero',
    sector: 'Dirgantara & Pertahanan',
    netWorth: 15800000,
    originStory: 'Kontraktor utama teknologi radar, satelit, dan aviasi yang memiliki hubungan erat dengan lingkaran istana Valdoria.',
  },
  {
    familyName: 'Petrov',
    currentLeader: 'Dimitri Petrov',
    gender: 'male',
    age: 57,
    generation: 3,
    countryId: 'valdoria',
    companyName: 'Petrov Agro & Bank',
    sector: 'Agribisnis & Keuangan',
    netWorth: 6800000,
    originStory: 'Mengelola ratusan ribu hektare lumbung gandum dan bank komersial lintas generasi.',
  },
];

export function initForbesDynasties(startYear: number): TycoonDynasty[] {
  return SEED_DYNASTIES.map((d) => {
    const startWorth = Math.round(d.netWorth * 12);
    return {
      ...d,
      id: `tyc_${d.familyName.toLowerCase()}_${pid()}`,
      netWorth: startWorth,
      peakNetWorth: startWorth,
      status: 'stable',
      history: [
        {
          year: startYear - rr(6, 18),
          title: `Fondasi Dinasti ${d.familyName}`,
          detail: d.originStory,
          tone: 'pos',
        },
        {
          year: startYear,
          title: `Generasi ke-${d.generation} Memimpin`,
          detail: `${d.currentLeader} memimpin ${d.companyName} (${d.sector}) dengan estimasi kekayaan $${(startWorth / 1000000).toFixed(1)}M.`,
          tone: 'neutral',
        },
      ],
    };
  });
}

const FALL_SCENARIOS = [
  {
    title: 'Perang Warisan & Pecahnya Holding',
    reason: 'Sengketa perebutan warisan antar ahli waris memaksa seluruh aset konglomerasi dijual murah dan perusahaan inti terpecah.',
  },
  {
    title: 'Gagal Bayar Utang & Krisis Properti',
    reason: 'Ekspansi agresif berbasis utang obligasi macet total saat inflasi melonjak; bank menyita aset utama perusahaan.',
  },
  {
    title: 'Skandal Pajak & Penyitaan Negara',
    reason: 'Terbongkarnya skandal penggelapan pajak lintas negara memicu denda raksasa dan pembekuan sebagian besar aset keluarga.',
  },
  {
    title: 'Tergilas Disrupsi Teknologi',
    reason: 'Model bisnis lama gagal beradaptasi dengan pesaing digital baru hingga pangsa pasar anjlok dan merugi bertahun-tahun.',
  },
  {
    title: 'Gaya Hidup Hedon Generasi Pewaris',
    reason: 'Salah kelola dan belanja mewah tanpa kendali oleh generasi pewaris menggerus kas perusahaan hingga terlempar dari daftar elit.',
  },
];

export function tickForbesDynastiesYearly(
  dynasties: TycoonDynasty[],
  countries: Record<string, Country>,
  year: number
): { dynasties: TycoonDynasty[]; headlines: string[] } {
  const headlines: string[] = [];

  const next = dynasties.map((d) => {
    if (d.status === 'fallen') return d;

    const c = countries[d.countryId];
    const gdp = c?.economy.gdpGrowth ?? 2.5;
    const infl = c?.economy.inflation ?? 3.0;
    const history = [...d.history];
    let netWorth = d.netWorth;
    let status: TycoonDynasty['status'] = d.status;
    let age = d.age + 1;
    let generation = d.generation;
    let currentLeader = d.currentLeader;
    let gender = d.gender;
    let fallReason = d.fallReason;
    let fallenYear = d.fallenYear;

    // 1. Generational succession (families generally STAY rich across generations!)
    if (age >= 74 && Math.random() < 0.35) {
      const prevLeader = currentLeader;
      gender = Math.random() < 0.5 ? 'male' : 'female';
      const first = randomFullName(gender, d.countryId).split(' ')[0];
      currentLeader = `${first} ${d.familyName}`;
      generation += 1;
      age = rr(28, 42);
      // Estate tax / restructuring trims 8-18%, but dynasty stays wealthy!
      netWorth = Math.round(netWorth * (0.82 + Math.random() * 0.12));
      history.unshift({
        year,
        title: `Estafet Generasi ke-${generation}`,
        detail: `${prevLeader} purna tugas/wafat; kekayaan ${d.companyName} resmi diwariskan kepada ${currentLeader} (Gen ${generation}).`,
        tone: 'neutral',
      });
    }

    // 2. Annual wealth growth / fluctuation (competitive billionaire scaling + catch-up for older saves)
    const catchUpBoost = netWorth < 250000000 ? 0.22 : netWorth < 800000000 ? 0.1 : 0.04;
    let growthPct = (gdp * 0.028) + catchUpBoost + (Math.random() * 0.18 - 0.035) - Math.max(0, (infl - 5) * 0.012);
    // 14% chance of a Mega-Boom / Global IPO / Acquisition windfall
    if (Math.random() < 0.14) {
      growthPct += 0.28 + Math.random() * 0.24;
      history.unshift({
        year,
        title: 'Mega-Ekspansi & IPO Global',
        detail: `${d.companyName} mencetak rekor ekspansi internasional & akuisisi strategis, mendongkrak kekayaan Dinasti ${d.familyName} secara drastis.`,
        tone: 'pos',
      });
    }
    netWorth = Math.max(1500000, Math.round(netWorth * (1 + growthPct)));

    // 3. Rare dynasty crisis or downfall (~3.5% base, higher in bad economy)
    const crisisChance = 0.032 + (infl >= 6 ? 0.025 : 0) + (gdp < 0.5 ? 0.025 : 0);
    if (Math.random() < crisisChance) {
      const scenario = pick(FALL_SCENARIOS);
      if (status === 'strained' || Math.random() < 0.42) {
        // Dynasty falls from Forbes!
        status = 'fallen';
        netWorth = Math.round(netWorth * (0.06 + Math.random() * 0.08));
        fallReason = scenario.reason;
        fallenYear = year;
        history.unshift({
          year,
          title: `TUMBANG: ${scenario.title}`,
          detail: scenario.reason,
          tone: 'neg',
        });
        headlines.push(`Kejatuhan Dinasti ${d.familyName}! ${d.companyName} terlempar dari daftar orang terkaya akibat: ${scenario.title}.`);
      } else {
        // Strained warning before falling
        status = 'strained';
        netWorth = Math.round(netWorth * 0.72);
        history.unshift({
          year,
          title: `Guncangan: ${scenario.title}`,
          detail: `Kekayaan ${d.companyName} terpangkas tajam akibat tekanan bisnis, namun keluarga ${d.familyName} masih bertahan.`,
          tone: 'neg',
        });
      }
    } else if (growthPct >= 0.08) {
      status = 'rising';
      if (netWorth > d.peakNetWorth * 1.15) {
        history.unshift({
          year,
          title: 'Rekor Kekayaan Baru',
          detail: `Ekspansi ${d.companyName} di sektor ${d.sector} membawa kekayaan Dinasti ${d.familyName} menembus $${(netWorth / 1000000).toFixed(1)}M.`,
          tone: 'pos',
        });
      }
    } else if (status === 'strained' && growthPct > 0.02) {
      status = 'stable';
    }

    return {
      ...d,
      currentLeader,
      gender,
      age,
      generation,
      netWorth,
      peakNetWorth: Math.max(d.peakNetWorth, netWorth),
      status,
      fallReason,
      fallenYear,
      history: history.slice(0, 10),
    };
  });

  // If too many fell, spawn a fresh Gen-1 self-made billionaire to keep the world dynamic
  const activeCount = next.filter((d) => d.status !== 'fallen').length;
  if (activeCount < 12 && Math.random() < 0.45) {
    const cid = pick(['nusantara', 'aurelia', 'nordland', 'valdoria']);
    const gender = Math.random() < 0.5 ? 'male' : 'female';
    const fullName = randomFullName(gender, cid);
    const parts = fullName.split(' ');
    const fam = parts[parts.length - 1];
    const sector = pick(['Teknologi AI', 'Energi Hijau', 'Logistik Global', 'Fintech', 'Bioteknologi']);
    const nw = rr(4500000, 12000000);
    const company = `${fam} Ventures`;
    next.push({
      id: `tyc_new_${pid()}`,
      familyName: fam,
      currentLeader: fullName,
      gender,
      age: rr(31, 44),
      generation: 1,
      countryId: cid,
      companyName: company,
      sector,
      netWorth: nw,
      peakNetWorth: nw,
      status: 'rising',
      originStory: `Miliarder baru generasi pertama yang meroket lewat inovasi ${sector} melalui ${company}.`,
      history: [
        {
          year,
          title: 'Pendatang Baru Daftar Forbes!',
          detail: `${fullName} (${company}) mencetak valuasi $${(nw / 1000000).toFixed(1)}M di sektor ${sector}.`,
          tone: 'pos',
        },
      ],
    });
  }

  return { dynasties: next, headlines };
}

export interface ForbesRankEntry {
  id: string;
  isPlayer?: boolean;
  familyName: string;
  leaderName: string;
  generation: number;
  countryId: string;
  companyName: string;
  sector: string;
  netWorth: number;
  status: TycoonDynasty['status'];
  dynasty?: TycoonDynasty;
}

export function getForbesRankings(
  state: GameState,
  scope: 'national' | 'global'
): {
  entries: ForbesRankEntry[];
  playerRank: number;
  playerNetWorth: number;
  gapToNext: number | null;
  fallen: TycoonDynasty[];
} {
  const all = state.forbesDynasties ?? initForbesDynasties(state.currentYear);
  const playerCountry = state.character.countryId;
  const playerNW = calculatePlayerNetWorth(state);
  const nameParts = state.character.name.split(' ');
  const playerFam = nameParts[nameParts.length - 1] || state.character.name;

  const activeDynasties = all.filter(
    (d) => d.status !== 'fallen' && (scope === 'global' || d.countryId === playerCountry)
  );
  const fallen = all.filter(
    (d) => d.status === 'fallen' && (scope === 'global' || d.countryId === playerCountry)
  );

  const entries: ForbesRankEntry[] = activeDynasties.map((d) => ({
    id: d.id,
    familyName: d.familyName,
    leaderName: d.currentLeader,
    generation: d.generation,
    countryId: d.countryId,
    companyName: d.companyName,
    sector: d.sector,
    netWorth: d.netWorth,
    status: d.status,
    dynasty: d,
  }));

  entries.push({
    id: 'player_dynasty',
    isPlayer: true,
    familyName: playerFam,
    leaderName: state.character.name,
    generation: state.generation,
    countryId: playerCountry,
    companyName:
      state.character.personalBusinesses?.[0]?.name ??
      state.character.peakCareerTitle ??
      'Dinasti Anda',
    sector: state.character.careerId === 'unemployed' ? 'Investor / Aset' : state.character.careerId,
    netWorth: playerNW,
    status: 'rising',
  });

  entries.sort((a, b) => b.netWorth - a.netWorth);
  const playerIdx = entries.findIndex((e) => e.isPlayer);
  const gapToNext = playerIdx > 0 ? Math.max(0, entries[playerIdx - 1].netWorth - playerNW) : null;

  return {
    entries,
    playerRank: playerIdx + 1,
    playerNetWorth: playerNW,
    gapToNext,
    fallen,
  };
}
