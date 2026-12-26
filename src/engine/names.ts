// Pusat pemetaan nama (per gender, per etnis/wilayah). Semua generator nama memakai file ini.
export type NameGender = 'male' | 'female';

export interface NameGroup {
  male: string[];
  female: string[];
  /** Marga / nama keluarga. Kosong = etnis tanpa marga (nama tunggal / nama panjang). */
  surnames: string[];
  /** Awalan gelar adat / agama yang lazim (opsional), dipisah per gender. */
  prefixM?: string[];
  prefixF?: string[];
}

export const NUSANTARA_GROUPS: Record<string, NameGroup> = {
  jawa: {
    male: ['Bagas', 'Joko', 'Slamet', 'Wahyu', 'Agus', 'Bambang', 'Teguh', 'Eko', 'Dwi', 'Tri', 'Sigit', 'Hari', 'Yoga', 'Bayu', 'Danu', 'Aji', 'Galih', 'Adi', 'Wisnu', 'Arya', 'Prasetyo', 'Cahyo', 'Rangga', 'Giri', 'Kuncoro', 'Haryo'],
    female: ['Sri', 'Wulan', 'Ayu', 'Rini', 'Endah', 'Lestari', 'Sekar', 'Retno', 'Tutik', 'Yuni', 'Fitri', 'Dewi', 'Larasati', 'Puspita', 'Ningsih', 'Kartika', 'Anjani', 'Wening', 'Sinta', 'Ratri', 'Murni', 'Astuti'],
    surnames: ['Santoso', 'Wijayanto', 'Susanto', 'Hartono', 'Prabowo', 'Nugroho', 'Setiawan', 'Purnomo', 'Widodo', 'Kusuma', 'Hidayat', 'Saputra', 'Utomo', 'Pramono', 'Suryanto', 'Handoko', 'Wibowo', 'Mahendra', 'Haryanto', 'Raharjo'],
  },
  sunda: {
    male: ['Asep', 'Dede', 'Ujang', 'Cecep', 'Deden', 'Yayan', 'Agus', 'Iwan', 'Rudi', 'Eman', 'Wawan', 'Dadan', 'Aceng', 'Jajang', 'Ade', 'Maman'],
    female: ['Euis', 'Neneng', 'Teti', 'Ika', 'Imas', 'Entin', 'Lilis', 'Rina', 'Yuyun', 'Nining', 'Siti', 'Tuti', 'Cucu', 'Nurul', 'Eneng'],
    surnames: ['Sunandar', 'Permana', 'Kurniawan', 'Hidayat', 'Suryadi', 'Rukmana', 'Nurdin', 'Gunawan', 'Sudrajat', 'Maulana', 'Ramdani', 'Supriatna', 'Firmansyah'],
  },
  betawi: {
    male: ['Bang Jali', 'Mamat', 'Haji Asnawi', 'Ridwan', 'Husin', 'Jaelani', 'Mulyadi', 'Jamhari', 'Ismail', 'Zainal'],
    female: ['Nur', 'Aisyah', 'Maimunah', 'Rohimah', 'Siti', 'Halimah', 'Fatimah', 'Salamah', 'Zaenab'],
    surnames: ['Saidi', 'Mansyur', 'Marzuki', 'Hamid', 'Djaelani', 'Naim', 'Abdullah', 'Rais'],
  },
  batak: {
    male: ['Togar', 'Parlindungan', 'Hotman', 'Mangaraja', 'Sahat', 'Binsar', 'Horas', 'Jonathan', 'Maruli', 'Tigor', 'Ronald', 'Daniel', 'Marolop', 'Sutan'],
    female: ['Rotua', 'Marlina', 'Sondang', 'Hotmauli', 'Debora', 'Lastri', 'Riama', 'Tiurma', 'Natalia', 'Rosdiana', 'Maria', 'Mawar'],
    surnames: ['Siregar', 'Nasution', 'Lubis', 'Harahap', 'Hutapea', 'Simanjuntak', 'Sihombing', 'Siahaan', 'Panjaitan', 'Situmorang', 'Pardede', 'Tampubolon', 'Hasibuan', 'Sitompul', 'Manurung', 'Napitupulu', 'Silalahi', 'Pane'],
  },
  minang: {
    male: ['Datuak', 'Rizal', 'Zulkifli', 'Syafrizal', 'Armen', 'Irwan', 'Fauzi', 'Yusri', 'Hendra', 'Dasril', 'Khairul', 'Reza'],
    female: ['Rahmi', 'Yetti', 'Elvi', 'Nurhayati', 'Ernawati', 'Desi', 'Rosmaini', 'Silfi', 'Mutia', 'Fitria', 'Rika'],
    surnames: ['Chaniago', 'Piliang', 'Koto', 'Caniago', 'Tanjung', 'Sikumbang', 'Bustami', 'Malik', 'Rangkayo', 'Jambak', 'Dalimunthe'],
  },
  aceh: {
    male: ['Teuku', 'Teuku Fajar', 'Teuku Iskandar', 'Tgk. Zulfahmi', 'Muzakir', 'Zulkarnain', 'Iskandar', 'Fadhil', 'Cut Ali', 'Marzuki'],
    female: ['Cut Nadia', 'Cut Meutia', 'Cut Intan', 'Cut Rahmah', 'Nurmala', 'Rahmawati', 'Cut Dian', 'Putroe', 'Zahara', 'Syarifah'],
    surnames: ['Meuraxa', 'Hasballah', 'Daud', 'Ibrahim', 'Syamsuddin', 'Hamzah', 'Alfian', 'Baihaqi'],
  },
  melayu: {
    male: ['Tengku', 'Raja Ahmad', 'Encik Faisal', 'Syahrul', 'Hairul', 'Azhar', 'Zulkifli', 'Said', 'Amran'],
    female: ['Wan Aisyah', 'Siti Hajar', 'Nurul', 'Mariam', 'Zalikha', 'Sharifah', 'Ratna', 'Hasnah'],
    surnames: ['Hamidy', 'Tanjung', 'Lubis', 'Daulay', 'Rahman', 'Nasir', 'Idris', 'Yusuf'],
  },
  bugis_makassar: {
    male: ['Andi', 'Daeng Basri', 'Andi Mappanyukki', 'Muh. Arsyad', 'Rusdi', 'Syamsul', 'Baso', 'Ilham', 'Nurdin', 'Hasanuddin', 'Anwar'],
    female: ['Andi Tenri', 'Andi Besse', 'Nurhaliza', 'Hasnawati', 'Sitti', 'Andi Cenning', 'Rosmawati', 'Marwah', 'Indar', 'Husnul'],
    surnames: ['Mappanyukki', 'Pawellangi', 'Passari', 'Daeng', 'Karaeng', 'Amir', 'Tahir', 'Latif', 'Abbas', 'Sultan'],
  },
  bali: {
    male: ['I Made', 'I Wayan', 'I Nyoman', 'I Ketut', 'I Gede', 'I Putu', 'Anak Agung', 'Cokorda', 'I Komang'],
    female: ['Ni Luh', 'Ni Made', 'Ni Wayan', 'Ni Nyoman', 'Ni Ketut', 'Ni Putu', 'Ni Komang', 'Anak Agung Istri'],
    surnames: ['Sudarma', 'Suartana', 'Artha', 'Wiguna', 'Adnyana', 'Mahendra', 'Dharma', 'Suwitra', 'Yasa', 'Arimbawa', 'Santika', 'Pradnyani'],
  },
  sasak_ntt: {
    male: ['Lalu', 'Baiq Ahmad', 'Yohanes', 'Fransiskus', 'Gabriel', 'Aloysius', 'Markus', 'Kristoforus', 'Mikael', 'Hendrikus'],
    female: ['Baiq', 'Lale', 'Maria', 'Theresia', 'Veronika', 'Agnes', 'Yosefina', 'Ursula', 'Natalia', 'Monika'],
    surnames: ['Wijaya', 'Dabi', 'Lede', 'Bria', 'Lado', 'Mbulu', 'Nggebu', 'Seran', 'Kleden', 'Weruin', 'Ndoen', 'Radjagukguk'],
  },
  dayak_kalimantan: {
    male: ['Ibau', 'Dahlan', 'Tupai', 'Ganis', 'Jemmy', 'Rinding', 'Banjar', 'Dedi', 'Antonius', 'Yoseph'],
    female: ['Dayang', 'Lani', 'Dara', 'Juita', 'Bunga', 'Dewi', 'Yuliana', 'Monica', 'Ratih', 'Norsiah'],
    surnames: ['Anyie', 'Nyaring', 'Lingga', 'Mering', 'Salim', 'Tarung', 'Bangkan', 'Muhtar', 'Hamdan', 'Rahmat'],
  },
  manado_minahasa: {
    male: ['Frits', 'Jeffry', 'Steven', 'Rendy', 'Joice', 'Ferdinand', 'Reinhard', 'Michael', 'Roy', 'Daniel'],
    female: ['Debby', 'Christine', 'Priscilla', 'Grace', 'Vivi', 'Meity', 'Jessica', 'Stefani', 'Jeane', 'Natalie'],
    surnames: ['Mandagi', 'Tumbelaka', 'Kawilarang', 'Rumengan', 'Pangemanan', 'Lumentut', 'Walandouw', 'Karundeng', 'Tangkudung', 'Worotikan', 'Sondakh', 'Pandean'],
  },
  maluku: {
    male: ['Yohanis', 'Simon', 'Jonas', 'Eliezer', 'Marthen', 'Abdul', 'Zakaria', 'Fredy', 'Nus', 'Alex', 'Sam'],
    female: ['Martha', 'Intan', 'Yosephine', 'Elsye', 'Rosa', 'Sarah', 'Marcelina', 'Julia', 'Siti', 'Rahmi'],
    surnames: ['Pattiwael', 'Latuconsina', 'Tuhumury', 'Leatemia', 'Matulessy', 'Pattimura', 'Tuanakotta', 'Soplanit', 'Sopacua', 'Talaohu', 'Maruanaya', 'Ohoirat'],
  },
  papua: {
    male: ['Yohanis', 'Oktovianus', 'Lukas', 'Yakobus', 'Elias', 'Benny', 'Nataniel', 'Yunus', 'Markus', 'Barnabas', 'Soleman', 'Matius', 'Isak', 'Samuel', 'Ruben'],
    female: ['Yakoba', 'Maria', 'Yosina', 'Debora', 'Naomi', 'Ester', 'Priskila', 'Lidia', 'Rosalina', 'Dorkas', 'Marta', 'Kristina', 'Elisabeth', 'Rahel'],
    surnames: ['Kogoya', 'Wenda', 'Tabuni', 'Rumkorem', 'Wanimbo', 'Tabuni', 'Yikwa', 'Kobak', 'Mote', 'Waromi', 'Mandosir', 'Ayomi', 'Wanggai', 'Rumbiak', 'Kareth', 'Sawaki', 'Kambu', 'Dimara', 'Kogoya', 'Mirin', 'Magai', 'Pigai', 'Heluka', 'Wetipo', 'Murafer', 'Samori', 'Krey', 'Kafiar'],
  },
  tionghoa: {
    male: ['Hendra', 'Winarto', 'Budi', 'Johan', 'Kevin', 'Andrew', 'Steven', 'Franky', 'Alvin', 'Tommy', 'Ricky', 'Sutrisno', 'Halim', 'Jusuf'],
    female: ['Meilani', 'Susan', 'Linda', 'Vivian', 'Cindy', 'Stefanie', 'Angelina', 'Felicia', 'Jessica', 'Lilianti', 'Marcella', 'Natasya'],
    surnames: ['Tan', 'Lim', 'Wijaya', 'Halim', 'Gunawan', 'Tanuwijaya', 'Salim', 'Kusnadi', 'Lie', 'Oey', 'Phang', 'Tjandra', 'Hartanto', 'Susilo'],
  },
};

