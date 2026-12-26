import {
  CareerId,
  CharacterState,
  Country,
  GameState,
  NewsArticle,
  NewsCategory,
  NewsDecisionOption,
  ScheduledWorldEvent,
} from '@/types/game';
import { getCountryFlavor } from '@/engine/countryFlavor';
import { formatNameWithDegrees } from '@/engine/education';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rr = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const nid = () => Math.random().toString(36).slice(2, 10);

export const NEWS_CATEGORY_LABELS: Record<NewsCategory, string> = {
  economy: 'Ekonomi',
  market: 'Pasar',
  politics: 'Politik',
  health: 'Kesehatan',
  public: 'Publik',
};

const SOURCES = ['Harian Nusantara', 'Tempo Ekonomi', 'Suara Parlemen', 'Kabar Medis', 'Lintas Publik'];

const ASSET_NAMES: Record<string, string> = {
  gov_bond: 'Obligasi Negara',
  index_fund: 'Indeks Saham Nasional',
  rental_property: 'Properti Sewa Kota',
  tech_stock: 'Saham Teknologi & AI',
  gold_comm: 'Komoditas Emas & Energi',
  crypto_coin: 'Aset Kripto Global',
};

export interface ScheduledResolutionResult {
  remaining: ScheduledWorldEvent[];
  breakingArticles: NewsArticle[];
  notes: string[];
}

/** Eksekusi berita prediksi yang jatuh tempo pada tahun ini. */
export function applyScheduledWorldEvents(
  char: CharacterState,
  country: Country,
  marketPrices: Record<string, number>,
  scheduled: ScheduledWorldEvent[],
  year: number
): ScheduledResolutionResult {
  const remaining: ScheduledWorldEvent[] = [];
  const breakingArticles: NewsArticle[] = [];
  const notes: string[] = [];

  for (const ev of scheduled) {
    if (ev.triggerYear > year) {
      remaining.push(ev);
      continue;
    }

    if (ev.willHappen) {
      let detail = '';
      if (ev.assetId && ev.assetDeltaPct && marketPrices[ev.assetId] != null) {
        const before = marketPrices[ev.assetId];
        const after = Math.max(10, Math.round(before * (1 + ev.assetDeltaPct)));
        marketPrices[ev.assetId] = after;
        const pct = Math.round(ev.assetDeltaPct * 100);
        const assetLabel = ASSET_NAMES[ev.assetId] ?? ev.assetId;
        detail = `Prediksi pasar terwujud: ${assetLabel} bergerak ${pct > 0 ? '+' : ''}${pct}% ke $${after.toLocaleString()}.`;
      } else if (ev.taxDelta) {
        country.economy.taxRate = clamp(Number((country.economy.taxRate + ev.taxDelta).toFixed(3)), 0.08, 0.55);
        detail = `Pemerintah resmi menyesuaikan tarif pajak menjadi ${Math.round(country.economy.taxRate * 100)}%.`;
      } else if (ev.stabilityDelta) {
        country.politics.stability = clamp(country.politics.stability + ev.stabilityDelta, 0, 100);
        if (ev.corruptionDelta) {
          country.politics.corruption = clamp(country.politics.corruption + ev.corruptionDelta, 0, 100);
        }
        detail = `Gejolak politik terjadi sesuai sinyal sebelumnya (Stabilitas kini ${country.politics.stability}/100).`;
      } else if (ev.healthShock) {
        const dmg = char.hasInsurance ? rr(2, 5) : rr(5, 10);
        char.health = clamp(char.health - dmg, 0, 100);
        detail = `Wabah flu musiman melanda kota. Health Anda terimbas -${dmg}${char.hasInsurance ? ' (terbantu asuransi)' : ''}.`;
      } else {
        detail = 'Peristiwa besar yang diprediksi tahun lalu resmi terjadi.';
      }

      notes.push(`BERITA TERWUJUD: ${detail}`);
      breakingArticles.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        category: ev.category,
        headline: `TERWUJUD: ${ev.headline}`,
        summary: detail,
        source: pick(getCountryFlavor(country.id).newsSources),
      });
    } else {
      breakingArticles.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        category: ev.category,
        headline: `Rumor Mereda: ${ev.headline}`,
        summary: 'Sinyal yang sempat ramai dibicarakan tahun lalu tidak terwujud; kondisi kembali terkendali.',
        source: pick(getCountryFlavor(country.id).newsSources),
      });
    }
  }

  return { remaining, breakingArticles, notes };
}

