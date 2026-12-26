import {
  AngelInvestment,
  CharacterState,
  GameState,
  PersonalAdvisorId,
  PortfolioHolding,
  WealthAutopilotConfig,
} from '@/types/game';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const pid = () => Math.random().toString(36).slice(2, 10);

export interface PersonalAdvisorDef {
  id: PersonalAdvisorId;
  title: string;
  annualFee: number;
  perkShort: string;
  description: string;
}

export const ADVISOR_CATALOG: PersonalAdvisorDef[] = [
  {
    id: 'market_strategist',
    title: 'Analis Pasar (Market Strategist)',
    annualFee: 6000,
    perkShort: 'Sinyal BELI/TAHAN/JUAL di Pasar + akurasi berita',
    description: 'Menampilkan rekomendasi aksi di tiap instrumen Pasar Investasi berdasarkan tren & rumor ekonomi.',
  },
  {
    id: 'tax_advisor',
    title: 'Penasehat Pajak & Kekayaan',
    annualFee: 8000,
    perkShort: 'Hemat 20% pajak tahunan secara legal',
    description: 'Mengoptimalkan struktur pajak penghasilan & dividen secara legal agar arus kas bersih lebih tinggi.',
  },
  {
    id: 'legal_counsel',
    title: 'Pengacara Aset (Legal Counsel)',
    annualFee: 10000,
    perkShort: 'Buka Prenup (bebas gono-gini) & kurangi Audit Risk',
    description: 'Melindungi kekayaan lewat Perjanjian Pra-Nikah (Prenup) dan meredam risiko audit / sengketa bisnis.',
  },
];

export const DEFAULT_AUTOPILOT: WealthAutopilotConfig = {
  enabled: false,
  strategy: 'balanced',
  reserveCash: 50000,
  autoTakeProfit: true,
};

export function getMarketSignals(state: GameState): Record<string, 'BELI' | 'TAHAN' | 'JUAL'> {
  const advisors = state.character.hiredAdvisors ?? [];
  if (!advisors.includes('market_strategist')) return {};

  const signals: Record<string, 'BELI' | 'TAHAN' | 'JUAL'> = {};
  const hist = state.marketHistory ?? {};
  const sched = state.scheduledEvents ?? [];

  for (const [assetId, curPrice] of Object.entries(state.marketPrices ?? {})) {
    const arr = hist[assetId] ?? [];
    const prev = arr.length >= 2 ? arr[arr.length - 2] : curPrice;
    const pct = prev > 0 ? ((curPrice - prev) / prev) * 100 : 0;

    // Check upcoming scheduled market shock
    const upcomingMarket = sched.find((s) => s.category === 'market' && s.triggerYear <= state.currentYear + 1);
    if (upcomingMarket && upcomingMarket.marketShockPct !== undefined) {
      if (upcomingMarket.marketShockPct >= 8) {
        signals[assetId] = 'BELI';
        continue;
      }
      if (upcomingMarket.marketShockPct <= -8) {
        signals[assetId] = 'JUAL';
        continue;
      }
    }

    if (pct <= -4) signals[assetId] = 'BELI'; // Buy the dip
    else if (pct >= 14) signals[assetId] = 'JUAL'; // Take profit
    else signals[assetId] = 'TAHAN';
  }
  return signals;
}

export function createAngelInvestment(amount: number, year: number): AngelInvestment {
  const prefixes = ['Nova', 'Karya', 'Lumina', 'Velo', 'Aether', 'Nusa', 'Quant', 'Helios'];
  const suffixes = ['AI', 'Pay', 'Bio', 'Cloud', 'Robotics', 'Energy', 'Health', 'Logix'];
  const sectors = ['Teknologi AI', 'Fintech', 'Bioteknologi', 'Energi Bersih', 'SaaS B2B'];
  return {
    id: `ang_${pid()}`,
    startupName: `${pick(prefixes)}${pick(suffixes)}`,
    sector: pick(sectors),
    invested: amount,
    yearsLeft: Math.random() < 0.5 ? 2 : 3,
    startedYear: year,
  };
}

