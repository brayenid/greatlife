import { CareerId, CharacterState, ChildState, DeceasedNpcRecord, EducationStage, Gender, MilestoneInfo, UniversityMajor } from '@/types/game';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rr = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const rid = () => Math.random().toString(36).slice(2, 10);

const CHILD_MALE_NAMES = ['Raka', 'Arka', 'Bima', 'Naufal', 'Bagas', 'Reno', 'Damar', 'Kian', 'Galang', 'Fajar'];
const CHILD_FEMALE_NAMES = ['Nadia', 'Alya', 'Kirana', 'Zahra', 'Tara', 'Laras', 'Salsa', 'Mila', 'Naya', 'Rani'];

const OLD_AGE_CAUSES = [
  'usia lanjut dan gagal organ alami',
  'serangan jantung mendadak',
  'komplikasi stroke ringan yang memburuk',
  'pneumonia berat di rumah sakit',
];

const ILLNESS_ACCIDENT_CAUSES = [
  'kecelakaan lalu lintas yang fatal',
  'penyakit kronis yang baru terdeteksi terlambat',
  'serangan jantung akut',
  'komplikasi infeksi berat',
];

const RISKY_CAREER_CAUSES = [
  'insiden berbahaya saat bertugas di lapangan',
  'serangan mendadak terkait lingkungan berisiko tinggi',
  'kecelakaan kerja fatal',
];

export function ensureFamilyDefaults(char: CharacterState): void {
  if (char.parents.fatherAge == null) char.parents.fatherAge = Math.min(88, char.age + 28);
  if (char.parents.motherAge == null) char.parents.motherAge = Math.min(86, char.age + 25);
  if (char.parents.fatherAlive == null) char.parents.fatherAlive = true;
  if (char.parents.motherAlive == null) char.parents.motherAlive = true;
  if (!char.deceasedNpcs) char.deceasedNpcs = [];

  if (!char.children) {
    char.children = [];
    if (char.heir) {
      char.children.push({
        id: `child_${rid()}`,
        name: char.heir.name,
        gender: Math.random() < 0.5 ? 'male' : 'female',
        age: char.heir.age,
        smarts: char.heir.smarts,
        health: char.heir.health,
        relationship: 80,
        otherParentName: char.partner?.name,
        isAlive: true,
      });
    }
  }
}

export function syncHeirFromChildren(char: CharacterState): void {
  const living = (char.children ?? []).filter((c) => c.isAlive).sort((a, b) => b.age - a.age);
  if (living.length > 0) {
    const eldest = living[0];
    char.heir = {
      name: eldest.name,
      age: eldest.age,
      smarts: eldest.smarts,
      health: eldest.health,
    };
  } else {
    char.heir = null;
  }
}

export function createChildForCharacter(char: CharacterState, otherParentName?: string): ChildState {
  ensureFamilyDefaults(char);
  const gender: Gender = Math.random() < 0.5 ? 'male' : 'female';
  const existingNames = new Set((char.children ?? []).map((c) => c.name.split(' ')[0]));
  const pool = (gender === 'male' ? CHILD_MALE_NAMES : CHILD_FEMALE_NAMES).filter((n) => !existingNames.has(n));
  const firstName = pool.length ? pick(pool) : pick(gender === 'male' ? CHILD_MALE_NAMES : CHILD_FEMALE_NAMES);
  const surname = char.name.split(' ').slice(-1)[0] || '';
  const fullName = surname && surname !== firstName ? `${firstName} ${surname}` : `${firstName} Jr.`;

  const child: ChildState = {
    id: `child_${rid()}`,
    name: fullName,
    gender,
    age: 0,
    smarts: clamp(Math.round(char.smarts * 0.7 + rr(15, 32)), 38, 96),
    health: rr(80, 98),
    relationship: 88,
    otherParentName,
    isAlive: true,
  };
  char.children = [...(char.children ?? []), child];
  syncHeirFromChildren(char);
  return child;
}

