export interface BrandTheme {
  brandName: string;
  logoUrl: string | null;
  colors: {
    background: string;
    primary: string; // Цвет игрока и акцентов
    bonus: string; // Обычный бонус
    superBonus: string; // Редкий бонус (x3 очков)
    hazard: string; // Препятствие / бомба
    text: string;
  };
  promo: {
    title: string;
    code: string;
    discountText: string;
    requireLeadEmail: boolean;
  };
}

export const DEFAULT_THEME: BrandTheme = {
  brandName: "CyberCoffee",
  logoUrl: null,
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
    code: "COFFEE20",
    discountText: "Скидка 20% на любой напиток",
    requireLeadEmail: true,
  },
};
