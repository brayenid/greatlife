import { CareerId, CharacterState, DegreeLevel, DegreeRecord, EducationStage, EducatorNpc, Gender, UniversityMajor } from '@/types/game';
import { getCountryFlavor } from '@/engine/countryFlavor';

const rr = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const eid = () => Math.random().toString(36).slice(2, 10);

export type EducationActionId =
  | 'study_hard'
  | 'competition'
  | 'play_friends'
  | 'find_classmate'
  | 'mischief'
  | 'extracurricular'
  | 'hangout'
  | 'skip_class'
  | 'cheat_exam'
  | 'teen_rebel'
  | 'uni_prep'
  | 'student_org'
  | 'teen_intern'
  | 'peer_flirt'
  | 'vandalism'
  | 'uni_research'
  | 'uni_bem'
  | 'uni_intern'
  | 'proxy_attend'
  | 'plagiarism'
  | 'academic_journal'
  | 'academic_seminar';

export interface EducationActionDef {
  id: EducationActionId;
  label: string; // ringkas tanpa tanda '/'
  hint: string;
  tone: 'pos' | 'neutral' | 'neg';
  stages: EducationStage[];
}

export const EDUCATION_ACTIONS: EducationActionDef[] = [
  // Positif
  { id: 'study_hard', label: 'Belajar Giat', hint: 'Smarts & nilai rapor naik, Stres ringan', tone: 'pos', stages: ['sd', 'smp', 'sma'] },
  { id: 'competition', label: 'Olimpiade & Lomba', hint: 'Peluang Piagam Prestasi, Smarts & Rep naik', tone: 'pos', stages: ['sd', 'smp', 'sma'] },
  { id: 'extracurricular', label: 'Ekstrakurikuler', hint: 'Kebugaran, Happy & jejaring teman naik', tone: 'pos', stages: ['sd', 'smp'] },
  { id: 'uni_prep', label: 'Tryout Intensif UTBK', hint: 'Dongkrak GPA SMA & peluang Beasiswa kuliah', tone: 'pos', stages: ['sma'] },
  { id: 'student_org', label: 'Pengurus OSIS', hint: 'Kepemimpinan & Reputasi naik (bekal BEM/Politik)', tone: 'pos', stages: ['smp', 'sma'] },
  { id: 'teen_intern', label: 'Magang Paruh Waktu', hint: 'Tabungan awal +$350 & pengalaman kerja remaja', tone: 'pos', stages: ['sma'] },
  { id: 'uni_research', label: 'Riset & Paper', hint: 'Tulis paper ilmiah (+Paper, peluang Hibah Riset)', tone: 'pos', stages: ['university'] },
  { id: 'uni_bem', label: 'Organisasi BEM', hint: 'Jejaring politik & Reputasi naik (trade-off IPK)', tone: 'pos', stages: ['university'] },
  { id: 'uni_intern', label: 'Magang & Asisten Dosen', hint: 'Pengalaman industri +$850 & IPK/Smarts terjaga', tone: 'pos', stages: ['university'] },
  { id: 'academic_journal', label: 'Jurnal Ilmiah', hint: 'Publikasi (+Paper, Smarts +4, Rep +3, syarat Dikti)', tone: 'pos', stages: ['university'] },
  { id: 'academic_seminar', label: 'Seminar Akademik', hint: 'Smarts +2, Reputasi +3 ($200)', tone: 'pos', stages: ['university'] },

  // Netral & Sosial
  { id: 'find_classmate', label: 'Cari Teman', hint: 'Kenalan baru masuk daftar Pertemanan', tone: 'neutral', stages: ['sd', 'smp', 'sma', 'university'] },
  { id: 'play_friends', label: 'Main Bersama', hint: 'Happy naik, Stres turun, belajar tertunda', tone: 'neutral', stages: ['sd'] },
  { id: 'hangout', label: 'Nongkrong', hint: 'Happy naik, Stres turun, Smarts sedikit turun', tone: 'neutral', stages: ['smp', 'sma', 'university'] },
  { id: 'peer_flirt', label: 'PDKT Sebaya', hint: 'Romansa remaja, dipengaruhi Looks & Luck', tone: 'neutral', stages: ['sma'] },

  // Negatif (dipengaruhi Luck & Ketegasan Guru/Dosen)
  { id: 'mischief', label: 'Bikin Onar', hint: 'Happy naik, rawan ditegur guru & orang tua', tone: 'neg', stages: ['sd'] },
  { id: 'skip_class', label: 'Bolos', hint: 'Stres turun, rawan ketahuan guru (ikut Luck)', tone: 'neg', stages: ['smp', 'sma'] },
  { id: 'cheat_exam', label: 'Menyontek', hint: 'Nilai naik jika mulus, sanksi berat jika apes', tone: 'neg', stages: ['smp', 'sma'] },
  { id: 'teen_rebel', label: 'Kenakalan Remaja', hint: 'Happy naik, Health & Kepatuhan berisiko turun', tone: 'neg', stages: ['smp'] },
  { id: 'vandalism', label: 'Aksi Vandalisme', hint: 'Sensasi besar, risiko Heat & catatan disiplin', tone: 'neg', stages: ['sma'] },
  { id: 'proxy_attend', label: 'Titip Absen', hint: 'Stres turun, rawan dipergoki dosen', tone: 'neg', stages: ['university'] },
  { id: 'plagiarism', label: 'Joki Tugas', hint: 'Hemat tenaga ($150), risiko skandal akademik', tone: 'neg', stages: ['university'] },
];

