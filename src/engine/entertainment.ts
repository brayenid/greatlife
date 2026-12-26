import { CharacterState, Country, MediaShowInvite, MediaShowKind, NewsArticle } from '@/types/game';
import { getCountryFlavor } from '@/engine/countryFlavor';
import { formatNameWithDegrees } from '@/engine/education';

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const rr = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const eid = () => Math.random().toString(36).slice(2, 10);

export type EntertainmentAnswerStyle = 'smart' | 'bold' | 'empathetic' | 'diplomatic';

export interface EntertainmentOption {
  style: EntertainmentAnswerStyle;
  label: string;
  hint: string;
}

export interface EntertainmentQuestion {
  q: string;
  options: EntertainmentOption[];
}

export const SHOW_META: Record<
  MediaShowKind,
  { label: string; desc: string; count: number; basePay: number; repScale: number; followerScale: number }
> = {
  podcast: {
    label: 'Podcast Populer',
    desc: 'Obrolan santai 2 pertanyaan · kuat menaikkan Follower & Happy.',
    count: 2,
    basePay: 450,
    repScale: 0.9,
    followerScale: 1.4,
  },
  tv_interview: {
    label: 'Wawancara TV Nasional',
    desc: 'Wawancara tajam 3 pertanyaan · kuat menaikkan Reputasi & Acceptance Rate.',
    count: 3,
    basePay: 900,
    repScale: 1.35,
    followerScale: 1.0,
  },
  talkshow: {
    label: 'Talkshow & Gala Publik',
    desc: 'Acara prestise 2 pertanyaan · honor besar & eksposur elite.',
    count: 2,
    basePay: 1400,
    repScale: 1.15,
    followerScale: 1.25,
  },
};

const makeOpts = (
  smart: string,
  bold: string,
  empathetic: string,
  diplomatic: string
): EntertainmentOption[] => [
  { style: 'smart', label: smart, hint: 'Berbasis data: Rep & Smarts kuat (ikut Smarts)' },
  { style: 'bold', label: bold, hint: 'Berani & viral: Follower & Rep besar bila sukses, rawan Heat bila blunder' },
  { style: 'empathetic', label: empathetic, hint: 'Humanis: disukai publik, Acceptance & Happy naik' },
  { style: 'diplomatic', label: diplomatic, hint: 'Aman & terkendali: risiko sangat kecil, efek moderat' },
];

type BgGroup = 'politician' | 'law_security' | 'medical_academic' | 'business' | 'creator_artist' | 'general';

function getBackgroundGroup(char: CharacterState): BgGroup {
  if (char.careerId === 'politician' || char.isPoliticalElder) return 'politician';
  if (['police', 'prosecutor', 'judge', 'military'].includes(char.careerId)) return 'law_security';
  if (['doctor', 'teacher'].includes(char.careerId)) return 'medical_academic';
  if (char.careerId === 'entrepreneur') return 'business';
  if (['artist', 'athlete', 'journalist'].includes(char.careerId) || (char.socialMedia?.followers ?? 0) >= 50000) {
    return 'creator_artist';
  }
  return 'general';
}

