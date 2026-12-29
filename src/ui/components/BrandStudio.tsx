import { useState } from "react";
import { BRAND_PRESETS } from "../../config/presets";
import type { BrandTheme } from "../../config/theme";

interface BrandStudioProps {
  theme: BrandTheme;
  onChange: (nextTheme: BrandTheme) => void;
  onClose?: () => void;
}

interface DemoLead {
  brand: string;
  contact: string;
  score: number;
  promoCode: string;
  createdAt: string;
}

export function BrandStudio({ theme, onChange, onClose }: BrandStudioProps) {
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

  const handleExportJson = () => {
    const dataStr = JSON.stringify(theme, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const slug =
      theme.brandName.trim().toLowerCase().replace(/\s+/g, "-") || "brand";
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}-config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getLeads = (): DemoLead[] => {
    if (!showLeads) return [];
    try {
      const raw = localStorage.getItem("advergame_leads");
      return raw ? (JSON.parse(raw) as DemoLead[]).reverse() : [];
    } catch {
      return [];
    }
  };

  const leads = getLeads();

  return (
    <aside
      style={{
        width: onClose ? "100%" : 320,
        maxWidth: 380,
        height: "100%",
        background: "#0f172a",
        borderLeft: "1px solid #1e293b",
        padding: 20,
        display: "flex",
        flexDirection: "column",
        gap: 14,
        overflowY: "auto",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div>
          <h3 style={{ fontSize: 18 }}>Brand Studio</h3>
          <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
            Мгновенный рескин под нишу заказчика
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#1e293b",
              border: "1px solid #334155",
              color: "#fff",
              borderRadius: 8,
              padding: "6px 10px",
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            ✕
          </button>
        )}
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

      <div style={{ fontSize: 13 }}>
        <label style={{ display: "block" }}>
          Логотип (PNG/SVG):
          <input
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            style={{ marginTop: 4, fontSize: 12, width: "100%" }}
          />
        </label>

        {theme.logoUrl && (
          <div
            style={{
              marginTop: 8,
              padding: 8,
              borderRadius: 8,
              background: "#020617",
              border: "1px solid #1e293b",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <img
              src={theme.logoUrl}
              alt="Превью логотипа"
              style={{
                width: 40,
                height: 40,
                objectFit: "contain",
                borderRadius: 4,
              }}
            />
            <button
              type="button"
              onClick={() => onChange({ ...theme, logoUrl: null })}
              style={{
                padding: "4px 10px",
                borderRadius: 6,
                border: "1px solid #334155",
                background: "#1e293b",
                color: "#f87171",
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              Удалить
            </button>
          </div>
        )}
      </div>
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
        onClick={handleExportJson}
        style={{
          marginTop: 4,
          padding: "9px 12px",
          borderRadius: 8,
          border: `1px solid ${theme.colors.primary}`,
          background: "transparent",
          color: theme.colors.primary,
          fontWeight: "bold",
          fontSize: 12,
          cursor: "pointer",
        }}
      >
        ⬇ Скачать конфиг темы (.json)
      </button>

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