export type EducatorActionId = 'consult' | 'help_teacher' | 'lobby_grade' | 'flirt_prof';

export interface EducatorActionDef {
  id: EducatorActionId;
  label: string; // ringkas tanpa tanda '/'
  hint: string;
  tone: 'pos' | 'neutral' | 'neg';
}

export function getEducationActionsForStage(stage: EducationStage): EducationActionDef[] {
  return EDUCATION_ACTIONS.filter((a) => a.stages.includes(stage));
}

export function getEducatorActionsForStage(stage: EducationStage, age: number): EducatorActionDef[] {
  if (stage === 'university' && age >= 18) {
    return [
      { id: 'consult', label: 'Konsultasi', hint: 'Smarts & Kedekatan naik, Stres +4', tone: 'pos' },
      { id: 'lobby_grade', label: 'Lobi Nilai', hint: 'Ikut Integritas dosen & Luck, rawan ditolak', tone: 'neutral' },
      { id: 'flirt_prof', label: 'Dekati Dosen', hint: 'Dewasa 18+: berisiko skandal & sidang etik kampus', tone: 'neg' },
    ];
  }
  if (stage === 'sd' || stage === 'smp' || stage === 'sma') {
    return [
      { id: 'consult', label: 'Tanya Pelajaran', hint: 'Smarts & Kedekatan guru naik, Stres +3', tone: 'pos' },
      { id: 'help_teacher', label: 'Bantu Guru', hint: 'Kedekatan & Reputasi naik, melelahkan', tone: 'pos' },
      { id: 'lobby_grade', label: 'Minta Keringanan', hint: 'Ikut Keramahan, Integritas guru & Luck', tone: 'neutral' },
    ];
  }
  return [];
}

/** Konversi Luck (0-100) menjadi pergeseran peluang (-0.18 s.d. +0.18). */
export function luckShift(luck = 50): number {
  return ((luck - 50) / 50) * 0.18;
}

const FEMALE_FIRST_RE = /^(Cut|Ni Luh|Yakoba|Maria|Ratna|Kartika|Ningsih|Putri|Siti|Alya|Nadia|Dewi|Intan|Citra|Dinda|Martha|Astrid|Freja|Ingrid|Klara|Maja|Elsa|Linnea|Elena|Claire|Natalie|Hannah|Diana|Chloe|Emma|Olivia|Grace|Irina|Svetlana|Tatiana|Yelena|Olga|Katya|Anya|Sofia|Daria)(\s|$)/i;

export function isFemaleLeaderName(fullName: string): boolean {
  const cleaned = fullName.replace(/^(Dr\.|Prof\.|Ir\.|Pak|Bu)\s+/i, '').trim();
  return FEMALE_FIRST_RE.test(cleaned);
}

export function generateEducatorForStage(
  stage: EducationStage,
  countryId: string,
  playerGender: Gender
): EducatorNpc | null {
  if (stage !== 'sd' && stage !== 'smp' && stage !== 'sma' && stage !== 'university') return null;
  const flavor = getCountryFlavor(countryId);
  // Untuk kuliah cenderung lawan jenis agar interaksi dewasa relevan, selain itu acak
  const gender: Gender =
    stage === 'university'
      ? Math.random() < 0.75
        ? playerGender === 'male'
          ? 'female'
          : 'male'
        : playerGender
      : Math.random() < 0.5
        ? 'male'
        : 'female';

  const femalePool = flavor.leaderFirstNames.filter((n) => FEMALE_FIRST_RE.test(n));
  const malePool = flavor.leaderFirstNames.filter((n) => !FEMALE_FIRST_RE.test(n));
  const first = pick(gender === 'female' && femalePool.length ? femalePool : malePool.length ? malePool : flavor.leaderFirstNames);
  const last = pick(flavor.leaderLastNames);
  const roleMap: Record<string, string> = {
    sd: 'Wali Kelas SD',
    smp: 'Wali Kelas SMP',
    sma: 'Wali Kelas SMA',
    university: 'Dosen Pembimbing',
  };

  return {
    id: `edu_${eid()}`,
    name: stage === 'university' ? `Dr. ${first} ${last}` : `${gender === 'male' ? 'Pak' : 'Bu'} ${first} ${last}`,
    gender,
    age: stage === 'university' ? rr(32, 54) : rr(27, 52),
    role: roleMap[stage],
    stage,
    strictness: rr(25, 88),
    warmth: rr(30, 82),
    integrity: rr(28, 92),
  };
}