const QUESTION_BANK: Record<BgGroup, EntertainmentQuestion[]> = {
  politician: [
    {
      q: '“Publik menilai banyak janji politik hanya manis di panggung. Apa bukti konkret kinerja Anda?”',
      options: makeOpts(
        'Saya paparkan data realisasi program dan audit anggaran terbuka.',
        'Silakan bandingkan angka saya dengan para pengkritik yang cuma bicara!',
        'Saya akui belum sempurna, tapi saya selalu turun mendengar keluhan warga.',
        'Setiap kebijakan butuh proses lintas fraksi yang matang.'
      ),
    },
    {
      q: '“Ada rumor gesekan di koalisi dan lobi di balik layar. Seberapa independen keputusan Anda?”',
      options: makeOpts(
        'Setiap keputusan saya uji dengan kajian teknokratis dan dampak fiskal.',
        'Saya tidak bisa dibeli oligarki mana pun — kepentingan rakyat di atas partai.',
        'Saya menjaga komunikasi hangat dengan semua pihak demi ketenangan warga.',
        'Dinamika koalisi itu wajar dalam demokrasi yang sehat.'
      ),
    },
    {
      q: '“Jika diberi wewenang penuh besok pagi, satu kebijakan apa yang langsung Anda ubah?”',
      options: makeOpts(
        'Digitalisasi seluruh pengadaan negara agar celah korupsi tertutup rapat.',
        'Pangkas tunjangan pejabat dan alihkan langsung ke subsidi pangan rakyat!',
        'Perkuat jaminan kesehatan dan pendidikan gratis untuk keluarga rentan.',
        'Kita bangun konsensus nasional dulu agar kebijakan bertahan jangka panjang.'
      ),
    },
    {
      q: '“Bagaimana Anda menghadapi serangan buzzer dan kritik tajam di media sosial?”',
      options: makeOpts(
        'Saya pilah kritik berbasis data untuk bahan evaluasi, sisanya saya abaikan.',
        'Kalau fitnah sudah kelewat batas, saya hadapi terbuka di ruang publik.',
        'Kritik pedas sekalipun adalah bentuk perhatian warga kepada pemimpinnya.',
        'Kebebasan berpendapat adalah bagian dari risiko jabatan publik.'
      ),
    },
  ],
  law_security: [
    {
      q: '“Kepercayaan publik pada penegakan hukum sering naik-turun. Apa masalah terbesar di lapangan?”',
      options: makeOpts(
        'Transparansi proses perkara dan pengawasan internal harus diperketat secara sistematis.',
        'Oknum yang bermain di balik seragam harus ditindak lebih berat dari warga biasa!',
        'Banyak aparat jujur bekerja keras setiap hari; kami butuh dukungan moral publik.',
        'Reformasi institusi terus berjalan bertahap sesuai koridor aturan.'
      ),
    },
    {
      q: '“Pernahkah Anda mendapat tekanan dari pihak berkuasa saat menangani kasus besar?”',
      options: makeOpts(
        'Selama bukti dan prosedur lengkap secara hukum, tekanan tidak bisa mengubah berkas.',
        'Pernah — dan saya pastikan siapa pun yang mencoba mengintervensi akan berhadapan dengan hukum.',
        'Yang utama bagi saya adalah keadilan bagi korban dan rasa aman masyarakat.',
        'Kami selalu berkoordinasi sesuai hirarki dan ketentuan undang-undang.'
      ),
    },
    {
      q: '“Bagaimana Anda menyeimbangkan ketegasan tugas dengan sisi kemanusiaan?”',
      options: makeOpts(
        'Hukum punya asas proporsionalitas: keras pada kejahatan terorganisir, adil pada pelanggaran ringan.',
        'Tidak ada kompromi untuk koruptor dan sindikat — ketegasan adalah perlindungan terbaik.',
        'Di balik setiap perkara ada keluarga dan manusia; empati membuat hukum tetap bermartabat.',
        'Semua mengacu pada standar operasional dan kode etik profesi.'
      ),
    },
  ],
  medical_academic: [
    {
      q: '“Apa tantangan paling mendesak di bidang kesehatan atau pendidikan kita saat ini?”',
      options: makeOpts(
        'Ketimpangan akses layanan dan minimnya pendanaan riset jangka panjang.',
        'Biaya layanan dan birokrasi terlalu rumit — sistem lama harus dirombak total!',
        'Tenaga medis dan pendidik di daerah terpencil butuh perhatian dan kesejahteraan lebih.',
        'Sinergi pemerintah, kampus, dan masyarakat perlu terus ditingkatkan.'
      ),
    },
    {
      q: '“Banyak hoaks ilmiah beredar cepat di media sosial. Bagaimana Anda meluruskannya?”',
      options: makeOpts(
        'Menyajikan bukti riset dengan bahasa sederhana dan infografis yang mudah diverifikasi.',
        'Saya tidak segan membantah langsung figur publik yang menyebarkan misinformasi.',
        'Kita perlu mengedukasi dengan sabar dan tanpa menghakimi masyarakat awam.',
        'Literasi publik memang membutuhkan waktu dan kolaborasi media.'
      ),
    },
    {
      q: '“Apa motivasi terbesar Anda terus berkarya dan menempuh jalur keilmuan?”',
      options: makeOpts(
        'Melahirkan inovasi dan kajian yang bisa dipakai langsung sebagai rujukan kebijakan.',
        'Membuktikan bahwa anak bangsa mampu bersaing di panggung riset internasional.',
        'Melihat pasien sembuh atau murid berhasil adalah kebahagiaan yang tak ternilai.',
        'Ini adalah bentuk pengabdian sesuai bidang yang saya tekuni.'
      ),
    },
  ],
  business: [
    {
      q: '“Di tengah ketidakpastian ekonomi, apa rahasia Anda menjaga pertumbuhan bisnis?”',
      options: makeOpts(
        'Disiplin arus kas, diversifikasi aset, dan keputusan berbasis data pasar.',
        'Saat orang lain takut, di situlah peluang ekspansi terbesar terbuka!',
        'Menjaga kepercayaan tim dan kesejahteraan karyawan adalah fondasi utama perusahaan.',
        'Kami terus beradaptasi dengan dinamika regulasi dan daya beli.'
      ),
    },
    {
      q: '“Pengusaha sering dituding hanya mengejar profit dan menghindari pajak. Tanggapan Anda?”',
      options: makeOpts(
        'Perusahaan sehat membayar pajak patuh dan menciptakan lapangan kerja berkelanjutan.',
        'Kalau pajak dipakai efisien tanpa korupsi, pengusaha mana pun senang berkontribusi!',
        'Kami rutin menyisihkan profit untuk beasiswa dan pemberdayaan UMKM sekitar.',
        'Kepatuhan regulasi selalu menjadi prioritas manajemen kami.'
      ),
    },
    {
      q: '“Apa nasihat paling realistis untuk anak muda yang baru merintis karier atau usaha?”',
      options: makeOpts(
        'Pahami unit ekonomi dan kelola risiko sebelum meminjam modal besar.',
        'Jangan tunggu sempurna — luncurkan sekarang, belajar cepat dari pasar!',
        'Jaga kesehatan mental dan bangun jejaring yang tulus, bukan sekadar transaksional.',
        'Mulai dari langkah kecil dan konsisten belajar setiap tahun.'
      ),
    },
  ],
  creator_artist: [
    {
      q: '“Popularitas sering datang bersama gosip dan tekanan publik. Bagaimana Anda bertahan?”',
      options: makeOpts(
        'Saya memisahkan persona profesional dari ruang privat secara terstruktur.',
        'Biarkan orang berkomentar — karya dan angka pencapaian saya yang bicara!',
        'Dukungan keluarga dan para pengikut setia membuat saya tetap membumi.',
        'Saya berusaha mengambil sisi positif dari setiap perhatian media.'
      ),
    },
    {
      q: '“Apa rencana karya atau gebrakan besar Anda berikutnya?”',
      options: makeOpts(
        'Kolaborasi lintas bidang dengan konsep riset yang lebih matang dan berdampak.',
        'Sesuatu yang jauh lebih berani dan belum pernah dibuat di negeri ini!',
        'Karya yang lebih jujur, dekat dengan kisah sehari-hari masyarakat kita.',
        'Masih dalam tahap persiapan, tunggu kejutan resminya tahun depan.'
      ),
    },
    {
      q: '“Seberapa besar tanggung jawab figur publik terhadap isu sosial dan generasi muda?”',
      options: makeOpts(
        'Platform besar harus dipakai menyebarkan edukasi dan literasi yang terukur.',
        'Figur publik yang diam melihat ketidakadilan hanya menyia-nyiakan pengaruhnya.',
        'Saya ingin jadi teman tumbuh yang membawa energi positif bagi audiens saya.',
        'Setiap orang punya cara masing-masing untuk berkontribusi.'
      ),
    },
  ],
  general: [
    {
      q: '“Perjalanan hidup Anda menginspirasi banyak orang. Apa titik balik terbesar Anda?”',
      options: makeOpts(
        'Saat saya mulai menyusun rencana jangka panjang dan belajar dari setiap kegagalan.',
        'Saat saya berani mengambil risiko besar ketika orang lain ragu melangkah.',
        'Dukungan orang-orang terdekat yang tetap percaya di masa paling sulit.',
        'Setiap fase hidup membawa pelajaran berharga masing-masing.'
      ),
    },
    {
      q: '“Bagaimana Anda menjaga keseimbangan antara ambisi, keuangan, dan kehidupan pribadi?”',
      options: makeOpts(
        'Dengan prioritas jelas, manajemen stres, dan investasi disiplin sejak dini.',
        'Kejar target setinggi mungkin, tapi jangan pernah kompromikan prinsip diri.',
        'Kesehatan dan kebahagiaan keluarga selalu jadi kompas utama saya.',
        'Semuanya dijalani selangkah demi selangkah sesuai kemampuan.'
      ),
    },
  ],
};