const NUSANTARA_KEYS = Object.keys(NUSANTARA_GROUPS);

const FOREIGN_GROUPS: Record<string, NameGroup> = {
  nordland: {
    male: ['Erik', 'Lukas', 'Henrik', 'Oskar', 'Filip', 'Soren', 'Mikkel', 'Anders', 'Magnus', 'Leif', 'Nils', 'Axel', 'Gustav', 'Bjorn', 'Emil'],
    female: ['Freja', 'Astrid', 'Maja', 'Elsa', 'Linnea', 'Ingrid', 'Klara', 'Saga', 'Sigrid', 'Ebba', 'Thea', 'Liv', 'Signe', 'Greta'],
    surnames: ['Lindqvist', 'Bergstrom', 'Holm', 'Nystrom', 'Ekstrom', 'Andersson', 'Solberg', 'Vestergaard', 'Halvorsen', 'Dahl', 'Lund', 'Sjoberg', 'Eriksen', 'Johansen'],
  },
  aurelia: {
    male: ['Ethan', 'Liam', 'Noah', 'Mason', 'Lucas', 'Grant', 'Julian', 'Victor', 'Arthur', 'Marcus', 'Caleb', 'Owen', 'Wyatt', 'Miles', 'Declan'],
    female: ['Chloe', 'Hannah', 'Emma', 'Olivia', 'Grace', 'Claire', 'Natalie', 'Diana', 'Elena', 'Maya', 'Harper', 'Naomi', 'Savannah', 'Imani'],
    surnames: ['Carter', 'Brooks', 'Harrison', 'Reed', 'Bennett', 'Vance', 'Sterling', 'Mercer', 'Caldwell', 'Whitman', 'Hayes', 'Sinclair', 'Ramirez', 'Nguyen', 'Washington', 'Okafor'],
  },
  valdoria: {
    male: ['Viktor', 'Alexei', 'Dmitri', 'Ivan', 'Nikolai', 'Sergei', 'Boris', 'Andrei', 'Pavel', 'Mikhail', 'Yuri', 'Oleg', 'Konstantin'],
    female: ['Elena', 'Katya', 'Anya', 'Sofia', 'Daria', 'Irina', 'Svetlana', 'Tatiana', 'Yelena', 'Olga', 'Marina', 'Natasha', 'Larisa'],
    // Nama belakang bergender (akhiran -a untuk perempuan) ditangani di randomFullName
    surnames: ['Volkov', 'Morozov', 'Sokolov', 'Petrov', 'Orlov', 'Kuznetsov', 'Lebedev', 'Kovalenko', 'Fedorov', 'Gromov', 'Novikov'],
  },
};