/** Menghasilkan 1 berita terkini & 1 berita prediksi (+ jadwal) tiap tahun. */
export function generateAnnualNews(
  char: CharacterState,
  country: Country,
  existingScheduled: ScheduledWorldEvent[],
  year: number
): { articles: NewsArticle[]; newScheduled: ScheduledWorldEvent[] } {
  const articles: NewsArticle[] = [];
  const newScheduled: ScheduledWorldEvent[] = [];

  // Pilih SALAH SATU saja per tahun: Prediksi (50% jika slot jadwal tersedia) atau Terkini
  const makeForecastOnly = existingScheduled.length < 2 && Math.random() < 0.5;
  const flavor = getCountryFlavor(country.id);

  // 1. Berita Terkini berdasarkan kondisi nyata negara / sorotan prestasi player
  if (!makeForecastOnly) {
    // Cek apakah ada prestasi / momen player atau anak yang layak masuk koran nasional
    const spotlightCandidates: NewsArticle[] = [];
    const titledName = formatNameWithDegrees(char.name, char.degrees);

    if (char.age >= 10 && char.age <= 18 && char.smarts >= 80 && Math.random() < 0.45) {
      const subject = pick(['Matematika', 'Sains Terapan', 'Informatika', 'Debat Bahasa', 'Ekonomi Pelajar']);
      spotlightCandidates.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        category: 'public',
        headline: `Pelajar ${char.name} Raih Medali Emas Olimpiade ${subject} Nasional`,
        summary: `Di usia ${char.age} tahun, ${char.name} mencuri perhatian juri nasional lewat kecerdasan tajam (${char.smarts}/100) dan mengharumkan nama daerahnya di ${country.name}.`,
        source: flavor.newspaperTitle,
      });
    }

    const brightChild = (char.children ?? []).find((c) => c.isAlive !== false && c.age >= 10 && c.age <= 18);
    if (brightChild && Math.random() < 0.25) {
      spotlightCandidates.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        category: 'public',
        headline: `${brightChild.name}, Putra/Putri ${char.name}, Juara Olimpiade Pelajar Nasional`,
        summary: `Prestasi gemilang ${brightChild.name} (usia ${brightChild.age}) di ajang kompetisi pelajar nasional mendapat apresiasi luas dari dinas pendidikan ${country.name}.`,
        source: flavor.newsSources[4] ?? flavor.newspaperTitle,
      });
    }

    if ((char.prisonYearsLeft ?? 0) > 0) {
      spotlightCandidates.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        category: 'politics',
        headline: char.prisonVipCell
          ? `HEBOH! Dugaan Sel Mewah ${titledName} di Lapas Picu Kemarahan Publik`
          : `Dari Balik Jeruji: Sorotan Publik Atas Kasus ${titledName} (Sisa ${char.prisonYearsLeft} Thn)`,
        summary: char.prisonVipCell
          ? `Foto fasilitas eksklusif dan akses komunikasi ${titledName} di dalam Lapas beredar luas. Aktivis antikorupsi mendesak sidak segera.`
          : `Publik ${country.name} terus memantau jalannya masa tahanan ${titledName} — akankah ia mengajukan PK atau menanti bebas?`,
        source: flavor.newspaperTitle,
      });
    } else if (char.isFallenElite) {
      spotlightCandidates.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        category: 'public',
        headline: `Bebas dari Penjara, Mantan Elit ${titledName} Siap Comeback ke Panggung Publik?`,
        summary: `Langkah perdana ${titledName} pasca keluar dari Lapas menjadi perdebatan tajam: memilih jalan filantropi atau kembali bermain di lingkaran kekuasaan.`,
        source: flavor.newspaperTitle,
      });
    }

    if ((char.ownedLifestyleAssets ?? []).length >= 3 && (char.careerId === 'politician' || char.money >= 300000) && Math.random() < 0.35) {
      spotlightCandidates.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        category: 'economy',
        headline: `Gaya Hidup Elit ${titledName} & Koleksi ${char.ownedLifestyleAssets!.length} Aset Mewah Jadi Perbincangan`,
        summary: `Pengamat ekonomi dan netizen menyoroti portofolio properti dan kendaraan mewah milik ${titledName} di tengah ketimpangan ekonomi ${country.name}.`,
        source: flavor.newsSources[2] ?? flavor.newspaperTitle,
      });
    }

    if ((char.degrees?.length ?? 0) >= 2 && Math.random() < 0.35) {
      spotlightCandidates.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        category: 'public',
        headline: `Profil Akademisi: ${titledName} Tembus Jajaran Intelektual Muda ${country.name}`,
        summary: `Dengan koleksi ${char.degrees!.length} gelar akademik, ${titledName} sering diundang sebagai narasumber forum kebijakan dan riset nasional.`,
        source: flavor.newspaperTitle,
      });
    }

    if (char.age >= 22 && char.reputation >= 80 && char.smarts >= 75 && Math.random() < 0.3) {
      spotlightCandidates.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        category: 'public',
        headline: `Gagasan & Karya ${titledName} Jadi Sorotan Utama Komunitas Intelektual`,
        summary: `Reputasi tinggi (${char.reputation}/100) dan pemikiran tajam ${titledName} memicu diskusi hangat di kalangan pembaca, akademisi, dan publik ${country.name}.`,
        source: flavor.newsSources[4] ?? flavor.newspaperTitle,
      });
    }

    if (char.socialMedia?.isActive && char.socialMedia.followers >= 100000 && Math.random() < 0.3) {
      const k = Math.round(char.socialMedia.followers / 1000);
      spotlightCandidates.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        category: 'public',
        headline: `Figur Digital ${char.name} Tembus ${k.toLocaleString()}K Pengikut, Pengaruhi Tren Publik`,
        summary: `Kehadiran ${char.name} di media sosial dengan ${char.socialMedia.followers.toLocaleString()} pengikut menjadikannya salah satu suara paling didengar tahun ini.`,
        source: flavor.newsSources[4] ?? flavor.newspaperTitle,
      });
    }

    if (char.money >= 500000 && Math.random() < 0.25) {
      spotlightCandidates.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        category: 'economy',
        headline: `${titledName} Masuk Radar Tokoh Ekonomi Berpengaruh di ${country.name}`,
        summary: `Pertumbuhan aset dan langkah bisnis ${titledName} menarik perhatian kalangan investor serta pengamat ekonomi nasional.`,
        source: flavor.newsSources[1] ?? flavor.newspaperTitle,
      });
    }

    if (char.careerId === 'politician' && char.careerTier >= 4 && Math.random() < 0.35) {
      spotlightCandidates.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        category: 'politics',
        headline: `Langkah Politik ${titledName} Jadi Sorotan Utama Tajuk Rencana`,
        summary: `Dengan tingkat penerimaan publik ${char.approvalRating ?? 50}%, setiap pernyataan ${titledName} kini menentukan arah perdebatan di parlemen ${country.name}.`,
        source: flavor.newsSources[2] ?? flavor.newspaperTitle,
      });
    }

    if (char.heat >= 60) {
      articles.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        category: 'politics',
        headline: `Sorotan Publik Mengarah ke Aktivitas ${char.name}`,
        summary: `Tingkat sorotan/Heat Anda (${char.heat}%) mulai jadi perbincangan media. Salah langkah bisa memicu penyelidikan serius.`,
        source: flavor.newsSources[4] ?? flavor.newspaperTitle,
      });
    } else if (spotlightCandidates.length > 0 && Math.random() < 0.35) {
      articles.push(pick(spotlightCandidates));
    } else if (Math.random() < 0.65) {
      const nationalFeature = pick([
        {
          category: 'public' as NewsCategory,
          headline: `Kontingen Pelajar ${country.name} Borong Medali di Olimpiade Sains Internasional`,
          summary: `Tim pelajar nasional mencetak rekor baru di kancah internasional, memicu dorongan peningkatan dana riset dan beasiswa pendidikan.`,
          source: flavor.newspaperTitle,
        },
        {
          category: 'public' as NewsCategory,
          headline: `Festival Budaya & Inovasi Pemuda ${country.name} Pecahkan Rekor Pengunjung`,
          summary: `Ribuan warga memadati pusat kota untuk menyaksikan pameran teknologi lokal, seni daerah, dan karya wirausaha muda.`,
          source: flavor.newsSources[4] ?? flavor.newspaperTitle,
        },
        {
          category: 'public' as NewsCategory,
          headline: `Film Garapan Sutradara Muda ${country.name} Tembus Box Office Internasional`,
          summary: `Industri kreatif dan perfilman nasional bergairah, mendorong lonjakan minat investasi di sektor hiburan dan media.`,
          source: flavor.newsSources[4] ?? flavor.newspaperTitle,
        },
        {
          category: 'public' as NewsCategory,
          headline: `Tim Nasional ${country.name} Lolos ke Final Kejuaraan Regional, Stadion Membludak`,
          summary: `Euforia olahraga menyatukan warga lintas daerah; sponsor besar mulai melirik pembinaan atlet usia dini.`,
          source: flavor.newspaperTitle,
        },
        {
          category: 'public' as NewsCategory,
          headline: `Gelombang Panas & Transisi Energi Hijau Jadi Perdebatan Utama di ${country.name}`,
          summary: `Para ahli iklim mendesak percepatan pembangkit surya dan transportasi publik listrik untuk menekan polusi udara perkotaan.`,
          source: flavor.newspaperTitle,
        },
        {
          category: 'public' as NewsCategory,
          headline: `Sektor Pariwisata & Destinasi Alam ${country.name} Cetak Lonjakan Wisatawan Mancanegara`,
          summary: `Kunjungan turis asing naik tajam tahun ini, menggerakkan ekonomi lokal sekaligus menuntut penataan lingkungan yang ketat.`,
          source: flavor.newsSources[4] ?? flavor.newspaperTitle,
        },
        {
          category: 'economy' as NewsCategory,
          headline: `Startup AI & Fintech Lokal ${country.name} Resmi Sandang Status Unicorn Baru`,
          summary: `Pendanaan seri besar ini membuka ribuan lapangan kerja teknologi sekaligus menantang regulator menyiapkan aturan data baru.`,
          source: flavor.newsSources[1] ?? flavor.newspaperTitle,
        },
        {
          category: 'economy' as NewsCategory,
          headline: `Harga Pangan & Sewa Hunian Kota Naik, Kelas Menengah Mulai Berhemat`,
          summary: `Lonjakan biaya tempat tinggal di pusat kota mendorong pekerja muda mencari sumber penghasilan tambahan dan investasi defensif.`,
          source: flavor.newsSources[1] ?? flavor.newspaperTitle,
        },
        {
          category: 'economy' as NewsCategory,
          headline: `Perjanjian Dagang Regional Baru Buka Peluang Ekspor UMKM ${country.name}`,
          summary: `Penurunan tarif bea masuk antarnegara memicu optimisme eksportir dan pelaku pasar modal domestik.`,
          source: flavor.newsSources[1] ?? flavor.newspaperTitle,
        },
        {
          category: 'economy' as NewsCategory,
          headline: `Proyek Kereta Cepat & Pelabuhan Logistik ${country.name} Mulai Uji Coba`,
          summary: `Infrastruktur baru diproyeksikan memangkas biaya logistik antarwilayah hingga 20% dan menggairahkan sektor properti.`,
          source: flavor.newsSources[1] ?? flavor.newspaperTitle,
        },
        {
          category: 'politics' as NewsCategory,
          headline: `Operasi Tangkap Tangan Aparat Bongkar Sindikat Suap Proyek Daerah`,
          summary: `Penindakan tegas ini dipuji publik sebagai sinyal pembenahan hukum, meski memicu kegelisahan di kalangan kontraktor nakal.`,
          source: flavor.newsSources[2] ?? flavor.newspaperTitle,
        },
        {
          category: 'politics' as NewsCategory,
          headline: `Insiden Kebocoran Data Publik Picu Desakan UU Keamanan Siber Nasional`,
          summary: `Parlemen dan pakar teknologi mendesak audit sistem digital pemerintahan serta sanksi berat bagi pengelola data yang lalai.`,
          source: flavor.newsSources[2] ?? flavor.newspaperTitle,
        },
        {
          category: 'politics' as NewsCategory,
          headline: `Parlemen & Pemerintah Bahas Reformasi Layanan Digital & Transparansi Pajak`,
          summary: `Digitalisasi layanan publik diharapkan menekan pungutan liar dan mempercepat perizinan usaha bagi masyarakat.`,
          source: flavor.newsSources[2] ?? flavor.newspaperTitle,
        },
        {
          category: 'health' as NewsCategory,
          headline: `Survei Nasional: Burnout & Stres Pekerja Muda Meningkat di Kota Besar`,
          summary: `Psikolog dan serikat pekerja mendorong budaya kerja lebih seimbang, istirahat cukup, serta akses layanan konseling terjangkau.`,
          source: flavor.newsSources[3] ?? flavor.newspaperTitle,
        },
        {
          category: 'health' as NewsCategory,
          headline: `Kampanye Gaya Hidup Sehat & Vaksinasi Gratis Diperluas ke Seluruh Daerah`,
          summary: `Kementerian Kesehatan mendorong warga rutin memeriksa kesehatan sejak dini untuk menekan angka penyakit kronis di usia produktif.`,
          source: flavor.newsSources[3] ?? flavor.newspaperTitle,
        },
        {
          category: 'health' as NewsCategory,
          headline: `Peneliti Medis ${country.name} Kembangkan Terapi Pencegahan Penyakit Kronis`,
          summary: `Terobosan rumah sakit pendidikan dan kampus nasional ini mendapat hibah riset baru untuk uji klinis tahap lanjut.`,
          source: flavor.newsSources[3] ?? flavor.newspaperTitle,
        },
      ]);
      articles.push({
        id: `news_${nid()}`,
        year,
        kind: 'current',
        ...nationalFeature,
      });
    } else if (country.politics.corruption >= 65) {
    articles.push({
      id: `news_${nid()}`,
      year,
      kind: 'current',
      category: 'politics',
      headline: `Indeks Korupsi ${country.name} Tembus ${country.politics.corruption}/100`,
      summary: 'Publik mendesak aparat penegak hukum dan parlemen bertindak tegas terhadap praktik suap di proyek negara.',
      source: getCountryFlavor(country.id).newsSources[2] ?? getCountryFlavor(country.id).newspaperTitle,
    });
  } else if (country.politics.stability <= 45) {
    articles.push({
      id: `news_${nid()}`,
      year,
      kind: 'current',
      category: 'politics',
      headline: `Stabilitas Nasional Melemah di Level ${country.politics.stability}/100`,
      summary: 'Aksi unjuk rasa dan ketegangan antarfraksi DPR membuat investor menahan belanja modal.',
      source: getCountryFlavor(country.id).newspaperTitle,
    });
  } else if (country.economy.taxRate >= 0.3) {
    articles.push({
      id: `news_${nid()}`,
      year,
      kind: 'current',
      category: 'economy',
      headline: `Tarif Pajak ${Math.round(country.economy.taxRate * 100)}% Dikeluhkan Pekerja & UMKM`,
      summary: 'Beban pajak tinggi menekan daya beli warga, meski memperbesar ruang subsidi pendidikan negara.',
      source: getCountryFlavor(country.id).newsSources[1] ?? getCountryFlavor(country.id).newspaperTitle,
    });
  } else if (country.id === 'nordland') {
    articles.push({
      id: `news_${nid()}`,
      year,
      kind: 'current',
      category: 'economy',
      headline: `Riksdag Bahas Transparansi Anggaran Kesejahteraan & Energi Hijau`,
      summary: `Pajak kesejahteraan (${Math.round(country.economy.taxRate * 100)}%) menopang layanan publik gratis di ${country.name}, namun pengusaha meminta insentif riset.`,
      source: getCountryFlavor(country.id).newspaperTitle,
    });
  } else if (country.id === 'aurelia') {
    articles.push({
      id: `news_${nid()}`,
      year,
      kind: 'current',
      category: 'market',
      headline: `Pasar Bebas ${country.name} Bergairah, Biaya Kesehatan Jadi Sorotan`,
      summary: `Iklim bisnis (${country.economy.businessClimate}/100) menarik modal global, sementara warga mengeluhkan mahalnya biaya medis tanpa asuransi.`,
      source: getCountryFlavor(country.id).newspaperTitle,
    });
  } else if (country.id === 'valdoria') {
    articles.push({
      id: `news_${nid()}`,
      year,
      kind: 'current',
      category: 'politics',
      headline: `Komite Pusat ${country.name} Umumkan Target Ekonomi & Disiplin Nasional`,
      summary: `Media resmi menegaskan stabilitas (${country.politics.stability}/100) terjaga penuh; aparat keamanan dan kader partai diminta merapatkan barisan.`,
      source: getCountryFlavor(country.id).newspaperTitle,
    });
  } else {
    articles.push({
      id: `news_${nid()}`,
      year,
      kind: 'current',
      category: 'economy',
      headline: `Ekonomi ${country.name} Tumbuh Stabil, Daya Beli Terjaga`,
      summary: `Stabilitas berada di ${country.politics.stability}/100 dengan tarif pajak ${Math.round(country.economy.taxRate * 100)}%. Sektor jasa dan digital mulai menggeliat.`,
      source: getCountryFlavor(country.id).newsSources[1] ?? getCountryFlavor(country.id).newspaperTitle,
    });
  }

  }

  // 2. Berita Prediksi (maksimal 1 per tahun jika terpilih)
  if (makeForecastOnly) {
    const delay = Math.random() < 0.7 ? 1 : 2;
    const targetYear = year + delay;
    const roll = Math.random();
    const acc = Number((0.55 + Math.random() * 0.35).toFixed(2));
    const willHappen = Math.random() < acc;

    if (roll < 0.45) {
      const assetId = pick(['tech_stock', 'crypto_coin', 'gold_comm', 'rental_property', 'index_fund']);
      const bullish = Math.random() < 0.55;
      const deltaPct = bullish ? rr(18, 34) / 100 : -rr(18, 32) / 100;
      const assetName = ASSET_NAMES[assetId];
      const schedId = `sched_${nid()}`;
      const headline = bullish
        ? `Sinyal Lonjakan ${assetName} pada ${targetYear}`
        : `Peringatan Koreksi Tajam ${assetName} pada ${targetYear}`;
      newScheduled.push({
        id: schedId,
        triggerYear: targetYear,
        category: 'market',
        headline,
        accuracy: acc,
        assetId,
        assetDeltaPct: deltaPct,
        willHappen,
      });
      articles.push({
        id: `news_${nid()}`,
        year,
        kind: 'forecast',
        category: 'market',
        headline,
        summary: bullish
          ? `Analis memperkirakan arus modal besar masuk ke ${assetName} sekitar tahun ${targetYear}. Investor mulai pasang posisi.`
          : `Sejumlah analis melihat gelembung harga di ${assetName} yang rawan terkoreksi tajam pada ${targetYear}.`,
        source: getCountryFlavor(country.id).newsSources[1] ?? getCountryFlavor(country.id).newspaperTitle,
        forecastYear: targetYear,
        accuracyPct: Math.round(acc * 100),
        scheduledEventId: schedId,
      });
    } else if (roll < 0.7) {
      const hike = Math.random() < 0.6;
      const schedId = `sched_${nid()}`;
      const headline = hike
        ? `Rumor Kenaikan Pajak Penghasilan di Tahun ${targetYear}`
        : `Wacana Insentif & Pemotongan Pajak pada ${targetYear}`;
      newScheduled.push({
        id: schedId,
        triggerYear: targetYear,
        category: 'economy',
        headline,
        accuracy: acc,
        taxDelta: hike ? 0.03 : -0.025,
        willHappen,
      });
      articles.push({
        id: `news_${nid()}`,
        year,
        kind: 'forecast',
        category: 'economy',
        headline,
        summary: hike
          ? `Sumber parlemen membocorkan rencana kenaikan pajak untuk menutup defisit anggaran mulai ${targetYear}.`
          : `Koalisi ekonomi mendorong pemangkasan pajak guna memacu konsumsi pada ${targetYear}.`,
        source: getCountryFlavor(country.id).newsSources[2] ?? getCountryFlavor(country.id).newspaperTitle,
        forecastYear: targetYear,
        accuracyPct: Math.round(acc * 100),
        scheduledEventId: schedId,
      });
    } else if (roll < 0.88) {
      const schedId = `sched_${nid()}`;
      const headline = `Peringatan Dini Wabah Flu Musiman (${targetYear})`;
      newScheduled.push({
        id: schedId,
        triggerYear: targetYear,
        category: 'health',
        headline,
        accuracy: acc,
        healthShock: true,
        willHappen,
      });
      articles.push({
        id: `news_${nid()}`,
        year,
        kind: 'forecast',
        category: 'health',
        headline,
        summary: `Pakar epidemiologi memperkirakan lonjakan kasus infeksi pernapasan pada ${targetYear}. Warga disarankan menyiapkan asuransi dan menjaga daya tahan tubuh.`,
        source: getCountryFlavor(country.id).newsSources[3] ?? getCountryFlavor(country.id).newspaperTitle,
        forecastYear: targetYear,
        accuracyPct: Math.round(acc * 100),
        scheduledEventId: schedId,
      });
    } else {
      const schedId = `sched_${nid()}`;
      const headline = `Potensi Gelombang Protes & Pengetatan Hukum (${targetYear})`;
      newScheduled.push({
        id: schedId,
        triggerYear: targetYear,
        category: 'politics',
        headline,
        accuracy: acc,
        stabilityDelta: -10,
        corruptionDelta: -4,
        willHappen,
      });
      articles.push({
        id: `news_${nid()}`,
        year,
        kind: 'forecast',
        category: 'politics',
        headline,
        summary: `Kelompok masyarakat sipil bersiap menggelar aksi besar pada ${targetYear} untuk menuntut reformasi penegakan hukum.`,
        source: getCountryFlavor(country.id).newspaperTitle,
        forecastYear: targetYear,
        accuracyPct: Math.round(acc * 100),
        scheduledEventId: schedId,
      });
    }
  }

  // Skandal Tokoh Publik / NPC lain (35% peluang/thn agar dunia terasa hidup & bisa diulas pemain)
  if (Math.random() < 0.35) {
    const fl = getCountryFlavor(country.id);
    const fn = fl.leaderFirstNames[Math.floor(Math.random() * fl.leaderFirstNames.length)];
    const ln = fl.leaderLastNames[Math.floor(Math.random() * fl.leaderLastNames.length)];
    const npcTarget = `${fn} ${ln}`;
    const npcScandals = [
      {
        cat: 'politics' as const,
        headline: `SKANDAL PANAS! Foto Mesra Pejabat Senior ${npcTarget} di Penthouse Bocor ke Publik`,
        summary: `Beredar rekaman pertemuan rahasia ${npcTarget} bersama figur selebritas di hotel mewah. Netizen dan parlemen mendesak klarifikasi terbuka.`,
      },
      {
        cat: 'politics' as const,
        headline: `OTT & Suap! Dugaan Aliran Dana Gelap Seret Nama Tokoh ${npcTarget}`,
        summary: `Penyidik mengendus transaksi mencurigakan terkait proyek infrastruktur yang melibatkan lingkaran dekat ${npcTarget}.`,
      },
      {
        cat: 'public' as const,
        headline: `Heboh Skandal Perselingkuhan & Tes DNA Konglomerat ${npcTarget}`,
        summary: `Drama rumah tangga miliarder ${npcTarget} meledak di media sosial setelah muncul gugatan pengakuan anak rahasia.`,
      },
      {
        cat: 'economy' as const,
        headline: `Skandal Penggelapan Pajak Lintas Negara Mengguncang Gurita Bisnis ${npcTarget}`,
        summary: `Dokumen bocoran mengungkap rekening cangkang milik ${npcTarget} yang memicu kemarahan publik dan anjloknya saham perusahaan terkait.`,
      },
    ];
    const sc = npcScandals[Math.floor(Math.random() * npcScandals.length)];
    articles.push({
      id: `news_${nid()}`,
      year,
      kind: 'current',
      category: sc.cat,
      headline: sc.headline,
      summary: sc.summary,
      source: fl.newspaperTitle,
    });
  }

  // Berita Investasi & Pasar Variatif (45% peluang/thn)
  if (Math.random() < 0.45) {
    const fl = getCountryFlavor(country.id);
    const invStories = [
      {
        headline: 'Reli AI & Semikonduktor Dorong Saham Teknologi ke Rekor Tertinggi!',
        summary: 'Lonjakan permintaan pusat data dan chip kecerdasan buatan memicu aliran dana global masuk ke emiten teknologi. Analis memproyeksikan momentum berlanjut.',
        shock: 14,
      },
      {
        headline: 'Bank Sentral Isyaratkan Kenaikan Suku Bunga Acuan Demi Redam Inflasi',
        summary: 'Imbal hasil obligasi pemerintah diprediksi menguat, sementara sektor properti dan aset kripto berisiko mengalami tekanan jangka pendek.',
        shock: -9,
      },
      {
        headline: 'Proyek Infrastruktur & Kawasan Bisnis Baru Picu Booming Properti Sewa',
        summary: 'Pengembangan jalur transportasi cepat mendongkrak harga tanah dan tingkat hunian apartemen perkotaan hingga dua digit.',
        shock: 11,
      },
      {
        headline: 'Euforia Halving & Arus ETF Picu Volatilitas Ekstrem di Pasar Kripto',
        summary: 'Aset kripto kembali jadi rebutan investor institusi, namun regulator mengingatkan risiko koreksi tajam sewaktu-waktu.',
        shock: Math.random() < 0.55 ? 22 : -18,
      },
      {
        headline: 'Ketegangan Geopolitik Global Angkat Harga Emas & Komoditas Energi',
        summary: 'Investor berbondong-bondong mengamankan dana ke aset safe-haven seperti emas dan energi di tengah ketidakpastian pasokan global.',
        shock: 12,
      },
      {
        headline: 'Skandal Laporan Keuangan Emiten Besar Guncang Bursa — Peluang Buy the Dip?',
        summary: 'Aksi jual panik membuat valuasi sejumlah saham unggulan terdiskon dalam. Manajer investasi melihat peluang akumulasi jangka panjang.',
        shock: -12,
      },
      {
        headline: 'Rumor IPO Unicorn Nasional Memanaskan Bursa & Pasar Angel Investing',
        summary: 'Sejumlah startup teknologi lokal dikabarkan segera melantai di bursa dengan valuasi ratusan juta, memicu minat pemodal ventura.',
        shock: 10,
      },
    ];
    const picked = invStories[Math.floor(Math.random() * invStories.length)];
    const schedId = `sched_inv_${nid()}`;
    newScheduled.push({
      id: schedId,
      triggerYear: year + 1,
      category: 'market',
      headline: picked.headline,
      accuracy: (char.hiredAdvisors ?? []).includes('market_strategist') ? 0.9 : 0.72,
      marketShockPct: picked.shock,
      willHappen: true,
    });
    articles.push({
      id: `news_${nid()}`,
      year,
      kind: 'current',
      category: 'market',
      headline: picked.headline,
      summary: picked.summary,
      source: fl.newsSources[1] ?? fl.newspaperTitle,
      scheduledEventId: schedId,
    });
  }

  return { articles, newScheduled };
}