export function getMediaHooks(char: CharacterState): string[] {
  if (char.age < 16) return [];
  const hooks: string[] = [];
  const followers = char.socialMedia?.isActive ? char.socialMedia.followers : 0;
  const isCreator = (char.activeSideHustleIds ?? []).includes('content_creator');

  if (followers >= 25000 || (isCreator && followers >= 10000)) {
    hooks.push(`popularitas media sosial Anda (${followers.toLocaleString()} pengikut)`);
  }
  if (char.careerId === 'politician' && char.careerTier >= 3) {
    hooks.push(`jabatan publik Anda sebagai ${char.peakCareerTitle}`);
  } else if (char.isPoliticalElder && char.reputation >= 65) {
    hooks.push(`kiprah Anda sebagai Tokoh Politik senior`);
  }
  if (['artist', 'athlete', 'journalist'].includes(char.careerId) && char.careerTier >= 3) {
    hooks.push(`sorotan publik di karier ${char.peakCareerTitle}`);
  }
  if (char.careerTier >= 5 && char.careerId !== 'politician') {
    hooks.push(`posisi puncak Anda sebagai ${char.peakCareerTitle}`);
  }
  if ((char.casesSolved ?? 0) >= 2) {
    hooks.push(`keberhasilan Anda menuntaskan ${char.casesSolved} kasus besar`);
  }
  if ((char.degrees ?? []).some((d) => d.level === 'S3') && char.reputation >= 65) {
    hooks.push(`kepakaran Anda sebagai penyandang gelar Doktor (S3)`);
  }
  if (char.money >= 500000 && char.reputation >= 65) {
    hooks.push(`kesuksesan finansial Anda sebagai tokoh bisnis`);
  }
  return hooks;
}

