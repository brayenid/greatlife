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

interface CaseTemplate {
  title: string;
  desc: string;
  minTier?: number;
  maxTier?: number;
}

const CASE_TEMPLATES: Record<string, CaseTemplate[]> = {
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
    // Tier 1: Dokter Umum / Residen / IGD
    { title: 'Keracunan Massal di Kantin Sekolah', desc: 'IGD penuh pasien anak-anak dengan dehidrasi akut; butuh triase cepat dan identifikasi sumber toksin.', minTier: 1, maxTier: 2 },
    { title: 'Demam Berdarah & Komplikasi Syok', desc: 'Pasien datang terlambat dengan trombosit kritis; butuh pemantauan cairan dan elektrolit ketat.', minTier: 1, maxTier: 2 },
    { title: 'Trauma Kecelakaan Beruntun di IGD', desc: 'Beberapa korban patah tulang dan pendarahan internal masuk bersamaan saat shift malam.', minTier: 1, maxTier: 2 },
    { title: 'Diagnosis Penyakit Autoimun Langka', desc: 'Pasien rawat jalan mengalami gejala tumpang tindih yang sebelumnya berkali-kali salah didiagnosis.', minTier: 1, maxTier: 3 },
    // Tier 2–3: Dokter Spesialis / Konsulen
    { title: 'Bedah Tumor Otak Berisiko Tinggi', desc: 'Lokasi tumor berdekatan dengan pusat saraf motorik; butuh pemetaan presisi sebelum tindakan.', minTier: 2, maxTier: 4 },
    { title: 'Kelahiran Prematur & Preeklampsia Berat', desc: 'Ibu dan bayi dalam kondisi kritis; keputusan cepat tim medis menentukan keselamatan keduanya.', minTier: 2, maxTier: 4 },
    { title: 'Wabah Infeksi Misterius Daerah', desc: 'Rumah sakit menerima lonjakan pasien dengan gejala pernapasan akut yang belum teridentifikasi.', minTier: 2, maxTier: 5 },
    { title: 'Kasus Resistensi Antibiotik di ICU', desc: 'Infeksi bakteri kebal obat menyebar di ruang perawatan intensif; butuh protokol isolasi ketat.', minTier: 2, maxTier: 4 },
    // Tier 4+: Kepala Bedah / Direktur RS / Profesor Medis
    { title: 'Transplantasi Organ Ganda Lintas RS', desc: 'Koordinasi donor, tim bedah multidisiplin, dan waktu emas transplantasi di bawah 6 jam.', minTier: 4 },
    { title: 'Operasi Jantung Risiko Tinggi Pasien VIP', desc: 'Tokoh nasional mengalami komplikasi katup jantung langka di bawah sorotan publik dan media.', minTier: 4 },
    { title: 'Uji Klinis Vaksin & Terapi Gen Nasional', desc: 'Memimpin riset terobosan medis yang dapat mengubah standar pengobatan nasional.', minTier: 4 },
    { title: 'Darurat Kesehatan & Krisis Pandemi', desc: 'Menetapkan protokol darurat rumah sakit rujukan di tengah lonjakan kasus nasional.', minTier: 4 },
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

const COUNTRY_CASE_OVERRIDES: Record<string, Partial<Record<CareerId, CaseTemplate[]>>> = {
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
  const basePool = countryPool && countryPool.length ? countryPool : CASE_TEMPLATES[char.careerId] ?? CASE_TEMPLATES.police;
  const tier = Math.max(1, char.careerTier);
  const tieredPool = basePool.filter(
    (t) => (t.minTier === undefined || tier >= t.minTier) && (t.maxTier === undefined || tier <= t.maxTier)
  );
  const tpl = pick(tieredPool.length > 0 ? tieredPool : basePool);
  const difficulty = Math.min(4, Math.max(1, tier));
  const stepsLeft = tier >= 4 ? 5 : tier >= 2 ? 4 : 3;
  const bribeOffered =
    char.careerId === 'doctor'
      ? tier >= 4 && country.politics.corruption >= 50 && Math.random() < 0.2
      : country.politics.corruption >= 45 && Math.random() < 0.65;
  return {
    id: `case_${cid()}`,
    careerId: char.careerId,
    title: tpl.title,
    description: tpl.desc,
    sourceLabel,
    progress: rr(15, 25),
    stepsLeft,
    difficulty,
    bribeOffered,
    bribeAmount: bribeOffered ? rr(4000, 14000) * difficulty : undefined,
  };
}

export function isCaseCareer(careerId: CareerId): boolean {
  return CASE_CAREERS.includes(careerId);
}
