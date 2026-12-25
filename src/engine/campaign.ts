import { executeCrisisAction } from '@/engine/simulation';
import { GameState } from '@/types/game';

export type MediaKind = 'doorstop' | 'interview' | 'debate';
export type AnswerStyle = 'safe' | 'bold' | 'evade';

export interface MediaOption {
  style: AnswerStyle;
  label: string;
  hint: string;
}
export interface MediaQuestion {
  q: string;
  options: MediaOption[];
}

export const MEDIA_META: Record<MediaKind, { label: string; desc: string; count: number; scale: number }> = {
  doorstop: { label: 'Doorstop Media', desc: 'Dicegat wartawan: 1 pertanyaan cepat.', count: 1, scale: 1 },
  interview: { label: 'Wawancara Media', desc: 'Wawancara televisi: 2 pertanyaan tajam.', count: 2, scale: 1.1 },
  debate: { label: 'Debat Politik', desc: 'Debat terbuka: 3 ronde, bisa menggeser banyak suara.', count: 3, scale: 1.3 },
};

const opt = (safe: string, bold: string, evade: string): MediaOption[] => [
  { style: 'safe', label: safe, hint: 'Aman, dampak kecil' },
  { style: 'bold', label: bold, hint: 'Berani: untung besar bila berhasil, rugi bila gagal' },
  { style: 'evade', label: evade, hint: 'Menghindar: tak menambah suara, Heat naik' },
];

const POOL: Record<MediaKind, MediaQuestion[]> = {
  doorstop: [
    { q: '“Pak/Bu, ada isu Anda menerima dana dari pengusaha besar. Tanggapan?”', options: opt('Semua dana kampanye saya laporkan resmi.', 'Silakan audit saya, laporan saya terbuka untuk publik.', 'Tolong tanyakan ke tim saya, saya buru-buru.') },
    { q: '“Harga kebutuhan pokok naik, apa janji konkret Anda?”', options: opt('Saya akan memperkuat operasi pasar.', 'Saya akan pangkas rantai distribusi dan tindak mafia pangan.', 'Itu bukan fokus saya hari ini.') },
    { q: '“Lawan Anda bilang Anda tak berpengalaman. Komentar?”', options: opt('Rakyat yang akan menilai rekam jejak saya.', 'Saya buka rekam jejak saya, silakan bandingkan angka kinerjanya.', 'Saya tidak mau membalas serangan pribadi.') },
    { q: '“Anda dituding pencitraan saat blusukan kemarin?”', options: opt('Saya bekerja untuk warga, bukan kamera.', 'Datanglah, tanya langsung warga yang kami bantu.', 'Maaf, tanya hal lain saja.') },
  ],
  interview: [
    { q: 'Pewawancara: “Apa kebijakan pertama Anda soal pengangguran?”', options: opt('Pelatihan kerja dan insentif UMKM.', 'Reformasi izin usaha 30 hari dan program 1 juta lapangan kerja.', 'Kita bahas rinciannya setelah terpilih.') },
    { q: 'Pewawancara: “Bagaimana Anda menjamin tidak korupsi?”', options: opt('Saya patuhi aturan dan laporan harta rutin.', 'Saya siap dipecat jika terbukti menerima gratifikasi sepeser pun.', 'Pertanyaan itu terlalu spekulatif.') },
    { q: 'Pewawancara: “Skandal kerabat Anda ramai di media. Anda tahu?”', options: opt('Saya tidak ikut campur, hukum harus berjalan.', 'Saya minta aparat usut tuntas, siapa pun itu.', 'Saya belum membaca beritanya.') },
    { q: 'Pewawancara: “Anggaran defisit, mana yang Anda potong?”', options: opt('Efisiensi belanja non-prioritas.', 'Kurangi anggaran perjalanan dinas dan alihkan ke subsidi pangan.', 'Kita lihat nanti kondisi ekonominya.') },
    { q: 'Pewawancara: “Apa kelemahan terbesar Anda?”', options: opt('Saya terlalu perfeksionis.', 'Saya sulit mendelegasikan, tapi sedang saya perbaiki dengan tim.', 'Saya rasa tidak ada yang berarti.') },
  ],
  debate: [
    { q: 'Moderator: “Inflasi menekan rakyat. Apa solusi Anda dalam 100 hari?”', options: opt('Stabilkan harga lewat subsidi tepat sasaran.', 'Bentuk satgas harga, tarik cadangan pangan, dan umumkan target inflasi terbuka.', 'Itu akan dibahas dalam rencana lima tahun.') },
    { q: 'Moderator: “Lawan Anda menuduh Anda menutup mata pada korupsi. Jawab.”', options: opt('Saya taat hukum, tuduhan itu tanpa bukti.', 'Saya bawa dokumen: ini rekam jejak antikorupsi saya, mana milik Anda?', 'Saya tidak ingin debat ini jadi saling serang.') },
    { q: 'Moderator: “Pendidikan dan kesehatan, mana prioritas Anda?”', options: opt('Keduanya penting, kita seimbangkan anggaran.', 'Pendidikan gratis hingga SMA dibiayai realokasi subsidi boros.', 'Saya serahkan ke para ahli.') },
    { q: 'Moderator: “Bagaimana Anda menjaga stabilitas jika kebijakan Anda ditolak parlemen?”', options: opt('Saya akan berdialog dengan semua fraksi.', 'Saya buka rapat terbuka agar publik mengawasi fraksi penghambat.', 'Saya yakin hal itu tak akan terjadi.') },
    { q: 'Moderator: “Isu lingkungan dan investasi kerap bertabrakan. Sikap Anda?”', options: opt('Investasi ramah lingkungan.', 'Moratorium izin tambang baru dan insentif energi bersih.', 'Kita lihat kebutuhan daerah masing-masing.') },
    { q: 'Moderator: “Mengapa rakyat harus memilih Anda, bukan lawan Anda?”', options: opt('Karena pengalaman dan komitmen saya.', 'Karena saya punya rencana terukur, dan ini angka target saya untuk 3 tahun.', 'Biarlah rakyat yang menilai sendiri.') },
  ],
};

