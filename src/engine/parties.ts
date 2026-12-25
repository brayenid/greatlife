import { Country } from '@/types/game';

export interface PoliticalParty {
  id: string;
  name: string;
  shortName: string;
  ideology: string;
  pros: string;
  cons: string;
  electionBonus: number; // bonus % suara awal di pemilu
  campaignCostMult: number; // pengali biaya logistik kampanye
  techBonus: number; // bonus skor teknokrat menteri
  ethicsBonus: number; // bonus etika saat gabung
  critiqueRepBonus: number; // bonus rep saat aksi kritik/oposisi
  isOppositionLean?: boolean;
}

export const PARTIES_BY_COUNTRY: Record<string, PoliticalParty[]> = {
  nusantara: [
    {
      id: 'nus_nasionalis',
      name: 'Partai Nasionalis Kerakyatan',
      shortName: 'PNK',
      ideology: 'Nasionalis · Basis Massa',
      pros: '+5% suara awal Pemilu & jaringan daerah kuat',
      cons: 'Persaingan internal ketat & biaya lobi lebih tinggi',
      electionBonus: 5,
      campaignCostMult: 1.05,
      techBonus: 0,
      ethicsBonus: 0,
      critiqueRepBonus: 1,
    },
    {
      id: 'nus_teknokrat',
      name: 'Partai Teknokrat & Reformasi',
      shortName: 'PTR',
      ideology: 'Teknokratis · Integritas',
      pros: 'Etika +5 & +8 skor seleksi Menteri Teknokratis',
      cons: 'Basis massa tradisional lebih kecil',
      electionBonus: 1,
      campaignCostMult: 1.0,
      techBonus: 8,
      ethicsBonus: 5,
      critiqueRepBonus: 2,
    },
    {
      id: 'nus_karya',
      name: 'Partai Karya & Ekonomi',
      shortName: 'PKE',
      ideology: 'Pro-Bisnis · Logistik',
      pros: 'Diskon 25% biaya logistik kampanye & sponsor mudah',
      cons: 'Rawan sorotan konflik kepentingan',
      electionBonus: 3,
      campaignCostMult: 0.75,
      techBonus: 3,
      ethicsBonus: -2,
      critiqueRepBonus: 0,
    },
    {
      id: 'nus_oposisi',
      name: 'Partai Keadilan & Suara Rakyat',
      shortName: 'PKSR',
      ideology: 'Oposisi Kritis · Aktivis',
      pros: 'Aksi kritik & debat lebih cepat menaikkan Reputasi',
      cons: 'Sulit masuk kabinet Presiden petahana',
      electionBonus: 2,
      campaignCostMult: 0.9,
      techBonus: 0,
      ethicsBonus: 3,
      critiqueRepBonus: 4,
      isOppositionLean: true,
    },
  ],
  nordland: [
    {
      id: 'nor_socdem',
      name: 'Partai Sosial Demokrat Nordland',
      shortName: 'SDN',
      ideology: 'Kesejahteraan · Basis Luas',
      pros: '+5% suara awal & kuat di layanan publik',
      cons: 'Tuntutan etika publik sangat ketat',
      electionBonus: 5,
      campaignCostMult: 1.0,
      techBonus: 4,
      ethicsBonus: 4,
      critiqueRepBonus: 1,
    },
    {
      id: 'nor_green',
      name: 'Aliansi Hijau & Sains',
      shortName: 'AHS',
      ideology: 'Teknokratis · Energi Hijau',
      pros: 'Etika +6 & +8 skor Menteri Teknokratis',
      cons: 'Basis pemilih industri lebih kecil',
      electionBonus: 1,
      campaignCostMult: 1.0,
      techBonus: 8,
      ethicsBonus: 6,
      critiqueRepBonus: 2,
    },
    {
      id: 'nor_moderate',
      name: 'Partai Moderat & Pasar',
      shortName: 'PMN',
      ideology: 'Liberal · Bisnis',
      pros: 'Diskon 25% logistik kampanye',
      cons: 'Cenderung jadi oposisi saat kiri berkuasa',
      electionBonus: 3,
      campaignCostMult: 0.75,
      techBonus: 3,
      ethicsBonus: 0,
      critiqueRepBonus: 2,
      isOppositionLean: true,
    },
  ],
  aurelia: [
    {
      id: 'aur_liberty',
      name: 'Partai Kebebasan & Pasar',
      shortName: 'PKP',
      ideology: 'Kapitalis · Pro-Bisnis',
      pros: 'Diskon 25% biaya kampanye & dukungan korporasi',
      cons: 'Rawan kritik ketimpangan sosial',
      electionBonus: 4,
      campaignCostMult: 0.75,
      techBonus: 2,
      ethicsBonus: -2,
      critiqueRepBonus: 1,
    },
    {
      id: 'aur_civic',
      name: 'Partai Demokratik Sipil',
      shortName: 'PDS',
      ideology: 'Reformis · Perkotaan',
      pros: 'Etika +4 & +6 skor Teknokratis',
      cons: 'Biaya kampanye media tinggi',
      electionBonus: 3,
      campaignCostMult: 1.05,
      techBonus: 6,
      ethicsBonus: 4,
      critiqueRepBonus: 2,
    },
    {
      id: 'aur_populist',
      name: 'Gerakan Independen Rakyat',
      shortName: 'GIR',
      ideology: 'Populis · Oposisi',
      pros: 'Kuat di debat & media sosial',
      cons: 'Jaringan kabinet terbatas',
      electionBonus: 2,
      campaignCostMult: 0.85,
      techBonus: 0,
      ethicsBonus: 1,
      critiqueRepBonus: 4,
      isOppositionLean: true,
    },
  ],
  valdoria: [
    {
      id: 'val_security',
      name: 'Faksi Keamanan & Disiplin',
      shortName: 'FKD',
      ideology: 'Aparat · Loyalitas Negara',
      pros: '+5% dukungan komite & jalur cepat kabinet',
      cons: 'Tekanan & sorotan internal sangat ketat',
      electionBonus: 5,
      campaignCostMult: 0.9,
      techBonus: 2,
      ethicsBonus: 0,
      critiqueRepBonus: 0,
    },
    {
      id: 'val_econ',
      name: 'Faksi Perencanaan Ekonomi',
      shortName: 'FPE',
      ideology: 'Teknokratis · Industri Negara',
      pros: '+8 skor Menteri Teknokratis & diskon logistik 20%',
      cons: 'Pengaruh politik lebih lambat tanpa prestasi',
      electionBonus: 2,
      campaignCostMult: 0.8,
      techBonus: 8,
      ethicsBonus: 2,
      critiqueRepBonus: 1,
    },
    {
      id: 'val_reform',
      name: 'Faksi Pembaruan Sipil',
      shortName: 'FPS',
      ideology: 'Reformis Internal',
      pros: 'Etika +5 & disukai publik muda',
      cons: 'Sering berseberangan dengan pimpinan komite',
      electionBonus: 1,
      campaignCostMult: 1.0,
      techBonus: 4,
      ethicsBonus: 5,
      critiqueRepBonus: 3,
      isOppositionLean: true,
    },
  ],
};

export function getPartiesForCountry(countryId: string): PoliticalParty[] {
  return PARTIES_BY_COUNTRY[countryId] ?? PARTIES_BY_COUNTRY.nusantara;
}

export function getPartyById(countryId: string, partyId?: string): PoliticalParty | null {
  if (!partyId) return null;
  return getPartiesForCountry(countryId).find((p) => p.id === partyId) ?? null;
}

/** Menentukan partai/faksi Presiden aktif secara deterministik dari nama Presiden. */
export function getPresidentPartyId(country: Country): string {
  const list = getPartiesForCountry(country.id);
  const seed = country.president?.name ?? country.id;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  return list[Math.abs(hash) % list.length].id;
}

export function getCampaignLogisticsCost(targetTier: number, party?: PoliticalParty | null): number {
  const base =
    targetTier >= 8 ? 120000 : targetTier >= 5 ? 40000 : targetTier >= 3 ? 12000 : 2500;
  return Math.round(base * (party?.campaignCostMult ?? 1));
}