export function childStageLabel(age: number): string {
  if (age < 6) return 'Balita';
  if (age < 12) return 'SD';
  if (age < 15) return 'SMP';
  if (age < 18) return 'SMA';
  if (age < 22) return 'Kuliah / Dewasa Muda';
  return 'Dewasa Mandiri';
}

function mortalityChanceByAge(age: number, extraRisk = 0): number {
  let base = 0;
  if (age >= 92) base = 0.35;
  else if (age >= 85) base = 0.15;
  else if (age >= 78) base = 0.06;
  else if (age >= 70) base = 0.02;
  else if (age >= 62) base = 0.005;
  return clamp(base + extraRisk, 0, 0.85);
}

export interface NpcMortalityResult {
  notes: string[];
  notification: MilestoneInfo | null;
}

/** Dipanggil sekali per tahun pada advanceTime. Memutasi `char` dan mengembalikan kabar duka jika ada NPC meninggal. */
export function applyNpcMortalityTick(char: CharacterState, currentYear: number): NpcMortalityResult {
  ensureFamilyDefaults(char);
  const notes: string[] = [];
  const newlyDeceased: DeceasedNpcRecord[] = [];
  let inheritanceNote = '';

  // 1. Aging & mortality for Father and Mother
  if (char.parents.fatherAlive !== false) {
    char.parents.fatherAge = (char.parents.fatherAge ?? char.age + 28) + 1;
    const fAge = char.parents.fatherAge;
    const extra = fAge >= 65 && char.socialClass === 'lower' ? 0.003 : 0;
    if (fAge >= 98 || Math.random() < mortalityChanceByAge(fAge, extra)) {
      const cause = fAge >= 65 ? pick(OLD_AGE_CAUSES) : pick(ILLNESS_ACCIDENT_CAUSES);
      char.parents.fatherAlive = false;
      char.parents.fatherDeathYear = currentYear;
      char.parents.fatherDeathCause = cause;
      char.happiness = clamp(char.happiness - 15, 0, 100);
      char.stress = clamp(char.stress + 10, 0, 100);
      const rec: DeceasedNpcRecord = {
        id: `npc_${rid()}`,
        name: char.parents.fatherName,
        role: 'Ayah',
        ageAtDeath: fAge,
        year: currentYear,
        cause,
      };
      newlyDeceased.push(rec);
      notes.push(`KABAR DUKA: Ayah Anda (${rec.name}, ${fAge} thn) meninggal dunia karena ${cause}.`);
    }
  }

  if (char.parents.motherAlive !== false) {
    char.parents.motherAge = (char.parents.motherAge ?? char.age + 25) + 1;
    const mAge = char.parents.motherAge;
    const extra = mAge >= 65 && char.socialClass === 'lower' ? 0.002 : 0;
    if (mAge >= 99 || Math.random() < mortalityChanceByAge(mAge, extra)) {
      const cause = mAge >= 65 ? pick(OLD_AGE_CAUSES) : pick(ILLNESS_ACCIDENT_CAUSES);
      char.parents.motherAlive = false;
      char.parents.motherDeathYear = currentYear;
      char.parents.motherDeathCause = cause;
      char.happiness = clamp(char.happiness - 15, 0, 100);
      char.stress = clamp(char.stress + 10, 0, 100);
      const rec: DeceasedNpcRecord = {
        id: `npc_${rid()}`,
        name: char.parents.motherName,
        role: 'Ibu',
        ageAtDeath: mAge,
        year: currentYear,
        cause,
      };
      newlyDeceased.push(rec);
      notes.push(`KABAR DUKA: Ibu Anda (${rec.name}, ${mAge} thn) meninggal dunia karena ${cause}.`);
    }
  }

  // Warisan orang tua jika keduanya baru saja tiada
  const bothDeadNow = char.parents.fatherAlive === false && char.parents.motherAlive === false;
  const parentDiedThisYear = newlyDeceased.some((r) => r.role === 'Ayah' || r.role === 'Ibu');
  if (bothDeadNow && parentDiedThisYear && !char.flags.includes('parents_inheritance_claimed')) {
    const baseEstate =
      char.socialClass === 'upper' ? rr(35000, 90000) : char.socialClass === 'middle' ? rr(8000, 24000) : rr(1500, 5000);
    const estate = Math.round(baseEstate * (0.6 + char.parents.relationship / 200));
    char.money += estate;
    char.flags = [...char.flags, 'parents_inheritance_claimed'];
    inheritanceNote = `Anda menerima peninggalan keluarga sebesar $${estate.toLocaleString()}.`;
    notes.push(inheritanceNote);
  }

  // 2. Partner mortality (age + risky environment)
  if (char.partner) {
    const pAge = char.partner.age;
    const riskyCareer = char.partner.careerId === 'police' || char.partner.careerId === 'military' || char.partner.careerId === 'criminal';
    const extra = (riskyCareer ? 0.0015 : 0) + (char.heat >= 90 ? 0.004 : 0);
    if (pAge >= 97 || Math.random() < mortalityChanceByAge(pAge, extra)) {
      const cause =
        pAge >= 65
          ? pick(OLD_AGE_CAUSES)
          : riskyCareer || char.heat >= 80
            ? pick(RISKY_CAREER_CAUSES)
            : pick(ILLNESS_ACCIDENT_CAUSES);
      const rec: DeceasedNpcRecord = {
        id: `npc_${rid()}`,
        name: char.partner.name,
        role: 'Pasangan',
        ageAtDeath: pAge,
        year: currentYear,
        cause,
      };
      char.partner = null;
      char.happiness = clamp(char.happiness - 22, 0, 100);
      char.stress = clamp(char.stress + 15, 0, 100);
      newlyDeceased.push(rec);
      notes.push(`KABAR DUKA: Pasangan Anda (${rec.name}, ${pAge} thn) berpulang karena ${cause}.`);
    }
  }

  // 3. Children aging & rare mortality
  const updatedChildren: ChildState[] = [];
  for (const child of char.children ?? []) {
    if (!child.isAlive) {
      updatedChildren.push(child);
      continue;
    }
    const nc: ChildState = {
      ...child,
      age: child.age + 1,
      smarts: clamp(child.smarts + (child.age >= 6 && child.age <= 21 ? rr(0, 2) : 0), 0, 100),
      health: clamp(child.health + rr(-3, 2) - (child.age > 55 ? 2 : 0), 15, 100),
      relationship: clamp(child.relationship + rr(-3, 2), 0, 100),
    };

    // Autonomous education progression
    if (nc.age < 6) {
      nc.educationStage = undefined;
    } else if (nc.age <= 11) {
      nc.educationStage = 'sd';
    } else if (nc.age <= 14) {
      nc.educationStage = 'smp';
    } else if (nc.age <= 17) {
      nc.educationStage = 'sma';
    } else if (nc.age === 18 && (!nc.educationStage || nc.educationStage === 'sma')) {
      const uniChance = clamp(0.45 + (nc.smarts - 50) * 0.01 + (char.money > 20000 ? 0.15 : 0), 0.25, 0.92);
      if (Math.random() < uniChance) {
        nc.educationStage = 'university';
        const majorPool: UniversityMajor[] =
          nc.smarts >= 68
            ? ['medicine', 'law_politics', 'economics', 'media_arts', 'education']
            : ['law_politics', 'economics', 'media_arts', 'education'];
        nc.majorId = pick(majorPool);
        const majorLabel: Record<UniversityMajor, string> = {
          none: 'Umum',
          medicine: 'Kedokteran',
          law_politics: 'Hukum & Politik',
          economics: 'Ekonomi & Bisnis',
          media_arts: 'Seni & Media',
          education: 'Pendidikan',
        };
        notes.push(`Anak Anda (${nc.name}) diterima kuliah jurusan ${majorLabel[nc.majorId]}.`);
      } else {
        nc.educationStage = 'adult';
      }
    } else if (nc.age >= 22 && nc.educationStage === 'university') {
      nc.educationStage = 'adult';
      const degMap: Record<UniversityMajor, string> = {
        none: 'S.Sos.',
        medicine: 'S.Ked.',
        law_politics: 'S.H.',
        economics: 'S.E.',
        media_arts: 'S.Sn.',
        education: 'S.Pd.',
      };
      const deg = nc.majorId ? degMap[nc.majorId] : 'S.Sos.';
      nc.degrees = [...(nc.degrees ?? []), deg];
      notes.push(`Anak Anda (${nc.name}) lulus kuliah dan meraih gelar ${deg}!`);
    } else if (nc.age > 18 && !nc.educationStage) {
      nc.educationStage = 'adult';
    }

    // Autonomous career & savings progression (once adult)
    if (nc.educationStage === 'adult' && nc.age >= 18) {
      if (!nc.careerId || nc.careerId === 'unemployed') {
        const careerChoices: { id: CareerId; title: string }[] =
          nc.majorId === 'medicine'
            ? [{ id: 'doctor', title: 'Dokter Umum' }]
            : nc.majorId === 'law_politics'
              ? [
                  { id: 'prosecutor', title: 'Jaksa Muda' },
                  { id: 'judge', title: 'Hakim Pratama' },
                  { id: 'politician', title: 'Kader Politik' },
                ]
              : nc.majorId === 'economics'
                ? [
                    { id: 'entrepreneur', title: 'Pengusaha Pemula' },
                    { id: 'politician', title: 'Analis Kebijakan' },
                  ]
                : nc.majorId === 'media_arts'
                  ? [
                      { id: 'journalist', title: 'Jurnalis Muda' },
                      { id: 'artist', title: 'Kreator & Seniman' },
                    ]
                  : [
                      { id: 'teacher', title: 'Guru' },
                      { id: 'police', title: 'Bintara Polisi' },
                      { id: 'entrepreneur', title: 'Wirausaha' },
                      { id: 'military', title: 'Prajurit' },
                    ];
        const picked = pick(careerChoices);
        nc.careerId = picked.id;
        nc.careerTier = 0;
        nc.careerTitle = picked.title;
        nc.savings = (nc.savings ?? 0) + rr(1200, 3000);
        notes.push(`Anak Anda (${nc.name}) mulai berkarier sebagai ${picked.title}.`);
      } else {
        const tier = nc.careerTier ?? 0;
        nc.savings = (nc.savings ?? 0) + Math.round((2200 + tier * 3200) * (0.85 + Math.random() * 0.35));
        if (tier < 4 && Math.random() < 0.2) {
          nc.careerTier = tier + 1;
        }
      }
    }

    // Autonomous family life (dating -> married -> grandchildren)
    if (nc.age >= 20) {
      const rel = nc.relationshipStatus ?? 'single';
      if (rel === 'single' && Math.random() < 0.16) {
        const pName = nc.gender === 'male' ? pick(CHILD_FEMALE_NAMES) : pick(CHILD_MALE_NAMES);
        nc.relationshipStatus = 'dating';
        nc.partnerName = pName;
        nc.partnerAge = Math.max(19, nc.age + rr(-2, 2));
      } else if (rel === 'dating') {
        nc.partnerAge = (nc.partnerAge ?? nc.age) + 1;
        const r = Math.random();
        if (nc.age >= 23 && r < 0.22) {
          nc.relationshipStatus = 'married';
          notes.push(`Kabar bahagia! Anak Anda (${nc.name}) resmi menikah dengan ${nc.partnerName ?? 'pasangannya'}.`);
        } else if (r > 0.92) {
          nc.relationshipStatus = 'single';
          nc.partnerName = undefined;
          nc.partnerAge = undefined;
        }
      } else if (rel === 'married') {
        nc.partnerAge = (nc.partnerAge ?? nc.age) + 1;
        if (nc.age <= 40 && (nc.childrenCount ?? 0) < 3 && Math.random() < 0.2) {
          nc.childrenCount = (nc.childrenCount ?? 0) + 1;
          notes.push(`Selamat! Anak Anda (${nc.name}) dikaruniai buah hati (cucu ke-${nc.childrenCount}).`);
        }
      }
    }

    const lowHealthRisk = nc.health < 25 ? 0.04 : 0;
    const childRisk = nc.age >= 65 ? mortalityChanceByAge(nc.age, lowHealthRisk) : lowHealthRisk;
    if (nc.age >= 96 || Math.random() < childRisk) {
      const cause = nc.age >= 65 ? pick(OLD_AGE_CAUSES) : pick(ILLNESS_ACCIDENT_CAUSES);
      nc.isAlive = false;
      nc.deathYear = currentYear;
      nc.deathCause = cause;
      char.happiness = clamp(char.happiness - 24, 0, 100);
      char.stress = clamp(char.stress + 18, 0, 100);
      const rec: DeceasedNpcRecord = {
        id: `npc_${rid()}`,
        name: nc.name,
        role: 'Anak',
        ageAtDeath: nc.age,
        year: currentYear,
        cause,
      };
      newlyDeceased.push(rec);
      notes.push(`KABAR DUKA: Anak Anda (${nc.name}, ${nc.age} thn) meninggal dunia karena ${cause}.`);
    }
    updatedChildren.push(nc);
  }
  char.children = updatedChildren;
  syncHeirFromChildren(char);

  // 4. Friends mortality (maksimal 1 teman per tahun agar tidak terlalu brutal)
  const survivingFriends = [];
  let friendDiedThisYear = false;
  for (const f of char.friends ?? []) {
    if (!friendDiedThisYear) {
      const risky = f.careerId === 'police' || f.careerId === 'military' || f.careerId === 'criminal';
      const fRisk = mortalityChanceByAge(f.age, risky ? 0.0015 : 0);
      if (f.age >= 96 || Math.random() < fRisk) {
        friendDiedThisYear = true;
        const cause = f.age >= 65 ? pick(OLD_AGE_CAUSES) : risky ? pick(RISKY_CAREER_CAUSES) : pick(ILLNESS_ACCIDENT_CAUSES);
        const rec: DeceasedNpcRecord = {
          id: `npc_${rid()}`,
          name: f.name,
          role: 'Teman',
          ageAtDeath: f.age,
          year: currentYear,
          cause,
        };
        char.happiness = clamp(char.happiness - 8, 0, 100);
        char.stress = clamp(char.stress + 5, 0, 100);
        newlyDeceased.push(rec);
        notes.push(`KABAR DUKA: Teman Anda, ${f.name} (${f.age} thn), meninggal dunia karena ${cause}.`);
        continue;
      }
    }
    survivingFriends.push(f);
  }
  char.friends = survivingFriends;

  if (newlyDeceased.length > 0) {
    char.deceasedNpcs = [...newlyDeceased, ...(char.deceasedNpcs ?? [])].slice(0, 30);
    const primary = newlyDeceased[0];
    const nextSteps = [
      `Penyebab: ${primary.cause}.`,
      newlyDeceased.length > 1
        ? `Tahun ini Anda juga kehilangan ${newlyDeceased.slice(1).map((d) => `${d.name} (${d.role})`).join(', ')}.`
        : 'Duka menurunkan Kebahagiaan dan menambah Stres. Luangkan waktu untuk memulihkan kondisi mental.',
    ];
    if (inheritanceNote) nextSteps.push(inheritanceNote);
    return {
      notes,
      notification: {
        badge: 'Kabar Duka',
        title: `${primary.name} (${primary.role}) Berpulang`,
        description: `${primary.name} meninggal dunia pada usia ${primary.ageAtDeath} tahun di tahun ${currentYear}.`,
        nextSteps,
        ctaLabel: 'Lihat Keluarga',
        ctaTab: 'career',
        ctaSubPage: 'parents',
      },
    };
  }

  return { notes, notification: null };
}
