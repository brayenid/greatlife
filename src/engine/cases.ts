import { ActiveCase, CareerId, CharacterState, Country } from '@/types/game';

const rr = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const cid = () => Math.random().toString(36).slice(2, 10);

export const CASE_CAREERS: CareerId[] = [
  'police',
  'prosecutor',
  'judge',
  'military',
  'journalist',
  'doctor',
  'entrepreneur',
  'teacher',
  'artist',
];

export interface CaseActionLabels {
  routineLabel: string;
  routineHint: string;
  gatherLabel: string;
  witnessLabel: string;
  executeLabel: string;
}

export const CASE_LABELS: Record<string, CaseActionLabels> = {
  police: {
    routineLabel: 'Pemeriksaan Laporan & Audit Lapangan',
    routineHint: 'Cek laporan warga & kejanggalan wilayah (peluang memicu Kasus Aktif)',
    gatherLabel: 'Pengintaian & Olah TKP',
    witnessLabel: 'Interogasi Saksi & Informan',
    executeLabel: 'Penggerebekan & Penangkapan',
  },
  prosecutor: {
    routineLabel: 'Audit Berkas & Telaah Anggaran',
    routineHint: 'Periksa berkas perkara rutin (peluang menemukan indikasi korupsi)',
    gatherLabel: 'Audit Forensik Aliran Dana',
    witnessLabel: 'Pemeriksaan Saksi Kunci',
    executeLabel: 'Ajukan Dakwaan di Pengadilan',
  },
  judge: {
    routineLabel: 'Telaah Berkas Sidang Umum',
    routineHint: 'Periksa kejanggalan alat bukti di sidang rutin (peluang memicu Kasus Besar)',
    gatherLabel: 'Pendalaman Bukti & Yurisprudensi',
    witnessLabel: 'Dengar Keterangan Ahli',
    executeLabel: 'Ketuk Vonis Landmark',
  },
  military: {
    routineLabel: 'Pemantauan Intelijen & Patroli Wilayah',
    routineHint: 'Pantau kerawanan keamanan (peluang menemukan ancaman serius)',
    gatherLabel: 'Pengintaian Intelijen Taktis',
    witnessLabel: 'Koordinasi Lintas Satuan',
    executeLabel: 'Laksanakan Operasi Penindakan',
  },
  journalist: {
    routineLabel: 'Riset Data & Cek Fakta Lapangan',
    routineHint: 'Telusuri data publik (peluang menemukan skandal besar untuk diinvestigasi)',
    gatherLabel: 'Investigasi Dokumen & Sumber',
    witnessLabel: 'Wawancara Whistleblower',
    executeLabel: 'Terbitkan Investigasi Eksklusif',
  },
  doctor: {
    routineLabel: 'Visite Klinis & Observasi Pasien',
    routineHint: 'Pantau kasus klinis kompleks (peluang memicu Kasus Medis Kritis)',
    gatherLabel: 'Analisis Lab & Diagnostik Lanjut',
    witnessLabel: 'Konsultasi Tim Spesialis',
    executeLabel: 'Lakukan Tindakan Operasi Kritis',
  },
  entrepreneur: {
    routineLabel: 'Riset Pasar & Peluang Tender',
    routineHint: 'Cari peluang kontrak strategis (peluang memicu Proyek Ekspansi)',
    gatherLabel: 'Uji Kelayakan & Riset Kompetitor',
    witnessLabel: 'Lobi Investor & Mitra Bisnis',
    executeLabel: 'Eksekusi Peluncuran Proyek',
  },
  teacher: {
    routineLabel: 'Evaluasi Kurikulum & Proposal Riset',
    routineHint: 'Ajukan kajian akademik (peluang memicu Proyek Riset Nasional)',
    gatherLabel: 'Pengumpulan Data & Eksperimen',
    witnessLabel: 'Peer Review & Kolaborasi Dosen',
    executeLabel: 'Publikasi Riset & Akreditasi',
  },
  artist: {
    routineLabel: 'Eksplorasi Konsep & Audisi Karya',
    routineHint: 'Kembangkan ide kreatif (peluang memicu Produksi Karya Besar)',
    gatherLabel: 'Produksi & Penyempurnaan Karya',
    witnessLabel: 'Promosi Media & Kolaborasi',
    executeLabel: 'Rilis Karya Utama ke Publik',
  },
};

