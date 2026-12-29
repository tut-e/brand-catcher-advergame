import { PRESET_LOGOS } from "./logos";

export interface PromoTier {
  minScore: number;
  discount: string;
  codeSuffix: string;
}

export interface BrandTheme {
  brandName: string;
  logoUrl: string | null;
  colors: {
    background: string;
    primary: string;
    bonus: string;
    superBonus: string;
    hazard: string;
    text: string;
  };
  promo: {
    title: string;
    baseCode: string;
    requireLeadContact: boolean;
    tiers: PromoTier[];
  };
}

export const DEFAULT_THEME: BrandTheme = {
  brandName: "CyberCoffee",
  logoUrl: PRESET_LOGOS.coffee,
  colors: {
    background: "#0f172a",
    primary: "#38bdf8",
    bonus: "#fbbf24",
    superBonus: "#a855f7",
    hazard: "#ef4444",
    text: "#f8fafc",
  },
  promo: {
    title: "Отличный улов!",
    baseCode: "COFFEE",
    requireLeadContact: true,
    tiers: [
      { minScore: 0, discount: "10%", codeSuffix: "10" },
      { minScore: 250, discount: "15%", codeSuffix: "15" },
      { minScore: 500, discount: "25%", codeSuffix: "25" },
    ],
  },
};
