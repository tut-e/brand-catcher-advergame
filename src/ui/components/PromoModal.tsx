import { useState } from "react";
import type { BrandTheme, PromoTier } from "../../config/theme";

interface PromoModalProps {
  score: number;
  theme: BrandTheme;
  onRestart: () => void;
}

export function PromoModal({ score, theme, onRestart }: PromoModalProps) {
  const [contact, setContact] = useState("");
  const [unlocked, setUnlocked] = useState(!theme.promo.requireLeadContact);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  // Определяем текущий уровень награды и следующий порог
  const sortedTiers = [...theme.promo.tiers].sort(
    (a, b) => a.minScore - b.minScore,
  );
  let currentTier: PromoTier = sortedTiers[0];
  let nextTier: PromoTier | null = null;

  for (let i = 0; i < sortedTiers.length; i++) {
    if (score >= sortedTiers[i].minScore) {
      currentTier = sortedTiers[i];
      nextTier = sortedTiers[i + 1] ?? null;
    }
  }

  const finalPromoCode = `${theme.promo.baseCode}${currentTier.codeSuffix}`;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = contact.trim();
    if (
      trimmed.length < 4 ||
      (!trimmed.includes("@") && !trimmed.startsWith("+"))
    ) {
      setError("Введите корректный Email или @username в Telegram");
      return;
    }

    // Сохраняем демо-лид в localStorage (в проде здесь отправляется fetch на CRM/Webhook)
    const existingLeads = JSON.parse(
      localStorage.getItem("advergame_leads") || "[]",
    );
    existingLeads.push({
      brand: theme.brandName,
      contact: trimmed,
      score,
      promoCode: finalPromoCode,
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem("advergame_leads", JSON.stringify(existingLeads));

    setError("");
    setUnlocked(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(finalPromoCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(15, 23, 42, 0.92)",
        backdropFilter: "blur(6px)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        textAlign: "center",
        zIndex: 10,
      }}
    >
      <span
        style={{
          fontSize: 13,
          textTransform: "uppercase",
          letterSpacing: 1.2,
          color: theme.colors.primary,
          fontWeight: "bold",
        }}
      >
        {theme.brandName}
      </span>
      <h2 style={{ fontSize: 24, margin: "6px 0 4px" }}>{theme.promo.title}</h2>
      <p style={{ color: "#94a3b8", fontSize: 15 }}>
        Вы набрали <strong style={{ color: "#fff" }}>{score}</strong> очков
      </p>

      {/* Карточка награды */}
      <div
        style={{
          width: "100%",
          background: "#1e293b",
          border: `1px solid ${theme.colors.primary}55`,
          borderRadius: 14,
          padding: 16,
          margin: "16px 0",
        }}
      >
        <div style={{ fontSize: 14, color: "#cbd5e1" }}>
          Ваша персональная награда:
        </div>
        <div
          style={{
            fontSize: 28,
            fontWeight: "bold",
            color: theme.colors.primary,
            margin: "4px 0",
          }}
        >
          Скидка {currentTier.discount}
        </div>

        {nextTier && (
          <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
            До скидки <strong>{nextTier.discount}</strong> не хватило{" "}
            {nextTier.minScore - score} очков
          </div>
        )}

        {!unlocked ? (
          <form
            onSubmit={handleUnlock}
            style={{
              marginTop: 14,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <input
              type="text"
              placeholder="Email или @telegram"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              style={{
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #334155",
                background: "#0f172a",
                color: "#fff",
                fontSize: 14,
                outline: "none",
              }}
            />
            {error && (
              <span style={{ color: "#f87171", fontSize: 12 }}>{error}</span>
            )}
            <button
              type="submit"
              style={{
                padding: "10px 16px",
                borderRadius: 8,
                border: "none",
                background: theme.colors.primary,
                color: "#0f172a",
                fontWeight: "bold",
                cursor: "pointer",
                fontSize: 14,
              }}
            >
              Забрать промокод
            </button>
          </form>
        ) : (
          <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
            <div
              style={{
                flex: 1,
                background: "#0f172a",
                border: "1px dashed #475569",
                borderRadius: 8,
                padding: "10px 12px",
                fontFamily: "monospace",
                fontSize: 16,
                fontWeight: "bold",
                letterSpacing: 1,
              }}
            >
              {finalPromoCode}
            </div>
            <button
              onClick={handleCopy}
              style={{
                padding: "10px 14px",
                borderRadius: 8,
                border: "none",
                background: copied ? "#22c55e" : theme.colors.primary,
                color: "#0f172a",
                fontWeight: "bold",
                cursor: "pointer",
                fontSize: 13,
                minWidth: 105,
              }}
            >
              {copied ? "Скопировано!" : "Копировать"}
            </button>
          </div>
        )}
      </div>

      <button
        onClick={onRestart}
        style={{
          padding: "10px 24px",
          borderRadius: 10,
          border: "1px solid #334155",
          background: "transparent",
          color: "#e2e8f0",
          fontWeight: "bold",
          cursor: "pointer",
          fontSize: 14,
        }}
      >
        Улучшить результат
      </button>
    </div>
  );
}