const FEMALE_SUFFIX_RE = /^(Volkov|Morozov|Sokolov|Petrov|Orlov|Kuznetsov|Lebedev|Fedorov|Gromov|Novikov)$/;

function pickOf<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Pilih etnis Nusantara acak (bisa dibatasi). */
export function randomEthnicKey(): string {
  return pickOf(NUSANTARA_KEYS);
}

function groupFor(countryId: string, ethnic?: string): NameGroup {
  if (countryId === 'nusantara' || !FOREIGN_GROUPS[countryId]) {
    return NUSANTARA_GROUPS[ethnic ?? randomEthnicKey()] ?? NUSANTARA_GROUPS.jawa;
  }
  return FOREIGN_GROUPS[countryId];
}

/**
 * Nama lengkap sesuai gender, negara & (untuk Nusantara) etnis.
 * Etnis tanpa marga (Jawa/Sunda) diberi nama dua suku kata agar terasa asli.
 */
export function randomFullName(gender: NameGender, countryId = 'nusantara', ethnic?: string): string {
  const g = groupFor(countryId, ethnic);
  const first = pickOf(gender === 'male' ? g.male : g.female);
  let last = pickOf(g.surnames);
  if (countryId === 'valdoria' && gender === 'female' && FEMALE_SUFFIX_RE.test(last)) last += 'a';
  // Hindari duplikasi seperti "Cut Nadia" + marga yang sama dengan nama depan
  if (first.toLowerCase().includes(last.toLowerCase())) last = pickOf(g.surnames);
  // Nama depan yang sudah lengkap bergelar adat (Teuku Fajar, Andi Tenri) dipakai apa adanya jika berspasi
  if (first.includes(' ') && countryId === 'nusantara' && Math.random() < 0.5) return first;
  return `${first} ${last}`;
}