export function isEligibleForMediaShow(char: CharacterState): boolean {
  if (char.professorStatus === 'functional' || char.professorStatus === 'honorary') return true;
  return getMediaHooks(char).length > 0;
}

export function buildMediaInvite(char: CharacterState, country: Country, forcedKind?: MediaShowKind): MediaShowInvite {
  const flavor = getCountryFlavor(country.id);
  const hooks = getMediaHooks(char);
  const kind: MediaShowKind =
    forcedKind ??
    (char.careerId === 'politician' && char.careerTier >= 5
      ? pick(['tv_interview', 'talkshow'])
      : (char.socialMedia?.isActive && char.socialMedia.followers >= 25000)
        ? pick(['podcast', 'talkshow'])
        : 'podcast');

  const showTitles: Record<MediaShowKind, string[]> = {
    podcast: ['Podcast Ruang Bicara', 'Ngobrol Malam Nasional', 'Suara & Gagasan Podcast'],
    tv_interview: [`Mata ${country.name} Live`, `Wawancara Eksklusif ${flavor.newspaperTitle}`, 'Forum Prime Time TV'],
    talkshow: ['Gala Tokoh & Inspirasi', 'Malam Apresiasi Publik', 'Talkshow Lintas Generasi'],
  };
  const hosts = ['Bima Pratama', 'Najwa Kartika', 'Rendra Mahesa', 'Dian Paramita', 'Surya Wibowo'];
  const fameMult = 1 + Math.min(2.5, char.reputation / 60 + ((char.socialMedia?.followers ?? 0) >= 50000 ? 0.6 : 0));
  const honorarium = Math.round(SHOW_META[kind].basePay * fameMult);

  const primaryHook = hooks[0] ?? `rekam jejak Anda di ${country.name}`;
  const reason = `Produser mengundang Anda secara khusus karena ${primaryHook}.`;

  return {
    id: `media_${eid()}`,
    kind,
    showTitle: pick(showTitles[kind]),
    hostName: pick(hosts),
    honorarium,
    reason,
  };
}

export function rollAnnualMediaInvite(char: CharacterState, country: Country): MediaShowInvite | null {
  const hooks = getMediaHooks(char);
  if (hooks.length === 0) return null;
  const chance = clamp(0.12 + hooks.length * 0.05, 0.14, 0.32);
  if (Math.random() > chance) return null;
  return buildMediaInvite(char, country);
}