export function buildMediaSession(kind: MediaKind): MediaQuestion[] {
  const pool = [...POOL[kind]];
  const out: MediaQuestion[] = [];
  const n = MEDIA_META[kind].count;
  while (out.length < n && pool.length) {
    out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  return out;
}

const rr = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Peluang jawaban berani berhasil: dipengaruhi Smarts, Reputasi, persiapan debat, dan tingkat jabatan. */
export function boldOdds(state: GameState): number {
  const c = state.character;
  const crisis = state.activeCrisis;
  const tier = crisis?.targetTier ?? 2;
  const prep = crisis?.prep ?? 0;
  return clamp(0.3 + (c.smarts * 0.5 + c.reputation * 0.3) / 200 + prep / 100 - (tier - 1) * 0.04, 0.1, 0.85);
}

export function resolveCampaignMedia(state: GameState, kind: MediaKind, picks: AnswerStyle[]): GameState {
  const crisis = state.activeCrisis;
  if (!crisis || crisis.type !== 'ELECTION') return state;
  if ((crisis.mediaUsed ?? []).includes(kind)) {
    return { ...state, lastActionFeedback: `${MEDIA_META[kind].label} sudah dijalani pada pemilu ini.` };
  }
  const meta = MEDIA_META[kind];
  const char = { ...state.character };
  const odds = boldOdds(state);
  let delta = 0;
  const lines: string[] = [];
  for (const style of picks) {
    if (style === 'safe') {
      const g = Math.round(rr(2, 4) * meta.scale);
      delta += g;
      lines.push(`aman +${g}`);
    } else if (style === 'bold') {
      if (Math.random() < odds) {
        const g = Math.round(rr(6, 10) * meta.scale);
        delta += g;
        char.reputation = clamp(char.reputation + 2, 0, 100);
        lines.push(`berani berhasil +${g}`);
      } else {
        const l = Math.round(rr(4, 8) * meta.scale);
        delta -= l;
        char.reputation = clamp(char.reputation - 3, 0, 100);
        char.stress = clamp(char.stress + 5, 0, 100);
        lines.push(`blunder -${l}`);
      }
    } else {
      delta -= rr(0, 2);
      char.heat = clamp(char.heat + 4, 0, 100);
      lines.push('menghindar');
    }
  }
  char.stress = clamp(char.stress + 3, 0, 100);

  const nextCrisis = {
    ...crisis,
    progress: clamp(crisis.progress + delta, 0, 100),
    mediaUsed: [...(crisis.mediaUsed ?? []), kind],
    prep: kind === 'debate' ? 0 : crisis.prep,
  };
  const summary = `${meta.label}: ${lines.join(', ')} → ${delta >= 0 ? '+' : ''}${delta}% suara.`;
  const next = executeCrisisAction({ ...state, character: char, activeCrisis: nextCrisis, lastActionFeedback: summary }, 'election_noop');
  return { ...next, lastActionFeedback: next.activeCrisis ? summary : `${summary} ${next.lastActionFeedback ?? ''}` };
}
