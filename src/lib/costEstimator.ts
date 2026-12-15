import { BudgetBreakdown } from "@/types/hub";

// Country baseline monthly Balanced-tier USD estimates (used for global cities outside the 24 curated hubs)
const COUNTRY_BALANCED_USD: Record<string, number> = {
  in: 950,
  th: 1200,
  id: 1300,
  vn: 1050,
  jp: 2050,
  es: 2350,
  pt: 2200,
  us: 3400,
  gb: 3100,
  de: 2500,
  fr: 2650,
  it: 2300,
  nl: 2800,
  ch: 4200,
  au: 2900,
  ca: 2700,
  sg: 3200,
  ae: 2950,
  kr: 2100,
  my: 1150,
  ph: 1100,
  lk: 900,
  np: 800,
  tr: 1350,
  mx: 1500,
  br: 1400,
  co: 1150,
  ar: 1200,
  za: 1300,
  ke: 1100,
  eg: 850,
  ma: 1050,
  pl: 1650,
  cz: 1850,
  gr: 1750,
  hr: 1700,
  nz: 2600,
  ie: 2900,
  se: 2750,
  no: 3300,
  dk: 3100,
  ru: 1150,
  kz: 950,
  uz: 850,
  kg: 800,
  tj: 780,
  tm: 900,
  ge: 1050,
  am: 1000,
  az: 950,
  ua: 900,
  ro: 1350,
  bg: 1250,
  hu: 1450,
  rs: 1200,
  pk: 650,
  bd: 700,
  kh: 950,
  la: 900,
  mm: 850,
  mn: 950,
  sa: 2300,
  qa: 2900,
  kw: 2600,
  om: 2100,
  bh: 2200,
  jo: 1350,
  lb: 1200,
  bo: 900,
  pe: 1150,
  cl: 1550,
  ec: 1100,
  uy: 1650,
  py: 950,
  dz: 900,
  tn: 950,
  mr: 950,
  ml: 900,
  ne: 850,
  td: 950,
  sd: 800,
  ss: 900,
  ug: 850,
  tz: 950,
  et: 850,
  gh: 1050,
  sn: 1100,
  ci: 1150,
  cm: 1000,
  ao: 1450,
  na: 1200,
  bw: 1250,
  zm: 950,
  zw: 1000,
  rw: 950,
  mg: 800,
};

export function estimateGlobalCityBudgets(
  countryCode: string,
  population?: number
): {
  backpacker: BudgetBreakdown;
  balanced: BudgetBreakdown;
  comfort: BudgetBreakdown;
} {
  const base = COUNTRY_BALANCED_USD[countryCode.toLowerCase()] || 1800;
  // City-size multiplier: major metros cost more than smaller towns
  const multiplier =
    population === undefined
      ? 1.0
      : population >= 3000000
      ? 1.18
      : population >= 800000
      ? 1.0
      : 0.85;

  const balancedTotal = Math.round((base * multiplier) / 10) * 10;
  const backpackerTotal = Math.round((balancedTotal * 0.56) / 10) * 10;
  const comfortTotal = Math.round((balancedTotal * 1.65) / 10) * 10;

  const split = (total: number): BudgetBreakdown => {
    const housing = Math.round(total * 0.52);
    const workspace = Math.round(total * 0.1);
    const food = Math.round(total * 0.3);
    const transitAndSim = total - housing - workspace - food;
    return { housing, workspace, food, transitAndSim, total };
  };

  return {
    backpacker: split(backpackerTotal),
    balanced: split(balancedTotal),
    comfort: split(comfortTotal),
  };
}

export function compareCosts(targetTotalUsd: number, homeTotalUsd: number): string {
  if (homeTotalUsd <= 0) return "";
  const ratio = targetTotalUsd / homeTotalUsd;
  if (ratio >= 1.1) {
    return `${ratio.toFixed(1)}x more expensive than your home city`;
  }
  if (ratio <= 0.9) {
    const pct = Math.round((1 - ratio) * 100);
    return `${pct}% cheaper than your home city`;
  }
  return "Similar monthly cost to your home city";
}