export function tickWealthManagementYearly(
  char: CharacterState,
  portfolio: PortfolioHolding[],
  marketPrices: Record<string, number>,
  taxPaidThisYear: number,
  nextYear: number
): { portfolio: PortfolioHolding[]; notes: string[] } {
  const notes: string[] = [];
  let nextPortfolio = portfolio.map((p) => ({ ...p }));

  // 1. Personal Advisors annual retainer & passive perks
  const advisors = char.hiredAdvisors ?? [];
  if (advisors.length > 0) {
    let totalFee = 0;
    for (const id of advisors) {
      const def = ADVISOR_CATALOG.find((a) => a.id === id);
      if (def) totalFee += def.annualFee;
    }
    char.money -= totalFee;
    if (advisors.includes('tax_advisor') && taxPaidThisYear > 0) {
      const rebate = Math.round(taxPaidThisYear * 0.2);
      char.money += rebate;
      notes.push(`Penasehat Pajak menghemat +$${rebate.toLocaleString()} (biaya penasehat -$${totalFee.toLocaleString()}).`);
    }
    if (advisors.includes('legal_counsel') && char.stateBudget) {
      char.stateBudget = {
        ...char.stateBudget,
        auditRisk: clamp(char.stateBudget.auditRisk - 4, 5, 100),
      };
    }
  }

  // 2. Bank Loan annual interest
  if (char.bankLoan && char.bankLoan.principal > 0) {
    const interest = Math.round(char.bankLoan.principal * char.bankLoan.annualRate);
    char.money -= interest;
    notes.push(`Bunga Kredit Bank (${Math.round(char.bankLoan.annualRate * 100)}%): -$${interest.toLocaleString()}.`);
  }

  // 3. Angel Investments resolution
  if ((char.angelInvestments ?? []).length > 0) {
    const remaining: AngelInvestment[] = [];
    for (const inv of char.angelInvestments ?? []) {
      if (inv.yearsLeft > 1) {
        remaining.push({ ...inv, yearsLeft: inv.yearsLeft - 1 });
      } else {
        const roll = Math.random();
        if (roll < 0.36) {
          const mult = Number((3.5 + Math.random() * 4).toFixed(1));
          const payout = Math.round(inv.invested * mult);
          char.money += payout;
          char.prestige = clamp((char.prestige ?? 10) + 4, 0, 100);
          notes.push(`IPO JACKPOT! Startup ${inv.startupName} (${inv.sector}) sukses melantai di bursa (${mult}×): +$${payout.toLocaleString()}!`);
        } else if (roll < 0.6) {
          const mult = Number((1.3 + Math.random() * 0.7).toFixed(1));
          const payout = Math.round(inv.invested * mult);
          char.money += payout;
          notes.push(`Akuisisi Startup ${inv.startupName}: modal kembali ${mult}× (+$${payout.toLocaleString()}).`);
        } else {
          notes.push(`Startup ${inv.startupName} (${inv.sector}) bangkrut dan tutup — modal $${inv.invested.toLocaleString()} hangus.`);
        }
      }
    }
    char.angelInvestments = remaining;
  }

  // 4. Wealth Autopilot (Fund Manager / Family Office)
  const ap = char.wealthAutopilot;
  if (ap?.enabled && char.age >= 18) {
    const actions: string[] = [];

    // 4a. Auto Take Profit (>40% unrealized gain -> sell 35% units)
    if (ap.autoTakeProfit && nextPortfolio.length > 0) {
      let realized = 0;
      nextPortfolio = nextPortfolio
        .map((h) => {
          const px = marketPrices[h.assetId] ?? h.avgBuyPrice;
          if (px > h.avgBuyPrice * 1.4 && h.units >= 1) {
            const sellUnits = Number((h.units * 0.35).toFixed(2));
            const proceeds = Math.round(sellUnits * px);
            const fee = Math.round(proceeds * 0.05);
            char.money += proceeds - fee;
            realized += proceeds - fee;
            return { ...h, units: Number((h.units - sellUnits).toFixed(2)) };
          }
          return h;
        })
        .filter((h) => h.units > 0.01);
      if (realized > 0) {
        actions.push(`Take-profit +$${realized.toLocaleString()}`);
      }
    }

    // 4b. Auto-Invest surplus cash above reserveCash
    const surplus = char.money - ap.reserveCash;
    if (surplus >= 2000) {
      const investBudget = Math.round(surplus * 0.45);
      const strategyPools: Record<WealthAutopilotConfig['strategy'], string[]> = {
        conservative: ['gov_bond', 'gold', 'real_estate'],
        balanced: ['index_etf', 'real_estate', 'gov_bond'],
        aggressive: ['tech_stock', 'crypto', 'index_etf'],
      };
      const candidates = strategyPools[ap.strategy].filter((id) => (marketPrices[id] ?? 0) > 0);
      const targetId = candidates.length > 0 ? pick(candidates) : Object.keys(marketPrices)[0];
      const px = marketPrices[targetId] ?? 0;
      if (targetId && px > 0 && investBudget >= px * 0.1) {
        const buyUnits = Number((investBudget / px).toFixed(2));
        if (buyUnits >= 0.05) {
          const spent = Math.round(buyUnits * px);
          char.money -= spent;
          const idx = nextPortfolio.findIndex((p) => p.assetId === targetId);
          if (idx >= 0) {
            const h = nextPortfolio[idx];
            const totalU = Number((h.units + buyUnits).toFixed(2));
            h.avgBuyPrice = Math.round((h.units * h.avgBuyPrice + spent) / totalU);
            h.units = totalU;
          } else {
            nextPortfolio.push({ assetId: targetId, units: buyUnits, avgBuyPrice: px });
          }
          actions.push(`Auto-beli ${buyUnits} unit ${targetId} ($${spent.toLocaleString()})`);
        }
      }
    }

    if (actions.length > 0) {
      const summary = `Autopilot (${ap.strategy}) ${nextYear}: ${actions.join(' · ')}.`;
      char.wealthAutopilot = { ...ap, lastSummary: summary };
      notes.push(summary);
    }
  }

  return { portfolio: nextPortfolio, notes };
}
