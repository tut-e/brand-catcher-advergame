import { DEFAULT_THEME, type BrandTheme } from "./theme";
import { PRESET_LOGOS } from "./logos";

export interface BrandPreset {
  id: string;
  label: string;
  theme: BrandTheme;
}

export const BRAND_PRESETS: BrandPreset[] = [
  {
    id: "coffee",
    label: "Кофейня",
    theme: DEFAULT_THEME,
  },
  {
    id: "startup",
    label: "IT-стартап",
    theme: {
      brandName: "CloudPulse",
      logoUrl: PRESET_LOGOS.startup,
      colors: {
        background: "#090d16",
        primary: "#22d3ee",
        bonus: "#34d399",
        superBonus: "#818cf8",
        hazard: "#f43f5e",
        text: "#f1f5f9",
      },
      promo: {
        title: "Спринт закрыт!",
        baseCode: "CLOUD",
        requireLeadContact: true,
        tiers: [
          { minScore: 0, discount: "1 месяца Pro", codeSuffix: "PRO1" },
          { minScore: 250, discount: "3 месяцев Pro", codeSuffix: "PRO3" },
          { minScore: 500, discount: "50% на год", codeSuffix: "YEAR50" },
        ],
      },
    },
  },
  {
    id: "sneakers",
    label: "Магазин кроссовок",
    theme: {
      brandName: "SoleDrop",
      logoUrl: PRESET_LOGOS.sneakers,
      colors: {
        background: "#18181b",
        primary: "#f97316",
        bonus: "#facc15",
        superBonus: "#ec4899",
        hazard: "#dc2626",
        text: "#fafafa",
      },
      promo: {
        title: "Дроп пойман!",
        baseCode: "SOLE",
        requireLeadContact: true,
        tiers: [
          { minScore: 0, discount: "1 000 ₽", codeSuffix: "1K" },
          { minScore: 250, discount: "2 500 ₽", codeSuffix: "2500" },
          { minScore: 500, discount: "20% на релиз", codeSuffix: "DROP20" },
        ],
      },
    },
  },
];