const CASE_TEMPLATES: Record<string, { title: string; desc: string }[]> = {
  police: [
    { title: 'Sindikat Narkotika & Pencucian Uang', desc: 'Laporan warga mengarah pada gudang distribusi jaringan terorganisir.' },
    { title: 'Jaringan Pungli & Pemerasan Pelabuhan', desc: 'Ditemukan pola pemerasan sistematis yang melibatkan oknum bersenjata.' },
  ],
  prosecutor: [
    { title: 'Dugaan Mark-Up Proyek Infrastruktur', desc: 'Audit awal mengungkap selisih anggaran miliaran yang mengalir ke rekening bayangan.' },
    { title: 'Kartel Suap Izin Tambang', desc: 'Ditemukan dokumen izin janggal yang diduga melibatkan pejabat daerah.' },
  ],
  judge: [
    { title: 'Perkara Sengketa Publik & Indikasi Suap', desc: 'Terdapat kejanggalan bukti berat dan tekanan dari pihak berkepentingan.' },
    { title: 'Sidang Korupsi Anggaran Kesehatan', desc: 'Perkara besar yang putusannya akan menjadi sorotan nasional.' },
  ],
  military: [
    { title: 'Ancaman Sel Bersenjata di Perbatasan', desc: 'Laporan intelijen mendeteksi pergerakan kelompok bersenjata ilegal.' },
    { title: 'Sabotase Objek Vital Nasional', desc: 'Terindikasi upaya gangguan keamanan di fasilitas energi negara.' },
  ],
  journalist: [
    { title: 'Skandal Dana Bansos Fiktif', desc: 'Data lapangan menunjukkan ribuan penerima bantuan tidak pernah ada.' },
    { title: 'Kebocoran Dokumen Lobi Gelap', desc: 'Sumber anonim menyerahkan berkas kontrak negara yang penuh konflik kepentingan.' },
  ],
  doctor: [
    { title: 'Operasi Jantung Risiko Tinggi', desc: 'Pasien VIP mengalami komplikasi langka yang menuntut akurasi diagnostik sempurna.' },
    { title: 'Wabah Infeksi Misterius Daerah', desc: 'Rumah sakit menerima lonjakan pasien dengan gejala akut yang belum teridentifikasi.' },
  ],
  entrepreneur: [
    { title: 'Tender Infrastruktur Digital Nasional', desc: 'Kontrak bernilai besar terbuka, namun persaingan ketat dan margin risiko tinggi.' },
    { title: 'Ekspansi Pasar Regional', desc: 'Peluang membuka cabang baru dengan dukungan investor, butuh persiapan matang.' },
  ],
  teacher: [
    { title: 'Hibah Riset Pendidikan Nasional', desc: 'Kementerian membuka seleksi riset unggulan yang bisa melambungkan reputasi akademik.' },
    { title: 'Reformasi Kurikulum & Akreditasi', desc: 'Institusi menunjuk Anda memimpin tim evaluasi standar mutu pendidikan.' },
  ],
  artist: [
    { title: 'Produksi Album & Tur Nasional', desc: 'Label besar menawarkan slot utama — kesuksesannya akan menentukan puncak karier.' },
    { title: 'Film Festival Internasional', desc: 'Proyek sinema ambisius dengan ekspektasi tinggi dari kritikus dan penonton.' },
  ],
};

const COUNTRY_CASE_OVERRIDES: Record<string, Partial<Record<CareerId, { title: string; desc: string }[]>>> = {
  nordland: {
    prosecutor: [
      { title: 'Dugaan Penggelapan Dana Subsidi Energi Hijau', desc: 'Audit parlemen menemukan selisih dana pada konsorsium turbin angin nasional.' },
    ],
    judge: [
      { title: 'Sengketa Transparansi Pajak Korporasi Nordik', desc: 'Perusahaan besar menggugat otoritas pajak kesejahteraan di pengadilan tinggi.' },
    ],
    journalist: [
      { title: 'Investigasi Konflik Kepentingan Anggota Riksdag', desc: 'Dokumen bocor menunjukkan kontrak publik yang menguntungkan kerabat politisi.' },
    ],
  },
  aurelia: {
    prosecutor: [
      { title: 'Skandal Insider Trading & Monopoli Teknologi', desc: 'Jaringan eksekutif korporasi diduga memanipulasi pasar saham federal.' },
    ],
    police: [
      { title: 'Sindikat Perdagangan Senjata & Pasar Gelap Metro', desc: 'Unit investigasi melacak distribusi senjata ilegal lintas negara bagian.' },
    ],
    journalist: [
      { title: 'Investigasi Lobi Farmasi & Biaya Rumah Sakit', desc: 'Laporan rahasia mengungkap kartel harga obat yang mencekik warga Aurelia.' },
    ],
  },
  valdoria: {
    police: [
      { title: 'Operasi Penertiban Jaringan Penyelundup Negara', desc: 'Komite keamanan mendeteksi kebocoran distribusi logistik strategis.' },
    ],
    military: [
      { title: 'Ancaman Sabotase Pabrik Pertahanan Valdoria', desc: 'Intelijen mendeteksi penyusupan di fasilitas industri militer perbatasan.' },
    ],
    journalist: [
      { title: 'Laporan Bawah Tanah: Kebocoran Anggaran Komite Pusat', desc: 'Sumber rahasia menyerahkan data penyimpangan proyek negara — sangat berisiko.' },
    ],
  },
};

export function createTriggeredCase(
  char: CharacterState,
  country: Country,
  sourceLabel: string
): ActiveCase {
  const countryPool = COUNTRY_CASE_OVERRIDES[country.id]?.[char.careerId];
  const pool = countryPool && countryPool.length ? countryPool : CASE_TEMPLATES[char.careerId] ?? CASE_TEMPLATES.police;
  const tpl = pick(pool);
  const difficulty = Math.min(3, Math.max(1, char.careerTier));
  const bribeOffered = country.politics.corruption >= 45 && Math.random() < 0.65;
  return {
    id: `case_${cid()}`,
    careerId: char.careerId,
    title: tpl.title,
    description: tpl.desc,
    sourceLabel,
    progress: rr(15, 25),
    stepsLeft: 4,
    difficulty,
    bribeOffered,
    bribeAmount: bribeOffered ? rr(4000, 14000) * difficulty : undefined,
  };
}

export function isCaseCareer(careerId: CareerId): boolean {
  return CASE_CAREERS.includes(careerId);
}
