import { CareerId, MinisterPortfolio } from '@/types/game';

export type CountryIdKey = 'nusantara' | 'nordland' | 'aurelia' | 'valdoria';

export interface CountryFlavor {
  id: CountryIdKey;
  leaderTitle: string;
  deputyLeaderTitle: string;
  cabinetLabel: string;
  contestLabel: string; // 'Pemilu' | 'Pemilu Parlemen' | 'Pemilu Federal' | 'Pleno & Seleksi Partai'
  parliamentLabel: string;
  newspaperTitle: string;
  newsSources: string[];
  termLength: number;
  isOneParty: boolean;
  pressHeatMultiplier: number;
  leaderFirstNames: string[];
  leaderLastNames: string[];
  archetypePool: ('technocrat' | 'inner_circle' | 'populist' | 'mixed')[];
  politicalTierTitles: Record<number, string>;
  portfolioTitles: Record<MinisterPortfolio, string>;
  favoredCareers: CareerId[]; // profesi yang punya jalur kuat di negara ini
  systemNote: string;
}

export const COUNTRY_FLAVORS: Record<CountryIdKey, CountryFlavor> = {
  nusantara: {
    id: 'nusantara',
    leaderTitle: 'Presiden',
    deputyLeaderTitle: 'Wakil Presiden',
    cabinetLabel: 'Kabinet Istana',
    contestLabel: 'Pemilu',
    parliamentLabel: 'Parlemen / DPR (100 Kursi)',
    newspaperTitle: 'Harian Republik Nusantara',
    newsSources: ['Harian Nusantara', 'Tempo Ekonomi', 'Suara Parlemen', 'Kabar Medis', 'Lintas Publik'],
    termLength: 5,
    isOneParty: false,
    pressHeatMultiplier: 1.0,
    leaderFirstNames: ['Teuku', 'Togar', 'Sutan', 'Asep', 'Hendra', 'I Made', 'Andi', 'Frits', 'Yohanis', 'Oktovianus', 'Cut', 'Ratna', 'Ni Luh', 'Kartika', 'Yakoba', 'Maria'],
    leaderLastNames: ['Meuraxa', 'Siregar', 'Nasution', 'Hidayat', 'Wijaya', 'Santoso', 'Sudarma', 'Mappanyukki', 'Mandagi', 'Pattiwael', 'Kogoya', 'Wenda', 'Rumkorem', 'Tabuni'],
    archetypePool: ['technocrat', 'inner_circle', 'populist', 'mixed', 'mixed'],
    politicalTierTitles: {
      1: 'Relawan & Kader Partai',
      2: 'Anggota DPRD',
      3: 'Wakil Bupati / Wakil Walikota',
      4: 'Bupati / Walikota',
      5: 'Wakil Gubernur',
      6: 'Gubernur',
      7: 'Menteri Kabinet',
      8: 'Wakil Presiden',
      9: 'Presiden Republik',
    },
    portfolioTitles: {
      hukum: 'Menteri Hukum & Pemberantasan Korupsi',
      keuangan: 'Menteri Keuangan & Ekonomi',
      pertahanan: 'Menko Polhukam & Pertahanan',
      kesehatan: 'Menteri Kesehatan',
      komunikasi: 'Menteri Komunikasi & Pendidikan',
    },
    favoredCareers: ['politician', 'prosecutor', 'entrepreneur'],
    systemNote: 'Demokrasi presidensial 5 tahunan dengan koalisi parlemen dinamis.',
  },

  nordland: {
    id: 'nordland',
    leaderTitle: 'Perdana Menteri',
    deputyLeaderTitle: 'Wakil Perdana Menteri',
    cabinetLabel: 'Kabinet Parlementer',
    contestLabel: 'Pemilu Parlemen',
    parliamentLabel: 'Parlemen Riksdag (100 Kursi)',
    newspaperTitle: 'Nordland Dagblad',
    newsSources: ['Nordland Dagblad', 'Nordic Economic Review', 'Riksdag Monitor', 'Nordland MedJournal', 'Fjord Times'],
    termLength: 4,
    isOneParty: false,
    pressHeatMultiplier: 0.7,
    leaderFirstNames: ['Henrik', 'Astrid', 'Soren', 'Freja', 'Mikkel', 'Ingrid', 'Lukas', 'Klara', 'Anders', 'Maja'],
    leaderLastNames: ['Lindqvist', 'Holm', 'Nystrom', 'Bergman', 'Solberg', 'Vestergaard', 'Ekstrom', 'Halvorsen', 'Dahl', 'Lund'],
    archetypePool: ['technocrat', 'technocrat', 'technocrat', 'mixed', 'populist'],
    politicalTierTitles: {
      1: 'Aktivis & Anggota Partai',
      2: 'Anggota Dewan Kota',
      3: 'Wakil Wali Kota',
      4: 'Wali Kota',
      5: 'Anggota Parlemen (MP)',
      6: 'Ketua Fraksi Parlemen',
      7: 'Menteri Kabinet',
      8: 'Wakil Perdana Menteri',
      9: 'Perdana Menteri',
    },
    portfolioTitles: {
      hukum: 'Menteri Kehakiman & Transparansi',
      keuangan: 'Menteri Keuangan & Kesejahteraan',
      pertahanan: 'Menteri Pertahanan & Keamanan',
      kesehatan: 'Menteri Kesehatan Publik',
      komunikasi: 'Menteri Riset, Pendidikan & Media',
    },
    favoredCareers: ['teacher', 'doctor', 'judge', 'journalist'],
    systemNote: 'Demokrasi parlementer 4 tahunan; sangat menghargai Smarts, gelar, & integritas etik.',
  },

  aurelia: {
    id: 'aurelia',
    leaderTitle: 'Presiden Federal',
    deputyLeaderTitle: 'Wakil Presiden Federal',
    cabinetLabel: 'Kabinet Federal',
    contestLabel: 'Pemilu Federal',
    parliamentLabel: 'Kongres & Senat Federal (100 Kursi)',
    newspaperTitle: 'The Aurelia Chronicle',
    newsSources: ['Aurelia Chronicle', 'Aurelia Financial Times', 'Capitol Dispatch', 'Aurelia MedWatch', 'Liberty Post'],
    termLength: 4,
    isOneParty: false,
    pressHeatMultiplier: 0.85,
    leaderFirstNames: ['Marcus', 'Elena', 'Grant', 'Claire', 'Julian', 'Natalie', 'Victor', 'Hannah', 'Arthur', 'Diana'],
    leaderLastNames: ['Vance', 'Brooks', 'Sterling', 'Mercer', 'Caldwell', 'Whitman', 'Thornton', 'Prescott', 'Hayes', 'Sinclair'],
    archetypePool: ['populist', 'populist', 'mixed', 'technocrat', 'inner_circle'],
    politicalTierTitles: {
      1: 'Relawan Kampanye & Staf Politik',
      2: 'Anggota Dewan Kota',
      3: 'Wakil Wali Kota',
      4: 'Wali Kota Metropolitan',
      5: 'Anggota Kongres / Senator',
      6: 'Gubernur Negara Bagian',
      7: 'Sekretaris Kabinet (Menteri)',
      8: 'Wakil Presiden Federal',
      9: 'Presiden Federal',
    },
    portfolioTitles: {
      hukum: 'Jaksa Agung / Sekretaris Kehakiman',
      keuangan: 'Sekretaris Keuangan & Pasar Modal',
      pertahanan: 'Sekretaris Pertahanan Federal',
      kesehatan: 'Sekretaris Kesehatan & Layanan',
      komunikasi: 'Sekretaris Perdagangan & Media',
    },
    favoredCareers: ['entrepreneur', 'artist', 'athlete', 'politician'],
    systemNote: 'Republik pasar bebas 4 tahunan; Reputasi, Sosmed, & latar Pengusaha sangat dominan.',
  },

  valdoria: {
    id: 'valdoria',
    leaderTitle: 'Ketua Partai',
    deputyLeaderTitle: 'Wakil Ketua Partai',
    cabinetLabel: 'Komite Pusat & Kabinet',
    contestLabel: 'Pleno & Seleksi Partai',
    parliamentLabel: 'Kongres Rakyat Satu Partai (100 Kursi)',
    newspaperTitle: 'Valdoria State Gazette',
    newsSources: ['Valdoria State Gazette', 'Buletin Komite Pusat', 'Komite Ekonomi Negara', 'Jurnal Medis Negara', 'Suara Persatuan'],
    termLength: 8,
    isOneParty: true,
    pressHeatMultiplier: 1.6,
    leaderFirstNames: ['Viktor', 'Irina', 'Alexei', 'Svetlana', 'Dmitri', 'Tatiana', 'Sergei', 'Yelena', 'Nikolai', 'Olga'],
    leaderLastNames: ['Morozov', 'Volkov', 'Kuznetsov', 'Sokolov', 'Petrov', 'Orlov', 'Lebedev', 'Kovalenko', 'Fedorov', 'Gromov'],
    archetypePool: ['inner_circle', 'inner_circle', 'inner_circle', 'inner_circle', 'mixed'],
    politicalTierTitles: {
      1: 'Kader Muda Partai Tunggal',
      2: 'Sekretaris Distrik Partai',
      3: 'Wakil Komisaris Wilayah',
      4: 'Komisaris Wilayah',
      5: 'Sekretaris Provinsi Partai',
      6: 'Gubernur Provinsi',
      7: 'Menteri Komite Pusat',
      8: 'Wakil Ketua Partai',
      9: 'Ketua Partai / Pemimpin Tertinggi',
    },
    portfolioTitles: {
      hukum: 'Menteri Keamanan Dalam Negeri',
      keuangan: 'Menteri Perencanaan Ekonomi Negara',
      pertahanan: 'Menteri Pertahanan & Angkatan Bersenjata',
      kesehatan: 'Menteri Kesehatan Negara',
      komunikasi: 'Menteri Informasi & Propaganda',
    },
    favoredCareers: ['military', 'police', 'politician'],
    systemNote: 'Negara satu partai (siklus 8 thn); loyalitas Partai & Militer dominan, kritik media berisiko Heat tinggi.',
  },
};

export function getCountryFlavor(countryId: string): CountryFlavor {
  return COUNTRY_FLAVORS[countryId as CountryIdKey] ?? COUNTRY_FLAVORS.nusantara;
}

export function getPoliticalTierTitle(countryId: string, tier: number, fallback?: string): string {
  const f = getCountryFlavor(countryId);
  return f.politicalTierTitles[tier] ?? fallback ?? 'Politisi';
}