/** Mengembalikan opsi aksi keputusan A/B/C + Opsi Khusus Profesi (D) untuk sebuah berita. */
export function getNewsDecisionOptions(state: GameState, article: NewsArticle): NewsDecisionOption[] {
  const char = state.character;
  if (char.age < 12) return [];
  const isAdult = char.age >= 18;
  const hasSocial = !!char.socialMedia?.isActive && char.age >= 13;
  const opts: NewsDecisionOption[] = [];

  const text = `${article.headline} ${article.summary}`;
  const mentionsPlayer = text.toLowerCase().includes(char.name.toLowerCase());
  const isScandalTopic = /skandal|foto mesra|tes dna|hubungan gelap|hubungan panas|perselingkuhan|dugaan pelanggaran|pemerasan|penggelapan|ott|suap/i.test(text);
  const isPlayerScandal =
    /sorotan publik mengarah|tingkat sorotan/i.test(text) || (mentionsPlayer && isScandalTopic);
  const isOtherScandal = !mentionsPlayer && isScandalTopic;
  const isSpotlight = !isPlayerScandal && !isOtherScandal && /olimpiade|medali|akademisi|karya|terlaris|pengikut|festival|radar tokoh/i.test(text);
  const isPoliticalTurmoil = /korupsi|stabilitas|unjuk rasa|parlemen|komite|politik/i.test(text);

  if (isPlayerScandal) {
    opts.push({
      id: 'pr_clarify',
      label: 'Gelar Konferensi Pers & Klarifikasi Terbuka',
      hint: 'Heat -10, Rep +3, Stres +7',
    });
    if (isAdult) {
      opts.push({
        id: 'pr_agency',
        label: 'Sewa Tim PR Krisis & Redam Media ($400)',
        hint: 'Heat -16, Stres -3, biaya $400',
      });
    }
    opts.push({
      id: 'defiant_response',
      label: 'Bantah Keras & Serang Balik Narasi',
      hint: 'Peluang Rep +6 (ikut Smarts & Rep) atau blunder Heat +8',
    });
    opts.push({
      id: 'lay_low',
      label: 'Bungkam & Tarik Diri Sementara',
      hint: 'Heat -6, Stres -5, Rep -2',
    });
  } else if (isOtherScandal) {
    opts.push({
      id: 'scandal_critique',
      label: 'Ulas & Kritik Keras di Media / Sosmed',
      hint: 'Rep +4, Etika +3, Follower naik, Heat +2',
    });
    opts.push({
      id: 'scandal_sympathy',
      label: 'Beri Komentar Bijak & Jangan Menghakimi',
      hint: 'Etika +4, Rep +2, Stres -2',
    });
    if (isAdult) {
      opts.push({
        id: 'scandal_exploit',
        label: 'Manfaatkan Skandal Ini untuk Naikkan Panggung',
        hint: 'Rep +6, Kinerja +4, tapi Etika -4 & Heat +4',
      });
    }
    opts.push({
      id: 'scandal_ignore',
      label: 'Simak Saja & Fokus Urusan Sendiri',
      hint: 'Stres -3, aman tanpa risiko',
    });
  } else if (isSpotlight) {
    opts.push({
      id: 'celebrate_inspire',
      label: 'Bagikan Kisah & Inspirasi ke Publik',
      hint: 'Rep +5, Happy +6, Follower naik, Stres +2',
    });
    if (isAdult) {
      opts.push({
        id: 'scholarship_fund',
        label: 'Buka Beasiswa & Donasi Komunitas ($500)',
        hint: 'Rep +7, Etika +4, Happy +4, biaya $500',
      });
    }
    opts.push({
      id: 'humble_focus',
      label: 'Tetap Rendah Hati & Fokus Karya Berikutnya',
      hint: 'Smarts +3, Kinerja +4, Stres -4',
    });
  } else if (article.category === 'market' || article.category === 'economy') {
    opts.push({
      id: 'study_prepare',
      label: 'Pelajari Analisis & Siapkan Strategi Keuangan',
      hint: 'Smarts +3, Stres +3 (siap ambil keputusan di tab Keuangan)',
    });
    if (isAdult) {
      opts.push({
        id: 'hedge_cash',
        label: 'Tahan Belanja & Amankan Dana Darurat',
        hint: 'Hemat biaya hidup (+$250), Happy -3',
      });
      opts.push({
        id: 'business_opportunity',
        label: 'Ambil Peluang Usaha dari Tren Ini ($400)',
        hint: 'Peluang untung +$900 (ikut Smarts & Luck) atau rugi, Stres +5',
      });
    }
  } else if (article.category === 'health') {
    if (isAdult || char.money >= 200) {
      opts.push({
        id: 'health_prep',
        label: 'Beli Vitamin & Cek Kebugaran ($200)',
        hint: 'Health +5, Kebugaran +8, biaya $200',
      });
    }
    opts.push({
      id: 'community_health',
      label: 'Ikut Kampanye Hidup Sehat & Olahraga',
      hint: 'Health +4, Kebugaran +6, Rep +2, Stres -3',
    });
  } else if (isPoliticalTurmoil) {
    const isStateOfficial =
      (char.careerId === 'politician' && char.careerTier >= 2) ||
      (['police', 'prosecutor', 'judge', 'military'].includes(char.careerId) && char.careerTier >= 1);
    if (isStateOfficial) {
      opts.push({
        id: 'humble_focus',
        label: 'Rilis Sikap Resmi & Koordinasi Lembaga',
        hint: 'Kinerja +4, Smarts +3, Stres -4 (sikap resmi pejabat/aparat)',
      });
    } else {
      opts.push({
        id: 'civic_petition',
        label: 'Tanda Tangani Petisi Transparansi & Reformasi',
        hint: 'Etika +4, Rep +3, risiko Heat +4, Stres +3',
      });
    }
    if (isAdult) {
      opts.push({
        id: 'lobby_elite',
        label: 'Lobi Tenang ke Lingkaran Kebijakan ($350)',
        hint: 'Rep +4, Stabilitas +2, Etika -2, biaya $350',
      });
    }
    opts.push({
      id: 'study_prepare',
      label: 'Analisis Dampak Politik & Jaga Posisi',
      hint: 'Smarts +2, Stres +2',
    });
  } else {
    opts.push({
      id: 'study_prepare',
      label: 'Ikuti Perkembangan & Diskusi dengan Lingkaran Dekat',
      hint: 'Smarts +2, Stres +2',
    });
    if (isAdult) {
      opts.push({
        id: 'public_solidarity',
        label: 'Dukung Gerakan Warga & Donasi Sosial ($300)',
        hint: 'Reputasi +3, Happy +3, biaya $300',
      });
    }
  }

  // Opsi C: Sosial Media (jika akun aktif) atau Abaikan
  if (hasSocial) {
    opts.push({
      id: 'social_comment',
      label: 'Ulas Berita Ini di Sosial Media',
      hint: 'Tambah Follower & Engagement; risiko debat/Heat +3 & Stres +4',
    });
  } else {
    opts.push({
      id: 'ignore_news',
      label: 'Abaikan & Fokus Urusan Pribadi',
      hint: 'Stres -2, tanpa dampak eksternal',
    });
  }

  // Opsi D: Aksi Khusus Profesi Terkait!
  const career = char.careerId;
  const suspiciousNews = /korupsi|skandal|mark-up|protes|stabilitas|sorotan|suap|pengetatan|ancaman/i.test(
    `${article.headline} ${article.summary}`
  );

  if (career === 'journalist') {
    if (article.kind === 'forecast' && !article.verified) {
      opts.push({
        id: 'pro_journalist_verify',
        label: 'Investigasi & Verifikasi Sumber Prediksi',
        hint: 'Ungkap kepastian rumor (benar/hoaks), Smarts +3, Rep +3, Stres +6',
        careerBadge: 'Jurnalis',
      });
    } else if (suspiciousNews && !state.activeCase) {
      opts.push({
        id: 'pro_open_case',
        label: 'Buka Investigasi Mendalam (Kasus Aktif)',
        hint: 'Membuka berkas investigasi berprogres di menu Karier (Stres +3)',
        careerBadge: 'Jurnalis',
      });
    } else {
      opts.push({
        id: 'pro_journalist_expose',
        label: 'Tulis Analisis & Editorial Tajam',
        hint: 'Rep +4, Smarts +2, pengaruh ke publik; Stres +5',
        careerBadge: 'Jurnalis',
      });
    }
  } else if (career === 'politician' || char.isPoliticalElder) {
    opts.push({
      id: 'pro_politician_statement',
      label: char.isPoliticalElder ? 'Beri Pernyataan Tokoh Politik / Negarawan' : 'Gelar Konferensi Pers & Tunggangi Isu',
      hint: char.isPoliticalElder
        ? 'Pengaruh mengikuti Reputasi Anda; menjaga citra & stabilitas publik'
        : 'Rep +5, citra publik naik; risiko Heat +4 & Stres +6',
      careerBadge: char.isPoliticalElder ? 'Tokoh Politik' : 'Politisi',
    });
  } else if ((career === 'police' || career === 'prosecutor' || career === 'judge') && suspiciousNews && !state.activeCase) {
    opts.push({
      id: 'pro_open_case',
      label: 'Telaah Indikasi & Buka Kasus Aktif',
      hint: 'Ada kejanggalan mencurigakan — buka proses penyelidikan bertahap di menu Karier',
      careerBadge: 'Penegak Hukum',
    });
  } else if (career === 'military' && suspiciousNews && !state.activeCase) {
    opts.push({
      id: 'pro_open_case',
      label: 'Tindak Lanjuti Laporan Intelijen (Kasus Aktif)',
      hint: 'Ada indikasi ancaman stabilitas — buka operasi bertahap di menu Karier',
      careerBadge: 'Militer',
    });
  } else if (career === 'doctor' && article.category === 'health') {
    opts.push({
      id: 'pro_doctor_briefing',
      label: 'Edukasi Medis & Siaga Rumah Sakit',
      hint: 'Rep +6, honorarium +$1.200; Stres +7 & Health -2',
      careerBadge: 'Dokter',
    });
  } else if (career === 'teacher' && (article.category === 'health' || article.category === 'economy' || article.category === 'public')) {
    opts.push({
      id: 'pro_teacher_forum',
      label: 'Bahas Isu Ini di Forum Akademik / Kelas',
      hint: 'Smarts +3, Rep +3, Happy +2; Stres +4',
      careerBadge: 'Pendidik',
    });
  } else if (career === 'entrepreneur' && (article.category === 'economy' || article.category === 'market')) {
    opts.push({
      id: 'pro_entrepreneur_hedge',
      label: 'Reposisi Bisnis & Manfaatkan Celah Pasar',
      hint: 'Peluang profit +$1.800–$4.500, Stres +7 (risiko meleset)',
      careerBadge: 'Pengusaha',
    });
  } else if ((career === 'artist' || career === 'athlete') && (article.category === 'public' || article.category === 'health')) {
    opts.push({
      id: 'pro_celebrity_campaign',
      label: 'Gelar Kampanye Publik & Sorotan Media',
      hint: 'Rep +4, Follower sosmed melonjak; Stres +5',
      careerBadge: career === 'artist' ? 'Seniman' : 'Atlet',
    });
  } else if (career === 'criminal' && (article.category === 'politics' || article.category === 'public')) {
    opts.push({
      id: 'pro_criminal_laylow',
      label: 'Tiarap & Hapus Jejak Sebelum Razia ($800)',
      hint: 'Heat -14, biaya operasional $800',
      careerBadge: 'Kriminal',
    });
  }

  return opts;
}

export interface NewsroomTopic {
  id: 'expose_corruption' | 'market_analysis' | 'social_feature';
  label: string;
  desc: string;
  category: NewsCategory;
}

export const NEWSROOM_TOPICS: NewsroomTopic[] = [
  {
    id: 'expose_corruption',
    label: 'Investigasi Skandal Korupsi',
    desc: 'Tekan Korupsi negara -5 & Rep +6, tapi risiko somasi/Heat +7 & Stres +8.',
    category: 'politics',
  },
  {
    id: 'market_analysis',
    label: 'Laporan Khusus Ekonomi & Pasar',
    desc: 'Smarts +3, Rep +4, & honorarium +$900; Stres +5.',
    category: 'economy',
  },
  {
    id: 'social_feature',
    label: 'Liputan Humanis & Isu Warga',
    desc: 'Kepercayaan Publik +4, Happy +4, Rep +3; Stres +4.',
    category: 'public',
  },
];

export function canSeeNewsAccuracy(careerId: CareerId, careerTier: number): boolean {
  return careerId === 'journalist' && careerTier >= 1;
}