export const DEGREE_SUFFIX: Record<UniversityMajor, { S1: string; S2: string; S3: string }> = {
  none: { S1: 'S.Sos.', S2: 'M.Si.', S3: 'Dr.' },
  law_politics: { S1: 'S.H.', S2: 'M.H.', S3: 'Dr.' },
  medicine: { S1: 'S.Ked.', S2: 'M.Kes.', S3: 'Dr.' },
  economics: { S1: 'S.E.', S2: 'M.M.', S3: 'Dr.' },
  media_arts: { S1: 'S.I.Kom.', S2: 'M.I.Kom.', S3: 'Dr.' },
  education: { S1: 'S.Pd.', S2: 'M.Pd.', S3: 'Dr.' },
};

export function getDegreeTitle(major: UniversityMajor, level: DegreeLevel): string {
  return DEGREE_SUFFIX[major]?.[level] ?? (level === 'S3' ? 'Dr.' : level === 'S2' ? 'M.Si.' : 'S.Sos.');
}

export function formatNameWithDegrees(
  name: string,
  degrees?: DegreeRecord[],
  fallbackHasDegree?: boolean,
  fallbackMajor?: UniversityMajor,
  professorStatus?: 'none' | 'functional' | 'honorary'
): string {
  const list = degrees && degrees.length > 0
    ? degrees
    : fallbackHasDegree
      ? [{ level: 'S1' as DegreeLevel, major: fallbackMajor ?? 'none', title: getDegreeTitle(fallbackMajor ?? 'none', 'S1'), year: 0 }]
      : [];
  const hasDr = list.some((d) => d.level === 'S3');
  const suffixes = Array.from(new Set(list.filter((d) => d.level !== 'S3').map((d) => d.title)));
  let prefix = '';
  if (professorStatus === 'functional') {
    prefix = hasDr ? 'Prof. Dr. ' : 'Prof. ';
  } else if (professorStatus === 'honorary') {
    prefix = hasDr ? 'Prof. (H.C.) Dr. ' : 'Prof. (H.C.) ';
  } else if (hasDr) {
    prefix = 'Dr. ';
  }
  const suffixStr = suffixes.length > 0 ? `, ${suffixes.join(', ')}` : '';
  return `${prefix}${name}${suffixStr}`;
}

export interface CareerDegreeReq {
  anyS1?: boolean;
  anyS2?: boolean;
  majors?: UniversityMajor[];
  label: string;
}

/** Syarat gelar akademik wajib untuk jalur profesi tertentu. */
export function getCareerDegreeRequirement(careerId: CareerId): CareerDegreeReq | null {
  switch (careerId) {
    case 'doctor':
      return { majors: ['medicine'], label: 'Wajib lulusan Kedokteran (S.Ked.)' };
    case 'judge':
      return { majors: ['law_politics'], label: 'Wajib lulusan Hukum & Politik (S.H.)' };
    case 'prosecutor':
      return { majors: ['law_politics'], label: 'Wajib lulusan Hukum & Politik (S.H.)' };
    case 'teacher':
      return { anyS1: true, label: 'Wajib lulusan Sarjana (S1)' };
    case 'lecturer':
      return { anyS2: true, label: 'Wajib lulusan Magister (S2) sesuai aturan Dikti' };
    default:
      return null;
  }
}

export function meetsCareerDegreeRequirement(char: CharacterState, careerId: CareerId): { ok: boolean; reason?: string } {
  const req = getCareerDegreeRequirement(careerId);
  if (!req) return { ok: true };

  const ownedDegrees: DegreeRecord[] =
    char.degrees && char.degrees.length > 0
      ? char.degrees
      : char.hasDegree
        ? [{ level: 'S1', major: char.universityMajor, title: getDegreeTitle(char.universityMajor, 'S1'), year: 0 }]
        : [];

  if (req.anyS2) {
    const hasPostgrad = ownedDegrees.some((d) => d.level === 'S2' || d.level === 'S3');
    if (!hasPostgrad) {
      return {
        ok: false,
        reason: `${req.label}. Selesaikan pendidikan S2 di menu Pendidikan terlebih dahulu.`,
      };
    }
    return { ok: true };
  }

  if (req.majors && req.majors.length > 0) {
    const hasMatchingMajor = ownedDegrees.some((d) => req.majors!.includes(d.major));
    if (!hasMatchingMajor) {
      return {
        ok: false,
        reason: `${req.label}. Ambil kuliah atau Double Degree jurusan terkait di menu Pendidikan.`,
      };
    }
    return { ok: true };
  }

  if (req.anyS1 && ownedDegrees.length === 0) {
    return {
      ok: false,
      reason: `${req.label}. Selesaikan kuliah S1 terlebih dahulu di menu Pendidikan.`,
    };
  }

  return { ok: true };
}

