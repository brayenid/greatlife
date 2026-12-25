import { CharacterState, HealthCondition } from '@/types/game';

interface ConditionTemplate {
  id: string;
  label: string;
  symptom: string;
  minAge: number;
  earlyCost: number;
  lateCost: number;
  stressWeight: number; // seberapa besar stres memicu
  lifestyleWeight: number; // seberapa besar gaya hidup buruk memicu
}

export const CONDITION_TEMPLATES: ConditionTemplate[] = [
  { id: 'hypertension', label: 'Hipertensi', symptom: 'Anda sering pusing dan tengkuk terasa berat.', minAge: 28, earlyCost: 400, lateCost: 9000, stressWeight: 1, lifestyleWeight: 1 },
  { id: 'diabetes', label: 'Diabetes Tipe 2', symptom: 'Anda gampang haus, sering lelah, dan luka lama sembuhnya.', minAge: 30, earlyCost: 500, lateCost: 11000, stressWeight: 0.4, lifestyleWeight: 1.4 },
  { id: 'heart', label: 'Penyakit Jantung', symptom: 'Dada sesekali terasa sesak saat naik tangga.', minAge: 38, earlyCost: 900, lateCost: 18000, stressWeight: 0.8, lifestyleWeight: 1.2 },
  { id: 'burnout', label: 'Burnout & Gangguan Cemas', symptom: 'Anda sulit tidur, mudah marah, dan kehilangan semangat.', minAge: 20, earlyCost: 350, lateCost: 6000, stressWeight: 1.6, lifestyleWeight: 0.4 },
  { id: 'back', label: 'Saraf Kejepit & Nyeri Punggung', symptom: 'Punggung nyeri menjalar ke kaki setelah duduk lama.', minAge: 24, earlyCost: 300, lateCost: 7000, stressWeight: 0.4, lifestyleWeight: 0.9 },
];

export interface HealthTickResult {
  notes: string[];
  warning: { title: string; description: string } | null;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rr = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;

export function ensureHealthDefaults(char: CharacterState): void {
  if (char.fitness == null) char.fitness = 55;
  if (char.diet == null) char.diet = 55;
  if (char.sleepQuality == null) char.sleepQuality = 60;
  if (!char.conditions) char.conditions = [];
}

export function lifestyleScore(char: CharacterState): number {
  return Math.round(((char.fitness ?? 55) + (char.diet ?? 55) + (char.sleepQuality ?? 60)) / 3);
}

/** Dipanggil sekali per tahun. Memutasi `char` dan mengembalikan catatan untuk Kronik. */
export function applyHealthTick(char: CharacterState): HealthTickResult {
  ensureHealthDefaults(char);
  const notes: string[] = [];
  let warning: HealthTickResult['warning'] = null;

  // Meter gaya hidup meluruh bila tidak dirawat.
  char.fitness = clamp((char.fitness ?? 55) - 2, 0, 100);
  char.diet = clamp((char.diet ?? 55) - 2, 0, 100);
  char.sleepQuality = clamp((char.sleepQuality ?? 60) - (char.stress > 70 ? 5 : 2), 0, 100);

  const life = lifestyleScore(char);
  if (life >= 60) char.health = clamp(char.health + 4, 0, 100);
  else if (life < 35) char.health = clamp(char.health - 2, 0, 100);
  if (char.hasInsurance) char.health = clamp(char.health + 2, 0, 100);

  // Premi asuransi.
  if (char.hasInsurance && char.age >= 18) {
    if (char.money >= 600) {
      char.money -= 600;
    } else {
      char.hasInsurance = false;
      notes.push('Premi asuransi tak terbayar, polis hangus.');
    }
  }

  const conditions = char.conditions ?? [];
  const next: HealthCondition[] = [];
  for (const c of conditions) {
    const left = c.yearsToCritical - 1;
    if (left > 0) {
      next.push({ ...c, yearsToCritical: left });
      if (c.detected && left === 1) notes.push(`Peringatan: ${c.label} Anda hampir kritis. Segera obati!`);
      continue;
    }
    // Krisis kesehatan akibat kondisi tak tertangani.
    const bill = char.hasInsurance ? Math.round(c.lateCost * 0.5) : c.lateCost;
    char.health = clamp(char.health - rr(18, 30), 0, 100);
    char.stress = clamp(char.stress + 15, 0, 100);
    char.money -= bill;
    char.happiness = clamp(char.happiness - 8, 0, 100);
    notes.push(`KRISIS KESEHATAN: ${c.label} memburuk, Anda dirawat inap (biaya $${bill.toLocaleString()}). Health anjlok.`);
  }

  // Kondisi baru (maksimal satu per tahun).
  const has = new Set(next.map((c) => c.id));
  const stressFactor = Math.max(0, char.stress - 55) / 500;
  const lifeFactor = Math.max(0, 55 - life) / 450;
  for (const t of CONDITION_TEMPLATES) {
    if (char.age < t.minAge || has.has(t.id)) continue;
    const p = 0.012 + char.age / 4000 + stressFactor * t.stressWeight + lifeFactor * t.lifestyleWeight;
    if (Math.random() < p) {
      next.push({
        id: t.id,
        label: t.label,
        symptom: t.symptom,
        detected: false,
        yearsToCritical: rr(3, 5),
        earlyCost: t.earlyCost,
        lateCost: t.lateCost,
      });
      notes.push(`Gejala dini: ${t.symptom}`);
      warning = {
        title: 'Tubuh Memberi Sinyal',
        description: `${t.symptom} Jangan abaikan — periksakan diri sebelum menjadi serius.`,
      };
      break;
    }
  }
  char.conditions = next;
  return { notes, warning };
}
