import { useState } from "react";
import { BRAND_PRESETS } from "../../config/presets";
import type { BrandTheme } from "../../config/theme";

interface BrandStudioProps {
  theme: BrandTheme;
  onChange: (nextTheme: BrandTheme) => void;
}

interface DemoLead {
  brand: string;
  contact: string;
  score: number;
  promoCode: string;
  createdAt: string;
}

export function BrandStudio({ theme, onChange }: BrandStudioProps) {
  const [showLeads, setShowLeads] = useState(false);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange({ ...theme, logoUrl: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const leads: DemoLead[] = showLeads
    ? JSON.parse(localStorage.getItem("advergame_leads") || "[]").reverse()
    : [];

  return (
    <aside
      style={{
        width: 320,
        background: "#0f172a",
        borderLeft: "1px solid #1e293b",
        padding: 20,
        display: "flex",
        flexDirection: "column",
        gap: 14,
        overflowY: "auto",
      }}
    >
      <div>
        <h3 style={{ fontSize: 18 }}>Brand Studio</h3>
        <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
          Мгновенный рескин под нишу заказчика
        </p>
      </div>

      {/* Готовые пресеты */}
      <div>
        <div style={{ fontSize: 12, color: "#cbd5e1", marginBottom: 6 }}>
          Готовые пресеты:
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {BRAND_PRESETS.map((preset) => {
            const isActive = preset.theme.brandName === theme.brandName;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange(preset.theme)}
                style={{
                  padding: "6px 10px",
                  borderRadius: 8,
                  border: isActive
                    ? `1px solid ${preset.theme.colors.primary}`
                    : "1px solid #334155",
                  background: isActive ? "#1e293b" : "#020617",
                  color: "#fff",
                  fontSize: 12,
                  cursor: "pointer",
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <label style={{ fontSize: 13 }}>
        Название бренда:
        <input
          type="text"
          value={theme.brandName}
          onChange={(e) => onChange({ ...theme, brandName: e.target.value })}
          style={{
            width: "100%",
            marginTop: 4,
            padding: 8,
            borderRadius: 6,
            border: "1px solid #334155",
            background: "#020617",
            color: "#fff",
          }}
        />
      </label>

      <label style={{ fontSize: 13 }}>
        Логотип (PNG/SVG):
        <input
          type="file"
          accept="image/*"
          onChange={handleLogoUpload}
          style={{ marginTop: 4, fontSize: 12 }}
        />
      </label>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <label style={{ fontSize: 12 }}>
          Фон:
          <input
            type="color"
            value={theme.colors.background}
            onChange={(e) =>
              onChange({
                ...theme,
                colors: { ...theme.colors, background: e.target.value },
              })
            }
            style={{
              width: "100%",
              height: 34,
              marginTop: 4,
              cursor: "pointer",
            }}
          />
        </label>
        <label style={{ fontSize: 12 }}>
          Акцент:
          <input
            type="color"
            value={theme.colors.primary}
            onChange={(e) =>
              onChange({
                ...theme,
                colors: { ...theme.colors, primary: e.target.value },
              })
            }
            style={{
              width: "100%",
              height: 34,
              marginTop: 4,
              cursor: "pointer",
            }}
          />
        </label>
      </div>

      <label style={{ fontSize: 13 }}>
        Базовый промокод:
        <input
          type="text"
          value={theme.promo.baseCode}
          onChange={(e) =>
            onChange({
              ...theme,
              promo: { ...theme.promo, baseCode: e.target.value.toUpperCase() },
            })
          }
          style={{
            width: "100%",
            marginTop: 4,
            padding: 8,
            borderRadius: 6,
            border: "1px solid #334155",
            background: "#020617",
            color: "#fff",
          }}
        />
      </label>

      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          cursor: "pointer",
          fontSize: 13,
        }}
      >
        <input
          type="checkbox"
          checked={theme.promo.requireLeadContact}
          onChange={(e) =>
            onChange({
              ...theme,
              promo: { ...theme.promo, requireLeadContact: e.target.checked },
            })
          }
        />
        Запрашивать Email/TG за промокод
      </label>

      <button
        type="button"
        onClick={() => setShowLeads((v) => !v)}
        style={{
          marginTop: 4,
          padding: "8px 12px",
          borderRadius: 8,
          border: "1px solid #334155",
          background: "#1e293b",
          color: "#e2e8f0",
          fontSize: 12,
          cursor: "pointer",
        }}
      >
        {showLeads ? "Скрыть демо-лиды" : "Показать демо-лиды (localStorage)"}
      </button>

      {showLeads && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            fontSize: 12,
          }}
        >
          {leads.length === 0 ? (
            <span style={{ color: "#94a3b8" }}>
              Пока пусто — сыграйте и оставьте контакт.
            </span>
          ) : (
            leads.slice(0, 8).map((lead, idx) => (
              <div
                key={`${lead.createdAt}-${idx}`}
                style={{
                  background: "#020617",
                  padding: 8,
                  borderRadius: 8,
                  border: "1px solid #1e293b",
                }}
              >
                <div>
                  <strong>{lead.contact}</strong> · {lead.score} очков
                </div>
                <div style={{ color: "#94a3b8" }}>
                  {lead.brand} · <code>{lead.promoCode}</code>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </aside>
  );
}