/** Nama depan saja (untuk anak / teman akrab), sesuai gender. */
export function randomFirstName(gender: NameGender, countryId = 'nusantara', ethnic?: string): string {
  const g = groupFor(countryId, ethnic);
  const raw = pickOf(gender === 'male' ? g.male : g.female);
  return raw.split(' ').length > 2 ? raw.split(' ')[0] : raw;
}

/** Nama modern pan-Indonesia untuk anak (lintas etnis), per gender. */
export const MODERN_CHILD_NAMES: Record<NameGender, string[]> = {
  male: ['Raka', 'Arka', 'Bima', 'Naufal', 'Bagas', 'Reno', 'Damar', 'Kian', 'Galang', 'Fajar', 'Aditya', 'Rafael', 'Zidan', 'Alvaro', 'Kenzo', 'Arkan', 'Ravindra', 'Elang', 'Satria', 'Dimas', 'Gibran', 'Rayhan', 'Abimanyu', 'Gala', 'Nathan', 'Davin', 'Haikal', 'Ibrahim', 'Yusuf', 'Joshua', 'Imanuel', 'Nugra'],
  female: ['Nadia', 'Alya', 'Kirana', 'Zahra', 'Tara', 'Laras', 'Salsa', 'Mila', 'Naya', 'Rani', 'Aluna', 'Kayla', 'Nayla', 'Syifa', 'Amara', 'Raisa', 'Annisa', 'Bunga', 'Cantika', 'Dinda', 'Hana', 'Keisha', 'Maheswari', 'Queenza', 'Shanum', 'Tiara', 'Vania', 'Yasmin', 'Anindya', 'Gracia', 'Rachel', 'Sabrina'],
};

export function randomChildFirstName(gender: NameGender, exclude: Set<string> = new Set()): string {
  const pool = MODERN_CHILD_NAMES[gender].filter((n) => !exclude.has(n));
  return pickOf(pool.length ? pool : MODERN_CHILD_NAMES[gender]);
}