export function buildEntertainmentSession(char: CharacterState, kind: MediaShowKind): EntertainmentQuestion[] {
  const grp = getBackgroundGroup(char);
  const pool = [...QUESTION_BANK[grp], ...QUESTION_BANK.general];
  const out: EntertainmentQuestion[] = [];
  const count = SHOW_META[kind].count;
  while (out.length < count && pool.length > 0) {
    out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  return out;
}

export interface MediaShowOutcome {
  repDelta: number;
  followerDelta: number;
  happyDelta: number;
  stressDelta: number;
  heatDelta: number;
  approvalDelta: number;
  honorarium: number;
  summary: string;
  viralNews: NewsArticle | null;
}

export function evaluateEntertainmentShow(
  char: CharacterState,
  country: Country,
  invite: MediaShowInvite,
  picks: EntertainmentAnswerStyle[],
  year: number
): MediaShowOutcome {
  const meta = SHOW_META[invite.kind];
  let repDelta = 0;
  let followerDelta = 0;
  let happyDelta = 0;
  let stressDelta = 4;
  let heatDelta = 0;
  let approvalDelta = 0;
  const notes: string[] = [];

  for (const style of picks) {
    if (style === 'smart') {
      const bonus = char.smarts >= 75 ? 4 : 2;
      repDelta += Math.round(bonus * meta.repScale);
      followerDelta += Math.round(rr(120, 320) * meta.followerScale);
      approvalDelta += 2;
      notes.push('argumen tajam');
    } else if (style === 'bold') {
      const odds = clamp(0.38 + char.smarts * 0.004 + char.reputation * 0.002 + ((char.luck ?? 50) - 50) * 0.003, 0.25, 0.85);
      if (Math.random() < odds) {
        repDelta += Math.round(rr(4, 6) * meta.repScale);
        followerDelta += Math.round(rr(450, 1100) * meta.followerScale);
        approvalDelta += 4;
        heatDelta += 2;
        notes.push('viral positif');
      } else {
        repDelta -= 3;
        heatDelta += 7;
        stressDelta += 4;
        approvalDelta -= 3;
        notes.push('kontroversi');
      }
    } else if (style === 'empathetic') {
      repDelta += Math.round(2 * meta.repScale);
      happyDelta += 4;
      approvalDelta += 3;
      followerDelta += Math.round(rr(180, 420) * meta.followerScale);
      notes.push('hangat & empatik');
    } else {
      repDelta += 1;
      followerDelta += Math.round(rr(60, 140) * meta.followerScale);
      notes.push('diplomatis');
    }
  }

  const viralNews: NewsArticle | null =
    repDelta >= 6 || heatDelta >= 7
      ? {
          id: `news_${eid()}`,
          year,
          kind: 'current',
          category: char.careerId === 'politician' ? 'politics' : 'public',
          headline:
            heatDelta >= 7
              ? `Pernyataan ${formatNameWithDegrees(char.name, char.degrees)} di ${invite.showTitle} Picu Debat Panas`
              : `Tampil Memukau di ${invite.showTitle}, ${formatNameWithDegrees(char.name, char.degrees)} Banjir Pujian`,
          summary:
            heatDelta >= 7
              ? `Kehadiran ${char.name} bersama ${invite.hostName} menuai pro-kontra di media sosial dan menjadi perbincangan hangat.`
              : `Gagasan ${char.name} di ${invite.showTitle} viral dan mendapat respons positif luas dari publik ${country.name}.`,
          source: getCountryFlavor(country.id).newspaperTitle,
          responded: true,
          respondedSummary: 'Liputan ini berasal dari penampilan media Anda.',
        }
      : null;

  const summary = `Tampil di ${invite.showTitle} (${notes.join(', ')}): Honor +$${invite.honorarium.toLocaleString()}, Rep ${repDelta >= 0 ? '+' : ''}${repDelta}${followerDelta > 0 ? `, Follower +${followerDelta.toLocaleString()}` : ''}${heatDelta > 0 ? `, Heat +${heatDelta}` : ''}.`;

  return {
    repDelta,
    followerDelta,
    happyDelta,
    stressDelta,
    heatDelta,
    approvalDelta,
    honorarium: invite.honorarium,
    summary,
    viralNews,
  };
}
